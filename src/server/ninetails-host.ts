import {
	applyAction,
	createGame,
	playerView,
	TURN_SECONDS,
	type Action,
	type GameState,
} from "../ninetails/game";
import { explanationMs } from "../ninetails/pacing";
import { applyRoomCommand } from "../ninetails/room-protocol";
import {
	PlayroomTokenRole,
	type Message,
	type NineTailsSeat,
	type Score4TwoPlayerSlot,
} from "../shared";

const TURN_MS = TURN_SECONDS * 1000;

// TIMEOUT belongs to the server's clock, and there is no way to leave a match from the UI.
const PLAYER_ACTIONS: Action["type"][] = ["PLAY", "DRAW", "PASS", "TAKE_PENALTY"];

export type NineTailsRecord = {
	creatorUserId: string | null;
	invitedUserId: string | null;
	state: GameState | null;
	/** When the current turn expires. Null while finished or paused. */
	deadline: number | null;
};

export type NineTailsConnection = {
	seat: NineTailsSeat | null;
	send: (message: Message) => void;
};

export type NineTailsHostDeps = {
	load: (playroomSessionId: string) => NineTailsRecord | null;
	save: (playroomSessionId: string, record: NineTailsRecord) => void;
	sessionIds: () => string[];
	connections: () => Iterable<NineTailsConnection>;
	nameOf: (userId: string) => string | null;
	onWin: (playroomSessionId: string, winner: Score4TwoPlayerSlot, userId: string) => void;
	now: () => number;
};

/**
 * Authoritative two-player 9 Tails matches. The deck and both hands stay here:
 * each connection is only ever sent what its verified seat may see.
 */
export function createNineTailsHost(deps: NineTailsHostDeps) {
	function stateMessage(
		playroomSessionId: string,
		record: NineTailsRecord,
		seat: NineTailsSeat,
	): Message {
		const isPlayer =
			seat.role !== PlayroomTokenRole.SPECTATOR &&
			record.state?.players.some((player) => player.id === seat.userId);
		const viewerId = isPlayer ? seat.userId : null;
		return {
			type: "ninetails-state",
			playroomSessionId,
			viewerId,
			view: record.state ? playerView(record.state, viewerId) : null,
			remainingMs: record.deadline ? Math.max(0, record.deadline - deps.now()) : 0,
		};
	}

	function broadcast(playroomSessionId: string, record: NineTailsRecord) {
		for (const connection of deps.connections()) {
			if (connection.seat?.playroomSessionId !== playroomSessionId) continue;
			connection.send(stateMessage(playroomSessionId, record, connection.seat));
		}
	}

	function deal(record: NineTailsRecord) {
		const { creatorUserId, invitedUserId } = record;
		if (!creatorUserId || !invitedUserId || creatorUserId === invitedUserId) return;
		record.state = createGame([
			{ id: creatorUserId, name: deps.nameOf(creatorUserId) ?? "Player 1" },
			{ id: invitedUserId, name: deps.nameOf(invitedUserId) ?? "Player 2" },
		]);
		record.deadline = deps.now() + TURN_MS;
	}

	function commit(
		playroomSessionId: string,
		record: NineTailsRecord,
		next: GameState,
		actionType: Action["type"],
	) {
		const previousTurn = record.state!.turn;
		const pause = explanationMs(next.events.at(-1)!.type);
		if (next.phase === "finished") {
			record.deadline = null;
		} else if (next.turn !== previousTurn || actionType === "PLAY" || actionType === "TIMEOUT") {
			record.deadline = deps.now() + pause + TURN_MS;
		} else {
			record.deadline = (record.deadline ?? deps.now() + TURN_MS) + pause;
		}
		record.state = next;
		deps.save(playroomSessionId, record);
		broadcast(playroomSessionId, record);

		if (next.phase === "finished" && next.winnerId) {
			deps.onWin(
				playroomSessionId,
				next.players[0].id === next.winnerId ? "player_one" : "player_two",
				next.winnerId,
			);
		}
	}

	return {
		/** Call with a connection whose seat was verified against its token. */
		join(connection: NineTailsConnection) {
			const seat = connection.seat;
			if (!seat) return;
			const record = deps.load(seat.playroomSessionId) ?? {
				creatorUserId: null,
				invitedUserId: null,
				state: null,
				deadline: null,
			};
			if (seat.role === PlayroomTokenRole.CREATOR) record.creatorUserId = seat.userId;
			if (seat.role === PlayroomTokenRole.INVITED) record.invitedUserId = seat.userId;

			const samePlayers =
				record.state?.players[0].id === record.creatorUserId &&
				record.state?.players[1].id === record.invitedUserId;
			if (!samePlayers) deal(record);

			const paused = record.state?.phase !== "finished" && record.deadline === null;
			if (record.state && paused && seat.role !== PlayroomTokenRole.SPECTATOR) {
				record.deadline = deps.now() + TURN_MS;
			}

			deps.save(seat.playroomSessionId, record);
			broadcast(seat.playroomSessionId, record);
		},

		act(
			connection: NineTailsConnection,
			command: { matchId: string; expectedRevision: number; action: Action },
		) {
			const seat = connection.seat;
			if (!seat || seat.role === PlayroomTokenRole.SPECTATOR) return;
			const record = deps.load(seat.playroomSessionId);
			if (!record?.state) return;

			let next: GameState;
			try {
				if (!PLAYER_ACTIONS.includes(command.action?.type)) {
					throw new Error("That move could not be played.");
				}
				next = applyRoomCommand(
					record.state,
					{ ...command, requestId: "", actorId: seat.userId },
					seat.userId,
				);
			} catch (error) {
				connection.send({
					type: "ninetails-error",
					reason: error instanceof Error ? error.message : "That move could not be played.",
				});
				connection.send(stateMessage(seat.playroomSessionId, record, seat));
				return;
			}
			commit(seat.playroomSessionId, record, next, command.action.type);
		},

		rematch(connection: NineTailsConnection, matchId: string) {
			const seat = connection.seat;
			if (!seat || seat.role === PlayroomTokenRole.SPECTATOR) return;
			const record = deps.load(seat.playroomSessionId);
			if (record?.state?.id !== matchId || record.state.phase !== "finished") return;
			deal(record);
			deps.save(seat.playroomSessionId, record);
			broadcast(seat.playroomSessionId, record);
		},

		handleTimeouts() {
			for (const playroomSessionId of deps.sessionIds()) {
				const record = deps.load(playroomSessionId);
				if (!record?.state || record.deadline === null || record.deadline > deps.now()) continue;

				const playerConnected = [...deps.connections()].some(
					({ seat }) =>
						seat?.playroomSessionId === playroomSessionId &&
						seat.role !== PlayroomTokenRole.SPECTATOR,
				);
				if (!playerConnected) {
					record.deadline = null;
					deps.save(playroomSessionId, record);
					continue;
				}

				const current = record.state.players[record.state.turn].id;
				commit(
					playroomSessionId,
					record,
					applyAction(record.state, current, { type: "TIMEOUT" }),
					"TIMEOUT",
				);
			}
		},

		nextDeadline(): number | null {
			const deadlines = deps
				.sessionIds()
				.map((id) => deps.load(id)?.deadline)
				.filter((deadline): deadline is number => typeof deadline === "number");
			return deadlines.length ? Math.min(...deadlines) : null;
		},
	};
}
