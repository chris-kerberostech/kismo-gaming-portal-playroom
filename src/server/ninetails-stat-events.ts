import type { GameStatEvent } from "./game-stat-events";
import type { NineTailsRecord } from "./ninetails-host";

export function nineTailsStatEvents(
	playroomSessionKey: string,
	previous: NineTailsRecord | null,
	next: NineTailsRecord,
	previousStartedAt: number | null,
	now: number,
): GameStatEvent[] {
	const oldMatch = previous?.state;
	const match = next.state;
	const timestamp = new Date(Math.max(now, previousStartedAt ?? now)).toISOString();
	const events: GameStatEvent[] = [];

	if (oldMatch && oldMatch.id !== match?.id && previousStartedAt !== null && oldMatch.phase !== "finished") {
		events.push({ type: "abandon", matchId: oldMatch.id, finishedAt: timestamp });
	}
	if (!match) return events;
	if (oldMatch?.id !== match.id && match.phase !== "finished") {
		events.push({
			type: "create", matchId: match.id, gameName: "ninetails", mode: "duel",
			playroomSessionKey, createdAt: timestamp,
		});
		for (const player of match.players) {
			if (!player.bot) events.push({ type: "join", matchId: match.id, userId: player.id, joinedAt: timestamp });
		}
		events.push({ type: "start", matchId: match.id, startedAt: timestamp });
	}
	if (oldMatch?.id === match.id && previousStartedAt !== null &&
		match.phase === "finished" && oldMatch.phase !== "finished") {
		if (!match.winnerId || !match.players.some((player) => player.id === match.winnerId && !player.bot)) {
			throw new Error("Nine Tails duel finished without a participant winner");
		}
		events.push({
			type: "finish", matchId: match.id, finishedAt: timestamp,
			finishKind: "human_win", winnerUserId: match.winnerId,
		});
	}
	return events;
}
