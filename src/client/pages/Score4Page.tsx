import React, { useCallback, useState } from "react";
import type { Message, Score4TwoPlayerSlot, Score4TwoPlayerState } from "../../shared";
import { useUserContext } from "../contexts/UserContext";
// @ts-expect-error - JSX game module is intentionally imported from transferred game sources.
import Score4SinglePlayer from "../games/Score4SinglePlayer";
import Score4TwoPlayer from "../games/Score4TwoPlayer";
import type { BootstrapIdentity } from "../portal/bootstrap";
import { GameArena, type GameRoomProps } from "../portal/GameArena";
import { PortalStage } from "../portal/PortalStage";
import { usePortalRoom } from "../portal/usePortalRoom";

const GAME_AREA_LABEL = "Score4 game area";

function Score4SoloRoom({ isChatOpen, soundOn, ...roomOptions }: GameRoomProps) {
	const portalRoom = usePortalRoom(roomOptions);
	const { publish } = portalRoom;
	const { identity } = roomOptions;
	const { getUserProfileById } = useUserContext();
	const myProfile = identity ? getUserProfileById(identity.userId) : null;

	const publishUserGamingScoreChange = useCallback(
		(delta: number) => {
			if (!Number.isInteger(delta)) return;
			publish({ type: "user-gamingscore-update", delta });
		},
		[publish],
	);

	return (
		<PortalStage portalRoom={portalRoom} isChatOpen={isChatOpen} gameLabel={GAME_AREA_LABEL}>
			<Score4SinglePlayer
				initialSparks={myProfile?.score ?? 0}
				initialGamingScore={myProfile?.gamingscore ?? 0}
				onUserGamingScoreChange={publishUserGamingScoreChange}
				soundOn={soundOn}
			/>
		</PortalStage>
	);
}

function Score4DuelRoom({ isChatOpen, soundOn, ...roomOptions }: GameRoomProps) {
	const { identity } = roomOptions;
	const [twoPlayerState, setTwoPlayerState] = useState<Score4TwoPlayerState | null>(null);
	const portalRoom = usePortalRoom({
		...roomOptions,
		onGameMessage: (message: Message) => {
			if (message.type !== "score4-two-player-state") return;
			if (!identity || message.playroomSessionId !== identity.playroomSessionId) return;
			setTwoPlayerState(message.state);
		},
	});
	const { publish } = portalRoom;
	const { session, getUserProfileById } = useUserContext();

	const publishTwoPlayerState = useCallback(
		(nextState: Score4TwoPlayerState) => {
			if (!identity) return;
			publish({
				type: "score4-two-player-state",
				playroomSessionId: identity.playroomSessionId,
				state: nextState,
			});
		},
		[identity, publish],
	);

	const publishTwoPlayerSessionWinner = useCallback(
		(winner: Score4TwoPlayerSlot) => {
			if (!identity) return;
			publish({
				type: "score4-two-player-session-score-update",
				playroomSessionId: identity.playroomSessionId,
				winner,
			});
		},
		[identity, publish],
	);

	return (
		<PortalStage portalRoom={portalRoom} isChatOpen={isChatOpen} gameLabel={GAME_AREA_LABEL}>
			<Score4TwoPlayer
				identity={identity}
				session={session}
				getUserProfileById={getUserProfileById}
				remoteState={twoPlayerState}
				onPublishState={publishTwoPlayerState}
				onSessionWinner={publishTwoPlayerSessionWinner}
				soundOn={soundOn}
			/>
		</PortalStage>
	);
}

export default function Score4Page({ identity }: { identity: BootstrapIdentity | null }) {
	return (
		<GameArena
			identity={identity}
			title="Score4 - Arena"
			soundPreferenceKey="score4-two-player-sound-on"
			SoloRoom={Score4SoloRoom}
			DuelRoom={Score4DuelRoom}
		/>
	);
}
