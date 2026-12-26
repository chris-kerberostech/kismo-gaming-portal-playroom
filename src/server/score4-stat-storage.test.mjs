import { strict as assert } from "node:assert";
import { test } from "node:test";
import { buildSync } from "esbuild";

let DatabaseSync;
try {
	({ DatabaseSync } = await import("node:sqlite"));
} catch (error) {
	if (error.code !== "ERR_UNKNOWN_BUILTIN_MODULE" && error.code !== "ERR_MODULE_NOT_FOUND") throw error;
}

const bundle = buildSync({
	entryPoints: [new URL("./score4-stat-storage.ts", import.meta.url).pathname],
	bundle: true, platform: "node", format: "esm", write: false,
});
const { initializeScore4StatStorage, saveScore4RecordWithStats } = await import(
	`data:text/javascript;base64,${Buffer.from(bundle.outputFiles[0].contents).toString("base64")}`
);
const hostBundle = buildSync({
	entryPoints: [new URL("./score4-host.ts", import.meta.url).pathname],
	bundle: true, platform: "node", format: "esm", write: false,
});
const { createScore4Host } = await import(
	`data:text/javascript;base64,${Buffer.from(hostBundle.outputFiles[0].contents).toString("base64")}`
);

const alice = "00000000000040008000000000000001";
const bob = "00000000000040008000000000000002";
const match = "00000000-0000-4000-8000-000000000003";

(DatabaseSync ? test : test.skip)("persists Score4 state and events atomically", () => {
	const db = new DatabaseSync(":memory:");
	try {
		const sql = {
			exec(statement, ...params) {
				const rows = db.prepare(statement).all(...params);
				return { toArray: () => rows };
			},
		};
		initializeScore4StatStorage(sql);
		const save = (record, now) => {
			db.exec("BEGIN");
			try {
				saveScore4RecordWithStats(sql, "key", record, now);
				db.exec("COMMIT");
			} catch (error) {
				db.exec("ROLLBACK");
				throw error;
			}
		};
		const waiting = {
			playroomSessionId: "room", mode: "duel", playerOneUserId: alice, playerTwoUserId: null,
			game: { id: match, status: "playing", winner: null },
			startedAt: null, abandonedAt: null, botDeadline: null,
		};
		assert.throws(() => save({ ...waiting, playerOneUserId: "invalid" }, 1000), /Invalid game statistics user ID/);
		assert.equal(db.prepare("SELECT COUNT(*) AS n FROM score4_sessions").get().n, 0);
		assert.equal(db.prepare("SELECT COUNT(*) AS n FROM game_stat_outbox").get().n, 0);
		save(waiting, 1000);
		const started = { ...waiting, playerTwoUserId: bob, startedAt: new Date(2000).toISOString() };
		save(started, 2000);
		const finished = { ...started, game: { ...started.game, status: "won", winner: "player_two" } };
		save(finished, 3000);
		save(finished, 3000);
		const events = db.prepare("SELECT payload FROM game_stat_outbox ORDER BY sequence").all()
			.map(({ payload }) => JSON.parse(payload));
		assert.deepEqual(events.map((event) => event.type), ["create", "join", "join", "start", "finish"]);
		assert.equal(events.at(-1).winnerUserId, "00000000-0000-4000-8000-000000000002");
		assert.equal(db.prepare("SELECT COUNT(*) AS n FROM score4_stat_tracked_matches").get().n, 0);
	} finally {
		db.close();
	}
});

(DatabaseSync ? test : test.skip)("does not backfill an existing untracked match", () => {
	const db = new DatabaseSync(":memory:");
	try {
		const sql = {
			exec(statement, ...params) {
				const rows = db.prepare(statement).all(...params);
				return { toArray: () => rows };
			},
		};
		initializeScore4StatStorage(sql);
		const old = {
			playroomSessionId: "room", mode: "solo", playerOneUserId: alice, playerTwoUserId: null,
			game: { id: match, status: "playing", winner: null },
			startedAt: new Date(1000).toISOString(), abandonedAt: null, botDeadline: null,
		};
		db.prepare("INSERT INTO score4_sessions VALUES (?, ?)").run("key", JSON.stringify(old));
		const finished = { ...old, game: { ...old.game, status: "won", winner: "player_one" } };
		saveScore4RecordWithStats(sql, "key", finished, 2000);
		assert.equal(db.prepare("SELECT COUNT(*) AS n FROM game_stat_outbox").get().n, 0);
		const next = {
			...old, game: { ...old.game, id: "00000000-0000-4000-8000-000000000004" },
			startedAt: new Date(3000).toISOString(),
		};
		saveScore4RecordWithStats(sql, "key", next, 3000);
		const events = db.prepare("SELECT payload FROM game_stat_outbox ORDER BY sequence").all()
			.map(({ payload }) => JSON.parse(payload));
		assert.deepEqual(events.map((event) => event.type), ["create", "join", "start"]);
	} finally {
		db.close();
	}
});

(DatabaseSync ? test : test.skip)("authoritative duel produces exactly one set of durable match events", () => {
	const db = new DatabaseSync(":memory:");
	try {
		const sql = {
			exec(statement, ...params) {
				const rows = db.prepare(statement).all(...params);
				return { toArray: () => rows };
			},
		};
		initializeScore4StatStorage(sql);
		let now = 1000;
		const connections = [];
		const host = createScore4Host({
			load: (key) => {
				const row = db.prepare("SELECT record_json FROM score4_sessions WHERE session_key = ?").get(key);
				return row ? JSON.parse(row.record_json) : null;
			},
			save: (key, record, at) => {
				db.exec("BEGIN");
				try {
					saveScore4RecordWithStats(sql, key, record, at);
					db.exec("COMMIT");
				} catch (error) {
					db.exec("ROLLBACK");
					throw error;
				}
			},
			keys: () => db.prepare("SELECT session_key FROM score4_sessions").all().map((row) => row.session_key),
			connections: () => connections,
			now: () => ++now,
		});
		const connect = (userId, role) => {
			const connection = {
				seat: { userId, role, playroomSessionId: "room" }, mode: "duel",
				messages: [], send(message) { this.messages.push(message); },
			};
			connections.push(connection);
			host.join(connection, "duel");
			return connection;
		};
		const first = connect(alice, "creator");
		const second = connect(bob, "invited");
		connect("00000000000040008000000000000004", "spectator");
		for (const [index, column] of [0, 1, 0, 1, 0, 1, 0].entries()) {
			const record = JSON.parse(db.prepare("SELECT record_json FROM score4_sessions").get().record_json);
			host.move(index % 2 ? second : first, "duel", record.game.id, record.game.revision, column);
		}
		const record = JSON.parse(db.prepare("SELECT record_json FROM score4_sessions").get().record_json);
		assert.equal(record.game.winner, "player_one");
		host.move(first, "duel", record.game.id, record.game.revision, 0);
		const events = db.prepare("SELECT payload FROM game_stat_outbox ORDER BY sequence").all()
			.map(({ payload }) => JSON.parse(payload));
		assert.deepEqual(events.map((event) => event.type), ["create", "join", "join", "start", "finish"]);
		assert.equal(events.at(-1).winnerUserId, "00000000-0000-4000-8000-000000000001");
		assert.equal(events.at(-1).finishKind, "human_win");
	} finally {
		db.close();
	}
});
