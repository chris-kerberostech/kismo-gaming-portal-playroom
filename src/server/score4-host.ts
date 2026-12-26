import {
	PlayroomTokenRole, type Message, type NineTailsSeat, type Score4Mode,
	type Score4Record, type Score4TwoPlayerSlot,
} from "../shared";
import { chooseScore4BotColumn, newScore4Game, playScore4 } from "./score4-game";

type Score4Connection = {
	seat: NineTailsSeat | null;
	mode: Score4Mode | null;
	send: (message: Message) => void;
};

type Score4HostDeps = {
	load: (key: string) => Score4Record | null;
	save: (key: string, record: Score4Record, now: number) => void;
	keys: () => string[];
	connections: () => Iterable<Score4Connection>;
	now: () => number;
};

export function score4RecordKey(seat: NineTailsSeat, mode: Score4Mode): string {
	return mode === "solo"
		? `${seat.playroomSessionId}:solo:${seat.userId}`
		: `${seat.playroomSessionId}:duel`;
}

export function createScore4Host(deps: Score4HostDeps) {
	function send(connection: Score4Connection, record: Score4Record) {
		connection.send({ type: "score4-state", record });
	}

	function broadcast(key: string, record: Score4Record) {
		for (const connection of deps.connections()) {
			const seat = connection.seat;
			if (seat && connection.mode === record.mode && score4RecordKey(seat, record.mode) === key) {
				send(connection, record);
			}
		}
	}

	function save(key: string, record: Score4Record, now: number) {
		deps.save(key, record, now);
		broadcast(key, record);
	}

	function slot(record: Score4Record, seat: NineTailsSeat): Score4TwoPlayerSlot | null {
		if (seat.role === PlayroomTokenRole.SPECTATOR) return null;
		if (seat.userId === record.playerOneUserId) return "player_one";
		if (record.mode === "duel" && seat.userId === record.playerTwoUserId) return "player_two";
		return null;
	}

	return {
		join(connection: Score4Connection, mode: Score4Mode) {
			const seat = connection.seat;
			if (!seat || connection.mode !== mode) return;
			const key = score4RecordKey(seat, mode);
			let record = deps.load(key);
			if (seat.role === PlayroomTokenRole.SPECTATOR) {
				if (record) send(connection, record);
				return;
			}
			const now = deps.now();
			if (!record) {
				record = {
					playroomSessionId: seat.playroomSessionId, mode,
					playerOneUserId: null, playerTwoUserId: null,
					game: newScore4Game(now), startedAt: null, abandonedAt: null, botDeadline: null,
				};
			}
			const field = mode === "solo" || seat.role === PlayroomTokenRole.CREATOR
				? "playerOneUserId" : "playerTwoUserId";
			const other = field === "playerOneUserId" ? record.playerTwoUserId : record.playerOneUserId;
			if ((record[field] && record[field] !== seat.userId) || other === seat.userId || record.abandonedAt) {
				connection.send({ type: "score4-error", reason: "Your seat cannot join this round." });
				return;
			}
			record[field] = seat.userId;
			if (!record.startedAt && record.playerOneUserId &&
				(mode === "solo" || record.playerTwoUserId)) record.startedAt = new Date(now).toISOString();
			if (mode === "solo" && record.game.status === "playing" &&
				record.game.turn === "player_two" && record.botDeadline === null) record.botDeadline = now + 900;
			save(key, record, now);
		},

		move(connection: Score4Connection, mode: Score4Mode, matchId: string, revision: number, column: number) {
			const seat = connection.seat;
			if (!seat || connection.mode !== mode) return;
			const key = score4RecordKey(seat, mode);
			const record = deps.load(key);
			if (!record || !record.startedAt || record.abandonedAt) return;
			const now = deps.now();
			let next;
			try {
				const player = slot(record, seat);
				if (!player) throw new Error("You are not a player in this round");
				if (record.game.id !== matchId || record.game.revision !== revision) throw new Error("Stale round");
				next = playScore4(record.game, player, column, now);
			} catch (error) {
				connection.send({ type: "score4-error", reason: error instanceof Error ? error.message : "Move failed" });
				send(connection, record);
				return;
			}
			record.game = next;
			record.botDeadline = mode === "solo" && next.status === "playing" && next.turn === "player_two"
				? now + 900 : null;
			save(key, record, now);
		},

		handleBotMoves() {
			const now = deps.now();
			for (const key of deps.keys()) {
				const record = deps.load(key);
				if (!record || record.mode !== "solo" || !record.startedAt || record.abandonedAt ||
					record.botDeadline === null || record.botDeadline > now) continue;
				const connected = [...deps.connections()].some(({ seat, mode }) =>
					seat && mode === "solo" && seat.role !== PlayroomTokenRole.SPECTATOR &&
					score4RecordKey(seat, "solo") === key);
				record.botDeadline = null;
				if (connected && record.game.status === "playing" && record.game.turn === "player_two") {
					const column = chooseScore4BotColumn(record.game);
					record.game = playScore4(record.game, "player_two", column, now);
				}
				save(key, record, now);
			}
		},

		nextBotDeadline(): number | null {
			const deadlines = deps.keys().flatMap((key) => {
				const record = deps.load(key);
				return record?.botDeadline == null ? [] : [record.botDeadline];
			});
			return deadlines.length ? Math.min(...deadlines) : null;
		},

		rematch(connection: Score4Connection, mode: Score4Mode, matchId: string) {
			const seat = connection.seat;
			if (!seat || connection.mode !== mode) return;
			const key = score4RecordKey(seat, mode);
			const record = deps.load(key);
			if (!record || !slot(record, seat) || record.game.id !== matchId ||
				record.game.status === "playing" || record.abandonedAt) return;
			const now = deps.now();
			record.game = newScore4Game(now);
			record.startedAt = new Date(now).toISOString();
			record.botDeadline = null;
			save(key, record, now);
		},

		abandonSolo(playroomSessionId: string) {
			const now = deps.now();
			for (const key of deps.keys()) {
				const record = deps.load(key);
				if (!record || record.playroomSessionId !== playroomSessionId || record.mode !== "solo" ||
					record.abandonedAt || record.game.status !== "playing") continue;
				record.abandonedAt = new Date(now).toISOString();
				record.botDeadline = null;
				save(key, record, now);
			}
		},
	};
}
