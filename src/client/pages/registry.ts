import type { ComponentType } from "react";
import type { BootstrapIdentity } from "../portal/bootstrap";
import NineTailsPage from "./NineTailsPage";
import Score4Page from "./Score4Page";

type GamePage = ComponentType<{ identity: BootstrapIdentity | null }>;

// Keys are the lowercase `gamename` values the games portal puts in the iframe URL.
const GAME_PAGES: Record<string, GamePage> = {
	ninetails: NineTailsPage,
	score4: Score4Page,
};

// Used when the URL has no `gamename`, so existing portal links keep working.
const DEFAULT_GAME = "score4";

export function resolveGamePage(gamename: string): GamePage | null {
	const key = gamename.trim().toLowerCase() || DEFAULT_GAME;
	return Object.hasOwn(GAME_PAGES, key) ? GAME_PAGES[key] : null;
}
