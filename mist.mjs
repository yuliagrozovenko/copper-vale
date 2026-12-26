import {bloomStorm,springX,springZ,springRadius,heartRadius} from './shared/rules.mjs'

export function mistAttack(m,target,now){
 const cycle=m.cycle||0
 m.ax=target.x;m.az=target.z;m.inner=m.facets=0
 if(m.kind===143){
   if(cycle%2===0){
     m.ax=m.x;m.az=m.z;m.radius=cycle===0?32:33
     m.wind=now+(m.fury?4750:6200)
   }else{
     m.radius=cycle===1?4.8:15
     if(cycle===3){m.ax=m.x;m.az=m.z;m.inner=5}
     m.wind=now+(m.fury?1710:2240)
   }
   m.cycle=(cycle+1)%4
 }else if(m.kind===140){
   m.ax=m.x;m.az=m.z;m.radius=cycle?6.6:15;m.inner=cycle?0:4.7
   m.wind=now+(cycle?2120:2450);m.cycle=1-cycle
 }else{
   m.radius=[3.6,4.35,0,4.47,4.64][m.kind-138]
   m.wind=now+(m.kind===142?1610:1730)
 }
}

// Carrying light is bound to the exact attack deadline. The server samples
// both visits from movement, never from a client pickup command.
export function deliverLight(w,m,players,emit){
 if(!bloomStorm(m)||w.clock>=m.wind)return false
 for(const a of players){
   if(!a.hp||a.duel||a.shelter>w.clock||w.clock-a.seen>3200)continue
   if(a.lightSeed!==m.wind){
     if(Math.hypot(a.x-springX(m),a.z-springZ)<=springRadius){
       a.lightSeed=m.wind;emit(w,'seed',a.id,a.id)
     }
   }else if(Math.hypot(a.x-m.ax,a.z-m.az)<=heartRadius){
     for(const p of players)if(p.lightSeed===m.wind)delete p.lightSeed
     m.wind=0;m.radius=0;m.open=m.next=w.clock+7000
     a.mana=Math.min(100,a.mana+30)
     emit(w,'awaken',a.id,m.id)
     return true
   }
 }
 return false
}
