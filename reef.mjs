import {allied,undertow,onReefRing} from './shared/rules.mjs'

export function reefAttack(m,q,now){
 const cycle=m.cycle||0
 m.ax=q.x;m.az=q.z;m.inner=m.facets=0
 if(m.kind===155){
   if(cycle%2===0){
     m.ax=-154;m.az=37;m.radius=cycle===0?36:37
     m.inner=m.chime||0
     m.wind=now+(m.fury?3050:4100)
   }else{
     m.radius=cycle===1?4.8:5.6
     m.wind=now+(m.fury?1350:1880)
   }
   m.cycle=(cycle+1)%4
 }else if(m.kind===152){
   m.ax=m.x;m.az=m.z;m.radius=cycle?14:6;m.inner=cycle?4.8:0
   m.wind=now+(cycle?2100:2300);m.cycle=1-cycle
 }else{
   m.radius=[3.78,4.52,0,4.56,4.73][m.kind-150]
   m.wind=now+(m.kind===154?1550:1700)
 }
}

// Sample positions at impact. A chord spans at least 120 degrees.
// Even in a full room the bonus can only be awarded once per wave.
export function resolveChorus(w,m,players,emit){
 if(!undertow(m))return
 const choir=players.filter(p=>p.hp&&!p.duel&&!(p.shelter>w.clock)&&w.clock-p.seen<=3200&&onReefRing(m,p.x,p.z))
 if(!choir.length)return
 let pair=false
 for(const [i,p] of choir.entries()){
   const x=p.x-m.ax,z=p.z-m.az
   for(let j=0;j<i&&!pair;j++){
     const u=choir[j].x-m.ax,v=choir[j].z-m.az
     pair=x*u+z*v<=-.5*Math.hypot(x,z)*Math.hypot(u,v)
   }
 }
 const opened=pair||m.chime===1
 if(opened){delete m.chime;m.open=m.next=w.clock+7800}
 else m.chime=1
 for(const p of choir){
   p.mana=Math.min(100,p.mana+15)
   emit(w,'chorus',p.id,m.id,{points:opened?2:1})
 }
}

export function pearlPulse(w,a,players,restore,emit){
 const song=a.pearl,now=w.clock
 if(!a.hp||a.duel||a.hostile>now||a.profile.path!==51||now>song.end||now-a.seen>3200){delete a.pearl;return}
 if(now<song.next)return
 for(const q of players){
   if(!q.hp||q.duel||q.hostile>now||now-q.seen>3200)continue
   if(q!==a&&(!allied(a,q)||Math.hypot(a.x-q.x,a.z-q.z)>12))continue
   restore(w,q,.09,emit);emit(w,'pearl',a.id,q.id)
 }
 // Do not stack missed pulses after a reconnect.
 song.next=now+2000
 if(!--song.n)delete a.pearl
}
