import React,{useEffect,useRef,useState}from'react';
import type{GameView}from'../../../ninetails/game';import{PlayingCard}from'./cards';
type Notice={id:string;type:'last';players:string[]}|{id:string;type:'kismo'};
/** Short, non-blocking, viewport-centered notices. Hand badges stay visible afterward. */
export function GameNotices({view,viewerId,}:{view:GameView;viewerId:string|null}){
 const[queue,setQueue]=useState<Notice[]>([]),previous=useRef({match:'',one:new Set<string>()}),lastKismo=useRef('');
 useEffect(()=>{const event=view.events.at(-1),kismoKey=event?.card?.kind==='kismo'?`kismo:${view.id}:${event.id}`:'';const showKismo=!!kismoKey&&kismoKey!==lastKismo.current;if(showKismo)lastKismo.current=kismoKey;
 const active=view.phase==='finished'?[]:view.players.filter(p=>!p.left&&p.count===1).map(p=>p.id);const one=new Set(active),sameMatch=previous.current.match===view.id,old=sameMatch?previous.current.one:new Set<string>();const added=active.filter(id=>!old.has(id));previous.current={match:view.id,one};
 setQueue(q=>{if(view.phase==='finished')return showKismo?[{id:kismoKey,type:'kismo'}]:[];const kept=sameMatch?q.filter(n=>n.type!=='last'||n.players.some(id=>one.has(id))):[];const next:Notice[]=added.length?[...kept,{id:`last:${view.id}:${view.revision}`,type:'last',players:added}]:kept;return showKismo?[{id:kismoKey,type:'kismo'},...next]:next})},[view.id,view.revision,view.phase]);

 const current=queue[0];useEffect(()=>{if(!current)return;const timer=setTimeout(()=>setQueue(q=>q.filter(n=>n.id!==current.id)),2600);return()=>clearTimeout(timer)},[current?.id]);
 if(!current)return null;
 if(current.type==='kismo')return <div className="game-notice-overlay notice-kismo" key={current.id} role="status" aria-live="polite" aria-label="Kismo plays a trick"><div className="kismo-spotlight"><div className="spotlight-card"><PlayingCard card={{id:'kismo',kind:'kismo'}}/></div><span className="kismo-giggle">hehehe…</span></div></div>;
 const names=current.players.map(id=>view.players.find(p=>p.id===id)).filter(p=>p&&!p.left&&p.count===1).map(p=>p!.id===viewerId?'You':p!.name).join(' · ');
 return <div className={`game-notice-overlay notice-${current.type}`} key={current.id} role="status" aria-live="polite" aria-atomic="true"><div className="game-notice-panel"><div className="notice-spark">✦</div><small>ONE TAIL LEFT</small><strong>LAST CARD</strong><span>{names}</span></div></div>
}
