import {assetRoot} from './xsenplay'
import {items} from '../shared/rules.mjs'
// All sounds are recordings. The SFX file stores 11 cues in 1.8 s slots.
export function sound(){
 let ctx:AudioContext|undefined,bank:AudioBuffer|undefined,song:AudioBuffer|undefined
 let muted=false
 let music:GainNode,fx:GainNode
 const knobs=['music','effects'].map(id=>document.getElementById(id) as HTMLInputElement)
 const mix=()=>{
   if(!ctx)return
   music.gain.setTargetAtTime(Number(knobs[0].value)/140,ctx.currentTime,.075)
   fx.gain.setTargetAtTime(Number(knobs[1].value)/137,ctx.currentTime,.03)
 }
 knobs.forEach((knob,i)=>{
   try{knob.value=localStorage.getItem('vale.'+knob.id)??(i?'65':'32')}catch{}
   knob.oninput=()=>{mix();try{localStorage.setItem('vale.'+knob.id,knob.value)}catch{}}
 })
 const unlock=()=>{
   if(document.hidden||muted)return
   if(ctx){if(ctx.state!=='running')void ctx.resume().catch(()=>{});return}
   if(!window.AudioContext)return
   const c=ctx=new AudioContext()
   void c.resume().catch(()=>{})
   music=c.createGain();music.connect(c.destination)
   fx=c.createGain();fx.connect(c.destination);mix()
   const read=async(name:string)=>{
     const r=await fetch(assetRoot+name+'03.mp3')
     if(!r.ok)throw Error('audio')
     return c.decodeAudioData(await r.arrayBuffer())
   }
   read('fx').then(v=>bank=v).catch(()=>{})
   read('music').then(v=>{
     song=v;const track=c.createBufferSource()
     track.buffer=song;track.loop=true;track.connect(music);track.start()
   }).catch(()=>{})
 }
 addEventListener('keydown',unlock);addEventListener('pointerdown',unlock)
 document.addEventListener('visibilitychange',()=>{
   if(document.hidden)void ctx?.suspend().catch(()=>{})
   else if(ctx)unlock()
 })
 function play(i:number,delay=0,volume=.73,speed=1){
   if(!ctx||!bank||ctx.state!=='running')return
   const src=ctx.createBufferSource(),gain=ctx.createGain()
   src.buffer=bank;src.playbackRate.value=speed;gain.gain.value=volume
   src.connect(gain);gain.connect(fx);src.start(ctx.currentTime+delay,1.8*i,1.78)
 }
 function swing(w:number,strong:boolean,vol:number){
   const kind=items[w].kind
   if(kind==='warbow'||kind==='bow'||kind==='crossbow'){play(3,0,vol);if(strong){play(3,.093,vol,.89);play(3,.196,vol,1.12)}}
   if(kind==='cannon'){play(7,.034,vol,.67);play(0,.271,vol,strong?.64:.81)}
   if(kind==='hammer'){play(1,.058,vol,.61);play(7,.19,vol,strong?.77:.95)}
   if(kind==='harp'){play(4,.05,vol,1.31);if(strong)play(10,.205,vol,1.1)}
   if(kind==='lance'||kind==='sword'||kind==='axe'||kind==='trident'||kind==='scythe'){play(1,.02,vol,kind==='axe'?.68:1);if(strong)play(7,.21,vol)}
   if(kind==='crescent'){play(1,.02,vol,1.28);play(1,.179,vol,.93);if(strong)play(4,.227,vol,1.43)}
   if(kind==='kukri'){play(1,0,vol*.81,1.13);play(6,.09,vol*.7,1.15);if(strong)play(7,.19,vol,.89)}
   if(kind==='rotor'){play(1,0,vol,1.07);play(4,.085,vol*.54,1.3);if(strong)play(6,.163,vol*.74,1.39);return}
   if(kind==='coil'){play(10,0,vol,.89);play(8,.088,vol*.67,1.32);if(strong)play(4,.208,vol*.58,.97);return}
   if(kind==='estoc'){play(1,0,vol,1.42);play(4,.098,vol*.57,1.54);if(strong)play(6,.186,vol*.61,1.24);return}
   if(kind==='lute'){play(9,0,vol,1.16);play(7,.161,vol*.74,1.28);if(strong)play(8,.257,vol*.62,1.33);return}
   if(kind==='sickle'){play(1,0,vol,1.19);play(4,.114,vol*.65,1.38);if(strong)play(6,.211,vol*.62,1.07);return}
   if(kind==='dreamorb'){play(7,0,vol,1.41);play(9,.126,vol*.52,.83);if(strong)play(8,.243,vol*.68,1.13);return}
   if(kind==='poleaxe'){play(1,.01,vol,.82);play(6,.145,vol*.65,.84);if(strong)play(4,.241,vol*.67,.9);return}
   if(kind==='lyre'){play(8,0,vol,.97);play(9,.16,vol*.6,1.24);if(strong)play(7,.268,vol*.63,1.21);return}
   if(kind==='naginata'){play(1,.01,vol,1.14);play(4,.13,vol*.56,1.25);if(strong)play(7,.27,vol*.67,.9);return}
   if(kind==='yumi'){play(3,0,vol,.89);play(8,.132,vol*.62,1.34);if(strong)play(9,.265,vol*.73,.89);return}
   if(kind==='flamberge'){play(1,.01,vol,.8);play(7,.16,vol*.71,.71);if(strong)play(6,.255,vol*.56,1.08);return}
   if(kind==='censer'){play(8,0,vol*.81,.82);play(4,.13,vol*.68,1.23);if(strong)play(10,.33,vol*.68,.66);return}
   if(kind==='partisan'){play(7,.027,vol,.78);play(9,.139,vol*.71,strong?.66:.97);if(strong)play(6,.271,vol*.6,.93);return}
   if(kind==='longbow'){play(3,0,vol*.8,.92);play(9,.14,vol*.68,1.28);if(strong)play(10,.33,vol*.68,.81);return}
   if(kind==='anchor'){play(7,.035,vol,.61);play(1,.148,vol*.73,strong?.62:.87);if(strong)play(6,.27,vol*.6,.72)}
   if(kind==='conch'){play(4,0,vol*.78,.69);play(8,.14,vol*.67,1.14);if(strong)play(10,.33,vol*.68,1.34)}
   if(kind==='mace'){play(1,.035,vol,.72);play(7,.138,vol*.65,strong?.59:.84);if(strong)play(10,.27,vol*.4,.66)}
   if(kind==='atlas'){play(8,0,vol*.83,1.19);play(4,.12,vol*.67,1.4);if(strong)play(9,.32,vol*.63,1.2)}
   if(kind==='flute'){play(4,0,vol*.61,1.26);play(8,.111,vol*.45,1.16);if(strong)play(10,.27,vol*.77,1.15)}
   if(kind==='cards'){play(1,0,vol*.58,1.66);play(4,.096,vol*.69,strong?1.42:1.16);if(strong)play(10,.18,vol*.63,1.32)}
   if(kind==='halberd'){play(6,0,vol*.87,.76);play(1,.088,vol,.8);if(strong)play(5,.19,vol,.72)}
   if(kind==='pick'){play(6,0,vol*.94,strong?.72:.91);play(9,.146,vol*.62,strong?.81:1.04)}
   if(kind==='horn'){play(8,0,vol*.78,strong?.62:.87);play(10,.177,vol*.53,strong?.72:1.16)}
   if(kind==='twinblade'){play(9,0,vol*.81,strong?.73:1.04);play(5,.13,vol*.63,strong?.94:1.21)}
   if(kind==='shuttle'){play(10,0,vol*.74,strong?.91:1.28);play(8,.17,vol*.51,1.45)}
   if(kind==='greatsword'){play(5,0,vol*.81,strong?.73:.97);play(6,.16,vol*.49,strong?.82:1.04)}
   if(kind==='scepter'){play(7,0,vol*.71,strong?.84:1.25);play(10,.12,vol*.53,1.21)}
   if(kind==='brush'){play(8,0,vol*.55,strong?.83:1.41);play(4,.13,vol*.47,1.28)}
   if(kind==='bell'){play(10,0,vol*.82,strong?.78:1.13);play(6,.17,vol*.51,1.23)}
   if(kind==='bough'){play(8,0,vol*.6,strong?.9:1.28);play(4,.08,vol*.52,1.15)}
   if(kind==='boomerang'){play(5,0,vol,strong?.83:1.18);play(7,.29,vol*.55,1.36)}
   if(kind==='aegis'){play(6,0,vol,strong?.8:1.04);play(7,.09,vol*.56,1.3)}
   if(kind==='parasol'){play(4,0,vol*.8,strong?.8:1.29);play(10,.08,vol*.64,1.18)}
   if(kind==='claws'){play(5,0,vol,1.3);play(1,.087,vol*.81,strong?.89:1.55)}
   if(kind==='violin'){play(4,0,vol,strong?1.36:1.17);play(10,.115,vol*.61,1.42)}
   if(kind==='pistol'){play(6,0,vol,strong?.84:1.26);play(1,.052,vol*.81,.82)}
   if(kind==='harpoon'){play(4,0,vol,1.63);play(9,.122,vol*.87,strong?.81:1.22)}
   if(kind==='labrys'){play(1,.01,vol,.68);play(9,.146,vol,strong?.74:.89)}
   if(kind==='mirror'){play(4,.01,vol,1.29);play(10,.135,vol*.74,strong?1.15:1.39)}
   if(kind==='glaive'){play(1,.01,vol,.78);play(9,.17,vol,strong?1.35:.98)}
   if(kind==='lantern'){play(4,.03,vol,1.26);play(10,.198,vol*.81,strong?.89:1.18)}
   if(kind==='orrery'){play(4,.015,vol,.85);play(10,.168,vol,strong?1.38:1.13)}
   if(kind==='bastard'){play(1,.052,vol,.78);play(9,.197,vol*.65,strong?.74:1.04)}
   if(kind==='flail'){play(1,.018,vol,.68);play(7,.238,vol,strong?.8:1.26)}
   if(kind==='hourglass'){play(4,.018,vol,1.31);play(10,.198,vol,strong?.76:1.18)}
   if(kind==='grimoire'){play(4,.02,vol,.82);play(10,.153,vol,strong?1.28:.97)}
   if(kind==='rapier'){play(1,.018,vol,1.28);if(strong)play(5,.153,vol,1.3)}
   if(kind==='dagger'||kind==='sabre'||kind==='katana'){play(1,0,vol,1.44);play(5,.148,vol);if(strong)play(0,.255,vol,1.27)}
   if(kind==='staff'||kind==='disc'||kind==='orb'||kind==='fan'){play(4,.03,vol);if(strong)play(10,.18,vol)}
 }
 return {play,swing,pause(value:boolean){
   muted=value
   if(muted)void ctx?.suspend().catch(()=>{})
   else if(ctx)unlock()
 }}
}
