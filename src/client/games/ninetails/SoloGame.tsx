import React, { useEffect, useRef, useState } from "react";
import { TURN_SECONDS, type Action } from "../../../ninetails/game";
import { explanationMs } from "../../../ninetails/pacing";
import { gameAudio } from "./audio";
import { PlayingCard } from "./cards";
import type { NineTailsSnapshot } from "./DuelGame";
import { Modal, NineTailsTable } from "./Table";

export function NineTailsSoloGame({
	snapshot,
	serverError,
	onAction,
	onRematch,
	onWin,
}: {
	snapshot: NineTailsSnapshot | null;
	serverError: string;
	onAction: (matchId: string, revision: number, action: Action) => void;
	onRematch: (matchId: string) => void;
	onWin: () => void;
}) {
	const view = snapshot?.view ?? null;
	const viewerId = snapshot?.viewerId ?? null;
	const [shown, setShown] = useState<{ id: string; revision: number; locked: boolean } | null>(null);
	const [remaining, setRemaining] = useState(TURN_SECONDS);
	const [sentRevision, setSentRevision] = useState<string | null>(null);
	const [dismissedMatch, setDismissedMatch] = useState<string | null>(null);
	const previous = useRef<{ id: string; phase: string } | null>(null);
	const revisionKey = view ? `${view.id}:${view.revision}` : null;

	if (view && (shown?.id !== view.id || shown.revision !== view.revision)) {
		setShown({ id: view.id, revision: view.revision, locked: shown?.id === view.id });
	}
	const locked = shown?.locked ?? false;

	useEffect(() => {
		if (!view || !shown?.locked) return;
		const timer = setTimeout(
			() => setShown((current) => current && { ...current, locked: false }),
			explanationMs(view.events[view.events.length - 1].type),
		);
		return () => clearTimeout(timer);
	}, [view, shown?.id, shown?.revision, shown?.locked]);

	useEffect(() => {
		setSentRevision(null);
		if (!snapshot) return;
		const deadline = Date.now() + snapshot.remainingMs;
		const tick = () => setRemaining(
			Math.min(TURN_SECONDS, Math.max(0, Math.ceil((deadline - Date.now()) / 1000))),
		);
		tick();
		const timer = setInterval(tick, 250);
		return () => clearInterval(timer);
	}, [snapshot]);

	useEffect(() => {
		if (!view) return;
		const before = previous.current;
		previous.current = { id: view.id, phase: view.phase };
		if (before?.id === view.id && before.phase !== "finished" &&
			view.phase === "finished" && view.winnerId === viewerId) onWin();
	}, [view, viewerId, onWin]);

	if (!view || !viewerId) {
		return <div className="watch-message" role="status">{serverError || "Preparing your game…"}</div>;
	}

	const winner = view.players.find((player) => player.id === view.winnerId);
	const rematch = () => {
		void gameAudio.unlock();
		onRematch(view.id);
	};

	return (
		<>
			<NineTailsTable
				view={view}
				viewerId={viewerId}
				remaining={remaining}
				locked={locked || sentRevision === revisionKey}
				spectating={false}
				onAction={(action) => {
					setSentRevision(revisionKey);
					onAction(view.id, view.revision, action);
				}}
				error={serverError}
				onRematch={rematch}
			/>
			{view.phase === "finished" && !locked && dismissedMatch !== view.id && (
				<Modal
					variant="win"
					title={winner ? `${winner.name} wins!` : "A magical finish"}
					onClose={() => setDismissedMatch(view.id)}
				>
					<div className="win-art">
						<PlayingCard card={{ id: "kismo", kind: "kismo" }} />
					</div>
					<p className="win-copy">
						Every tail has its trick.
						<br />
						{view.winnerId === viewerId ? "You earn 1 point." : "Kismo takes this one."}
					</p>
					<button className="primary full" onClick={rematch}>Rematch <span>✦</span></button>
				</Modal>
			)}
		</>
	);
}
