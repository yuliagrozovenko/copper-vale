import {allied,inLight,requiem} from './shared/rules.mjs'

export function cathedralAttack(m,target,now){
 const cycle=m.cycle||0
 m.ax=target.x;m.az=target.z;m.inner=0
 if(m.kind===95){
   if(!cycle){
     // Successive verses alternate sides. Both the HUD and damage use
     // these coordinates, even when a new player joins during the cast.
     m.side=m.side===1?-1:1
     m.ax=m.x+4*m.side;m.az=m.z;m.radius=22;m.wind=now+(m.fury?3050:3900)
   }else if(cycle===1){
     m.ax=m.x;m.az=m.z;m.radius=8;m.wind=now+2150
   }else{m.radius=4.5;m.wind=now+(m.fury?1380:1790)}
   m.cycle=(cycle+1)%3
 }else if(m.kind===92){
   if(cycle){m.ax=m.x;m.az=m.z;m.inner=3.45}
   m.radius=cycle?14:4.7;m.wind=now+(cycle?2470:1850)
   m.cycle=1-cycle
 }else{
   m.radius=m.kind===90?2.82:m.kind===91?3.34:m.kind===93?3.88:3.54
   m.wind=now+(m.kind===94?1520:1760)
 }
}

export function endVerse(w,m,players,emit){
 if(!requiem(m))return
 for(const a of players){
   if(!a.hp||a.duel||a.shelter>w.clock||w.clock-a.seen>3500||!inLight(m,a.x,a.z))continue
   a.mana=Math.min(100,a.mana+20)
   m.open=w.clock+3500
   emit(w,'verse',a.id,m.id)
 }
}

export function accord(w,a,emit){
 for(const q of Object.values(w.players)){
   if(!q.hp||q.duel||q.hostile>w.clock||q!==a&&!allied(q,a)||Math.hypot(a.x-q.x,a.z-q.z)>12)continue
   q.mana=Math.min(100,q.mana+18)
   if(q.cd.special>w.clock)q.cd.special=Math.max(w.clock,q.cd.special-2000)
   emit(w,'accord',a.id,q.id)
 }
}
