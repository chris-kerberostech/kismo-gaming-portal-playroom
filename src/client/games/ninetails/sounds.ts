import{useEffect,useRef}from'react';
import type{GameView}from'../../../ninetails/game';import{gameAudio}from'./audio';import{moveSoundCues}from'./sound-events';
export function useGameSounds(view:GameView,viewerId:string|null,locked:boolean,spectating:boolean){const previous=useRef<GameView|null>(null),turnKey=useRef<string|null>(null);
 useEffect(()=>{const unlock=()=>{void gameAudio.unlock()};document.addEventListener('pointerdown',unlock);document.addEventListener('keydown',unlock);return()=>{document.removeEventListener('pointerdown',unlock);document.removeEventListener('keydown',unlock)}},[]);
 useEffect(()=>{if(previous.current){const cues=moveSoundCues(previous.current,view,viewerId);cues.forEach((cue,i)=>gameAudio.play(cue,i*.14))}previous.current=view},[view.id,view.revision]);
 useEffect(()=>{if(!viewerId||spectating||locked||view.phase==='finished'||view.players[view.turn].id!==viewerId)return;const event=view.events.at(-1);if(!event)return;const key=`${view.id}:${viewerId}:${event.id}`;if(key===turnKey.current)return;turnKey.current=key;if(event.type!=='start'&&event.actorId===viewerId)return;gameAudio.play('turn',.1)},[view.id,view.revision,view.turn,viewerId,locked,spectating]);
}
