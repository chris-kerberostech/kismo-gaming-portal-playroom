import { strict as assert } from "node:assert";
import { test } from "node:test";
import { buildSync } from "esbuild";

const bundle = buildSync({
	entryPoints: [new URL("./ninetails-stat-events.ts", import.meta.url).pathname],
	bundle: true,
	platform: "node",
	format: "esm",
	write: false,
});
const { nineTailsStatEvents } = await import(
	`data:text/javascript;base64,${Buffer.from(bundle.outputFiles[0].contents).toString("base64")}`
);

const alice = "00000000000040008000000000000001";
const bob = "00000000000040008000000000000002";
const first = "00000000-0000-4000-8000-000000000003";
const second = "00000000-0000-4000-8000-000000000004";
const game = (id, phase = "play", winnerId = null) => ({
	state: { id, phase, winnerId, players: [{ id: alice }, { id: bob }] },
});

test("records starts and verified players only once per new match", () => {
	const active = game(first);
	const events = nineTailsStatEvents("room", null, active, null, 1000);
	assert.deepEqual(events.map((event) => event.type), ["create", "join", "join", "start"]);
	assert.deepEqual(events.filter((event) => event.type === "join").map((event) => event.userId), [alice, bob]);
	assert.deepEqual(nineTailsStatEvents("room", active, active, 1000, 1100), []);
});

test("records one winner and does not invent history for an old untracked match", () => {
	const active = game(first);
	const finished = game(first, "finished", alice);
	const events = nineTailsStatEvents("room", active, finished, 1000, 900);
	assert.equal(events.length, 1);
	assert.equal(events[0].finishKind, "human_win");
	assert.equal(events[0].winnerUserId, alice);
	assert.equal(events[0].finishedAt, new Date(1000).toISOString());
	assert.deepEqual(nineTailsStatEvents("room", active, finished, null, 1100), []);
	assert.deepEqual(nineTailsStatEvents("room", finished, finished, 1000, 1100), []);
});

test("abandons a tracked unfinished match before recording a replacement", () => {
	const events = nineTailsStatEvents("room", game(first), game(second), 1000, 2000);
	assert.deepEqual(events.map((event) => event.type), ["abandon", "create", "join", "join", "start"]);
	assert.equal(events[0].matchId, first);
	assert.equal(events[1].matchId, second);
});
