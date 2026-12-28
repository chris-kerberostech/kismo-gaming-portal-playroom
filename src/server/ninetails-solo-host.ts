import { applyAction, botAction, createGame, playerView, TURN_SECONDS, type Action, type GameState } from "../ninetails/game";
import { explanationMs } from "../ninetails/pacing";
import { applyRoomCommand } from "../ninetails/room-protocol";
import { PlayroomTokenRole, type Message, type NineTailsSeat } from "../shared";

const BOT = "kismo-bot";
const PLAYER_ACTIONS: Action["type"][] = ["PLAY", "DRAW", "PASS", "TAKE_PENALTY"];

export type NineTailsSoloRecord = {
	playroomSessionId: string;
	userId: string;
	state: GameState;
	deadline: number | null;
	botDeadline: number | null;
	abandonedAt: number | null;
};

type SoloConnection = {
	seat: NineTailsSeat | null;
	send: (message: Message) => void;
};

type SoloDeps = {
	load: (key: string) => NineTailsSoloRecord | null;
	save: (key: string, record: NineTailsSoloRecord, now: number) => void;
	keys: () => string[];
	connections: () => Iterable<SoloConnection>;
	nameOf: (userId: string) => string | null;
	now: () => number;
};

export function nineTailsSoloKey(seat: NineTailsSeat): string {
	return `${seat.playroomSessionId}:${seat.userId}`;
}

export function createNineTailsSoloHost(deps: SoloDeps) {
	function send(connection: SoloConnection, record: NineTailsSoloRecord) {
		connection.send({
			type: "ninetails-state",
			playroomSessionId: record.playroomSessionId,
			viewerId: record.userId,
			view: playerView(record.state, record.userId),
			remainingMs: record.deadline === null ? 0 : Math.max(0, record.deadline - deps.now()),
		});
	}

	function save(key: string, record: NineTailsSoloRecord, now: number) {
		deps.save(key, record, now);
		for (const connection of deps.connections()) {
			if (connection.seat && nineTailsSoloKey(connection.seat) === key) send(connection, record);
		}
	}

	function deal(record: NineTailsSoloRecord, now: number) {
		record.state = createGame([
			{ id: record.userId, name: deps.nameOf(record.userId) ?? "Little Fox" },
			{ id: BOT, name: "Kismo", bot: true },
		]);
		record.deadline = now + TURN_SECONDS * 1000;
		record.botDeadline = record.state.players[record.state.turn].bot ? now + 1150 : null;
	}

	function commit(key: string, record: NineTailsSoloRecord, next: GameState, action: Action, now: number) {
		const previousTurn = record.state.turn;
		const pause = explanationMs(next.events.at(-1)!.type);
		record.deadline = next.phase === "finished" ? null
			: next.turn !== previousTurn || action.type === "PLAY" || action.type === "TIMEOUT"
				? now + pause + TURN_SECONDS * 1000
				: (record.deadline ?? now + TURN_SECONDS * 1000) + pause;
		record.botDeadline = next.phase !== "finished" && next.players[next.turn].bot
			? now + pause + 1150 : null;
		record.state = next;
		save(key, record, now);
	}

	return {
		join(connection: SoloConnection) {
			const seat = connection.seat;
			if (!seat || seat.role === PlayroomTokenRole.SPECTATOR) return;
			const key = nineTailsSoloKey(seat);
			const now = deps.now();
			let record = deps.load(key);
			if (record?.abandonedAt !== null && record?.abandonedAt !== undefined) {
				connection.send({ type: "ninetails-error", reason: "This solo game was replaced by a duel." });
				return;
			}
			if (!record) {
				const state = createGame([
					{ id: seat.userId, name: deps.nameOf(seat.userId) ?? "Little Fox" },
					{ id: BOT, name: "Kismo", bot: true },
				]);
				record = {
					playroomSessionId: seat.playroomSessionId, userId: seat.userId, state,
					deadline: now + TURN_SECONDS * 1000,
					botDeadline: state.players[state.turn].bot ? now + 1150 : null,
					abandonedAt: null,
				};
			} else if (record.state.phase !== "finished" && record.deadline === null) {
				record.deadline = now + TURN_SECONDS * 1000;
				if (record.state.players[record.state.turn].bot) record.botDeadline = now + 1150;
			}
			save(key, record, now);
		},

		act(connection: SoloConnection, command: { matchId: string; expectedRevision: number; action: Action }) {
			const seat = connection.seat;
			if (!seat || seat.role === PlayroomTokenRole.SPECTATOR) return;
			const key = nineTailsSoloKey(seat);
			const record = deps.load(key);
			if (!record || record.abandonedAt !== null) return;
			let next: GameState;
			try {
				if (!PLAYER_ACTIONS.includes(command.action?.type)) throw new Error("That move could not be played.");
				next = applyRoomCommand(record.state, { ...command, requestId: "", actorId: seat.userId }, seat.userId);
			} catch (error) {
				connection.send({ type: "ninetails-error", reason: error instanceof Error ? error.message : "That move could not be played." });
				send(connection, record);
				return;
			}
			commit(key, record, next, command.action, deps.now());
		},

		rematch(connection: SoloConnection, matchId: string) {
			const seat = connection.seat;
			if (!seat || seat.role === PlayroomTokenRole.SPECTATOR) return;
			const key = nineTailsSoloKey(seat);
			const record = deps.load(key);
			if (!record || record.abandonedAt !== null || record.state.id !== matchId || record.state.phase !== "finished") return;
			const now = deps.now();
			deal(record, now);
			save(key, record, now);
		},

		abandon(playroomSessionId: string) {
			const now = deps.now();
			for (const key of deps.keys()) {
				const record = deps.load(key);
				if (!record || record.playroomSessionId !== playroomSessionId || record.abandonedAt !== null ||
					record.state.phase === "finished") continue;
				record.abandonedAt = now;
				record.deadline = null;
				record.botDeadline = null;
				save(key, record, now);
			}
		},

		handleDeadlines() {
			const now = deps.now();
			for (const key of deps.keys()) {
				const record = deps.load(key);
				if (!record || record.abandonedAt !== null || record.state.phase === "finished") continue;
				if ((record.botDeadline === null || record.botDeadline > now) &&
					(record.deadline === null || record.deadline > now)) continue;
				const connected = [...deps.connections()].some(({ seat }) =>
					seat && seat.role !== PlayroomTokenRole.SPECTATOR && nineTailsSoloKey(seat) === key);
				if (!connected) {
					record.deadline = null;
					record.botDeadline = null;
					save(key, record, now);
					continue;
				}
				const isBot = record.state.players[record.state.turn].bot;
				const action: Action = isBot && record.botDeadline !== null && record.botDeadline <= now
					? botAction(record.state) : { type: "TIMEOUT" };
				const actor = record.state.players[record.state.turn].id;
				commit(key, record, applyAction(record.state, actor, action), action, now);
			}
		},

		nextDeadline(): number | null {
			const deadlines = deps.keys().flatMap((key) => {
				const record = deps.load(key);
				return [record?.deadline, record?.botDeadline].filter((value): value is number => typeof value === "number");
			});
			return deadlines.length ? Math.min(...deadlines) : null;
		},
	};
}
