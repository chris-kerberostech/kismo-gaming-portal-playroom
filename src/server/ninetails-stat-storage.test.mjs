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
	entryPoints: [new URL("./ninetails-stat-storage.ts", import.meta.url).pathname],
	bundle: true,
	platform: "node",
	format: "esm",
	write: false,
});
const { initializeNineTailsStatStorage, saveNineTailsRecordWithStats } = await import(
	`data:text/javascript;base64,${Buffer.from(bundle.outputFiles[0].contents).toString("base64")}`
);

const alice = "00000000000040008000000000000001";
const bob = "00000000000040008000000000000002";
const match = "00000000-0000-4000-8000-000000000003";
const state = (phase = "play", winnerId = null, players = [alice, bob]) => ({
	creatorUserId: alice,
	invitedUserId: bob,
	state: { id: match, phase, winnerId, players: players.map((id) => ({ id })) },
	deadline: null,
});

(DatabaseSync ? test : test.skip)("persists match transitions and tracking events atomically", () => {
	const db = new DatabaseSync(":memory:");
	try {
		db.exec("CREATE TABLE ninetails_sessions (playroom_session_id TEXT PRIMARY KEY, record_json TEXT NOT NULL)");
		const sql = {
			exec(statement, ...params) {
				const rows = db.prepare(statement).all(...params);
				return { toArray: () => rows };
			},
		};
		initializeNineTailsStatStorage(sql);
		const save = (record, now = 1000) => {
			db.exec("BEGIN");
			try {
				saveNineTailsRecordWithStats(sql, "room", record, now);
				db.exec("COMMIT");
			} catch (error) {
				db.exec("ROLLBACK");
				throw error;
			}
		};
		assert.throws(() => save(state("play", null, [alice, "invalid"])), /Invalid game statistics user ID/);
		assert.equal(db.prepare("SELECT COUNT(*) AS n FROM game_stat_outbox").get().n, 0);
		assert.equal(db.prepare("SELECT COUNT(*) AS n FROM ninetails_sessions").get().n, 0);
		save(state());
		save(state());
		save(state("finished", alice), 2000);
		save(state("finished", alice), 2000);
		const events = db.prepare("SELECT payload FROM game_stat_outbox ORDER BY sequence").all()
			.map(({ payload }) => JSON.parse(payload));
		assert.deepEqual(events.map((event) => event.type), ["create", "join", "join", "start", "finish"]);
		assert.equal(events.at(-1).winnerUserId, "00000000-0000-4000-8000-000000000001");
		assert.equal(db.prepare("SELECT COUNT(*) AS n FROM game_stat_tracked_matches").get().n, 0);
	} finally {
		db.close();
	}
});
