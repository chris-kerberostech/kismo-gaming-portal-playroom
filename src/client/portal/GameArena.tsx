import React, { useEffect, useState, type ComponentType } from "react";
import { Button } from "@mantine/core";
import { PlayroomTokenRole } from "../../shared";
import { UserContextProvider } from "../contexts/UserContext";
import { bootstrapOptions, type BootstrapIdentity } from "./bootstrap";
import type {
	PlayerPresence,
	PortalRoomOptions,
	RealtimeConnectionStatus,
} from "./usePortalRoom";

export type GameRoomProps = Omit<PortalRoomOptions, "onGameMessage" | "onRoomOpen"> & {
	isChatOpen: boolean;
	soundOn: boolean;
};

type GameArenaProps = {
	identity: BootstrapIdentity | null;
	title: string;
	soundPreferenceKey: string;
	SoloRoom: ComponentType<GameRoomProps>;
	DuelRoom: ComponentType<GameRoomProps>;
};

const CONNECTION_STATUS_LABELS: Record<RealtimeConnectionStatus, string> = {
	connecting: "Realtime connecting",
	connected: "Realtime connected",
	reconnecting: "Realtime reconnecting",
	disconnected: "Realtime disconnected",
};

function ConnectionStatus({ status }: { status: RealtimeConnectionStatus }) {
	return (
		<span className={`portal-realtime-status status-${status}`} aria-live="polite">
			{CONNECTION_STATUS_LABELS[status]}
		</span>
	);
}

function SoundButton({ soundOn, onToggle }: { soundOn: boolean; onToggle: () => void }) {
	return (
		<button
			type="button"
			className="portal-sound-button"
			onClick={onToggle}
			aria-label={soundOn ? "Mute sounds" : "Unmute sounds"}
			style={{ margin: 0 }}
		>
			{soundOn ? "🔈" : "🔇"}
		</button>
	);
}

function SoloArena({
	identity,
	title,
	SoloRoom,
	onTwoPlayerDetected,
}: GameArenaProps & { onTwoPlayerDetected: () => void }) {
	const [connectionStatus, setConnectionStatus] = useState<RealtimeConnectionStatus>(
		"connecting",
	);
	const [soundOn, setSoundOn] = useState(true);

	return (
		<div className="portal-shell">
			<header className="portal-header">
				<div className="portal-header-copy">
					<h1>{title}</h1>
					<p>Single-player mode against the computer</p>
				</div>
				<div className="portal-header-actions">
					<ConnectionStatus status={connectionStatus} />
					<SoundButton soundOn={soundOn} onToggle={() => setSoundOn((on) => !on)} />
				</div>
			</header>

			<UserContextProvider>
				<SoloRoom
					identity={identity}
					isChatOpen={false}
					soundOn={soundOn}
					onConnectionStatusChange={setConnectionStatus}
					onTwoPlayerDetected={onTwoPlayerDetected}
				/>
			</UserContextProvider>
		</div>
	);
}

function DuelArena({ identity, title, soundPreferenceKey, DuelRoom }: GameArenaProps) {
	const [isChatOpen, setIsChatOpen] = useState(bootstrapOptions.chatOpen);
	const [playerPresence, setPlayerPresence] = useState<PlayerPresence | null>(null);
	const [soundOn, setSoundOn] = useState<boolean>(() => {
		try {
			const storedValue = window.localStorage.getItem(soundPreferenceKey);
			if (storedValue === "false") return false;
			if (storedValue === "true") return true;
		} catch {
			// Keep default sound preference when storage is unavailable.
		}
		return true;
	});
	const [connectionStatus, setConnectionStatus] = useState<RealtimeConnectionStatus>(
		"connecting",
	);
	useEffect(() => {
		try {
			window.localStorage.setItem(soundPreferenceKey, soundOn ? "true" : "false");
		} catch {
			// Ignore persistence failures and keep in-memory preference.
		}
	}, [soundOn, soundPreferenceKey]);

	return (
		<div className="portal-shell">
			<header className="portal-header">
				<div className="portal-header-copy">
					<h1>{title}</h1>
					<p>
						{identity?.role === PlayroomTokenRole.SPECTATOR
							? "Spectator Mode"
							: "User Duel Mode"}
					</p>
				</div>
				<div className="portal-header-actions">
					<ConnectionStatus status={connectionStatus} />
					<Button
						className="portal-chat-toggle"
						onClick={() => setIsChatOpen((open) => !open)}
						radius="xl"
						variant="outline"
						color="teal"
						styles={{
							root: {
								height: "2.25rem",
								margin: 0,
								paddingLeft: "1rem",
								paddingRight: "1rem",
								fontSize: "0.82rem",
								fontWeight: 700,
								letterSpacing: "0.02em",
								textTransform: "none",
							},
							label: {
								display: "flex",
								alignItems: "center",
								justifyContent: "center",
								lineHeight: "1",
							},
						}}
					>
						{isChatOpen ? "Hide Chat" : "Show Chat"}
					</Button>
					<SoundButton soundOn={soundOn} onToggle={() => setSoundOn((on) => !on)} />
				</div>
			</header>

			{playerPresence && connectionStatus === "connected" && (
				<div className="portal-player-presence" aria-live="polite">
					<span className={`portal-realtime-status status-${playerPresence.playerOneConnected ? "connected" : "disconnected"}`}>
						{playerPresence.playerOneName === "Player 1" ? "Player 1" : `Player 1 (${playerPresence.playerOneName})`} {playerPresence.playerOneConnected ? "connected" : "disconnected"}
					</span>
					<span className={`portal-realtime-status status-${playerPresence.playerTwoConnected ? "connected" : "disconnected"}`}>
						{playerPresence.playerTwoName === "Player 2" ? "Player 2" : `Player 2 (${playerPresence.playerTwoName})`} {playerPresence.playerTwoConnected ? "connected" : "disconnected"}
					</span>
				</div>
			)}

			<UserContextProvider>
				<DuelRoom
					identity={identity}
					isChatOpen={isChatOpen}
					soundOn={soundOn}
					onConnectionStatusChange={setConnectionStatus}
					onPlayerPresenceChange={setPlayerPresence}
				/>
			</UserContextProvider>
		</div>
	);
}

/** Starts in single-player and switches to the duel view once both player slots are filled. */
export function GameArena(props: GameArenaProps) {
	const [hasTwoPlayers, setHasTwoPlayers] = useState(false);

	if (hasTwoPlayers) {
		return <DuelArena {...props} />;
	}

	return <SoloArena {...props} onTwoPlayerDetected={() => setHasTwoPlayers(true)} />;
}
