import { enqueueGameStatEvent, initializeGameStatOutbox } from "./game-stat-outbox";
import { nineTailsStatEvents } from "./ninetails-stat-events";
import type { NineTailsRecord } from "./ninetails-host";

export function initializeNineTailsStatStorage(sql: SqlStorage): void {
	initializeGameStatOutbox(sql);
	sql.exec(`CREATE TABLE IF NOT EXISTS game_stat_tracked_matches (
		match_id TEXT PRIMARY KEY,
		started_at INTEGER NOT NULL
	)`);
}

/** Call inside a Durable Object storage transaction. */
export function saveNineTailsRecordWithStats(
	sql: SqlStorage,
	playroomSessionId: string,
	record: NineTailsRecord,
	now: number,
): void {
	const oldRow = sql.exec<{ record_json: string }>(
		"SELECT record_json FROM ninetails_sessions WHERE playroom_session_id = ?",
		playroomSessionId,
	).toArray()[0];
	const previous = oldRow ? JSON.parse(oldRow.record_json) as NineTailsRecord : null;
	const previousId = previous?.state?.id;
	const tracked = previousId
		? sql.exec<{ started_at: number }>(
			"SELECT started_at FROM game_stat_tracked_matches WHERE match_id = ?", previousId,
		).toArray()[0]
		: undefined;
	const events = nineTailsStatEvents(playroomSessionId, previous, record, tracked?.started_at ?? null, now);
	for (const event of events) {
		enqueueGameStatEvent(sql, event, now);
		if (event.type === "create") {
			sql.exec(
				"INSERT INTO game_stat_tracked_matches (match_id, started_at) VALUES (?, ?)",
				event.matchId, Date.parse(event.createdAt),
			);
		} else if (event.type === "finish" || event.type === "abandon") {
			sql.exec("DELETE FROM game_stat_tracked_matches WHERE match_id = ?", event.matchId);
		}
	}
	sql.exec(
		`INSERT INTO ninetails_sessions (playroom_session_id, record_json) VALUES (?, ?)
		 ON CONFLICT (playroom_session_id) DO UPDATE SET record_json = excluded.record_json`,
		playroomSessionId, JSON.stringify(record),
	);
}
