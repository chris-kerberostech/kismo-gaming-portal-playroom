import { strict as assert } from "node:assert";
import { test } from "node:test";
import { buildSync } from "esbuild";

const bundle = buildSync({
	entryPoints: [new URL("./player-presence.ts", import.meta.url).pathname],
	bundle: true,
	platform: "node",
	format: "esm",
	write: false,
});
const { getPlayerPresence } = await import(
	`data:text/javascript;base64,${Buffer.from(bundle.outputFiles[0].contents).toString("base64")}`
);

const session = {
	playroomSessionId: "room-1",
	playerOneUserId: "creator",
	playerTwoUserId: "invited",
	playerOneSessionScore: 0,
	playerTwoSessionScore: 0,
	spectatorUserIds: [],
	updatedAt: 0,
};
const connection = (id, role, userId, playroomSessionId = "room-1") => ({
	id,
	state: { role, userId, playroomSessionId },
});

test("tracks players across connect, disconnect and reconnect", () => {
	const creator = connection("one", "creator", "creator");
	const invited = connection("two", "invited", "invited");
	assert.deepEqual(getPlayerPresence(session, [creator]), {
		playerOneConnected: true, playerTwoConnected: false,
	});
	assert.deepEqual(getPlayerPresence(session, [creator, invited]), {
		playerOneConnected: true, playerTwoConnected: true,
	});
	assert.deepEqual(getPlayerPresence(session, [creator, invited], "two"), {
		playerOneConnected: true, playerTwoConnected: false,
	});
	assert.deepEqual(getPlayerPresence(session, [creator, connection("three", "invited", "invited")]), {
		playerOneConnected: true, playerTwoConnected: true,
	});
});

test("counts multiple tabs but not spectators, other sessions or stale player identities", () => {
	const connections = [
		connection("one", "creator", "creator"),
		connection("two", "invited", "invited"),
		connection("three", "invited", "invited"),
		connection("spectator", "spectator", "invited"),
		connection("other", "creator", "creator", "room-2"),
		connection("old", "creator", "old-user"),
		{ id: "unregistered", state: null },
	];
	assert.deepEqual(getPlayerPresence(session, connections, "two"), {
		playerOneConnected: true, playerTwoConnected: true,
	});
	assert.deepEqual(getPlayerPresence(session, connections.slice(3)), {
		playerOneConnected: false, playerTwoConnected: false,
	});
});
