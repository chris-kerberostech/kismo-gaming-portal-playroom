import { strict as assert } from "node:assert";
import { test } from "node:test";
import { buildSync } from "esbuild";

const bundle = buildSync({
	entryPoints: [new URL("./ninetails-host.ts", import.meta.url).pathname],
	bundle: true,
	platform: "node",
	format: "esm",
	write: false,
});
const { createNineTailsHost } = await import(
	`data:text/javascript;base64,${Buffer.from(bundle.outputFiles[0].contents).toString("base64")}`
);

function setup() {
	const records = new Map();
	const connections = [];
	const wins = [];
	const clock = { now: 1_000 };
	const host = createNineTailsHost({
		load: (id) => (records.has(id) ? JSON.parse(records.get(id)) : null),
		save: (id, record) => records.set(id, JSON.stringify(record)),
		sessionIds: () => [...records.keys()],
		connections: () => connections,
		nameOf: (userId) => userId,
		onWin: (...args) => wins.push(args),
		now: () => clock.now,
	});
	const connect = (role, userId) => {
		const connection = {
			seat: { role, userId, playroomSessionId: "s1" },
			inbox: [],
			send: (message) => connection.inbox.push(message),
		};
		connections.push(connection);
		host.join(connection);
		return connection;
	};
	const record = () => JSON.parse(records.get("s1"));
	const edit = (change) => {
		const next = record();
		change(next);
		records.set("s1", JSON.stringify(next));
	};
	return { host, connect, connections, wins, clock, record, edit };
}

const last = (connection) => connection.inbox.at(-1);
const hands = (connection) =>
	last(connection).view.players.filter((player) => player.hand).map((player) => player.id);

function duel() {
	const table = setup();
	const creator = table.connect("creator", "ann");
	const invited = table.connect("invited", "bob");
	const players = [creator, invited];
	const { turn, id, revision } = table.record().state;
	return {
		...table,
		creator,
		invited,
		current: players[turn],
		waiting: players[1 - turn],
		command: (action) => ({ matchId: id, expectedRevision: revision, action }),
	};
}

test("deals only once both players join, and shows each only their own hand", () => {
	const table = setup();
	const creator = table.connect("creator", "ann");
	assert.equal(last(creator).view, null);

	const invited = table.connect("invited", "bob");
	const spectator = table.connect("spectator", "cat");
	assert.deepEqual(hands(creator), ["ann"]);
	assert.deepEqual(hands(invited), ["bob"]);
	assert.deepEqual(hands(spectator), []);
	assert.equal(last(spectator).viewerId, null);
	assert.ok(!("deck" in last(creator).view));
});

test("rejoining keeps the same match", () => {
	const { connect, record } = duel();
	const { id } = record().state;
	connect("creator", "ann");
	assert.equal(record().state.id, id);
});

test("only the player whose turn it is can move", () => {
	const { host, current, waiting, connect, record, command } = duel();
	host.act(waiting, command({ type: "DRAW" }));
	assert.equal(waiting.inbox.at(-2).type, "ninetails-error");
	host.act(connect("spectator", "cat"), command({ type: "DRAW" }));
	host.act(current, command({ type: "TIMEOUT" }));
	host.act(current, command({ type: "RESIGN" }));
	assert.equal(record().state.revision, 0);

	host.act(current, command({ type: "DRAW" }));
	assert.equal(record().state.revision, 1);
});

test("a win is reported once, and only a finished match can be rematched", () => {
	const { host, current, edit, record, wins, command } = duel();
	const matchId = record().state.id;
	host.rematch(current, matchId);
	assert.equal(record().state.id, matchId);

	edit(({ state }) => {
		state.players[state.turn].hand = [{ id: "kismo", kind: "kismo" }];
	});
	const winner = current.seat.userId;
	host.act(current, command({ type: "PLAY", cardId: "kismo" }));
	host.act(current, command({ type: "PLAY", cardId: "kismo" }));
	assert.deepEqual(wins, [["s1", winner === "ann" ? "player_one" : "player_two", winner]]);
	assert.equal(record().deadline, null);

	host.rematch(current, matchId);
	assert.notEqual(record().state.id, matchId);
});

test("the turn times out on the server, and pauses when no player is connected", () => {
	const { host, clock, record, connections } = duel();
	const { turn } = record().state;
	host.handleTimeouts();
	assert.equal(record().state.turn, turn);

	clock.now = host.nextDeadline();
	host.handleTimeouts();
	assert.notEqual(record().state.turn, turn);

	connections.length = 0;
	clock.now = host.nextDeadline();
	host.handleTimeouts();
	assert.equal(record().state.revision, 1);
	assert.equal(host.nextDeadline(), null);
});
