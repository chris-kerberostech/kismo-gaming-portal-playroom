import type {SoundCue} from './sound-events';
import {ASSET_BASE} from './assets';
const CARD_FILES=['cardPlace1','cardPlace2','cardSlide1','cardSlide2'] as const;
/** Recorded CC0 card foley, plus a quiet, single soft turn cue. */
class GameAudio{
 private context:AudioContext|null=null;private master:GainNode|null=null;private enabled=true;private listeners=new Set<()=>void>();private buffers=new Map<string,AudioBuffer>();private loading:Promise<void>|null=null;private playIndex=0;private drawIndex=0;
 constructor(){try{this.enabled=localStorage.getItem('nine-tails-sound')!=='off'}catch{}}
 isEnabled=()=>this.enabled;
 subscribe=(fn:()=>void)=>{this.listeners.add(fn);return()=>{this.listeners.delete(fn)}};
 setEnabled(value:boolean){this.enabled=value;if(this.master&&this.context)this.master.gain.setTargetAtTime(value ? 0.55 : 0,this.context.currentTime,.015);try{localStorage.setItem('nine-tails-sound',value?'on':'off')}catch{};this.listeners.forEach(f=>f());if(value)void this.unlock()}
 async unlock(){if(!this.enabled)return;try{if(!this.context){const AudioCtor=window.AudioContext??(window as Window&{webkitAudioContext?:typeof AudioContext}).webkitAudioContext;if(!AudioCtor)return;this.context=new AudioCtor();this.master=this.context.createGain();this.master.gain.value=.55;this.master.connect(this.context.destination)}if(this.context.state==='suspended')await this.context.resume();void this.preload()}catch{/* A blocked audio device never interrupts the game. */}}
 private preload():Promise<void>{if(this.loading)return this.loading;if(!this.context)return Promise.resolve();const ctx=this.context;this.loading=Promise.all(CARD_FILES.map(async file=>{try{const response=await fetch(`${ASSET_BASE}/audio/${file}.wav`);if(!response.ok)throw Error('Missing audio');const buffer=await ctx.decodeAudioData(await response.arrayBuffer());this.buffers.set(file,buffer)}catch{console.warn(`Card audio could not load: ${file}`)}})).then(()=>{});return this.loading}
 play(cue:SoundCue,delay=0){const ctx=this.context;if(!this.enabled||!ctx||ctx.state!=='running'||!this.master)return;
 if(cue==='turn'){const at=ctx.currentTime+delay;this.note(392,at,.19,.085);return}
 const file=cue==='draw'?`cardSlide${++this.drawIndex%2+1}`:`cardPlace${++this.playIndex%2+1}`;
 const play=()=>{const buffer=this.buffers.get(file);if(!buffer||!this.enabled||ctx.state!=='running'||!this.master)return;const source=ctx.createBufferSource(),gain=ctx.createGain();source.buffer=buffer;gain.gain.value=cue==='draw' ? 0.9 : 1;source.connect(gain).connect(this.master);source.onended=()=>{source.disconnect();gain.disconnect()};source.start(ctx.currentTime+delay)};
 if(this.buffers.has(file))play();else void this.preload().then(play);
 }
 private note(frequency:number,at:number,duration:number,volume:number){const ctx=this.context!,osc=ctx.createOscillator(),gain=ctx.createGain();osc.type='sine';osc.frequency.value=frequency;gain.gain.setValueAtTime(.0001,at);gain.gain.exponentialRampToValueAtTime(volume,at+.015);gain.gain.exponentialRampToValueAtTime(.0001,at+duration);osc.connect(gain).connect(this.master!);osc.onended=()=>{osc.disconnect();gain.disconnect()};osc.start(at);osc.stop(at+duration+.02)}
}
export const gameAudio=new GameAudio();
