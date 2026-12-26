import { strict as assert } from "node:assert";
import { test } from "node:test";
import { buildSync } from "esbuild";

const bundle = buildSync({
	entryPoints: [new URL("./score4-host.ts", import.meta.url).pathname],
	bundle: true, platform: "node", format: "esm", write: false,
});
const { createScore4Host, score4RecordKey } = await import(
	`data:text/javascript;base64,${Buffer.from(bundle.outputFiles[0].contents).toString("base64")}`
);

function setup() {
	const records = new Map();
	const connections = [];
	let now = 0;
	const host = createScore4Host({
		load: (key) => records.has(key) ? structuredClone(records.get(key)) : null,
		save: (key, record) => records.set(key, structuredClone(record)),
		keys: () => [...records.keys()],
		connections: () => connections,
		now: () => ++now,
	});
	const connect = (role, userId, mode) => {
		const connection = {
			seat: { role, userId, playroomSessionId: "room" },
			mode,
			inbox: [],
			send(message) { this.inbox.push(message); },
		};
		connections.push(connection);
		host.join(connection, mode);
		return connection;
	};
	const get = (connection, mode) => records.get(score4RecordKey(connection.seat, mode));
	return { host, connect, get, advance: (amount) => { now += amount; } };
}

test("duel joins and commands enforce seats, turn, and revision", () => {
	const { host, connect, get } = setup();
	const first = connect("creator", "one", "duel");
	assert.equal(get(first, "duel").startedAt, null);
	const second = connect("invited", "two", "duel");
	const spectator = connect("spectator", "three", "duel");
	let record = get(first, "duel");
	assert.ok(record.startedAt);
	host.move(second, "duel", record.game.id, 0, 0);
	host.move(spectator, "duel", record.game.id, 0, 0);
	assert.equal(get(first, "duel").game.revision, 0);
	host.move(first, "duel", record.game.id, 0, 0);
	host.move(first, "duel", record.game.id, 0, 1);
	record = get(first, "duel");
	assert.equal(record.game.revision, 1);
	assert.equal(record.game.board[5][0], "player_one");
});

test("solo bot plays only its own turn and can be abandoned on duel entry", () => {
	const { host, connect, get, advance } = setup();
	const player = connect("creator", "one", "solo");
	let record = get(player, "solo");
	host.handleBotMoves();
	assert.equal(get(player, "solo").game.revision, 0);
	host.move(player, "solo", record.game.id, 0, 0);
	advance(900);
	host.handleBotMoves();
	record = get(player, "solo");
	assert.equal(record.game.revision, 2);
	host.abandonSolo("room");
	assert.ok(get(player, "solo").abandonedAt);
	host.move(player, "solo", record.game.id, 2, 0);
	assert.equal(get(player, "solo").game.revision, 2);
});
