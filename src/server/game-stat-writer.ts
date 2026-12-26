import { QueryFetchPolicy } from "firebase/data-connect";
import {
	abandonGameMatch,
	createGameMatch,
	ensureGameCatalogEntry,
	finishGameMatch,
	getGameMatchTrackingState,
	recordGameMatchPlayer,
	startGameMatch,
} from "@kismoportal-dataconnect/generated";
import { getGameStatsDataConnect, type FirebaseEnv } from "./firebase";
import { canonicalGameStatUserId, gameStatEventWasApplied, type GameStatEvent } from "./game-stat-events";

const GAME_TITLES = { score4: "Score4", ninetails: "Nine Tails" } as const;

export async function writeGameStatEvent(event: GameStatEvent, env: FirebaseEnv): Promise<void> {
	const dc = await getGameStatsDataConnect(env);
	if (event.type === "create") {
		const catalog = await ensureGameCatalogEntry(dc, {
			gameName: event.gameName,
			gameTitle: GAME_TITLES[event.gameName],
		});
		if (!catalog.data?.entry) throw new Error(`Could not register game ${event.gameName}`);
		const result = await createGameMatch(dc, {
			id: event.matchId,
			gameName: event.gameName,
			mode: event.mode,
			playroomSessionKey: event.playroomSessionKey,
			createdAt: event.createdAt,
		});
		if (!result.data?.match) throw new Error(`Could not create game match ${event.matchId}`);
		return;
	}

	let affected: number | null | undefined;
	switch (event.type) {
		case "join":
			affected = (await recordGameMatchPlayer(dc, {
				matchId: event.matchId,
				userId: canonicalGameStatUserId(event.userId),
				joinedAt: event.joinedAt,
			})).data?._execute;
			break;
		case "start":
			affected = (await startGameMatch(dc, {
				matchId: event.matchId,
				startedAt: event.startedAt,
			})).data?._execute;
			break;
		case "finish":
			affected = (await finishGameMatch(dc, {
				matchId: event.matchId,
				finishedAt: event.finishedAt,
				finishKind: event.finishKind,
				winnerUserId: event.winnerUserId ? canonicalGameStatUserId(event.winnerUserId) : null,
			})).data?._execute;
			break;
		case "abandon":
			affected = (await abandonGameMatch(dc, {
				matchId: event.matchId,
				finishedAt: event.finishedAt,
			})).data?._execute;
			break;
	}
	if (affected === 1) return;
	if (affected !== 0) throw new Error(`Invalid ${event.type} result for game match ${event.matchId}`);

	const result = await getGameMatchTrackingState(dc, { id: event.matchId }, {
		fetchPolicy: QueryFetchPolicy.SERVER_ONLY,
	});
	if (!gameStatEventWasApplied(event, result.data?.gameMatch)) {
		throw new Error(`Game match ${event.matchId} rejected ${event.type} event`);
	}
}
