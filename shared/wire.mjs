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
