import { strict as assert } from "node:assert";
import { test } from "node:test";
import { buildSync } from "esbuild";

const bundle = buildSync({
	entryPoints: [new URL("./score4-game.ts", import.meta.url).pathname],
	bundle: true,
	platform: "node",
	format: "esm",
	write: false,
});
const { newScore4Game, playScore4, chooseScore4BotColumn } = await import(
	`data:text/javascript;base64,${Buffer.from(bundle.outputFiles[0].contents).toString("base64")}`
);

test("validates turns and columns and records an authoritative win", () => {
	let game = newScore4Game(1);
	assert.throws(() => playScore4(game, "player_two", 0, 2), /turn/);
	assert.throws(() => playScore4(game, "player_one", 7, 2), /column/);
	for (const column of [0, 1, 0, 1, 0, 1, 0]) {
		game = playScore4(game, game.turn, column, game.updatedAt + 1);
	}
	assert.equal(game.status, "won");
	assert.equal(game.winner, "player_one");
	assert.equal(game.revision, 7);
	assert.throws(() => playScore4(game, "player_two", 2, 9), /finished/);
});

test("rejects a full column and detects diagonal wins", () => {
	let game = newScore4Game(1);
	for (const column of [0, 0, 0, 0, 0, 0]) game = playScore4(game, game.turn, column, 2);
	assert.throws(() => playScore4(game, "player_one", 0, 3), /full/);

	game = newScore4Game(1);
	for (const column of [0, 1, 1, 2, 4, 2, 2, 3, 4, 3, 5, 3, 3]) {
		game = playScore4(game, game.turn, column, 2);
	}
	assert.equal(game.winner, "player_one");
});

test("bot takes an immediate win and blocks an immediate loss", () => {
	let game = newScore4Game(1);
	for (const column of [0, 1, 0, 1, 0]) game = playScore4(game, game.turn, column, 2);
	assert.equal(chooseScore4BotColumn(game, () => 0), 0);

	game = newScore4Game(1);
	for (const column of [0, 1, 0, 1, 2, 1, 3]) game = playScore4(game, game.turn, column, 2);
	assert.equal(chooseScore4BotColumn(game, () => 0), 1);
});

test("records a full-board draw without awarding a winner", () => {
	let game = newScore4Game(1);
	for (const column of [
		1, 6, 6, 3, 4, 2, 5, 6, 1, 3, 6, 1, 1, 0, 5, 1, 3, 6, 6, 5, 5,
		1, 2, 2, 4, 2, 2, 5, 2, 0, 3, 4, 3, 3, 0, 4, 4, 0, 4, 5, 0, 0,
	]) {
		game = playScore4(game, game.turn, column, 2);
	}
	assert.equal(game.status, "draw");
	assert.equal(game.winner, null);
});
