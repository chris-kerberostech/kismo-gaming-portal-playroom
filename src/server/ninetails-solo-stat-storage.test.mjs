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
	entryPoints: [new URL("./ninetails-solo-stat-storage.ts", import.meta.url).pathname],
	bundle: true, platform: "node", format: "esm", write: false,
});
const { initializeNineTailsSoloStatStorage, saveNineTailsSoloWithStats } = await import(
	`data:text/javascript;base64,${Buffer.from(bundle.outputFiles[0].contents).toString("base64")}`
);
const alice = "00000000000040008000000000000001";
const match = "00000000-0000-4000-8000-000000000003";

(DatabaseSync ? test : test.skip)("records solo joins, wins, and abandonments atomically", () => {
	const db = new DatabaseSync(":memory:");
	try {
		const sql = {
			exec(statement, ...params) {
				const rows = db.prepare(statement).all(...params);
				return { toArray: () => rows };
			},
		};
		initializeNineTailsSoloStatStorage(sql);
		const save = (record, now) => {
			db.exec("BEGIN");
			try {
				saveNineTailsSoloWithStats(sql, "key", record, now);
				db.exec("COMMIT");
			} catch (error) {
				db.exec("ROLLBACK");
				throw error;
			}
		};
		const record = {
			playroomSessionId: "room", userId: alice,
			state: { id: match, phase: "play", winnerId: null, players: [{ id: alice }, { id: "bot", bot: true }] },
			deadline: 5000, botDeadline: null, abandonedAt: null,
		};
		assert.throws(() => save({ ...record, userId: "invalid" }, 1000), /Invalid game statistics user ID/);
		assert.equal(db.prepare("SELECT COUNT(*) AS n FROM ninetails_solo_sessions").get().n, 0);
		assert.equal(db.prepare("SELECT COUNT(*) AS n FROM game_stat_outbox").get().n, 0);
		save(record, 1000);
		const finished = { ...record, state: { ...record.state, phase: "finished", winnerId: alice } };
		save(finished, 2000);
		save(finished, 2000);
		const events = db.prepare("SELECT payload FROM game_stat_outbox ORDER BY sequence").all()
			.map(({ payload }) => JSON.parse(payload));
		assert.deepEqual(events.map((event) => event.type), ["create", "join", "start", "finish"]);
		assert.equal(events.at(-1).finishKind, "human_win");
		assert.equal(db.prepare("SELECT COUNT(*) AS n FROM ninetails_solo_stat_tracked_matches").get().n, 0);
	} finally {
		db.close();
	}
});

(DatabaseSync ? test : test.skip)("does not backfill an existing untracked solo match", () => {
	const db = new DatabaseSync(":memory:");
	try {
		const sql = {
			exec(statement, ...params) {
				const rows = db.prepare(statement).all(...params);
				return { toArray: () => rows };
			},
		};
		initializeNineTailsSoloStatStorage(sql);
		const old = {
			playroomSessionId: "room", userId: alice,
			state: { id: match, phase: "play", winnerId: null, players: [{ id: alice }, { id: "bot", bot: true }] },
			deadline: 5000, botDeadline: null, abandonedAt: null,
		};
		db.prepare("INSERT INTO ninetails_solo_sessions VALUES (?, ?)").run("key", JSON.stringify(old));
		const finished = { ...old, state: { ...old.state, phase: "finished", winnerId: alice } };
		saveNineTailsSoloWithStats(sql, "key", finished, 2000);
		assert.equal(db.prepare("SELECT COUNT(*) AS n FROM game_stat_outbox").get().n, 0);
		const next = { ...old, state: { ...old.state, id: "00000000-0000-4000-8000-000000000004" } };
		saveNineTailsSoloWithStats(sql, "key", next, 3000);
		const events = db.prepare("SELECT payload FROM game_stat_outbox ORDER BY sequence").all()
			.map(({ payload }) => JSON.parse(payload));
		assert.deepEqual(events.map((event) => event.type), ["create", "join", "start"]);
	} finally {
		db.close();
	}
});
