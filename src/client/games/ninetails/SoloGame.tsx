import React, { useEffect, useRef, useState } from "react";
import {
	TURN_SECONDS,
	applyAction,
	botAction,
	createGame,
	playerView,
	type Action,
	type GameState,
} from "../../../ninetails/game";
import { explanationMs } from "../../../ninetails/pacing";
import { gameAudio } from "./audio";
import { PlayingCard } from "./cards";
import { Modal, NineTailsTable } from "./Table";

const YOU = "you";
const BOT = "kismo-bot";

function deal(playerName: string): GameState {
	return createGame([
		{ id: YOU, name: playerName },
		{ id: BOT, name: "Kismo", bot: true },
	]);
}

/** Single-player against Kismo. Runs entirely in the browser. */
export function NineTailsSoloGame({
	playerName,
	onWin,
}: {
	playerName: string;
	onWin: () => void;
}) {
	const [state, setState] = useState(() => deal(playerName));
	const [locked, setLocked] = useState(false);
	const [remaining, setRemaining] = useState(TURN_SECONDS);
	const [error, setError] = useState("");
	const [dismissedMatch, setDismissedMatch] = useState<string | null>(null);
	const stateRef = useRef(state);
	stateRef.current = state;
	const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
	const busy = useRef(false);

	useEffect(
		() => () => {
			if (timerRef.current) clearTimeout(timerRef.current);
		},
		[],
	);

	// The profile name usually arrives just after the first deal.
	useEffect(() => {
		setState((current) => {
			const previousName = current.players[0].name;
			if (previousName === playerName) return current;
			return {
				...current,
				players: current.players.map((p) => (p.id === YOU ? { ...p, name: playerName } : p)),
				events: current.events.map((event) =>
					event.type === "start"
						? { ...event, text: event.text.replace(previousName, playerName) }
						: event,
				),
			};
		});
	}, [playerName]);

	function dispatch(action: Action, actorId: string) {
		if (busy.current) return;
		const previous = stateRef.current;
		try {
			const next = applyAction(previous, actorId, action);
			stateRef.current = next;
			setState(next);
			setError("");
			busy.current = true;
			setLocked(true);
			if (next.phase === "finished" && next.winnerId === YOU) onWin();
			timerRef.current = setTimeout(
				() => {
					busy.current = false;
					setLocked(false);
					if (next.phase === "finished") return;
					if (next.turn !== previous.turn || action.type === "PLAY" || action.type === "TIMEOUT") {
						setRemaining(TURN_SECONDS);
					}
				},
				explanationMs(next.events[next.events.length - 1].type),
			);
		} catch (e) {
			setError(e instanceof Error ? e.message : "That move could not be played.");
		}
	}

	useEffect(() => {
		if (locked || state.phase === "finished") return;
		const deadline = Date.now() + remaining * 1000;
		const tick = () => setRemaining(Math.max(0, Math.ceil((deadline - Date.now()) / 1000)));
		const id = setInterval(tick, 250);
		document.addEventListener("visibilitychange", tick);
		return () => {
			clearInterval(id);
			document.removeEventListener("visibilitychange", tick);
		};
	}, [state.id, state.turn, state.revision, locked]);

	useEffect(() => {
		if (remaining === 0 && !locked && state.phase !== "finished") {
			dispatch({ type: "TIMEOUT" }, state.players[state.turn].id);
		}
	}, [remaining, locked, state.revision]);

	useEffect(() => {
		if (locked || state.phase === "finished" || !state.players[state.turn].bot) return;
		const id = setTimeout(() => dispatch(botAction(state), BOT), 1150);
		return () => clearTimeout(id);
	}, [state.id, state.revision, locked]);

	function rematch() {
		void gameAudio.unlock();
		const next = deal(playerName);
		stateRef.current = next;
		setState(next);
		setRemaining(TURN_SECONDS);
		setError("");
	}

	const winner = state.players.find((p) => p.id === state.winnerId);

	return (
		<>
			<NineTailsTable
				view={playerView(state, YOU)}
				viewerId={YOU}
				remaining={remaining}
				locked={locked}
				spectating={false}
				onAction={(action) => dispatch(action, YOU)}
				error={error}
				onRematch={rematch}
			/>
			{state.phase === "finished" && !locked && dismissedMatch !== state.id && (
				<Modal
					variant="win"
					title={winner ? `${winner.name} wins!` : "A magical finish"}
					onClose={() => setDismissedMatch(state.id)}
				>
					<div className="win-art">
						<PlayingCard card={{ id: "kismo", kind: "kismo" }} />
					</div>
					<p className="win-copy">
						Every tail has its trick.
						<br />
						{state.winnerId === YOU ? "You earn 1 point." : "Kismo takes this one."}
					</p>
					<button className="primary full" onClick={rematch}>
						Rematch <span>✦</span>
					</button>
				</Modal>
			)}
		</>
	);
}
