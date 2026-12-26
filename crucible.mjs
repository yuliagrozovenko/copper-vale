import {smelting,cap} from './shared/rules.mjs'

export function furnaceAttack(m,target,now){
 const cycle=m.cycle||0
 m.ax=target.x;m.az=target.z;m.inner=m.facets=0
 if(m.kind===119){
   if(!cycle){
     m.ax=m.x;m.az=m.z;m.radius=26;m.facets=2
     m.wind=now+(m.fury?3320:4550)
   }else if(cycle===1){
     m.ax=m.x;m.az=m.z;m.radius=16;m.inner=4.8;m.wind=now+2440
   }else{m.radius=5.45;m.wind=now+(m.fury?1360:1690)}
   m.cycle=(cycle+1)%3
 }else if(m.kind===116){
   m.ax=m.x;m.az=m.z;m.radius=cycle?14:7.4;m.inner=cycle?4:0
   m.wind=now+(cycle?2370:2130);m.cycle=1-cycle
 }else{
   m.radius=[3.5,4,0,4.3,4.5][m.kind-114]
   m.wind=now+(m.kind===118?1450:1660)
 }
}

// Only the selected enemy counts. Splash damage and spells cannot move the
// sequence forward. The second blow may come from another player.
export function breakCore(w,a,m,special,emit){
 if(!smelting(m)||m.wind<=w.clock)return
 if(m.facets===2&&!special){
   m.facets=1
   a.cd.special=w.clock
   a.cd.attack=Math.min(a.cd.attack,w.clock+180)
   emit(w,'expose',a.id,m.id)
 }else if(m.facets===1&&special){
   m.wind=m.facets=m.inner=0
   m.open=m.next=w.clock+4000
   emit(w,'quench',a.id,m.id)
 }
}
export function stoke(w,a,emit){
 const q=a.forgeFire
 if(!q||q.until<=w.clock||a.profile.path!==39)return 1
 emit(w,'stoke',a.id,a.id,{points:++q.n})
 if(q.n===3){
   delete a.forgeFire
   a.cd.cast=Math.max(w.clock,a.cd.cast-4000)
 }
 return 1+.25*q.n
}
export const resolveSteel=a=>1+.8*Math.max(0,1-a.hp/cap(a.profile))
