import { PlayroomTokenRole, type NineTailsSeat, type PlayroomUsersSessionInfo, type Score4Mode } from "../shared";

export type PlayerConnectionState = {
	userId: string;
	playroomSessionId: string;
	role: PlayroomTokenRole;
	nineTails?: NineTailsSeat;
	nineTailsSolo?: NineTailsSeat;
	score4?: NineTailsSeat & { mode: Score4Mode };
};

export function getPlayerPresence(
	session: PlayroomUsersSessionInfo,
	connections: Iterable<{ id: string; state: PlayerConnectionState | null }>,
	excludedConnectionId?: string,
): { playerOneConnected: boolean; playerTwoConnected: boolean } {
	let playerOneConnected = false;
	let playerTwoConnected = false;
	for (const connection of connections) {
		const state = connection.state;
		if (
			connection.id === excludedConnectionId ||
			!state ||
			state.playroomSessionId !== session.playroomSessionId
		) continue;

		if (state.role === PlayroomTokenRole.CREATOR && state.userId === session.playerOneUserId) {
			playerOneConnected = true;
		}
		if (state.role === PlayroomTokenRole.INVITED && state.userId === session.playerTwoUserId) {
			playerTwoConnected = true;
		}
	}
	return { playerOneConnected, playerTwoConnected };
}
