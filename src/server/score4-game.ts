import type {
	Score4TwoPlayerCell,
	Score4TwoPlayerSlot,
	Score4Game,
} from "../shared";

export function newScore4Game(now: number): Score4Game {
	return {
		id: crypto.randomUUID(),
		revision: 0,
		board: Array.from({ length: 6 }, () => Array<Score4TwoPlayerCell>(7).fill(null)),
		turn: "player_one",
		status: "playing",
		winner: null,
		updatedAt: now,
	};
}

function hasFour(board: Score4TwoPlayerCell[][], row: number, column: number, player: Score4TwoPlayerSlot): boolean {
	for (const [dr, dc] of [[0, 1], [1, 0], [1, 1], [1, -1]]) {
		let count = 1;
		for (const direction of [-1, 1]) {
			for (let step = 1; step < 4; step++) {
				if (board[row + direction * step * dr]?.[column + direction * step * dc] !== player) break;
				count++;
			}
		}
		if (count >= 4) return true;
	}
	return false;
}

export function playScore4(
	game: Score4Game,
	player: Score4TwoPlayerSlot,
	column: number,
	now: number,
): Score4Game {
	if (game.status !== "playing") throw new Error("This round is finished");
	if (game.turn !== player) throw new Error("Not your turn");
	if (!Number.isInteger(column) || column < 0 || column >= 7) throw new Error("Invalid column");
	const row = game.board.findLastIndex((cells) => cells[column] === null);
	if (row < 0) throw new Error("That column is full");
	const board = game.board.map((cells) => [...cells]);
	board[row][column] = player;
	const winner = hasFour(board, row, column, player) ? player : null;
	const status = winner ? "won" : board[0].every((cell) => cell !== null) ? "draw" : "playing";
	return {
		...game,
		board,
		revision: game.revision + 1,
		turn: status === "playing" ? (player === "player_one" ? "player_two" : "player_one") : player,
		status,
		winner,
		updatedAt: now,
	};
}

export function chooseScore4BotColumn(game: Score4Game, random: () => number = Math.random): number {
	if (game.status !== "playing" || game.turn !== "player_two") throw new Error("It is not the bot's turn");
	const available = game.board[0].flatMap((cell, column) => cell === null ? [column] : []);
	let bestScore = -Infinity;
	let choices: number[] = [];
	for (const column of available) {
		const afterBot = playScore4(game, "player_two", column, game.updatedAt);
		if (afterBot.winner === "player_two") return column;
		const playerCanWin = afterBot.status === "playing" &&
			available.some((nextColumn) =>
				afterBot.board[0][nextColumn] === null &&
				playScore4(afterBot, "player_one", nextColumn, game.updatedAt).winner === "player_one");
		const score = playerCanWin ? -1 : 0;
		if (score > bestScore) {
			bestScore = score;
			choices = [column];
		} else if (score === bestScore) {
			choices.push(column);
		}
	}
	if (!choices.length) throw new Error("No available bot moves");
	return choices[Math.floor(random() * choices.length)];
}
