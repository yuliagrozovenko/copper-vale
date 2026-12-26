import {allied,cap,rootWave,threat,leapWindow} from './shared/rules.mjs'

export function forestAttack(m,target,now){
 const cycle=m.cycle||0
 m.ax=target.x;m.az=target.z;m.inner=0
 if(m.kind===107){
   if(cycle===0){
     m.ax=m.x;m.az=m.z;m.radius=24;m.wind=now+(m.fury?2450:3160)
   }else if(cycle===1){
     m.ax=m.x;m.az=m.z;m.radius=15;m.inner=4.5;m.wind=now+2550
   }else{m.radius=4.7;m.wind=now+(m.fury?1400:1740)}
   m.cycle=(cycle+1)%3
 }else if(m.kind===104){
   m.ax=m.x;m.az=m.z;m.radius=cycle?14:7.2;m.inner=cycle?4:0
   m.wind=now+(cycle?2520:2170);m.cycle=1-cycle
 }else{
   m.radius=m.kind===102?3.14:m.kind===103?3.44:m.kind===105?4:3.85
   m.wind=now+(m.kind===106?1550:1740)
 }
}

// Bind a timed jump to one server-issued deadline. A pose alone never
// grants immunity, nor can a delayed command dodge a subsequent wave.
export function leap(w,a,deadline){
 if(!a.hp||a.duel||a.shelter>w.clock)return
 const left=deadline-w.clock
 if(left<=0||left>leapWindow)return
 const m=w.mobs.find(q=>q.wind===deadline&&rootWave(q)&&q.focus)
 if(m&&threat(m,a.x,a.z))a.leapAt=deadline
}
export function evade(w,m,impact,a,emit){
 if(!rootWave(impact)||a.leapAt!==impact.wind)return false
 delete a.leapAt
 a.mana=Math.min(100,a.mana+20)
 m.open=w.clock+4000
 emit(w,'soarRoot',m.id,a.id)
 return true
}
export function lowestAlly(w,a){
 let recipient=a,lowest=a.hp/cap(a.profile)
 for(const q of Object.values(w.players)){
   if(!q.hp||q===a||q.duel||q.hostile>w.clock||w.clock-q.seen>3500||!allied(a,q))continue
   const ratio=q.hp/cap(q.profile)
   if(ratio<lowest&&(q.x-a.x)**2+(q.z-a.z)**2<=144){lowest=ratio;recipient=q}
 }
 return recipient
}
// A capsule along the actual throw, including the return point.
export function onFlight(a,b,q,width){
 const x=b.x-a.x,z=b.z-a.z,u=q.x-a.x,v=q.z-a.z
 const t=Math.max(0,Math.min(1,(x*u+z*v)/(x*x+z*z||1)))
 return (u-t*x)**2+(v-t*z)**2<=width*width
}
