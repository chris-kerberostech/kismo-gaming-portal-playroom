import React, { useEffect, useState } from "react";
import { TURN_SECONDS, type Action, type GameView } from "../../../ninetails/game";
import { explanationMs } from "../../../ninetails/pacing";
import type { PlayroomUsersSessionInfo } from "../../../shared";
import { PlayingCard } from "./cards";
import { Modal, NineTailsTable } from "./Table";

export type NineTailsSnapshot = {
	viewerId: string | null;
	view: GameView | null;
	remainingMs: number;
};

/** Two-player match or spectator view. Renders what the server sends and returns moves to it. */
export function NineTailsDuelGame({
	snapshot,
	serverError,
	spectator,
	session,
	onAction,
	onRematch,
}: {
	snapshot: NineTailsSnapshot | null;
	serverError: string;
	spectator: boolean;
	session: PlayroomUsersSessionInfo | null;
	onAction: (matchId: string, expectedRevision: number, action: Action) => void;
	onRematch: (matchId: string) => void;
}) {
	const view = snapshot?.view ?? null;
	const [shown, setShown] = useState<{ id: string; revision: number; locked: boolean } | null>(
		null,
	);
	const [remaining, setRemaining] = useState(TURN_SECONDS);
	const [sentRevision, setSentRevision] = useState<string | null>(null);
	const [dismissedMatch, setDismissedMatch] = useState<string | null>(null);
	const revisionKey = view ? `${view.id}:${view.revision}` : null;

	// Hold input while a new move is explained, but not for a snapshot we joined into.
	// Set during render so the table never sees the new move unlocked.
	if (view && (shown?.id !== view.id || shown.revision !== view.revision)) {
		setShown({ id: view.id, revision: view.revision, locked: shown?.id === view.id });
	}
	const locked = shown?.locked ?? false;

	useEffect(() => {
		if (!view || !shown?.locked) return;
		const id = setTimeout(
			() => setShown((current) => current && { ...current, locked: false }),
			explanationMs(view.events[view.events.length - 1].type),
		);
		return () => clearTimeout(id);
	}, [shown?.id, shown?.revision, shown?.locked]);

	useEffect(() => {
		// Any reply from the server, including a rejection, releases the pending move.
		setSentRevision(null);
		if (!snapshot) return;
		const deadline = Date.now() + snapshot.remainingMs;
		const tick = () =>
			setRemaining(
				Math.min(TURN_SECONDS, Math.max(0, Math.ceil((deadline - Date.now()) / 1000))),
			);
		tick();
		const id = setInterval(tick, 250);
		return () => clearInterval(id);
	}, [snapshot]);

	if (!view) {
		return (
			<div className="watch-message" role="status">
				{serverError || "Waiting for both foxes to take their seats…"}
			</div>
		);
	}

	const spectating = spectator || !snapshot!.viewerId;
	const winnerIsPlayerOne = view.players[0].id === view.winnerId;
	const winner = view.players[winnerIsPlayerOne ? 0 : 1];

	return (
		<>
			<NineTailsTable
				view={view}
				viewerId={spectating ? null : snapshot!.viewerId}
				remaining={remaining}
				locked={locked || sentRevision === revisionKey}
				spectating={spectating}
				onAction={(action) => {
					setSentRevision(revisionKey);
					onAction(view.id, view.revision, action);
				}}
				error={serverError}
				onRematch={() => onRematch(view.id)}
			/>
			{view.phase === "finished" && !locked && dismissedMatch !== view.id && (
				<Modal
					variant="win"
					title={`${winner.name} wins!`}
					onClose={() => setDismissedMatch(view.id)}
				>
					<div className="win-art">
						<PlayingCard card={{ id: "kismo", kind: "kismo" }} />
					</div>
					<p className="win-copy">
						Every tail has its trick.
						<br />
						{winner.name} earns 1 point.
					</p>
					{session && (
						<div className="result-scores">
							<div>
								<span>{view.players[0].name}</span>
								<b>{session.playerOneSessionScore} wins</b>
							</div>
							<div>
								<span>{view.players[1].name}</span>
								<b>{session.playerTwoSessionScore} wins</b>
							</div>
						</div>
					)}
					{!spectating && (
						<button className="primary full" onClick={() => onRematch(view.id)}>
							Rematch <span>✦</span>
						</button>
					)}
				</Modal>
			)}
		</>
	);
}
