import React, { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import {
	SUITS,
	label,
	viewCanPlay,
	type Action,
	type GameView,
} from "../../../ninetails/game";
import { ASSET_BASE } from "./assets";
import { CLANS, FoxPortrait, PlayingCard, SuitIcon } from "./cards";
import { GameNotices } from "./notices";
import { useGameSounds } from "./sounds";

export function Modal({
	title,
	children,
	onClose,
	variant = "default",
	dismissible = true,
}: {
	title: string;
	children: ReactNode;
	onClose: () => void;
	variant?: "default" | "ace" | "win";
	dismissible?: boolean;
}) {
	const ref = useRef<HTMLDivElement>(null);

	useEffect(() => {
		const previouslyFocused = document.activeElement as HTMLElement | null;
		ref.current?.focus();
		const handleKey = (event: KeyboardEvent) => {
			if (event.key === "Escape" && dismissible) onClose();
			if (event.key !== "Tab") return;
			const nodes = Array.from(
				ref.current?.querySelectorAll<HTMLElement>(
					'button:not(:disabled),input,select,[tabindex="0"]',
				) ?? [],
			);
			if (!nodes.length) {
				event.preventDefault();
				return;
			}
			const first = nodes[0];
			const last = nodes[nodes.length - 1];
			const active = (ref.current?.getRootNode() as Document | ShadowRoot)?.activeElement;
			if (event.shiftKey && active === first) {
				event.preventDefault();
				last.focus();
			} else if (!event.shiftKey && active === last) {
				event.preventDefault();
				first.focus();
			}
		};
		document.addEventListener("keydown", handleKey);
		return () => {
			document.removeEventListener("keydown", handleKey);
			previouslyFocused?.focus();
		};
	}, []);

	return (
		<div
			className={`modal-backdrop ${variant === "default" ? "" : `${variant}-overlay`}`}
			onClick={() => {
				if (dismissible) onClose();
			}}
		>
			<div
				className="modal"
				ref={ref}
				tabIndex={-1}
				role="dialog"
				aria-modal="true"
				aria-label={title}
				onClick={(event) => event.stopPropagation()}
			>
				{dismissible && (
					<button className="close icon-button" aria-label="Close dialog" onClick={onClose}>
						×
					</button>
				)}
				<h2>{title}</h2>
				{children}
			</div>
		</div>
	);
}

function savedHandLayout(): "row" | "fan" {
	try {
		return localStorage.getItem("nine-tails-hand-layout") === "fan" ? "fan" : "row";
	} catch {
		return "row";
	}
}

export type NineTailsTableProps = {
	/** A redacted snapshot: it never holds the deck or an opponent's hand. */
	view: GameView;
	viewerId: string | null;
	remaining: number;
	locked: boolean;
	spectating: boolean;
	onAction: (action: Action) => void;
	/** Shows a rematch button under the hand once the match is finished. */
	onRematch?: () => void;
	error: string;
};

export function NineTailsTable({
	view: v,
	viewerId,
	remaining,
	locked,
	spectating,
	onAction,
	onRematch,
	error,
}: NineTailsTableProps) {
	const [selected, setSelected] = useState<string | null>(null);
	const [choice, setChoice] = useState<"ace" | "kismo" | null>(null);
	const [power, setPower] = useState<"swap" | "nine">("nine");
	const [target, setTarget] = useState("");
	const [handLayout, setHandLayout] = useState(savedHandLayout);
	const mine = v.players.find((p) => p.id === viewerId);
	const current = v.players[v.turn];
	const hand = mine?.hand ?? [];
	const yourTurn = current.id === viewerId && !spectating && v.phase !== "finished";
	const enabled = yourTurn && !locked;
	const selectedCard = hand.find((c) => c.id === selected);
	const event = v.events[v.events.length - 1];
	const targets = v.players.filter((p) => !p.left && p.id !== viewerId);
	const drawAction: Action = v.debt ? { type: "TAKE_PENALTY" } : { type: "DRAW" };

	useGameSounds(v, viewerId, locked, spectating);
	useEffect(() => {
		try {
			localStorage.setItem("nine-tails-hand-layout", handLayout);
		} catch {
			// The layout preference is optional.
		}
	}, [handLayout]);
	useEffect(() => {
		setSelected(null);
		setChoice(null);
	}, [v.id, v.revision, viewerId]);

	function play() {
		if (!selectedCard || !enabled) return;
		if (hand.length === 1) {
			onAction({ type: "PLAY", cardId: selectedCard.id });
			return;
		}
		if (selectedCard.kind === "kismo") {
			setPower("nine");
			setTarget(targets[0]?.id ?? "");
			setChoice("kismo");
		} else if (selectedCard.rank === "A") {
			setChoice("ace");
		} else {
			onAction({ type: "PLAY", cardId: selectedCard.id });
		}
	}

	return (
		<div className="room-layout">
			<div className="gameplay-column">
				<div className="opponents">
					{v.players
						.filter((p) => p.id !== viewerId)
						.map((p, i) => (
							<div
								className={`opponent ${current.id === p.id && v.phase !== "finished" && !p.left ? "current" : ""} ${p.left ? "departed" : ""} ${!p.left && p.count === 1 ? "has-last-card" : ""}`}
								key={p.id}
							>
								<div className="player-avatar">
									<FoxPortrait suit={SUITS[(i + 1) % 4]} />
								</div>
								<div className="opponent-identity">
									<b>
										<span
											className="active-player-pointer"
											role="img"
											aria-label="Current player"
											hidden={current.id !== p.id || v.phase === "finished" || p.left}
										/>
										{p.name}
									</b>
									<span>
										{p.left ? (
											"Left the game"
										) : p.count === 1 ? (
											<strong className="last-card-badge">LAST CARD</strong>
										) : (
											`${p.count} cards`
										)}
									</span>
								</div>
								<div className="mini-hand">
									<i />
									<i />
									<i />
								</div>
							</div>
						))}
				</div>
				<GameNotices view={v} viewerId={viewerId} />
				<section className="table-felt" aria-label="Playing table">
					<div className="table-ornament">✧</div>
					<div className="table-ring ring-one" />
					<div className="table-ring ring-two" />
					<div className="table-heading">
						<span>9 TAILS</span>
						<small>A LITTLE LUCK. A LITTLE MISCHIEF.</small>
					</div>
					<div className="table-piles">
						<div className="pile deck-pile">
							<button
								className="draw-card-button"
								onClick={() => onAction(drawAction)}
								disabled={!enabled || v.phase === "drawn"}
								aria-label={v.debt ? `Take penalty of ${v.debt} cards` : "Draw one card"}
							>
								<PlayingCard back />
								<span className="deck-counter">{v.deckCount}</span>
							</button>
							<span className="pile-label">DRAW PILE</span>
						</div>
						<div className="table-between">
							<span className="tiny-star">✦</span>
							<span
								className="active-symbol"
								style={{ color: v.activeSuit ? CLANS[v.activeSuit].color : "#ff72bd" }}
							>
								{v.activeSuit ? <SuitIcon suit={v.activeSuit} /> : <span>✦</span>}
							</span>
							<span>{v.activeSuit ? CLANS[v.activeSuit].name : "ANY CLAN"}</span>
						</div>
						<div className="pile discard-pile" key={v.revision}>
							<PlayingCard card={v.top} />
							<span className="pile-label">{v.top.kind === "kismo" ? "KISMO" : label(v.top)}</span>
						</div>
					</div>
					{v.debt > 0 && (
						<div className="penalty-banner">+{v.debt} cards · play a 7 or take the penalty</div>
					)}
				</section>
				<section className={`explanation event-${event.type}`} role="status" aria-live="polite">
					<div className="kismo-bubble-avatar">
						<img src={`${ASSET_BASE}/art/kismo-cards.jpg`} alt="" />
					</div>
					<div>
						<h3>{event.title}</h3>
						<p>{event.text}</p>
					</div>
					<span className="bubble-star">✧</span>
				</section>
				<section className={`hand-panel ${yourTurn ? "your-turn-active" : ""}`}>
					<div className="hand-heading">
						<div className="local-player-identity">
							<span
								className="active-player-pointer"
								role="img"
								aria-label="Current player"
								hidden={!yourTurn}
							/>
							<div>
								<h2>{spectating ? "Watching the mischief" : (mine?.name ?? "Your hand")}</h2>
								<span className="local-player-caption">
									{spectating ? "Spectator" : `You · ${hand.length} cards`}
								</span>
							</div>
						</div>
						<div className="hand-tools">
							{!spectating && mine && (
								<div className="hand-layout-toggle" role="group" aria-label="Card layout">
									<button
										type="button"
										title="Cards in a row"
										aria-label="Cards in a row"
										aria-pressed={handLayout === "row"}
										onClick={() => setHandLayout("row")}
									>
										<svg viewBox="0 0 28 24" aria-hidden="true">
											<rect x="3" y="4" width="6" height="16" rx="1" />
											<rect x="11" y="4" width="6" height="16" rx="1" />
											<rect x="19" y="4" width="6" height="16" rx="1" />
										</svg>
									</button>
									<button
										type="button"
										title="Cards in a fan"
										aria-label="Cards in a fan"
										aria-pressed={handLayout === "fan"}
										onClick={() => setHandLayout("fan")}
									>
										<svg viewBox="0 0 28 24" aria-hidden="true">
											<rect x="3" y="5" width="8" height="15" rx="1" transform="rotate(-20 7 20)" />
											<rect x="10" y="3" width="8" height="17" rx="1" />
											<rect x="17" y="5" width="8" height="15" rx="1" transform="rotate(20 21 20)" />
										</svg>
									</button>
								</div>
							)}
							<div
								className={`clock ${remaining <= 5 && yourTurn ? "urgent" : ""}`}
								aria-label={`${remaining} seconds remaining`}
							>
								<span>◷</span>
								{locked ? "—" : `${Math.floor(remaining / 60)}:${String(remaining % 60).padStart(2, "0")}`}
							</div>
						</div>
					</div>
					{!spectating && mine ? (
						<>
							<div className="hand-help">
								{yourTurn
									? v.debt
										? "Play a seven, or take the penalty first."
										: v.phase === "drawn"
											? "Play your drawn card, or pass."
											: "Choose a card, then play your trick."
									: "Your next trick can wait a moment."}
								<span>Swipe cards</span>
							</div>
							<div
								className={`card-hand hand-${handLayout} ${!yourTurn ? "waiting" : ""}`}
								aria-label={handLayout === "fan" ? "Your cards in a fan" : "Your cards in a row"}
							>
								{hand.map((c, i) => {
									const spread = (i - (hand.length - 1) / 2) / Math.max(1, (hand.length - 1) / 2);
									return (
										<button
											style={
												{
													"--fan-angle": `${spread * 8}deg`,
													"--fan-lift": `${(1 - spread ** 2) * 12}px`,
													"--card-order": i,
												} as CSSProperties
											}
											key={c.id}
											aria-label={`${label(c)}${viewCanPlay(v, c) ? ", playable" : ""}`}
											aria-pressed={selected === c.id}
											className={`hand-card ${selected === c.id ? "selected" : ""} ${yourTurn && viewCanPlay(v, c) ? "playable" : ""}`}
											onClick={() => setSelected(selected === c.id ? null : c.id)}
											disabled={locked || !yourTurn}
										>
											<PlayingCard card={c} />
											{yourTurn && viewCanPlay(v, c) && <span className="playable-dot" />}
										</button>
									);
								})}
							</div>
							<div className="hand-actions">
								{v.phase === "finished" && onRematch ? (
									<button
										className="primary"
										style={{ gridColumn: "1 / -1" }}
										disabled={locked}
										onClick={onRematch}
									>
										Rematch <span>✦</span>
									</button>
								) : (
									<>
										<button
											className="secondary"
											disabled={!enabled}
											onClick={() =>
												onAction(v.phase === "drawn" && !v.debt ? { type: "PASS" } : drawAction)
											}
										>
											{v.debt ? `Take +${v.debt}` : v.phase === "drawn" ? "Pass turn" : "Draw a card"}
										</button>
										<button
											className="primary"
											disabled={!enabled || !selectedCard || !viewCanPlay(v, selectedCard)}
											onClick={play}
										>
											{locked
												? "A little magic…"
												: !yourTurn
													? "Waiting for a fox…"
													: selectedCard?.kind === "kismo"
														? "Play Kismo"
														: selectedCard
															? `Play ${selectedCard.rank}`
															: "Choose a card"}
											<span>✦</span>
										</button>
									</>
								)}
							</div>
						</>
					) : (
						<div className="watch-message">All hands stay hidden. Follow the story on the table.</div>
					)}
					{error && (
						<p className="error" role="alert">
							{error}
						</p>
					)}
				</section>
				{choice === "ace" && (
					<Modal variant="ace" title="Choose the next clan" onClose={() => setChoice(null)}>
						<p className="muted">Choose a symbol. Your hand stays visible behind this window.</p>
						<div className="clan-choices">
							{SUITS.map((s) => (
								<button
									key={s}
									onClick={() => onAction({ type: "PLAY", cardId: selected!, suit: s })}
									style={{ "--clan": CLANS[s].color } as CSSProperties}
								>
									<SuitIcon suit={s} />
									<b>{CLANS[s].name}</b>
								</button>
							))}
						</div>
					</Modal>
				)}
				{choice === "kismo" && (
					<Modal title="A little fox business…" onClose={() => setChoice(null)}>
						<p className="muted">One card. Two very mischievous possibilities.</p>
						<div className="trick-options">
							<button className={power === "nine" ? "chosen" : ""} onClick={() => setPower("nine")}>
								<b>+9</b>
								<div>
									<strong>Nine-Tail Ambush</strong>
									<span>Give an opponent nine cards.</span>
								</div>
							</button>
							<button className={power === "swap" ? "chosen" : ""} onClick={() => setPower("swap")}>
								<b>⇄</b>
								<div>
									<strong>Fox’s Bargain</strong>
									<span>Swap your entire hands.</span>
								</div>
							</button>
						</div>
						<label className="field-label" htmlFor="target">
							CHOOSE YOUR UNSUSPECTING FOX
						</label>
						<select id="target" value={target} onChange={(e) => setTarget(e.target.value)}>
							{targets.map((p) => (
								<option key={p.id} value={p.id}>
									{p.name} · {p.count} cards
								</option>
							))}
						</select>
						<button
							className="primary"
							onClick={() => onAction({ type: "PLAY", cardId: selected!, power, targetId: target })}
						>
							Let the mischief begin <span>✦</span>
						</button>
					</Modal>
				)}
			</div>
		</div>
	);
}
