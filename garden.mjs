import {peacockEye} from './shared/rules.mjs'

// A pair of successive circles. The second is always on the opposite side.
// The actual centres (including the offset) travel over the regular combat wire.
export function gardenAttack(m,target,now){
 const cycle=m.cycle||0
 m.ax=target.x;m.az=target.z;m.inner=m.facets=0
 if(m.kind===125){
   if(cycle<2){
     m.ax=42+(cycle?5.8:-5.8);m.az=115
     m.inner=3.45;m.radius=27+cycle
     m.wind=now+(m.fury?3050:3860)
   }else if(cycle===2){
     m.radius=5.3;m.wind=now+(m.fury?1400:1890)
   }else{
     m.ax=m.x;m.az=m.z;m.radius=16;m.inner=4.7;m.wind=now+2440
   }
   m.cycle=(cycle+1)%4
 }else if(m.kind===122){
   m.ax=m.x;m.az=m.z;m.radius=cycle?14:7.3;m.inner=cycle?4.5:0
   m.wind=now+(cycle?2490:2140);m.cycle=1-cycle
 }else{
   m.radius=[3.5,4.2,0,4.45,4.6][m.kind-120]
   m.wind=now+(m.kind===124?1530:1650)
 }
}
export function crossGarden(w,m,players,emit){
 if(!peacockEye(m))return
 const first=m.radius===27
 let both=false
 for(const a of players){
   if(!a.hp||a.duel||a.shelter>w.clock||w.clock-a.seen>3500)continue
   const inEye=(a.x-m.ax)**2+(a.z-m.az)**2<m.inner*m.inner
   if(first)a.firstEye=inEye?m.wind:0
   if(!inEye)continue
   a.mana=Math.min(100,a.mana+12)
   emit(w,'eyeShelter',m.id,a.id,{points:first?1:2})
   if(!first&&a.firstEye&&a.firstEye===m.firstEye)both=true
 }
 m.firstEye=first?m.wind:0
 if(first)m.next=w.clock+350
 if(both){
   m.open=m.next=w.clock+4000
   emit(w,'dazzle',m.id,m.id)
 }
}
