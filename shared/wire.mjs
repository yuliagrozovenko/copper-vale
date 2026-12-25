import {camps,foes} from './rules.mjs'
import {campId} from './dawn.mjs'

// A 0.5 client indexes a static table of 21 camps. It cannot decode new rows.
export function legacyFrame(frame){
 const grave=frame.grave?.shrine>=4?{...frame.grave,shrine:0}:frame.grave
 return {...frame,grave,mobs:frame.mobs.slice(0,21)}
}
// Far, undamaged creatures are displayed at their camp on the map.
// Include every fought or fallen creature so a respawn is visible immediately.
export function compact(frame,ack,revision,sparse=false){
 const mobs=[]
 for(const [i,m] of frame.mobs.entries()){
   const engaged=m.focus||m.wind||m.frozen>frame.now||m.fury
   if(sparse&&!engaged&&m.hp===foes[m.kind].hp&&(m.x-frame.x)**2+(m.z-frame.z)**2>34**2)continue
   const row=[Math.round(m.x*100),Math.round(m.z*100),m.hp]
   if(engaged){
     row.push(m.focus,m.wind,Math.round(m.ax*100),Math.round(m.az*100),m.radius,m.frozen||0,!!m.fury,m.threatens!==false)
     if(m.inner)row.push(m.inner)
   }
   if(sparse)row.unshift(i)
   mobs.push(row)
 }
 const {profile,...other}=frame
 return {...other,mobs,sparse:sparse||undefined,revision,profile:ack===revision?undefined:profile}
}
const dormant=camps.map(([kind,x,z],i)=>Object.freeze({id:campId(i),kind,x,z,hp:foes[kind].hp,focus:'',wind:0,ax:0,az:0,radius:0,frozen:0,fury:false,threatens:true,inner:0}))
export function expand(frame,last){
 if(!frame.revision)return frame
 if(!frame.profile){
   if(last?.revision!==frame.revision||last.id!==frame.id)throw Error('Missing profile revision')
   frame.profile=last.profile
 }
 const list=frame.sparse?dormant.slice():[]
 for(const row of frame.mobs){
   const i=frame.sparse?row.shift():list.length
   const [x,z,hp,focus='',wind=0,ax=0,az=0,radius=0,frozen=0,fury=false,threatens=true,inner=0]=row
   list[i]={id:campId(i),kind:camps[i][0],x:x/100,z:z/100,hp,focus,wind,ax:ax/100,az:az/100,radius,frozen,fury,threatens,inner}
 }
 frame.mobs=list
 return frame
}

// Protocol 7 omits fields in their resting state. Retain the full packet shape
// for the game loop, including independent empty arrays for each snapshot.
const defaults={hostile:0,shelter:0,attacker:'',grave:null,group:'',ask:'',mana:100,
 duel:'',invite:'',dead:0,correct:false,message:'',member:false,anchor:0,ordinal:0,
 guard:0,slow:0,burn:0,expires:0,limit:0}
export function quiet(frame){
 for(const [k,v] of Object.entries(defaults))if(frame[k]===v)delete frame[k]
 for(const k of ['events','chat','others'])if(!frame[k].length)delete frame[k]
 if(!frame.moon?.phase&&!frame.moon?.report&&!(frame.moon?.ready>frame.now))delete frame.moon
 return frame
}
export function unpack(frame,last){
 return expand({...defaults,events:[],others:[],chat:[],moon:{actors:[],phase:0,ends:0,mode:0,ready:0},...frame},last)
}
// Older clients do not have the new materials, gear or class tables.
const oldGear=i=>i===24?9:i===21||i===23?1:i>=20?0:i
const legacyHero=p=>({...p,weapon:oldGear(p.weapon),armor:oldGear(p.armor),path:p.path>=4?0:p.path})
export function beforeTide(frame,wire){
 const p=frame.profile
 const q={...frame,mobs:frame.mobs.slice(0,28),others:frame.others.map(legacyHero),
   profile:{...legacyHero(p),bag:[...new Set(p.bag.map(oldGear))]},
   grave:frame.grave?.shrine>=5?{...frame.grave,kind:3,shrine:0}:frame.grave,
   events:frame.events.filter(e=>!(e.weapon>=20||e.item>=20||e.path>=4))}
 return wire===6?q:legacyFrame(q)
}
