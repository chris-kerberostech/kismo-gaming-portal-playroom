import { strict as assert } from "node:assert";
import { test } from "node:test";
import { buildSync } from "esbuild";

const bundle = buildSync({
	entryPoints: [new URL("./ninetails-solo-host.ts", import.meta.url).pathname],
	bundle: true, platform: "node", format: "esm", write: false,
});
const { createNineTailsSoloHost, nineTailsSoloKey } = await import(
	`data:text/javascript;base64,${Buffer.from(bundle.outputFiles[0].contents).toString("base64")}`
);

function setup() {
	const records = new Map();
	const connections = [];
	let now = 1000;
	const host = createNineTailsSoloHost({
		load: (key) => records.has(key) ? structuredClone(records.get(key)) : null,
		save: (key, record) => records.set(key, structuredClone(record)),
		keys: () => [...records.keys()],
		connections: () => connections,
		nameOf: () => "Alice",
		now: () => now,
	});
	const connection = {
		seat: { userId: "alice", role: "creator", playroomSessionId: "room" },
		messages: [], send(message) { this.messages.push(message); },
	};
	connections.push(connection);
	host.join(connection);
	const key = nineTailsSoloKey(connection.seat);
	return {
		host, connection, connections,
		record: () => structuredClone(records.get(key)),
		edit: (fn) => { const record = records.get(key); fn(record); },
		advance: (time) => { now += time; },
	};
}

test("solo games hide the bot hand, validate moves, and start a fresh rematch", () => {
	const table = setup();
	const { host, connection } = table;
	let record = table.record();
	assert.deepEqual(connection.messages.at(-1).view.players.filter((p) => p.hand).map((p) => p.id), ["alice"]);
	host.act(connection, { matchId: record.state.id, expectedRevision: 0, action: { type: "TIMEOUT" } });
	assert.equal(table.record().state.revision, 0);
	table.edit((current) => {
		current.state.turn = 0;
		current.state.players[0].hand = [{ id: "kismo", kind: "kismo" }];
	});
	host.act(connection, { matchId: record.state.id, expectedRevision: 0, action: { type: "PLAY", cardId: "kismo" } });
	record = table.record();
	assert.equal(record.state.winnerId, "alice");
	host.rematch(connection, record.state.id);
	assert.notEqual(table.record().state.id, record.state.id);
});

test("bot deadlines pause without a connected player and resume after reconnect", () => {
	const table = setup();
	table.edit((record) => {
		record.state.turn = 1;
		record.botDeadline = 1001;
	});
	table.connections.length = 0;
	table.advance(2);
	table.host.handleDeadlines();
	assert.equal(table.record().botDeadline, null);
	assert.equal(table.record().deadline, null);
	table.connections.push(table.connection);
	table.host.join(table.connection);
	assert.ok(table.record().botDeadline);
	table.advance(1151);
	table.host.handleDeadlines();
	assert.equal(table.record().state.revision, 1);
});

test("switching to a duel abandons unfinished solo games", () => {
	const table = setup();
	table.host.abandon("room");
	assert.ok(table.record().abandonedAt);
	const revision = table.record().state.revision;
	table.host.act(table.connection, { matchId: table.record().state.id, expectedRevision: revision, action: { type: "DRAW" } });
	assert.equal(table.record().state.revision, revision);
});
