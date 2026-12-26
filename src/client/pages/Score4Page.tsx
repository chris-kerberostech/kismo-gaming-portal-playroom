import React, { useCallback, useState } from "react";
import type { Message, Score4Mode, Score4Record, Score4TwoPlayerSlot } from "../../shared";
import { useUserContext } from "../contexts/UserContext";
// @ts-expect-error - JSX game module is intentionally imported from transferred game sources.
import Score4SinglePlayer from "../games/Score4SinglePlayer";
import Score4TwoPlayer from "../games/Score4TwoPlayer";
import { bootstrapOptions, type BootstrapIdentity } from "../portal/bootstrap";
import { GameArena, type GameRoomProps } from "../portal/GameArena";
import { PortalStage } from "../portal/PortalStage";
import { usePortalRoom } from "../portal/usePortalRoom";

const GAME_AREA_LABEL = "Score4 game area";

function useScore4Room(roomOptions: Omit<GameRoomProps, "isChatOpen" | "soundOn">, mode: Score4Mode) {
	const [record, setRecord] = useState<Score4Record | null>(null);
	const [error, setError] = useState("");
	const portalRoom = usePortalRoom({
		...roomOptions,
		onRoomOpen: (send) => {
			setError("");
			send({ type: "score4-join", token: bootstrapOptions.token, spectatorId: bootstrapOptions.spectatorId, mode });
		},
		onGameMessage: (message: Message) => {
			if (message.type === "score4-error") {
				setError(message.reason);
			} else if (message.type === "score4-state" && message.record.mode === mode &&
				message.record.playroomSessionId === roomOptions.identity?.playroomSessionId) {
				setRecord(message.record);
			}
		},
	});
	const { publish } = portalRoom;
	const move = useCallback((matchId: string, revision: number, column: number) => {
		setError("");
		publish({ type: "score4-move", mode, matchId, revision, column });
	}, [mode, publish]);
	const rematch = useCallback((matchId: string) => {
		setError("");
		publish({ type: "score4-rematch", mode, matchId });
	}, [mode, publish]);
	return { portalRoom, record, error, move, rematch };
}

function Score4SoloRoom({ isChatOpen, soundOn, ...roomOptions }: GameRoomProps) {
	const { portalRoom, record, error, move, rematch } = useScore4Room(roomOptions, "solo");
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
			{error && <div role="alert">{error}</div>}
			<Score4SinglePlayer
				record={record}
				onMove={move}
				onRematch={rematch}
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
	const { portalRoom, record, error, move, rematch } = useScore4Room(roomOptions, "duel");
	const { publish } = portalRoom;
	const { session, getUserProfileById } = useUserContext();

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
			{error && <div role="alert">{error}</div>}
			<Score4TwoPlayer
				identity={identity}
				session={session}
				getUserProfileById={getUserProfileById}
				record={record}
				onMove={move}
				onRematch={rematch}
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
