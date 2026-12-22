import type { GameEvent } from "./game";

const LONG_EXPLANATIONS: GameEvent["type"][] = [
	"seven",
	"eight",
	"nine",
	"ace",
	"kismo",
	"penalty",
	"win",
];

/** How long a move is explained on screen. The next turn's clock waits for it. */
export function explanationMs(type: GameEvent["type"]): number {
	return LONG_EXPLANATIONS.includes(type) ? 2900 : 1500;
}
