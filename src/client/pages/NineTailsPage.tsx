import React, { useCallback, useState } from "react";
import type { Action } from "../../ninetails/game";
import { PlayroomTokenRole, type Message } from "../../shared";
import { useUserContext } from "../contexts/UserContext";
import { NineTailsDuelGame, type NineTailsSnapshot } from "../games/ninetails/DuelGame";
import { NineTailsSoloGame } from "../games/ninetails/SoloGame";
import { NineTailsSurface } from "../games/ninetails/Surface";
import { bootstrapOptions, type BootstrapIdentity } from "../portal/bootstrap";
import { GameArena, type GameRoomProps } from "../portal/GameArena";
import { PortalStage } from "../portal/PortalStage";
import { usePortalRoom } from "../portal/usePortalRoom";

const GAME_AREA_LABEL = "9 Tails game area";

function NineTailsSoloRoom({ isChatOpen, soundOn, ...roomOptions }: GameRoomProps) {
	const [snapshot, setSnapshot] = useState<NineTailsSnapshot | null>(null);
	const [serverError, setServerError] = useState("");
	const portalRoom = usePortalRoom({
		...roomOptions,
		onRoomOpen: (send) => {
			setServerError("");
			send({ type: "ninetails-solo-join", token: bootstrapOptions.token, spectatorId: bootstrapOptions.spectatorId });
		},
		onGameMessage: (message: Message) => {
			if (message.type === "ninetails-error") {
				setServerError(message.reason);
			} else if (message.type === "ninetails-state" &&
				message.playroomSessionId === roomOptions.identity?.playroomSessionId) {
				setSnapshot({ viewerId: message.viewerId, view: message.view, remainingMs: message.remainingMs });
			}
		},
	});
	const { publish } = portalRoom;

	const awardWin = useCallback(
		() => publish({ type: "user-gamingscore-update", delta: 1 }),
		[publish],
	);
	const sendAction = useCallback((matchId: string, expectedRevision: number, action: Action) => {
		setServerError("");
		publish({ type: "ninetails-solo-action", matchId, expectedRevision, action });
	}, [publish]);
	const sendRematch = useCallback((matchId: string) => {
		setServerError("");
		publish({ type: "ninetails-solo-rematch", matchId });
	}, [publish]);

	return (
		<PortalStage portalRoom={portalRoom} isChatOpen={isChatOpen} gameLabel={GAME_AREA_LABEL}>
			<NineTailsSurface soundOn={soundOn}>
				<NineTailsSoloGame
					snapshot={snapshot}
					serverError={serverError}
					onAction={sendAction}
					onRematch={sendRematch}
					onWin={awardWin}
				/>
			</NineTailsSurface>
		</PortalStage>
	);
}

function NineTailsDuelRoom({ isChatOpen, soundOn, ...roomOptions }: GameRoomProps) {
	const { identity } = roomOptions;
	const [snapshot, setSnapshot] = useState<NineTailsSnapshot | null>(null);
	const [serverError, setServerError] = useState("");
	const portalRoom = usePortalRoom({
		...roomOptions,
		onRoomOpen: (send) => {
			setServerError("");
			send({
				type: "ninetails-join",
				token: bootstrapOptions.token,
				spectatorId: bootstrapOptions.spectatorId,
			});
		},
		onGameMessage: (message: Message) => {
			if (message.type === "ninetails-error") {
				setServerError(message.reason);
				return;
			}
			if (message.type !== "ninetails-state") return;
			if (!identity || message.playroomSessionId !== identity.playroomSessionId) return;
			// A rejection is followed by the unchanged state, so only a new move clears it.
			if (
				message.view?.id !== snapshot?.view?.id ||
				message.view?.revision !== snapshot?.view?.revision
			) {
				setServerError("");
			}
			setSnapshot({
				viewerId: message.viewerId,
				view: message.view,
				remainingMs: message.remainingMs,
			});
		},
	});
	const { publish } = portalRoom;
	const { session } = useUserContext();

	const sendAction = useCallback(
		(matchId: string, expectedRevision: number, action: Action) => {
			publish({ type: "ninetails-action", matchId, expectedRevision, action });
		},
		[publish],
	);
	const sendRematch = useCallback(
		(matchId: string) => publish({ type: "ninetails-rematch", matchId }),
		[publish],
	);

	return (
		<PortalStage portalRoom={portalRoom} isChatOpen={isChatOpen} gameLabel={GAME_AREA_LABEL}>
			<NineTailsSurface soundOn={soundOn}>
				<NineTailsDuelGame
					snapshot={snapshot}
					serverError={serverError}
					spectator={identity?.role === PlayroomTokenRole.SPECTATOR}
					session={session}
					onAction={sendAction}
					onRematch={sendRematch}
				/>
			</NineTailsSurface>
		</PortalStage>
	);
}

export default function NineTailsPage({ identity }: { identity: BootstrapIdentity | null }) {
	return (
		<GameArena
			identity={identity}
			title="9 Tails"
			soundPreferenceKey="ninetails-sound-on"
			SoloRoom={NineTailsSoloRoom}
			DuelRoom={NineTailsDuelRoom}
		/>
	);
}
