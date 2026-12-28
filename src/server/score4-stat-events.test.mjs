import { strict as assert } from "node:assert";
import { test } from "node:test";
import { buildSync } from "esbuild";

const bundle = buildSync({
	entryPoints: [new URL("./score4-stat-events.ts", import.meta.url).pathname],
	bundle: true,
	platform: "node",
	format: "esm",
	write: false,
});
const { score4StatEvents } = await import(
	`data:text/javascript;base64,${Buffer.from(bundle.outputFiles[0].contents).toString("base64")}`
);

function record(mode = "duel") {
	return {
		playroomSessionId: "room", mode, playerOneUserId: "one", playerTwoUserId: null,
		game: { id: "match", status: "playing", winner: null },
		startedAt: null, abandonedAt: null,
	};
}

test("records verified joins separately from starting a duel", () => {
	const waiting = record();
	assert.deepEqual(score4StatEvents(null, waiting, 0).map((event) => event.type), ["create", "join"]);
	const started = { ...waiting, playerTwoUserId: "two", startedAt: new Date(1).toISOString() };
	assert.deepEqual(score4StatEvents(waiting, started, 1).map((event) => event.type), ["join", "start"]);
	assert.deepEqual(score4StatEvents(started, started, 2), []);
});

test("records human wins, bot wins, draws, and abandonment once", () => {
	const solo = { ...record("solo"), startedAt: new Date(0).toISOString() };
	for (const [winner, status, expected] of [
		["player_one", "won", "human_win"],
		["player_two", "won", "bot_win"],
		[null, "draw", "draw"],
	]) {
		const finished = { ...solo, game: { ...solo.game, status, winner } };
		const [event] = score4StatEvents(solo, finished, 5);
		assert.equal(event.finishKind, expected);
		assert.deepEqual(score4StatEvents(finished, finished, 6), []);
	}
	const abandoned = { ...solo, abandonedAt: new Date(5).toISOString() };
	assert.deepEqual(score4StatEvents(solo, abandoned, 5).map((event) => event.type), ["abandon"]);
	assert.deepEqual(score4StatEvents(abandoned, abandoned, 6), []);
});

test("rejects participant changes and finishing abandoned or unstarted games", () => {
	const waiting = record();
	assert.throws(() => score4StatEvents(waiting, { ...waiting, playerOneUserId: "other" }, 1), /participants/);
	assert.throws(() => score4StatEvents(waiting, {
		...waiting, game: { ...waiting.game, status: "won", winner: "player_one" },
	}, 1), /unstarted/);
	const abandoned = { ...waiting, abandonedAt: new Date(1).toISOString() };
	assert.throws(() => score4StatEvents(abandoned, { ...abandoned, abandonedAt: null }, 2), /abandoned/);
});
