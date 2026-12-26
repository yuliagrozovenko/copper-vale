import {allied,stillWater} from './shared/rules.mjs'

export function palaceAttack(m,target,now){
 const cycle=m.cycle||0
 m.ax=target.x;m.az=target.z;m.inner=0
 if(m.kind===113){
   if(!cycle){
     m.ax=m.x;m.az=m.z;m.radius=25;m.wind=now+(m.fury?2740:3600)
   }else if(cycle===1){
     m.ax=m.x;m.az=m.z;m.radius=16;m.inner=4.7;m.wind=now+2500
   }else{m.radius=5.1;m.wind=now+(m.fury?1370:1710)}
   m.cycle=(cycle+1)%3
 }else if(m.kind===110){
   m.ax=m.x;m.az=m.z;m.radius=cycle?14:7.6;m.inner=cycle?4:0
   m.wind=now+(cycle?2350:2100);m.cycle=1-cycle
 }else{
   m.radius=[3.4,3.8,0,4.2,4.3][m.kind-108]
   m.wind=now+(m.kind===112?1450:1660)
 }
}
// Resolve against the deadline, even when the next packet arrives late.
export function quiet(w,m,impact,a,emit){
 if(!stillWater(impact)||a.rippleUntil>impact.wind||a.j>.03||a.v>.12||a.revive>impact.wind-1000)return false
 m.open=w.clock+4000
 a.mana=Math.min(100,a.mana+20)
 emit(w,'quiet',m.id,a.id)
 return true
}
function nearby(w,a,b){
 return a===b||b.hp&&!b.duel&&!(b.hostile>w.clock)&&w.clock-b.seen<=3500&&allied(a,b)&&(a.x-b.x)**2+(a.z-b.z)**2<=144
}
export function ringBell(w,a,emit){
 for(const b of Object.values(w.players))if(nearby(w,a,b)){
   b.cd.parry=w.clock
   if(b.cd.heal>w.clock)b.cd.heal=Math.max(w.clock,b.cd.heal-5000)
   emit(w,'chime',a.id,b.id)
 }
}
// A mark belongs to its caster. One weapon skill can consume at most
// one mark per enemy, including when several artists are in the party.
export function unseal(w,a,m,emit){
 for(const q of Object.values(w.players)){
   if(q.ink?.id!==m.id||q.ink.until<=w.clock||q.profile.path!==36||!q.hp||q.duel||
     (q!==a&&(!allied(a,q)||w.clock-q.seen>3500)))continue
   delete q.ink
   a.mana=Math.min(100,a.mana+20)
   emit(w,'unseal',a.id,m.id)
   return 1.6
 }
 return 1
}
