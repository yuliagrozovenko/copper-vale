import {allied,conjunction,standingOn} from './shared/rules.mjs'

export function solarAttack(m,target,now){
 const cycle=m.cycle||0
 m.ax=target.x;m.az=target.z;m.inner=m.facets=0
 if(m.kind===149){
   if(!(cycle%2)){
     m.ax=154;m.az=37;m.radius=cycle===0?34:35
     m.wind=now+(m.fury?3100:4200)
   }else{
     m.radius=cycle===1?4.7:14
     if(cycle===3){m.ax=m.x;m.az=m.z;m.inner=4.8}
     m.wind=now+(m.fury?1630:2100)
   }
   m.cycle=(cycle+1)%4
 }else if(m.kind===146){
   m.ax=m.x;m.az=m.z;m.radius=cycle?14:6.25;m.inner=cycle?4.8:0
   m.wind=now+(cycle?2080:2310);m.cycle=1-cycle
 }else{
   m.radius=[3.78,4.52,0,4.56,4.73][m.kind-144]
   m.wind=now+(m.kind===148?1560:1710)
 }
}

// Sample the two pads once on impact. Two champions on one pad are
// protected individually but don't count as two alignments.
export function alignSun(w,m,players,emit){
 if(!conjunction(m))return
 let mask=0
 for(const a of players){
   if(!a.hp||a.duel||a.shelter>w.clock||w.clock-a.seen>3200)continue
   const pad=standingOn(m,a.x,a.z)
   if(pad<0)continue
   mask|=1<<pad
   a.mana=Math.min(100,a.mana+20)
   emit(w,'sunseal',a.id,m.id)
 }
 if(mask)m.open=m.next=w.clock+(mask===3?9000:5000)
}

export function orbit(w,a,emit){
 const now=w.clock
 if(a.duel||a.hostile>now){
   if(a.cd.special>now)a.cd.special=Math.max(now,a.cd.special-2000)
   return
 }
 for(const q of Object.values(w.players)){
   if(!q.hp||q.duel||q.hostile>now||now-q.seen>3200)continue
   if(q!==a&&(!allied(a,q)||Math.hypot(q.x-a.x,q.z-a.z)>13))continue
   if(q.cd.special>now)q.cd.special=Math.max(now,q.cd.special-5000)
   else q.mana=Math.min(100,q.mana+20)
   emit(w,'orbit',a.id,q.id)
 }
}
