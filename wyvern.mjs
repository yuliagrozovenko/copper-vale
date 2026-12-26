import {dragonBreath,sheltered} from './shared/rules.mjs'

export function wyvernAttack(m,q,now){
 const cycle=m.cycle||0
 m.ax=q.x;m.az=q.z;m.inner=m.facets=0
 if(m.kind===161){
   if(cycle%2===0){
     m.ax=202;m.az=37;m.radius=cycle===0?38:39
     m.wind=now+(m.fury?3050:4100)
   }else{
     m.radius=cycle===1?4.65:5.7
     m.wind=now+(m.fury?1370:1900)
   }
   m.cycle=(cycle+1)%4
 }else if(m.kind===158){
   m.ax=m.x;m.az=m.z;m.radius=cycle?14:6;m.inner=cycle?4.6:0
   m.wind=now+(cycle?2100:2300);m.cycle=1-cycle
 }else{
   m.radius=[3.78,4.52,0,4.56,4.73][m.kind-156]
   m.wind=now+(m.kind===160?1580:1740)
 }
}

// Sample at impact. Each survivor can return a single spark to this boss.
export function catchSparks(w,m,players,emit){
 if(!dragonBreath(m))return
 for(const p of players){
   if(!p.hp||p.duel||p.hostile>w.clock||p.shelter>w.clock||w.clock-p.seen>3200)continue
   if(!sheltered(m,p.x,p.z))continue
   p.flare=w.clock+7000
   emit(w,'spark',p.id,m.id)
 }
}

export function volley(w,a,field,attackable,hit,emit){
 const v=a.volley,now=w.clock
 if(!a.hp||a.duel||a.hostile>now||a.profile.path!==53||now>v.until||now-a.seen>3200||Math.hypot(a.x-v.x,a.z-v.z)>24){
   delete a.volley;return
 }
 if(v.next>now)return
 let remaining=4
 for(const b of field){
   if(!attackable(b)||(b.x-v.x)**2+(b.z-v.z)**2>4.5**2)continue
   emit(w,'rainshot',a.id,b.id)
   hit(w,a,b,v.hit)
   if(!--remaining)break
 }
 v.next=now+1000
 if(!--v.n)delete a.volley
}

export function wyvernStrike(w,a,b,restore,emit){
 let bonus=1
 if(a.flare>w.clock&&b.kind===161){
   bonus=1.75;delete a.flare
   emit(w,'backfire',a.id,b.id)
 }
 const run=a.sprintStart
 if(run&&a.profile.path===52&&run.until>w.clock&&Math.hypot(a.x-run.x,a.z-run.z)>=3){
   delete a.sprintStart
   restore(w,a,.12,emit);emit(w,'charge',a.id,b.id)
   bonus*=2
 }
 return bonus
}
