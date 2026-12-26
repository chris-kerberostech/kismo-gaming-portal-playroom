import { strict as assert } from "node:assert";
import { test } from "node:test";
import { buildSync } from "esbuild";

const bundle = buildSync({
	entryPoints: [new URL("./game-stat-events.ts", import.meta.url).pathname],
	bundle: true,
	platform: "node",
	format: "esm",
	write: false,
});
const { canonicalGameStatUserId, gameStatEventWasApplied } = await import(
	`data:text/javascript;base64,${Buffer.from(bundle.outputFiles[0].contents).toString("base64")}`
);

const userId = "00000000-0000-4000-8000-000000000003";
const match = {
	id: "00000000-0000-4000-8000-000000000001",
	game: { gameName: "score4" },
	mode: "solo",
	playroomSessionKey: "room-1",
	status: "finished",
	createdAt: "2026-01-01T10:00:00Z",
	startedAt: "2026-01-01T10:01:00Z",
	finishedAt: "2026-01-01T10:02:00Z",
	finishKind: "human_win",
	winnerUserId: userId,
	gameMatchPlayers_on_gameMatch: [{ userId, joinedAt: "2026-01-01T10:00:00Z" }],
};

test("retries are accepted only when the persisted event agrees", () => {
	assert.equal(gameStatEventWasApplied({
		type: "join", matchId: match.id, userId: userId.replaceAll("-", ""), joinedAt: match.createdAt,
	}, match), true);
	assert.equal(gameStatEventWasApplied({
		type: "join", matchId: match.id, userId, joinedAt: match.startedAt,
	}, match), false);
	assert.equal(gameStatEventWasApplied({
		type: "start", matchId: match.id, startedAt: match.startedAt,
	}, match), true);
	assert.equal(gameStatEventWasApplied({
		type: "finish", matchId: match.id, finishedAt: match.finishedAt,
		finishKind: "human_win", winnerUserId: userId,
	}, match), true);
	assert.equal(gameStatEventWasApplied({
		type: "finish", matchId: match.id, finishedAt: match.finishedAt,
		finishKind: "draw", winnerUserId: null,
	}, match), false);
});

test("replay verification accepts equivalent match UUID formats without accepting different IDs", () => {
	const event = { type: "join", matchId: match.id, userId, joinedAt: match.createdAt };
	const compactMatch = { ...match, id: match.id.replaceAll("-", "").toUpperCase() };
	assert.equal(gameStatEventWasApplied(event, compactMatch), true);
	assert.equal(gameStatEventWasApplied({ ...event, joinedAt: match.startedAt }, compactMatch), false);
	assert.equal(gameStatEventWasApplied(event, { ...compactMatch, id: userId.replaceAll("-", "") }), false);
});

test("invalid participant IDs are rejected rather than sent to SQL", () => {
	assert.throws(() => canonicalGameStatUserId("not-a-uuid"), /Invalid game statistics user ID/);
});
