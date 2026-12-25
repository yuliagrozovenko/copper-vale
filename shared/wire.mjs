import {camps} from './rules.mjs'

// Preserve the old verbose format for tabs running earlier builds. The map
// always gets every camp. Unchanged profiles and dormant combat fields stay local.
export function compact(frame,ack,revision){
 const mobs=frame.mobs.map(m=>{
   const row=[Math.round(m.x*100),Math.round(m.z*100),m.hp]
   if(m.focus||m.wind||m.frozen>frame.now||m.fury){
     row.push(m.focus,m.wind,Math.round(m.ax*100),Math.round(m.az*100),m.radius,m.frozen||0,!!m.fury,m.threatens!==false)
   }
   return row
 })
 const {profile,...other}=frame
 return {...other,mobs,revision,profile:ack===revision?undefined:profile}
}
export function expand(frame,last){
 if(!frame.revision)return frame
 if(!frame.profile){
   if(last?.revision!==frame.revision||last.id!==frame.id)throw Error('Missing profile revision')
   frame.profile=last.profile
 }
 frame.mobs=frame.mobs.map(([x,z,hp,focus='',wind=0,ax=0,az=0,radius=0,frozen=0,fury=false,threatens=true],i)=>({
   id:'m'+i,kind:camps[i][0],x:x/100,z:z/100,hp,focus,wind,ax:ax/100,az:az/100,radius,frozen,fury,threatens
 }))
 return frame
}
