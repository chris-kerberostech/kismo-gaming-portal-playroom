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
	entryPoints: [new URL("./game-stat-outbox.ts", import.meta.url).pathname],
	bundle: true,
	platform: "node",
	format: "esm",
	write: false,
});
const { initializeGameStatOutbox, enqueueGameStatEvent, nextGameStatOutboxDeadline, flushGameStatOutbox } =
	await import(`data:text/javascript;base64,${Buffer.from(bundle.outputFiles[0].contents).toString("base64")}`);

const first = "00000000-0000-4000-8000-000000000001";
const second = "00000000-0000-4000-8000-000000000002";
const timestamp = "2026-01-01T10:00:00Z";
const create = (matchId) => ({
	type: "create", matchId, gameName: "score4", mode: "solo", playroomSessionKey: "room", createdAt: timestamp,
});
const start = (matchId) => ({ type: "start", matchId, startedAt: timestamp });

(DatabaseSync ? test : test.skip)("outbox retries failures in order without blocking other matches", async () => {
	const db = new DatabaseSync(":memory:");
	try {
		const sql = {
			exec(statement, ...params) {
				const rows = db.prepare(statement).all(...params);
				return { toArray: () => rows };
			},
		};
		initializeGameStatOutbox(sql);
		enqueueGameStatEvent(sql, create(first), 1000);
		enqueueGameStatEvent(sql, start(first), 1000);
		enqueueGameStatEvent(sql, create(second), 1000);
		enqueueGameStatEvent(sql, start(second), 1000);
		enqueueGameStatEvent(sql, create(first), 1000);
		assert.throws(() => enqueueGameStatEvent(sql, { ...create(first), mode: "duel" }, 1000), /Conflicting/);

		let now = 1000;
		let fail = true;
		const written = [];
		const errors = [];
		const write = async (event) => {
			if (event.matchId === first && fail) {
				fail = false;
				throw new Error("offline");
			}
			written.push(`${event.matchId}:${event.type}`);
		};
		await flushGameStatOutbox(sql, write, () => now, (key) => errors.push(key));
		assert.deepEqual(written, [`${second}:create`, `${second}:start`]);
		assert.equal(errors.length, 1);
		assert.equal(nextGameStatOutboxDeadline(sql), 2000);
		now = 2000;
		await flushGameStatOutbox(sql, write, () => now, (key) => errors.push(key));
		assert.deepEqual(written, [`${second}:create`, `${second}:start`, `${first}:create`, `${first}:start`]);
		assert.equal(nextGameStatOutboxDeadline(sql), null);
	} finally {
		db.close();
	}
});
