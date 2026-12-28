import type {GameView} from '../../../ninetails/game';
export type SoundCue='play-self'|'play-other'|'draw'|'turn';
/** Compare public snapshots only. No private opponent cards are needed. */
export function moveSoundCues(before:GameView,after:GameView,viewerId:string|null):SoundCue[]{
 if(before.id!==after.id||before.revision===after.revision)return[];
 const event=after.events.at(-1);if(!event)return[];const cues:SoundCue[]=[];
 if(event.card&&before.top.id!==after.top.id)cues.push(event.actorId===viewerId?'play-self':'play-other');
 const grew=after.players.some(p=>p.count>(before.players.find(q=>q.id===p.id)?.count??p.count));
 const forcedNine=event.type==='nine'&&before.players.find(p=>p.id===event.actorId)?.count===1;
 const ambush=event.type==='kismo'&&event.title.includes('Ambush');
 if((['draw','penalty','pass'].includes(event.type)&&grew)||forcedNine||ambush)cues.push('draw');
 return cues;
}
