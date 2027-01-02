import {lanterns,lanternMask} from '../shared/lanterns.mjs'
import {preference} from './edition'
import {assetRoot} from './xsenplay'
import * as foley from './foley'
import {landscape,position,silenced,type Arc,type Progress} from './soundscape'
import {deviceIndex} from './deviceProfiles'

// The bank stores 11 recordings at 1.8 s intervals. Skip padding at the end of
// each one so quiet slots don't occupy voices during a fight.
const lengths=[.28,.39,.94,.25,.63,.24,.59,.85,1.52,1.78,1.58]
type Anchor={x:number,z:number,pan:number,gain:number}
type Voice={
 source:AudioBufferSourceNode,gain:GainNode,clip:foley.Clip,at:number,end:number,priority:number,device?:number,lamp?:number,preview:boolean,
 space?:{anchor:Anchor,depth:GainNode,stereo?:StereoPannerNode}
}
export function sound(){
 let focus:Anchor|undefined,spatialStart:number|undefined,listenerX=0,listenerZ=0,refresh=0,ambientActive=false
 let ctx:AudioContext|undefined,bank:AudioBuffer|undefined,track:AudioBufferSourceNode|undefined
 let master:GainNode,music:GainNode,fx:GainNode
 const knobs=['music','effects'].map(id=>document.getElementById(id) as HTMLInputElement)
 const pauses=new Set<string>(),voices=new Set<Voice>()
 const projected={pan:0,gain:0}
 const textures=new Map<foley.Clip,AudioBuffer>()
 const lastDevice=new Float64Array(foley.deviceSounds.length).fill(-Infinity)
 const lastLevel=new Float64Array(lastDevice.length)
 const lastLamp=new Float64Array(lanterns.length).fill(-Infinity)
 let lampFinals=0
 const loading=new Set<string>(),retryAt=new Map<string,number>()
 const controller=new AbortController()
 const mobile=window.matchMedia?.('(pointer: coarse)').matches??false
 let budget=mobile?8:12,disposed=false,effectsEnabled=false
 const blocked=()=>disposed||document.hidden||pauses.size>0
 const enabled=()=>effectsEnabled&&!blocked()&&ctx?.state==='running'
 function release(voice:Voice){
   if(!voices.delete(voice))return
   voice.source.onended=null
   voice.source.stop()
   voice.source.disconnect()
   voice.gain.disconnect()
   voice.space?.stereo?.disconnect()
   voice.space?.depth.disconnect()
 }
 function clear(){
   voices.forEach(release)
   lastDevice.fill(-Infinity)
   lastLamp.fill(-Infinity);lampFinals=0
   walk(NaN,NaN,0,0)
   outdoors(0,0,0,0,true)
 }
 async function load(c:AudioContext,name:'fx'|'music'){
   if(loading.has(name)||performance.now()<(retryAt.get(name)??0))return
   loading.add(name)
   try{
     const r=await fetch(assetRoot+name+'03.mp3',{signal:controller.signal})
     if(!r.ok)throw Error('audio')
     const buffer=await c.decodeAudioData(await r.arrayBuffer())
     if(disposed)return
     if(name==='fx')bank=buffer
     else{
       track=c.createBufferSource()
       track.buffer=buffer
       track.loop=true
       track.connect(music)
       track.start()
     }
   }catch{
     // Retry a missing recording on a later interaction, never in the render loop.
     retryAt.set(name,performance.now()+15000)
   }finally{loading.delete(name)}
 }
 function recordings(c:AudioContext){
   if(!bank&&Number(knobs[1].value)>0)void load(c,'fx')
   if(!track&&Number(knobs[0].value)>0)void load(c,'music')
 }
 function mix(){
   if(!ctx)return
   const musicLevel=Number(knobs[0].value)/140,effectsLevel=Number(knobs[1].value)/137
   music.gain.setTargetAtTime(musicLevel,ctx.currentTime,.075)
   fx.gain.setTargetAtTime(effectsLevel,ctx.currentTime,.03)
   effectsEnabled=effectsLevel>0
   if(!effectsEnabled)clear()
 }
 function unlock(){
   if(blocked())return
   if(!ctx){
     if(!window.AudioContext||!knobs.some(k=>Number(k.value)>0))return
     try{ctx=new AudioContext({latencyHint:'interactive'})}catch{return}
     music=ctx.createGain();fx=ctx.createGain();master=ctx.createGain()
     music.gain.value=fx.gain.value=0
     const limiter=ctx.createDynamicsCompressor()
     limiter.threshold.value=-12;limiter.knee.value=9;limiter.ratio.value=5
     limiter.attack.value=.003;limiter.release.value=.15
     music.connect(limiter);fx.connect(limiter);limiter.connect(master);master.connect(ctx.destination)
     mix()
   }
   master.gain.value=1
   if(ctx.state!=='running')void ctx.resume().catch(()=>{})
   recordings(ctx)
 }
 // Visibility, platform pause and rewarded-ad pause may overlap in any order.
 function sync(){
   if(!ctx||disposed)return
   if(blocked()){
     master.gain.value=0
     clear()
     void ctx.suspend().catch(()=>{})
   }else{
     // A suspend request may still be pending before the state has changed.
     if(ctx.state==='running')void ctx.resume().catch(()=>{})
     unlock()
   }
 }
 function pause(value:boolean,reason='game'){
   if(value)pauses.add(reason)
   else pauses.delete(reason)
   sync()
 }
 function hide(e:PageTransitionEvent){
   if(e.persisted)pause(true,'page')
   else dispose()
 }
 function show(){pause(false,'page')}
 function dispose(){
   if(disposed)return
   disposed=true
   controller.abort()
   clear()
   track?.stop();track?.disconnect()
   track=undefined;bank=undefined
   textures.clear()
   if(ctx)void ctx.close().catch(()=>{})
   ctx=undefined
   knobs.forEach(knob=>knob.oninput=null)
   removeEventListener('keydown',unlock)
   removeEventListener('pointerdown',unlock)
   removeEventListener('pagehide',hide)
   removeEventListener('pageshow',show)
   document.removeEventListener('visibilitychange',sync)
 }
 function restoreVolume(){
   knobs.forEach((knob,i)=>{
     let saved=null
     try{saved=localStorage.getItem(preference('vale.'+knob.id))}catch{}
     knob.value=saved?.trim()&&Number.isFinite(Number(saved))?String(Math.min(100,Math.max(0,Number(saved)))):i?'65':'32'
   })
   mix()
 }
 restoreVolume()
 knobs.forEach(knob=>{
   knob.oninput=()=>{
     if(ctx)mix()
     unlock()
     try{localStorage.setItem(preference('vale.'+knob.id),knob.value)}catch{}
   }
 })
 addEventListener('keydown',unlock)
 addEventListener('pointerdown',unlock)
 addEventListener('pagehide',hide)
 addEventListener('pageshow',show)
 document.addEventListener('visibilitychange',sync)

 function weakestVoice(previewOnly=false){
   let weakest:Voice|undefined
   for(const v of voices){
     if(previewOnly&&!v.preview)continue
     if(!weakest||v.priority<weakest.priority||(v.priority===weakest.priority&&v.end<weakest.end))weakest=v
   }
   return weakest
 }
 function emit(clip:foley.Clip,delay:number,level:number,speed:number,priority:number,device?:number,previewStart?:number,lamp?:number){
   const c=ctx
   if(!c||!enabled()||level<=0||speed<=0||!Number.isFinite(delay+level+speed))return
   if(typeof clip==='number'&&(!bank||!lengths[clip]))return
   const preview=previewStart!==undefined
   if(!preview&&focus&&!(focus.gain*level>.003))return
   const at=(previewStart??spatialStart??c.currentTime)+Math.max(0,delay)
   let ambience=0
   for(const v of voices){
     if(v.end<=c.currentTime){release(v);continue}
     if(!v.priority)ambience++
     if(v.preview===preview&&v.device===device&&v.lamp===lamp&&v.clip===clip&&Math.abs(v.at-at)<.025&&v.priority>=priority&&
       Math.abs((v.space?.anchor.pan??0)-(focus?.pan??0))<.32)return
   }
   if(!priority&&ambience>=(mobile?3:4))return
   if(voices.size>=budget){
     const sample=priority>0&&weakestVoice(true)
     if(sample&&(!preview||sample.priority<=priority))release(sample)
     else{
       if(preview)return
       const weakest=weakestVoice()!
       if(weakest.priority>priority||(priority<2&&weakest.priority===priority))return
       release(weakest)
     }
   }
   let buffer=bank,offset=0
   if(typeof clip==='number')offset=clip*1.8
   else{
     buffer=textures.get(clip)
     if(!buffer){
       const data=foley.texture(clip)
       buffer=c.createBuffer(1,data.length,foley.textureRate(clip))
       buffer.getChannelData(0).set(data)
       textures.set(clip,buffer)
     }
   }
   if(!buffer||offset>=buffer.duration)return
   const length=typeof clip==='number'?Math.min(lengths[clip],buffer.duration-offset):buffer.duration
   const rate=Math.min(2.5,Math.max(.45,speed)),end=at+length/rate
   const source=c.createBufferSource(),gain=c.createGain()
   source.buffer=buffer
   source.playbackRate.value=rate
   const amp=Math.min(1,level)
   gain.gain.setValueAtTime(0,at)
   gain.gain.linearRampToValueAtTime(amp,at+Math.min(.003,(end-at)*.2))
   gain.gain.setValueAtTime(amp,end-Math.min(.03,(end-at)*.3))
   gain.gain.linearRampToValueAtTime(0,end)
   source.connect(gain)
   const voice:Voice={source,gain,clip,at,end,priority,device,preview,lamp}
   if(!preview&&focus){
     const depth=c.createGain(),stereo=c.createStereoPanner?.()
     depth.gain.value=focus.gain
     gain.connect(depth)
     if(stereo){
       stereo.pan.value=focus.pan
       depth.connect(stereo);stereo.connect(fx)
     }else depth.connect(fx)
     voice.space={anchor:{...focus},depth,stereo}
   }else gain.connect(fx)
   voices.add(voice)
   source.onended=()=>release(voice)
   source.start(at,offset,length)
 }
 // Scope a cue without leaking the previous emitter into UI or local sounds.
 function spatial(dx:number,dz:number,angle:number,callback:()=>void){
   const saved=focus,previousStart=spatialStart
   spatialStart=previousStart??ctx?.currentTime
   const {pan,gain}=position(dx,dz,angle,projected)
   focus={x:listenerX+dx,z:listenerZ+dz,pan,gain}
   try{callback()}finally{focus=saved;spatialStart=previousStart}
 }
 // A preview shares the mixer cap, but it never steals a live game voice.
 // All layers use one timestamp, even when a material needs initial synthesis.
 function endAudition(){
   for(const v of voices)if(v.preview)release(v)
 }
 function audition(weapon:number,special:boolean,forge:number,charged:boolean){
   endAudition()
   if(!ctx||!enabled())return
   const start=ctx.currentTime
   foley.audition((clip,delay,level,rate,priority)=>{
     emit(clip,delay,level,rate,priority,undefined,start)
   },weapon,special,forge,charged)
 }
 const walk=foley.walker(emit)
 function device(quest:number,x:number,z:number,volume=1){
   if(!ctx||!enabled()||!(volume>0)||!Number.isFinite(volume)||focus?.gain===0)return
   const i=deviceIndex(quest,x,z)
   if(i<0)return
   const now=ctx.currentTime
   // Ignore repeated snapshots. A group confirmation may replace a softer
   // bystander's cue, but a second bystander cannot drown out the party.
   if(now-lastDevice[i]<.3&&volume<=lastLevel[i])return
   for(const v of voices)if(v.device===i)release(v)
   lastDevice[i]=now;lastLevel[i]=volume
   foley.mechanism((clip,delay,level,rate,priority)=>{
     if(budget===6&&priority===1&&volume>.5)return
     emit(clip,delay,level,rate,priority,i)
   },i,volume)
 }
 function lantern(id:number,dx:number,dz:number,angle:number,rank:number,finale:boolean){
   if(!ctx||!enabled()||!lanterns[id]||!Number.isFinite(dx+dz+angle))return
   const now=ctx.currentTime
   // Replay protection is per lamp. The final confirmation can upgrade an
   // earlier ordinary response, even if both arrive in the same frame.
   const bit=1<<id
   if(now-lastLamp[id]<.55&&(!finale||(lampFinals&bit)))return
   lastLamp[id]=now
   lampFinals=finale?lampFinals|bit:lampFinals&~bit
   for(const v of voices)if(v.lamp===id)release(v)
   spatial(dx,dz,angle,()=>foley.lantern((clip,delay,level,rate,priority)=>{
     emit(clip,delay,level,rate,priority,undefined,undefined,id)
   },id,rank,finale,budget===6))
 }
 const outdoors=landscape((dx,dz,angle,clip,delay,level,rate,priority,index,lamp)=>{
   if(lamp!==undefined&&ctx&&ctx.currentTime-lastLamp[lamp]<2)return
   if(index!==undefined&&ctx&&ctx.currentTime-lastDevice[index]<foley.deviceSounds[index].pulse)return
   spatial(dx,dz,angle,()=>emit(clip,delay,level,rate,priority,index,undefined,lamp))
 })
 function environment(x:number,z:number,angle:number,dt:number,economy:boolean,forecast='',found?:readonly number[],arc?:Arc,progress?:Progress,time?:number){
   if(!enabled()||!ctx||!Number.isFinite(x+z+angle))return
   const moved=(listenerX-x)**2+(listenerZ-z)**2>64
   listenerX=x;listenerZ=z
   // Follow the camera continuously during a long sound without scheduling
   // AudioParam updates on every render frame. Mono devices retain attenuation.
   const silent=economy||!(dt>0)||moved
   if(moved||(silent&&ambientActive)||(refresh-=dt)<=0){
     refresh=.075
     for(const v of voices){
       if(!v.space)continue
       if(!v.priority&&(silent||(v.device!==undefined&&silenced(v.device,progress))||
          (v.lamp!==undefined&&!(lanternMask(progress)&(1<<v.lamp))))){release(v);continue}
       const {anchor,depth,stereo}=v.space
       const {pan,gain}=position(anchor.x-x,anchor.z-z,angle,projected)
       if(!gain){release(v);continue}
       if(Math.abs(pan-anchor.pan)>.008){
         stereo?.pan.setTargetAtTime(pan,ctx.currentTime,.046)
         anchor.pan=pan
       }
       if(Math.abs(gain-anchor.gain)>.005){
         depth.gain.setTargetAtTime(gain,ctx.currentTime,.046)
         anchor.gain=gain
       }
     }
   }
   ambientActive=!economy&&dt>0
   outdoors(x,z,angle,dt,economy,forecast,found,arc,progress,time)
 }
 function terrain(x:number,z:number,jump:number,dt:number,economy=false,contact?:number,weapon=0,armor=7,rank=0){
   if(!enabled())return
   budget=economy?6:mobile?8:12
   while(voices.size>budget)release(weakestVoice()!)
   walk(x,z,jump,dt,economy,contact,weapon,armor,rank)
 }
 return {
   restoreVolume,pause,dispose,terrain,spatial,environment,audition,endAudition,
   thunder(bearing:number,angle:number){
     spatial(5*Math.sin(bearing),5*Math.cos(bearing),angle,()=>emit('thunder',0,.54,.93+.09*Math.sin(bearing),0))
   },
   play:(i:number,delay=0,volume=.73,speed=1)=>emit(i,delay,volume,speed,2),
   swing:(id:number,strong:boolean,vol:number,forge=0,charged=false)=>foley.strike(emit,id,strong,vol,forge,charged),
   cast:(path:number,weapon:number,vol:number,forge=0)=>foley.cast(emit,path,weapon,vol,forge),
   armourHit:(armor:number,delay:number,vol:number,points:number,lean:boolean)=>foley.armourHit(emit,armor,delay,vol,points,lean),
   mob:(kind:number,vol:number,phase:foley.EnemyPhase='slam',delay?:number)=>foley.mob(emit,kind,vol,phase,delay),
   npc:(index:number)=>foley.npc(emit,index),
   device,lantern,
   cue:(type:string,seed=0)=>foley.cue(emit,type,seed)
 }
}
