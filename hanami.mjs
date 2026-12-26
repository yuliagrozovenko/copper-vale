import {moonVeil,inSilver} from './shared/rules.mjs'

export function templeAttack(m,q,now){
 const cycle=m.cycle||0
 m.ax=q.x;m.az=q.z;m.inner=m.facets=0
 if(m.kind===173){
   if(cycle%2===0){
     m.ax=250;m.az=37;m.radius=42+cycle/2
     m.wind=now+(m.fury?3760:4600)
   }else{
     m.radius=cycle===1?4.8:5.63
     m.wind=now+(m.fury?1430:1920)
   }
   m.cycle=(cycle+1)%4
 }else if(m.kind===170){
   m.ax=m.x;m.az=m.z;m.radius=cycle?14:6.1;m.inner=cycle?4.65:0
   m.wind=now+(cycle?2200:2400);m.cycle=1-cycle
 }else{
   m.radius=[3.9,4.52,0,4.72,4.98][m.kind-168]
   m.wind=now+(m.kind===172?1620:1810)
 }
}

function active(a,now){
 return a.hp&&!a.duel&&!(a.hostile>now)&&now-a.seen<=3200
}
export function catchMoon(w,m,players,emit){
 if(!moonVeil(m))return
 for(const a of players){
   if(!active(a,w.clock)||a.shelter>w.clock||!inSilver(m,a.x,a.z))continue
   a.moonray=w.clock+7500
   emit(w,'moonray',a.id,m.id)
 }
}

// Count once per swing. The same step remains available after a mistimed input.
export function blossom(w,a,special,restore,emit){
 const c=a.blossom
 if(a.profile.path!==56||!active(a,w.clock)||c.until<=w.clock||special!==(c.step===1))return 1
 emit(w,'petalStrike',a.id,a.id,{points:++c.step})
 if(c.step===3){delete a.blossom;restore(w,a,.18,emit)}
 return 1.35
}

export function recall(w,a,field,attackable,hit,emit){
 const r=a.recall
 if(!active(a,w.clock)||a.profile.path!==57||w.clock>r.at+1500){delete a.recall;return}
 if(w.clock<r.at)return
 delete a.recall
 const b=field.find(m=>m.id===r.id)
 if(!b||!attackable(b)||b.profile)return
 const d=(a.x-b.x)**2+(a.z-b.z)**2
 if(d>22**2)return
 const double=d>=49
 a.mana=Math.min(100,a.mana+15)
 emit(w,'moonArrow',a.id,b.id,{points:double?2:1})
 hit(w,a,b,r.damage*(double?2:1))
}
