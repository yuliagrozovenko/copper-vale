import {dreamWave,havenDistance} from './shared/rules.mjs'

const eligible=(w,p)=>p.hp&&!p.duel&&!(p.hostile>w.clock)&&!(p.shelter>w.clock)
export function stagAttack(m,q,now){
 const cycle=m.cycle||0
 m.ax=q.x;m.az=q.z;m.inner=m.facets=0
 if(m.kind===185){
   if(cycle%2===0){
     m.ax=298;m.az=37;m.radius=46+cycle/2
     m.wind=now+(m.fury?3530:4500)
   }else{
     m.radius=cycle===1?4.7:5.7
     m.wind=now+(m.fury?1520:1900)
   }
   m.cycle=(cycle+1)%4
 }else if(m.kind===182){
   if(!cycle){m.ax=m.x;m.az=m.z;m.inner=4.75}
   m.radius=cycle?5.5:14;m.wind=now+(cycle?2060:2500)
   m.cycle=1-cycle
 }else{
   m.radius=[4.2,4.35,0,4.8,5.2][m.kind-180]
   m.wind=now+(m.kind===184?1660:1810)
 }
}
export function starlightPool(w,m,people,emit){
 if(!dreamWave(m))return
 for(const a of people){
   if(!eligible(w,a)||w.clock-a.seen>=3200)continue
   const d=havenDistance(m,a.x,a.z)
   if(d>3.15)continue
   a.dream={until:w.clock+13500,n:d<=1.28?2:1}
   emit(w,'haven',a.id,m.id,{points:a.dream.n})
 }
}
export function dreamStrike(w,a,b,restore,emit){
 if(!eligible(w,a))return 1
 let scale=1
 if(b.kind===185&&a.dream?.until>w.clock&&a.dream.n>0){
   a.dream.n--;scale=1.75;emit(w,'stardust',a.id,b.id)
 }
 if(a.profile.path===61&&a.mirror?.armed&&a.mirror.until>w.clock){
   delete a.mirror;scale*=1.9;emit(w,'wake',a.id,b.id)
 }
 const mark=a.trail
 if(a.profile.path===60&&mark?.id===b.id&&mark.until>w.clock){
   const far=(a.x-b.x)**2+(a.z-b.z)**2>=16
   if(!mark.far&&far){
     mark.far=true;emit(w,'trail',a.id,b.id)
   }else if(mark.far&&!far){
     delete a.trail;scale*=2.4;restore(w,a,.12,emit);emit(w,'pounce',a.id,b.id)
   }
 }
 return scale
}
