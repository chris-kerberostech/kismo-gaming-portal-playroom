import type { GetGameMatchTrackingStateData } from "@kismoportal-dataconnect/generated";

type GameMatchEvent = { matchId: string };

export type GameStatEvent =
	| (GameMatchEvent & {
			type: "create";
			gameName: "score4" | "ninetails";
			mode: "solo" | "duel";
			playroomSessionKey: string;
			createdAt: string;
	  })
	| (GameMatchEvent & { type: "join"; userId: string; joinedAt: string })
	| (GameMatchEvent & { type: "start"; startedAt: string })
	| (GameMatchEvent & { type: "finish"; finishedAt: string } & (
			| { finishKind: "human_win"; winnerUserId: string }
			| { finishKind: "draw" | "bot_win"; winnerUserId: null }
	  ))
	| (GameMatchEvent & { type: "abandon"; finishedAt: string });

type MatchState = NonNullable<GetGameMatchTrackingStateData["gameMatch"]>;

function canonicalGameStatId(value: string, kind: "user" | "match"): string {
	const compact = value.trim().replace(/-/g, "").toLowerCase();
	if (!/^[0-9a-f]{32}$/.test(compact)) {
		throw new Error(`Invalid game statistics ${kind} ID`);
	}
	return `${compact.slice(0, 8)}-${compact.slice(8, 12)}-${compact.slice(12, 16)}-${compact.slice(16, 20)}-${compact.slice(20)}`;
}

export function canonicalGameStatUserId(value: string): string {
	return canonicalGameStatId(value, "user");
}

export function parseGameStatEvent(payload: string): GameStatEvent {
	const value: unknown = JSON.parse(payload);
	if (!value || typeof value !== "object" || Array.isArray(value)) {
		throw new Error("Invalid game statistics event");
	}
	const event: Record<string, unknown> = Object.fromEntries(Object.entries(value));
	if (typeof event.matchId !== "string" ||
		!/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(event.matchId)) {
		throw new Error("Invalid game statistics match ID");
	}
	const matchId = event.matchId.toLowerCase();
	const time = (field: string): string => {
		const timestamp: unknown = event[field];
		if (typeof timestamp !== "string" || !Number.isFinite(Date.parse(timestamp))) {
			throw new Error(`Invalid game statistics ${field}`);
		}
		return new Date(timestamp).toISOString();
	};
	switch (event.type) {
		case "create":
			if ((event.gameName !== "score4" && event.gameName !== "ninetails") ||
				(event.mode !== "solo" && event.mode !== "duel") ||
				typeof event.playroomSessionKey !== "string" || !event.playroomSessionKey.trim()) break;
			return {
				type: "create", matchId, gameName: event.gameName, mode: event.mode,
				playroomSessionKey: event.playroomSessionKey, createdAt: time("createdAt"),
			};
		case "join":
			if (typeof event.userId !== "string") break;
			return { type: "join", matchId, userId: canonicalGameStatUserId(event.userId), joinedAt: time("joinedAt") };
		case "start":
			return { type: "start", matchId, startedAt: time("startedAt") };
		case "finish":
			if (event.finishKind === "human_win" && typeof event.winnerUserId === "string") {
				return {
					type: "finish", matchId, finishedAt: time("finishedAt"), finishKind: "human_win",
					winnerUserId: canonicalGameStatUserId(event.winnerUserId),
				};
			}
			if ((event.finishKind === "draw" || event.finishKind === "bot_win") && event.winnerUserId === null) {
				return { type: "finish", matchId, finishedAt: time("finishedAt"), finishKind: event.finishKind, winnerUserId: null };
			}
			break;
		case "abandon":
			return { type: "abandon", matchId, finishedAt: time("finishedAt") };
	}
	throw new Error("Invalid game statistics event");
}

function sameTime(left: string | null | undefined, right: string): boolean {
	if (!left) return false;
	const leftTime = Date.parse(left);
	const rightTime = Date.parse(right);
	return Number.isFinite(leftTime) && Number.isFinite(rightTime) && leftTime === rightTime;
}

export function gameStatEventWasApplied(event: GameStatEvent, match: MatchState | null | undefined): boolean {
	if (!match || canonicalGameStatId(match.id, "match") !== canonicalGameStatId(event.matchId, "match")) return false;
	switch (event.type) {
		case "create":
			return match.game.gameName === event.gameName &&
				match.mode === event.mode &&
				match.playroomSessionKey === event.playroomSessionKey &&
				sameTime(match.createdAt, event.createdAt);
		case "join":
			return match.gameMatchPlayers_on_gameMatch.some((player) =>
				canonicalGameStatUserId(player.userId) === canonicalGameStatUserId(event.userId) &&
				sameTime(player.joinedAt, event.joinedAt));
		case "start":
			return sameTime(match.startedAt, event.startedAt);
		case "finish":
			return match.status === "finished" &&
				match.finishKind === event.finishKind &&
				(match.winnerUserId ? canonicalGameStatUserId(match.winnerUserId) : null) ===
					(event.winnerUserId ? canonicalGameStatUserId(event.winnerUserId) : null) &&
				sameTime(match.finishedAt, event.finishedAt);
		case "abandon":
			return match.status === "abandoned" && sameTime(match.finishedAt, event.finishedAt);
	}
}
