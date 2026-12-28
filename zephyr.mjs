import {tempestArc,beaconAt} from './shared/rules.mjs'

export function zephyrAttack(m,q,now){
 const cycle=m.cycle||0
 m.ax=q.x;m.az=q.z;m.inner=0
 if(m.kind===197){
   if(cycle%2===0){
     m.ax=346;m.az=37;m.radius=50+cycle/2
     m.wind=now+(m.fury?3860:4640)
   }else{
     m.radius=cycle===1?4.65:5.7
     m.wind=now+(m.fury?1560:1970)
   }
   m.cycle=(cycle+1)%4
 }else if(m.kind===194){
   if(!cycle){m.ax=m.x;m.az=m.z;m.inner=4.8}
   m.radius=cycle?5.5:14;m.wind=now+(cycle?2340:2660)
   m.cycle=1-cycle
 }else{
   m.radius=[4,4.6,0,4.8,5.25][m.kind-192]
   m.wind=now+(m.kind===196?1700:1890)
 }
}
// Resolve both lights from positions at the same instant, once per wave.
// Two visitors at one beacon cannot trigger the cooperative bonus.
export function lightBeacons(w,m,people,restore,emit){
 if(!tempestArc(m))return
 let active=0
 for(const a of people){
   if(!a.hp||a.duel||a.hostile>w.clock||a.shelter>w.clock||w.clock-a.seen>=3200)continue
   const beacon=beaconAt(m,a.x,a.z)
   if(!beacon)continue
   active|=beacon
   if(beacon===1){
     a.volt=w.clock+12000
     emit(w,'goldArc',a.id,m.id)
   }else{
     restore(w,a,.28,emit)
     emit(w,'blueArc',a.id,m.id)
   }
 }
 if(active===3){
   m.open=m.next=w.clock+4100
   emit(w,'overload',m.id,m.id)
 }
}

export function zephyrStrike(w,a,b,special,primary,restore,emit){
 let scale=1
 if(b.kind===197&&a.volt>w.clock){
   delete a.volt;scale=2;emit(w,'flashArc',a.id,b.id)
 }
 const spin=a.rotor
 if(primary&&a.profile.path===64&&spin?.until>w.clock){
   if(!special)spin.n=Math.min(spin.n+1,3)
   else if(spin.n){
     a.mana=Math.min(100,a.mana+spin.n*5)
     scale*=1+.6*spin.n
     delete a.rotor;emit(w,'turbine',a.id,b.id,{points:spin.n})
   }
 }
 const mark=a.plasma
 if(a.profile.path===65&&mark?.id===b.id&&mark.until>w.clock&&mark.ready<=w.clock){
    delete a.plasma;restore(w,a,.14,emit);scale*=2.45
    emit(w,'detonate',a.id,b.id)
 }
 return scale
}
