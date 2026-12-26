import { enqueueGameStatEvent, initializeGameStatOutbox } from "./game-stat-outbox";
import type { GameStatEvent } from "./game-stat-events";
import type { NineTailsSoloRecord } from "./ninetails-solo-host";

export function initializeNineTailsSoloStatStorage(sql: SqlStorage): void {
	initializeGameStatOutbox(sql);
	sql.exec(`CREATE TABLE IF NOT EXISTS ninetails_solo_sessions (
		session_key TEXT PRIMARY KEY,
		record_json TEXT NOT NULL
	)`);
	sql.exec(`CREATE TABLE IF NOT EXISTS ninetails_solo_stat_tracked_matches (
		match_id TEXT PRIMARY KEY,
		started_at INTEGER NOT NULL
	)`);
}

export function saveNineTailsSoloWithStats(
	sql: SqlStorage,
	key: string,
	next: NineTailsSoloRecord,
	now: number,
): void {
	const old = sql.exec<{ record_json: string }>(
		"SELECT record_json FROM ninetails_solo_sessions WHERE session_key = ?", key,
	).toArray()[0];
	const previous = old ? JSON.parse(old.record_json) as NineTailsSoloRecord : null;
	const previousMatch = previous?.state;
	const tracked = previousMatch ? sql.exec<{ started_at: number }>(
		"SELECT started_at FROM ninetails_solo_stat_tracked_matches WHERE match_id = ?", previousMatch.id,
	).toArray()[0] : undefined;
	const at = new Date(Math.max(now, tracked?.started_at ?? now)).toISOString();
	const events: GameStatEvent[] = [];
	if (previous && previousMatch && previousMatch.id !== next.state.id && tracked &&
		previous.abandonedAt === null && previousMatch.phase !== "finished") {
		events.push({ type: "abandon", matchId: previousMatch.id, finishedAt: at });
	}
	if (!previousMatch || previousMatch.id !== next.state.id) {
		events.push(
			{ type: "create", matchId: next.state.id, gameName: "ninetails", mode: "solo", playroomSessionKey: next.playroomSessionId, createdAt: at },
			{ type: "join", matchId: next.state.id, userId: next.userId, joinedAt: at },
			{ type: "start", matchId: next.state.id, startedAt: at },
		);
	}
	if (previous && previousMatch?.id === next.state.id && tracked) {
		if (previous.abandonedAt === null && next.abandonedAt !== null) {
			events.push({ type: "abandon", matchId: next.state.id, finishedAt: at });
		} else if (previousMatch.phase !== "finished" && next.state.phase === "finished") {
			const winner = next.state.players.find((player) => player.id === next.state.winnerId);
			if (!winner || (!winner.bot && winner.id !== next.userId)) throw new Error("Invalid Nine Tails solo winner");
			events.push(winner.bot
				? { type: "finish", matchId: next.state.id, finishedAt: at, finishKind: "bot_win", winnerUserId: null }
				: { type: "finish", matchId: next.state.id, finishedAt: at, finishKind: "human_win", winnerUserId: next.userId });
		}
	}
	for (const event of events) {
		enqueueGameStatEvent(sql, event, now);
		if (event.type === "create") {
			sql.exec("INSERT INTO ninetails_solo_stat_tracked_matches (match_id, started_at) VALUES (?, ?)",
				event.matchId, Date.parse(event.createdAt));
		} else if (event.type === "finish" || event.type === "abandon") {
			sql.exec("DELETE FROM ninetails_solo_stat_tracked_matches WHERE match_id = ?", event.matchId);
		}
	}
	sql.exec(
		`INSERT INTO ninetails_solo_sessions (session_key, record_json) VALUES (?, ?)
		 ON CONFLICT (session_key) DO UPDATE SET record_json = excluded.record_json`,
		key, JSON.stringify(next),
	);
}
