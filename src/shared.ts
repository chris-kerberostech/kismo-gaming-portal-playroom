import type { Action, GameView } from "./ninetails/game";

export type ChatMessage = {
	id: string;
	content: string;
	user: string;
	role: "user" | "assistant";
};

export enum PlayroomTokenRole {
  CREATOR = "creator",
  INVITED = "invited",
  SPECTATOR = "spectator",
}

export type PlayroomUsersSessionInfo = {
	playroomSessionId: string;
	playerOneUserId: string | null;
	playerTwoUserId: string | null;
	playerOneSessionScore: number;
	playerTwoSessionScore: number;
	spectatorUserIds: string[];
	updatedAt: number;
};

export type PlayroomUserProfile = {
	userId: string;
	name: string;
	imageUrl: string | null;
	score: number | null;
	gamingscore: number;
	totalScore: number;
	updatedAt: number;
};

export type Score4TwoPlayerSlot = "player_one" | "player_two";

/** A connection's identity after its token has been verified by the server. */
export type NineTailsSeat = {
	userId: string;
	playroomSessionId: string;
	role: PlayroomTokenRole;
};

export type Score4TwoPlayerCell = Score4TwoPlayerSlot | null;

export type Score4TwoPlayerStatus = "playing" | "won" | "draw";

export type Score4TwoPlayerState = {
	board: Score4TwoPlayerCell[][];
	turn: Score4TwoPlayerSlot;
	status: Score4TwoPlayerStatus;
	winner: Score4TwoPlayerSlot | null;
	updatedAt: number;
};

export type Score4Mode = "solo" | "duel";

export type Score4Game = Score4TwoPlayerState & {
	id: string;
	revision: number;
};

export type Score4Record = {
	playroomSessionId: string;
	mode: Score4Mode;
	playerOneUserId: string | null;
	playerTwoUserId: string | null;
	game: Score4Game;
	startedAt: string | null;
	abandonedAt: string | null;
	botDeadline: number | null;
};

export type Message =
	| {
			type: "add";
			id: string;
			content: string;
			user: string;
			role: "user" | "assistant";
	  }
	| {
			type: "update";
			id: string;
			content: string;
			user: string;
			role: "user" | "assistant";
	  }
	| {
			type: "all";
			messages: ChatMessage[];
	  }
	| {
			type: "playroom-users-register";
			role: PlayroomTokenRole;
			userId: string;
			playroomSessionId: string;
	  }
	| {
			type: "user-score-update";
			score: number;
	  }
	| {
			type: "user-gamingscore-update";
			delta: number;
	  }
	| {
			type: "playroom-users-sync";
			session: PlayroomUsersSessionInfo;
			users: PlayroomUserProfile[];
			presence: {
				playerOneConnected: boolean;
				playerTwoConnected: boolean;
			};
	  }
	| {
			type: "score4-two-player-state";
			playroomSessionId: string;
			state: Score4TwoPlayerState;
	  }
	| {
			type: "score4-two-player-session-score-update";
			playroomSessionId: string;
			winner: Score4TwoPlayerSlot;
	  }
	| {
			type: "score4-join";
			token: string;
			spectatorId: string;
			mode: Score4Mode;
	  }
	| {
			type: "score4-move";
			mode: Score4Mode;
			matchId: string;
			revision: number;
			column: number;
	  }
	| {
			type: "score4-rematch";
			mode: Score4Mode;
			matchId: string;
	  }
	| { type: "score4-state"; record: Score4Record }
	| { type: "score4-error"; reason: string }
	| {
			type: "ninetails-join";
			token: string;
			spectatorId: string;
	  }
	| {
			type: "ninetails-solo-join";
			token: string;
			spectatorId: string;
	  }
	| {
			type: "ninetails-solo-action";
			matchId: string;
			expectedRevision: number;
			action: Action;
	  }
	| {
			type: "ninetails-solo-rematch";
			matchId: string;
	  }
	| {
			type: "ninetails-action";
			matchId: string;
			expectedRevision: number;
			action: Action;
	  }
	| {
			type: "ninetails-rematch";
			matchId: string;
	  }
	| {
			type: "ninetails-state";
			playroomSessionId: string;
			/** Null for spectators, who see no hands. */
			viewerId: string | null;
			/** Null until both players have joined. */
			view: GameView | null;
			remainingMs: number;
	  }
	| {
			type: "ninetails-error";
			reason: string;
	  };
