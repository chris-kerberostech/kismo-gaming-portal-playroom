import { canonicalGameStatUserId, parseGameStatEvent, type GameStatEvent } from "./game-stat-events";

type StatOutboxRow = {
	sequence: number;
	event_key: string;
	match_id: string;
	payload: string;
	attempts: number;
};

const RETRY_BASE_MS = 1_000;
const RETRY_MAX_MS = 5 * 60_000;

function eventKey(event: GameStatEvent): string {
	if (event.type === "join") {
		return `${event.matchId}:join:${canonicalGameStatUserId(event.userId)}`;
	}
	const phase = event.type === "finish" || event.type === "abandon" ? "terminal" : event.type;
	return `${event.matchId}:${phase}`;
}

function eventPayload(event: GameStatEvent): string {
	return JSON.stringify(Object.fromEntries(Object.entries(event).sort(([a], [b]) => a.localeCompare(b))));
}

export function initializeGameStatOutbox(sql: SqlStorage): void {
	sql.exec(`CREATE TABLE IF NOT EXISTS game_stat_outbox (
		sequence INTEGER PRIMARY KEY AUTOINCREMENT,
		event_key TEXT NOT NULL UNIQUE,
		match_id TEXT NOT NULL,
		payload TEXT NOT NULL,
		attempts INTEGER NOT NULL DEFAULT 0,
		retry_at INTEGER NOT NULL
	)`);
	sql.exec(`CREATE INDEX IF NOT EXISTS game_stat_outbox_match_sequence
		ON game_stat_outbox (match_id, sequence)`);
}

/** Call inside the same storage transaction as the authoritative game state update. */
export function enqueueGameStatEvent(sql: SqlStorage, event: GameStatEvent, now: number): void {
	const normalized = parseGameStatEvent(JSON.stringify(event));
	const key = eventKey(normalized);
	const payload = eventPayload(normalized);
	sql.exec(
		`INSERT INTO game_stat_outbox (event_key, match_id, payload, retry_at)
		 VALUES (?, ?, ?, ?) ON CONFLICT(event_key) DO NOTHING`,
		key, normalized.matchId, payload, now,
	);
	const existing = sql.exec<{ payload: string }>(
		"SELECT payload FROM game_stat_outbox WHERE event_key = ?", key,
	).toArray()[0];
	if (!existing || existing.payload !== payload) {
		throw new Error(`Conflicting game statistics event ${key}`);
	}
}

export function nextGameStatOutboxDeadline(sql: SqlStorage): number | null {
	const row = sql.exec<{ retry_at: number | null }>(`
		SELECT MIN(event.retry_at) AS retry_at
		FROM game_stat_outbox AS event
		WHERE NOT EXISTS (
			SELECT 1 FROM game_stat_outbox AS previous
			WHERE previous.match_id = event.match_id AND previous.sequence < event.sequence
		)
	`).toArray()[0];
	return row?.retry_at ?? null;
}

export async function flushGameStatOutbox(
	sql: SqlStorage,
	write: (event: GameStatEvent) => Promise<void>,
	now: () => number,
	logFailure: (eventKey: string, error: unknown) => void,
	limit = 50,
): Promise<void> {
	for (let processed = 0; processed < limit; processed += 1) {
		const row = sql.exec<StatOutboxRow>(`
			SELECT event.sequence, event.event_key, event.match_id, event.payload, event.attempts
			FROM game_stat_outbox AS event
			WHERE event.retry_at <= ? AND NOT EXISTS (
				SELECT 1 FROM game_stat_outbox AS previous
				WHERE previous.match_id = event.match_id AND previous.sequence < event.sequence
			)
			ORDER BY event.sequence LIMIT 1
		`, now()).toArray()[0];
		if (!row) return;
		try {
			await write(parseGameStatEvent(row.payload));
			sql.exec("DELETE FROM game_stat_outbox WHERE sequence = ?", row.sequence);
		} catch (error) {
			logFailure(row.event_key, error);
			const delay = Math.min(RETRY_BASE_MS * 2 ** Math.min(row.attempts, 9), RETRY_MAX_MS);
			sql.exec(
				"UPDATE game_stat_outbox SET attempts = attempts + 1, retry_at = ? WHERE sequence = ?",
				now() + delay, row.sequence,
			);
		}
	}
}
