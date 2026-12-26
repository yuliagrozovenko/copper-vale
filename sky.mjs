import {allied,squall,updraft} from './shared/rules.mjs'

export function skyAttack(m,target,now){
 const cycle=m.cycle||0
 m.ax=target.x;m.az=target.z;m.inner=0
 if(m.kind===101){
   // Anchor both currents inside the walkable portion of the terrace.
   if(cycle===0){
     m.ax=Math.max(-116,Math.min(-94,m.x));m.az=Math.min(-99,m.z)
     m.radius=23;m.wind=now+(m.fury?3350:4200)
   }else if(cycle===1){
     m.ax=m.x;m.az=m.z;m.radius=9;m.wind=now+2310
   }else{m.radius=4.75;m.wind=now+(m.fury?1420:1760)}
   m.cycle=(cycle+1)%3
 }else if(m.kind===98){
   m.ax=m.x;m.az=m.z
   m.radius=cycle?14:7;m.inner=cycle?3.9:0
   m.wind=now+(cycle?2640:2240);m.cycle=1-cycle
 }else{
   m.radius=m.kind===96?3:m.kind===97?3.44:m.kind===99?4:3.72
   m.wind=now+(m.kind===100?1550:1740)
 }
}

export function landSquall(w,m,players,emit){
 if(!squall(m))return
 let pads=0
 for(const a of players){
   if(!a.hp||a.duel||a.shelter>w.clock||w.clock-a.seen>3500||!updraft(m,a.x,a.z))continue
   pads|=a.x<m.ax?1:2
   a.mana=Math.min(100,a.mana+25)
   emit(w,'soar',m.id,a.id)
 }
 if(!pads)return
 const duration=pads===3?6000:3500
 m.open=w.clock+duration
 emit(w,'updraft',m.id,m.id,{points:duration})
}

export function shield(w,a,emit,party){
 for(const q of party?Object.values(w.players):[a]){
   if(!q.hp||q.duel||q.hostile>w.clock||w.clock-q.seen>3500)continue
   if(q!==a&&(!allied(q,a)||Math.hypot(a.x-q.x,a.z-q.z)>10))continue
   q.aegisEnd=Math.max(q.aegisEnd||0,w.clock+(party?6000:4000))
   emit(w,'windshield',a.id,q.id)
 }
}

// Each link starts at the last victim, never twice at the same enemy.
export function lightning(field,near,attackable,emit,w){
 for(let jump=0;jump<2;jump++){
   const prev=near[near.length-1]
   let pick,best=49
   for(const q of field){
     if(near.includes(q)||!attackable(q))continue
     const d=(q.x-prev.x)**2+(q.z-prev.z)**2
     if(d<=best){best=d;pick=q}
   }
   if(!pick)break
   near.push(pick)
   emit(w,'arc',prev.id,pick.id)
 }
}
