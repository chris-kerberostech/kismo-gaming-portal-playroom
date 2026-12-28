import {applyAction,type Action,type GameState,type RandomInt} from './game';
export interface RoomCommand{requestId:string;matchId:string;expectedRevision:number;actorId:string;action:Action}
/** Server-side adapter. The caller must authenticate, authorize room membership,
 * serialize commands, deduplicate requestId, and enforce deadlines/bot ownership. */
export function applyRoomCommand(state:GameState,command:RoomCommand,authenticatedPlayerId:string,random?:RandomInt):GameState{if(command.action.type==='TIMEOUT')throw Error('Timeouts are issued by the server');if(command.actorId!==authenticatedPlayerId)throw Error('Identity mismatch');if(command.matchId!==state.id)throw Error('Match mismatch');if(command.expectedRevision!==state.revision)throw Error('Stale match revision');return applyAction(state,authenticatedPlayerId,command.action,random)}
