import type { GameStatEvent } from "./game-stat-events";
import type { Score4Record } from "../shared";

export function score4StatEvents(
	previous: Score4Record | null,
	next: Score4Record,
	now: number,
): GameStatEvent[] {
	const at = new Date(now).toISOString();
	const matchId = next.game.id;
	const events: GameStatEvent[] = [];
	if (previous && previous.game.id === matchId) {
		if (previous.playroomSessionId !== next.playroomSessionId || previous.mode !== next.mode ||
			(previous.playerOneUserId && previous.playerOneUserId !== next.playerOneUserId) ||
			(previous.playerTwoUserId && previous.playerTwoUserId !== next.playerTwoUserId)) {
			throw new Error("Cannot change an existing Score4 match's identity or participants");
		}
		if (previous.abandonedAt && (!next.abandonedAt || next.game.status !== previous.game.status)) {
			throw new Error("Cannot resume an abandoned Score4 match");
		}
	}
	if (next.game.status !== "playing" && !next.startedAt) {
		throw new Error("Cannot finish an unstarted Score4 match");
	}
	if (!previous || previous.game.id !== matchId) {
		if (previous && !previous.abandonedAt && previous.game.status === "playing") {
			events.push({ type: "abandon", matchId: previous.game.id, finishedAt: at });
		}
		events.push({
			type: "create", matchId, gameName: "score4", mode: next.mode,
			playroomSessionKey: next.playroomSessionId, createdAt: at,
		});
	}
	const old = previous?.game.id === matchId ? previous : null;
	for (const [userId, oldUserId] of [
		[next.playerOneUserId, old?.playerOneUserId],
		[next.playerTwoUserId, old?.playerTwoUserId],
	]) {
		if (userId && !oldUserId) events.push({ type: "join", matchId, userId, joinedAt: at });
	}
	if (next.startedAt && !old?.startedAt) {
		events.push({ type: "start", matchId, startedAt: next.startedAt });
	}
	if (old && next.abandonedAt && !old.abandonedAt) {
		events.push({ type: "abandon", matchId, finishedAt: next.abandonedAt });
	} else if (old && old.game.status === "playing" && next.game.status !== "playing") {
		const winnerUserId = next.game.winner === "player_one" ? next.playerOneUserId : next.playerTwoUserId;
		if (next.game.status === "won" && !winnerUserId &&
			(next.mode !== "solo" || next.game.winner !== "player_two")) {
			throw new Error("Score4 winner is not a participant");
		}
		events.push(next.game.status === "draw"
			? { type: "finish", matchId, finishedAt: at, finishKind: "draw", winnerUserId: null }
			: winnerUserId
				? { type: "finish", matchId, finishedAt: at, finishKind: "human_win", winnerUserId }
				: { type: "finish", matchId, finishedAt: at, finishKind: "bot_win", winnerUserId: null });
	}
	return events;
}
