import {organWave,aisle} from './shared/rules.mjs'

const active=(w,p)=>p.hp&&!p.duel&&!(p.hostile>w.clock)&&!(p.shelter>w.clock)&&w.clock-p.seen<3200
export function abbeyAttack(m,q,now){
 const cycle=m.cycle||0
 m.ax=q.x;m.az=q.z;m.inner=m.facets=0
 if(m.kind===179){
   if(!(cycle%2)){
     m.ax=-250;m.az=37;m.radius=44+cycle/2
     m.wind=now+(m.fury?3440:4350)
   }else{
     m.radius=cycle===1?4.6:5.5
     m.wind=now+(m.fury?1440:1890)
   }
   m.cycle=(cycle+1)%4
 }else if(m.kind===176){
   m.ax=m.x;m.az=m.z;m.radius=cycle?6:14;m.inner=cycle?0:4.7
   m.wind=now+(cycle?2190:2370);m.cycle=1-cycle
 }else{
   m.radius=[4,4.42,0,4.83,5.08][m.kind-174]
   m.wind=now+(m.kind===178?1650:1790)
 }
}

// Sample everyone before applying the impact. A second player must be
// standing in the other aisle. Two players on the same side count as one.
export function sing(w,m,people,emit){
 if(!organWave(m))return
 const voices=[]
 let left=false,right=false
 for(const a of people){
   if(!active(w,a))continue
   const side=aisle(m,a.x,a.z)
   if(!side)continue
   if(side<0)left=true
   else right=true
   voices.push([a,side])
 }
 for(const [a,side] of voices){
   const full=left&&right||a.voice?.side===-side&&a.voice.until>w.clock
   a.voice={side,n:full?3:1,until:w.clock+14500}
   a.mana=Math.min(100,a.mana+12)
   emit(w,'choir',a.id,m.id,{points:a.voice.n})
 }
}

export function antiphon(w,a,people,restore,emit){
 const c=a.hymn
 if(!active(w,a)||a.profile.path!==59||w.clock>c.at+1500){delete a.hymn;return}
 if(w.clock<c.at)return
 delete a.hymn
 for(const p of people){
   if(!active(w,p)||p!==a&&(!a.group||p.group!==a.group))continue
   if((p.x-c.x)**2+(p.z-c.z)**2>25)continue
   p.mana=Math.min(100,p.mana+16)
   restore(w,p,.2,emit)
   emit(w,'antiphon',a.id,p.id)
 }
}

export function abbeyStrike(w,a,b,restore,emit){
 let scale=1
 if(b.kind===179&&a.voice?.until>w.clock&&a.voice.n>0){
   a.voice.n--
   scale=1.65
   emit(w,'overtone',a.id,b.id)
 }
 const mark=a.pendulum
 if(a.profile.path===58&&mark?.id===b.id&&mark.until>w.clock){
   // The crossed plane is anchored at the cast point. A pursuing
   // monster cannot trigger the bonus for a player who stood still.
   if((a.x-mark.x)*mark.dx+(a.z-mark.z)*mark.dz<-.5){
     scale*=2.1
     delete a.pendulum
     restore(w,a,.15,emit)
     emit(w,'swingBack',a.id,b.id)
   }
 }
 return scale
}
