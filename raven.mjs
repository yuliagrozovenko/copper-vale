import {allied,siege,sealAt} from './shared/rules.mjs'

export function ravenAttack(m,q,now){
 const cycle=m.cycle||0
 m.ax=q.x;m.az=q.z;m.inner=m.facets=0
 if(m.kind===167){
   if(cycle%2===0){
     m.ax=-202;m.az=37;m.radius=40+cycle/2
     m.inner=m.chime||0
     m.wind=now+(m.fury?3650:4700)
   }else{
     m.radius=cycle===1?4.7:5.55
     m.wind=now+(m.fury?1380:1890)
   }
   m.cycle=(cycle+1)%4
 }else if(m.kind===164){
   m.ax=m.x;m.az=m.z;m.radius=cycle?14:6;m.inner=cycle?4.8:0
   m.wind=now+(cycle?2200:2400);m.cycle=1-cycle
 }else{
   m.radius=[3.81,4.4,0,4.68,4.81][m.kind-162]
   m.wind=now+(m.kind===166?1580:1790)
 }
}

const eligible=(p,now)=>p.hp&&!p.duel&&!(p.hostile>now)&&now-p.seen<=3200

// Fold both sides before emitting any events. Occupying one seal twice
// never opens the gate, even with multiple players on the same side.
export function claimSeals(w,m,players,emit){
 if(!siege(m))return
 const occupying=[]
 let mask=m.chime||0
 for(const p of players){
   if(!eligible(p,w.clock)||p.shelter>w.clock)continue
   const side=sealAt(m,p.x,p.z)
   if(!side)continue
   mask|=side
   occupying.push(p)
 }
 if(mask===3){
   delete m.chime
   m.open=m.next=w.clock+8100
 }else if(mask)m.chime=mask
 for(const p of occupying){
   p.mana=Math.min(100,p.mana+12)
   emit(w,'siege',p.id,m.id,{points:mask})
 }
}

export function rally(w,a,emit){
 for(const p of Object.values(w.players)){
   if(!eligible(p,w.clock))continue
   if(a!==p&&(!allied(a,p)||Math.hypot(p.x-a.x,p.z-a.z)>11))continue
   p.banner={n:2,until:w.clock+8000}
   emit(w,'rally',a.id,p.id)
 }
}

export function featherStrike(w,a,b,special,emit){
 const c=a.blackMark
 if(!c||a.profile.path!==55||c.id!==b.id||c.until<=w.clock)return 1
 if(!special){
   if(c.n<3)emit(w,'plucked',a.id,b.id,{points:++c.n})
   return 1
 }
 if(!c.n)return 1
 delete a.blackMark
 emit(w,'unbound',a.id,b.id,{points:c.n})
 return 1+.35*c.n
}

// Consume one charge per swing, regardless of how many targets were hit.
export function standardStrike(w,a,restore,emit){
 if(!a.banner||a.banner.until<=w.clock||a.duel||a.hostile>w.clock)return 1
 if(!--a.banner.n)delete a.banner
 restore(w,a,.06,emit)
 return 1.35
}
