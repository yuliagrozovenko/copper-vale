import {allied} from './shared/rules.mjs'

export function fjordAttack(m,target,now){
 const cycle=m.cycle||0
 m.ax=target.x;m.az=target.z;m.inner=m.facets=0
 if(m.kind===131){
   if(cycle===0){
     m.ax=-7;m.az=117;m.radius=29;m.wind=now+(m.fury?3340:4250)
   }else if(cycle===1){
     m.radius=5.1;m.wind=now+(m.fury?1440:1900)
   }else{
     m.ax=m.x;m.az=m.z;m.radius=16;m.inner=4.8;m.wind=now+2460
   }
   m.cycle=(cycle+1)%3
 }else if(m.kind===128){
   m.ax=m.x;m.az=m.z;m.radius=cycle?14:7.8;m.inner=cycle?4.7:0
   m.wind=now+(cycle?2520:2170);m.cycle=1-cycle
 }else{
   m.radius=[3.6,4.35,0,4.6,4.7][m.kind-126]
   m.wind=now+(m.kind===130?1580:1710)
 }
}
export function hymn(w,a,emit){
 if(a.duel||a.hostile>w.clock){a.slow=0;return}
 for(const q of Object.values(w.players)){
   if(q!==a&&(!allied(a,q)||!q.hp||q.duel||q.hostile>w.clock||w.clock-q.seen>3500||
     (a.x-q.x)**2+(a.z-q.z)**2>144))continue
   q.slow=q.burn=0
   if(q.cd.special>w.clock)q.cd.special=Math.max(w.clock,q.cd.special-4000)
   emit(w,'hymn',a.id,q.id)
 }
}
