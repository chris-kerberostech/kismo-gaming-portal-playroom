import { enqueueGameStatEvent, initializeGameStatOutbox } from "./game-stat-outbox";
import { score4StatEvents } from "./score4-stat-events";
import type { Score4Record } from "../shared";

export function initializeScore4StatStorage(sql: SqlStorage): void {
	initializeGameStatOutbox(sql);
	sql.exec(`CREATE TABLE IF NOT EXISTS score4_sessions (
		session_key TEXT PRIMARY KEY,
		record_json TEXT NOT NULL
	)`);
	sql.exec(`CREATE TABLE IF NOT EXISTS score4_stat_tracked_matches (
		match_id TEXT PRIMARY KEY
	)`);
}

/** Call inside the same transaction as the authoritative state update. */
export function saveScore4RecordWithStats(
	sql: SqlStorage,
	key: string,
	record: Score4Record,
	now: number,
): void {
	const old = sql.exec<{ record_json: string }>(
		"SELECT record_json FROM score4_sessions WHERE session_key = ?", key,
	).toArray()[0];
	const previous = old ? JSON.parse(old.record_json) as Score4Record : null;
	for (const event of score4StatEvents(previous, record, now)) {
		if (event.type === "create") {
			enqueueGameStatEvent(sql, event, now);
			sql.exec("INSERT INTO score4_stat_tracked_matches (match_id) VALUES (?)", event.matchId);
			continue;
		}
		const tracked = sql.exec<{ match_id: string }>(
			"SELECT match_id FROM score4_stat_tracked_matches WHERE match_id = ?", event.matchId,
		).toArray()[0];
		if (!tracked) continue;
		enqueueGameStatEvent(sql, event, now);
		if (event.type === "finish" || event.type === "abandon") {
			sql.exec("DELETE FROM score4_stat_tracked_matches WHERE match_id = ?", event.matchId);
		}
	}
	sql.exec(
		`INSERT INTO score4_sessions (session_key, record_json) VALUES (?, ?)
		 ON CONFLICT (session_key) DO UPDATE SET record_json = excluded.record_json`,
		key, JSON.stringify(record),
	);
}
