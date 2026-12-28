import {chargeSide,gems,npcs,regionAt} from '../shared/rules.mjs'
import {lanterns,lanternMask} from '../shared/lanterns.mjs'
import {dials,lenses} from '../shared/dawn.mjs'
import {devices,complete,chapterStart,pendingDevice} from '../shared/tide.mjs'
import {deviceProfiles} from './deviceProfiles'
import {crystal,greeting,deviceSounds,mechanism,type Clip,type Material} from './foley'

export type Arc={ax:number,az:number,radius:number}
type Project=(dx:number,dz:number,angle:number,clip:Clip,delay:number,level:number,rate:number,priority:number,device?:number,lamp?:number)=>void

// The camera faces (sin(angle), cos(angle)). Cap the stereo spread so a cue
// is still audible with one earbud, and keep the player centred at zero range.
export function position(dx:number,dz:number,angle:number,out={pan:0,gain:0}){
 const d=Math.hypot(dx,dz)
 out.pan=.82*(dx*Math.cos(angle)-dz*Math.sin(angle))/Math.max(.92,d)
 out.gain=Math.min(1,Math.max(0,(32-d)/10))/(1+.056*Math.max(0,d-.8))
 return out
}

type Point={
 x:number,z:number,radius:number,kind:'mill'|'gem'|'npc'|'device'|'water'|'fire'|'lens'|'lantern',
 clip:Clip,index:number
}
// Register each point only in cells touched by its hearing radius. No work
// scales with the total number of NPCs or mechanisms during a frame.
const cells=new Map<number,Point[]>()
const cell=(v:number)=>Math.floor(v/12)
const key=(a:number,b:number)=>a*65536+b
function add(x:number,z:number,radius:number,kind:Point['kind'],clip:Clip,index=0){
 const point={x,z,radius,kind,clip,index}
 for(let i=cell(x-radius);i<=cell(x+radius);i++)for(let j=cell(z-radius);j<=cell(z+radius);j++){
   const k=key(i,j),bucket=cells.get(k)
   if(bucket)bucket.push(point)
   else cells.set(k,[point])
 }
}
gems.forEach(([x,z],i)=>add(x,z,7,'gem','glass',i))
npcs.forEach(({x,z},i)=>add(x,z,4.2,'npc',greeting[i],i))
type Story={active:number,used?:boolean,beacon?:number}
export type Progress={lanterns?:number,tide:Story&{stories?:Record<number,Story>}}
devices.forEach(({x,z},i)=>add(x,z,6,'device',deviceSounds[i].touch,i))
// A repeatable quest can have a permanent completion bit and a live, partially
// completed sequence. Active and paused sequences take precedence.
export function silenced(i:number,progress?:Progress){
 if(!progress?.tide)return false
 const {quest}=devices[i],t=progress.tide
 const stage=t.active===quest?t:t.stories?.[chapterStart(quest)]
 if(stage?.active===quest)return !!stage.used||deviceProfiles[i].slot<(stage.beacon??0)
 return complete(progress,quest)
}
lenses.forEach(({x,z},i)=>add(x,z,5,'lens','glass',i))
dials.forEach(({x,z},i)=>add(x,z,5,'lens','steel',i+3))
// Match the sails, waterfall, fountain, vault torches and furnace on the map.
add(-15,11.37,13,'mill','creak')
add(16,8.2,12,'water','surf')
add(105,-51,9,'water','stream')
for(const d of [-1,1]){
 for(let x=-60;x>-78;x-=5)add(x,-19+4.75*d,6,'fire','embers')
 for(let j=0;j<5;j++)add(-56+d*2.46,82+1.6*j,4,'fire','embers')
}
for(let j=-9;j<=9;j++)if(Math.abs(j)%3===1)add(-56+2.3*j,125.6,9,'fire','embers')

// Only lit lamps crackle. Their small hearing radius and low priority keep
// the crystal by the meadow and combat events clear.
lanterns.forEach(({x,z},i)=>add(x,z,2.88,'lantern','embers',i))

export function nearest(x:number,z:number,found:readonly number[],progress?:Progress){
 const bucket=cells.get(key(cell(x),cell(z)))
 if(!bucket)return
 const target=progress?.tide&&pendingDevice(progress)
 let best:Point|undefined,score=0
 for(const p of bucket){
   if(p.kind==='gem'&&found.includes(p.index))continue
   if(p.kind==='lantern'&&(!(lanternMask(progress)&(1<<p.index))||best?.kind==='gem'))continue
   if(p.kind==='device'&&silenced(p.index,progress))continue
   const power=1-((x-p.x)**2+(z-p.z)**2)/(p.radius*p.radius)
   const weight=p.kind==='device'&&target===devices[p.index]?2:p.kind==='gem'?1.5:p.kind==='mill'?1.2:p.kind==='npc'?.77:p.kind==='lantern'?.52:1
   if(power*weight>score){best=p;score=power*weight}
 }
 return best
}

