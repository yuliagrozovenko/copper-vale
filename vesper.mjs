import {allied,gambit,onBoard,safeSquare} from './shared/rules.mjs'

export function vesperAttack(m,q,now){
 const phase=m.cycle||0
 m.ax=q.x;m.az=q.z;m.inner=m.facets=0
 if(m.kind===137){
   if(phase<2){
     m.ax=114;m.az=37;m.radius=30+phase
     m.wind=now+(phase?(m.fury?2070:2670):(m.fury?3010:3890))
   }else if(phase===2){
     m.radius=4.8;m.wind=now+(m.fury?1550:1960)
   }else{
     m.ax=m.x;m.az=m.z;m.radius=15;m.inner=5;m.wind=now+2460
   }
   m.cycle=(phase+1)%4
 }else if(m.kind===134){
   m.ax=m.x;m.az=m.z;m.radius=phase?15:7;m.inner=phase?4.6:0
   m.wind=now+(phase?2450:2100);m.cycle=1-phase
 }else{
   m.radius=[3.5,4.2,0,4.35,4.8][m.kind-132]
   m.wind=now+(m.kind===136?1540:1680)
 }
}
export function resolveBoard(w,m,players,emit){
 if(!gambit(m))return
 const first=m.radius===30
 let solved=false
 for(const a of players){
   if(!a.hp||a.duel||a.shelter>w.clock||w.clock-a.seen>3500)continue
   const correct=onBoard(a.x,a.z)&&safeSquare(m,a.x,a.z)
   if(first)a.firstStep=correct?m.wind:0
   if(!correct)continue
   if(!first&&a.firstStep&&a.firstStep===m.firstStep)solved=true
   a.mana=Math.min(100,a.mana+10)
   emit(w,'stepWon',m.id,a.id,{points:first?1:2})
 }
 m.firstStep=first?m.wind:0
 if(first)m.next=w.clock+280
 if(solved){
   m.open=m.next=w.clock+6000
   emit(w,'checkmate',m.id,m.id)
 }
}
// One shared charge per caster. A personal parry takes priority.
export function intercept(w,b,emit){
 for(const a of Object.values(w.players)){
   if(!(a.oath>w.clock)||!a.hp||a.profile.path!==44||a.duel||a.hostile>w.clock||w.clock-a.seen>3500||
      a!==b&&(!allied(a,b)||(a.x-b.x)**2+(a.z-b.z)**2>100))continue
   a.oath=0;a.mana=Math.min(100,a.mana+20)
   a.battle=b.battle=w.clock
   emit(w,'intercept',a.id,b.id)
   return true
 }
 return false
}
