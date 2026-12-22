import React, {type CSSProperties} from 'react';
import type {Card,Suit} from '../../../ninetails/game';
import {ASSET_BASE} from './assets';
export const CLANS:Record<Suit,{name:string;color:string;ink:string;symbol:string;description:string;crop:string}>={
 onyx:{name:'ONYX',color:'#4ce39b',ink:'#11131a',symbol:'Diamond',description:'The quiet ones have the sharpest tricks.',crop:'64% 30%'},
 lunaris:{name:'LUNARIS',color:'#67b7ff',ink:'#154f9b',symbol:'Moon',description:'A little moonlight. A little mischief.',crop:'27% 28%'},
 sunlix:{name:'SUNLIX',color:'#d2c2ff',ink:'#70638d',symbol:'Sun',description:'Soft light. Unexpected moves.',crop:'69% 37%'},
 ignis:{name:'IGNIS',color:'#ff876a',ink:'#9d281e',symbol:'Flame',description:'For the foxes who play with fire.',crop:'72% 45%'}
};
export function SuitIcon({suit,className=''}:{suit:Suit;className?:string}){return <svg className={`${className} clan-icon icon-${suit}`} viewBox="0 0 32 32" aria-hidden="true" fill="currentColor">{suit==='ignis'?<><path d="M17 2c2 8-5 9-1 15 2-1 4-4 4-7 8 7 11 19-4 20C2 30 3 19 9 13c-1 5 0 7 2 7-2-9 5-11 6-18Z"/><path d="M17 20c4 5 3 8-1 8s-5-4 1-8Z" fill="#fff" opacity=".55"/></>:suit==='lunaris'?<path d="M27 21A13.5 13.5 0 0 1 11 3a13.5 13.5 0 1 0 16 18Z"/>:suit==='sunlix'?<><circle cx="16" cy="16" r="7"/>{Array.from({length:8},(_,i)=><path key={i} d="M15 1h2l1 7h-4Z" transform={`rotate(${i*45} 16 16)`}/>)}</>:<><path d="m3 11 6-7h14l6 7-13 18Z" fill="#08090e" stroke="#b9bdcc" strokeWidth="1" strokeLinejoin="round"/><path d="M3 11h26L16 29Z" fill="#11131c"/><path d="m9 4 3 7 4 18-13-18Z" fill="#272a36"/><path d="m23 4-3 7-4 18 13-18Z" fill="#191b25"/><path d="m9 4 3 7h8l3-7Z" fill="#3e4253"/><path d="m3 11 9 0 4 18 4-18h9M9 4l3 7m11-7-3 7" stroke="#818798" strokeWidth=".65" fill="none" opacity=".7"/></>}</svg>}
export function FoxPortrait({suit}:{suit:Suit}){return <span className={`fox-portrait ${suit}`}><img src={`${ASSET_BASE}/art/${suit==='onyx'||suit==='lunaris'?suit+'-pips':suit+'-ace'}.jpg`} alt="" draggable={false}/></span>}
const PIPS:Record<number,number[][]>={2:[[50,25],[50,75]],3:[[50,18],[50,50],[50,82]],4:[[28,25],[72,25],[28,75],[72,75]],5:[[28,20],[72,20],[50,50],[28,80],[72,80]],6:[[28,18],[72,18],[28,50],[72,50],[28,82],[72,82]],7:[[28,12],[72,12],[50,31],[28,50],[72,50],[28,88],[72,88]],8:[[28,12],[72,12],[28,37],[72,37],[28,63],[72,63],[28,88],[72,88]],9:[[25,12],[75,12],[25,37],[75,37],[50,50],[25,63],[75,63],[25,88],[75,88]],10:[[25,10],[75,10],[50,23],[25,36],[75,36],[25,64],[75,64],[50,77],[25,90],[75,90]]};
export function PlayingCard({card,back=false,className=''}:{card?:Card;back?:boolean;className?:string}){
 if(back||!card)return <div className={`playing-card card-back ${className}`} aria-hidden="true"><img src={`${ASSET_BASE}/art/card-back.jpg`} alt="" draggable={false}/><span className="back-title">9 TAILS</span></div>;
 const kismo=card.kind==='kismo',suit=kismo?null:card.suit,rank=kismo?'✦':card.rank,ace=rank==='A',face=['J','Q','K'].includes(rank);const info=suit?CLANS[suit]:null;const style={'--clan':info?.color??'#ff41a6','--ink':info?.ink??'#cd167d'} as CSSProperties;
 return <div className={`playing-card ${ace||kismo?'illustrated':'white-card'} ${face?'face-card':''} ${kismo?'kismo-card':''} ${className}`} style={style}>
 {(ace||kismo)&&<img className="full-art" src={`${ASSET_BASE}/art/${kismo?'kismo-cards':`${suit}-ace`}.jpg`} alt="" draggable={false}/>}
 <span className="corner top-corner"><b>{rank}</b>{suit&&<SuitIcon suit={suit}/>}</span><span className="corner bottom-corner"><b>{rank}</b>{suit&&<SuitIcon suit={suit}/>}</span>
 {!ace&&!kismo&&suit&&(face?<div className={`face-center face-${rank}`}><div className="face-orbit"/><FoxPortrait suit={suit}/><span className="face-label">{rank==='J'?'THE WATCHER':rank==='Q'?'THE KEEPER':'THE GUARDIAN'}</span><SuitIcon suit={suit}/></div>:<div className={`pip-area pips-${rank}`}>{(PIPS[Number(rank)]??[]).map(([x,y],i)=><span className="pip" key={i} style={{left:`${x}%`,top:`${y}%`}}><FoxPortrait suit={suit}/></span>)}</div>)}
 {(ace||kismo)&&<div className="art-caption"><span>{kismo?'THE TRICKSTER':info?.name}</span><b>{kismo?'KISMO':info?.symbol.toUpperCase()}</b></div>}
 </div>
}