function bed(name:string,forecast:string,x:number,z:number):Material{
 if(forecast.includes('Дождь')||forecast.includes('Гроза'))return 'drizzle'
 if(forecast.includes('Снег'))return 'flurry'
 if(forecast.includes('Под водой'))return 'stream'
 if(/кузниц|горнило|лавов|багряная|цитадель/i.test(name))return 'embers'
 if(forecast.includes('Под сводами')||/зал |склеп|храм|собор|пещер|башн|аббатство|дворец/i.test(name))return 'hollow'
 if(x>=-25&&x<=24&&z>=-6.5&&z<=12.5)return 'stream'
 if(/вод|озеро|берег|гавань|прилив|отлива|левиафана|кораллов|порт|грот|брод|верфь|заводь|причал/i.test(name))return 'surf'
 if(/сад|бор|лес|чаща|роща|дубрав|террас|оранжерея|луг/i.test(name))return 'leaves'
 return 'wind'
}
const empty:readonly number[]=[]
export function landscape(project:Project){
 let x0=NaN,z0=NaN,scan=0,cooldown=0,quiet=0,breeze=0,blink=0,cycle=0,lastArc=0
 let previous:Point|undefined
 return (x:number,z:number,angle:number,dt:number,economy:boolean,forecast='',found:readonly number[]=empty,arc?:Arc,progress?:Progress,time?:number)=>{
   if(!(dt>0)||dt>.25||!Number.isFinite(x+z+angle)){
     x0=NaN
     return
   }
   if(!Number.isFinite(x0)||(x-x0)**2+(z-z0)**2>64){
     cooldown=quiet=0;scan=.11;breeze=.8;lastArc=0;previous=undefined
   }
   x0=x;z0=z
   // The two safe beacons swap roles. Sound only the nearest one and give it
   // precedence over decorative effects for the duration of a storm warning.
   if(arc){
     if(arc.radius!==lastArc||(blink-=dt)<=0){
       const gold=chargeSide(arc,x)===1
       project(arc.ax+(x<arc.ax?-5:5)-x,arc.az-4-z,angle,gold?'steel':'glass',0,.32,gold?.73:1.28,2)
       blink=1.36;lastArc=arc.radius
     }
     return
   }
   lastArc=0
   if(economy){x0=NaN;return}
   if((breeze-=dt)<=0){
     const name=regionAt(x,z),clip=bed(name,forecast,x,z)
     let seed=0
     for(let i=0;i<name.length;i++)seed=(seed*31+name.charCodeAt(i))%997
     const precipitation=clip==='drizzle'||clip==='flurry',fog=forecast.includes('Туман')
     const rate=(.86+.21*seed/997+.023*(cycle%3))*(fog?.8:1)
     const dir=seed+cycle++*2.38
     project(4*Math.sin(dir),4*Math.cos(dir),angle,clip,0,precipitation?.149:fog?.084:.124,rate,0)
     breeze=precipitation?(clip==='drizzle'?1.46:1.23)/rate:2.52+(seed%19)*.089
   }
   cooldown-=dt;quiet-=dt
   if((scan-=dt)>0)return
   scan=.21
   const p=nearest(x,z,found,progress)
   if(!p){previous=undefined;return}
   // Hysteresis prevents a fast turn between two adjacent props from causing
   // a chorus of notifications. The mill cadence follows its four sails.
   if(quiet>0||(p===previous&&cooldown>0))return
   const dx=p.x-x,dz=p.z-z
   const gain=1-(dx*dx+dz*dz)/(p.radius*p.radius)
   if(gain<.18)return
   let lead=0
   const synced=p.kind==='device'&&time!==undefined&&progress?.tide&&pendingDevice(progress)===devices[p.index]
   if(synced){
     // The hint reaches maximum size at a quarter-cycle. Schedule the contact
     // on the audio clock before that peak, independent of the cell scan rate.
     const {pulse,seed,accent}=deviceProfiles[p.index]
     const phase=(time+accent)/pulse+seed/65536-.25
     lead=(Math.ceil(phase)-phase)*pulse
     if(lead>.5)return
   }
   previous=p;quiet=1.28
   cooldown=pointSound(project,p,dx,dz,angle,lead,gain)-(synced?.5:0)
 }
}

// Capture a point only when it emits. The per-frame update has no callbacks
// closing over the listener position or the current game time.
function pointSound(project:Project,p:Point,dx:number,dz:number,angle:number,lead:number,gain:number){
 const send=(clip:Clip,delay:number,level:number,rate:number)=>project(dx,dz,angle,clip,lead+delay,level*gain,rate,0,p.kind==='device'?p.index:undefined)
 const rate=.83+.36*((p.index*73+37)%211)/211
 switch(p.kind){
   case 'gem':crystal(send,p.index,true);return 3.55
   case 'mill':send('creak',0,.31,.73);send('wood',.45,.17,.64);return Math.PI/(2*.39)
   case 'water':send(p.clip,0,.219,.92);send('water',.55,.137,1.14);return 2.18
   case 'fire':send('embers',0,.185,rate);return 2.4
   case 'npc':send('cloth',0,.142,rate);send(p.clip,.091,.119,rate*.9);return 6.48
   case 'lens':send(p.clip,0,.156,rate);return 4.8
   case 'lantern':
     project(dx,dz,angle,p.clip,0,.148*gain,rate,0,undefined,p.index)
     return 3.36+rate
   case 'device':mechanism(send,p.index,1,true);return deviceSounds[p.index].pulse
 }
}
