import {irisWave} from './shared/rules.mjs'

export function irisAttack(m,q,now){
 const cycle=m.cycle||0
 m.ax=q.x;m.az=q.z;m.inner=m.facets=0
 if(m.kind===191){
   if(cycle%2===0){
     m.ax=-298;m.az=37;m.radius=48+cycle/2
     m.facets=2
     m.wind=now+(m.fury?3760:4690)
   }else{
     m.radius=cycle===1?4.8:5.8
     m.wind=now+(m.fury?1520:1900)
   }
   m.cycle=(cycle+1)%4
 }else if(m.kind===188){
   if(!cycle){m.ax=m.x;m.az=m.z;m.inner=4.85}
   m.radius=cycle?5.7:14;m.wind=now+(cycle?2250:2620)
   m.cycle=1-cycle
 }else{
   m.radius=[4.1,4.55,0,4.9,5.25][m.kind-186]
   m.wind=now+(m.kind===190?1720:1850)
 }
}

// Everyone shares the boss's two beats. Extra hits of the same type
// never advance or erase the other player's contribution.
export function duet(w,a,m,skill,emit){
 if(!irisWave(m)||!(m.wind>w.clock)||!m.facets||a.duel||a.hostile>w.clock)return
 if(m.facets===2&&!skill){
   m.facets=1
   emit(w,'downbeat',a.id,m.id)
 }else if(m.facets===1&&skill){
   m.wind=m.facets=m.inner=0
   m.next=m.open=w.clock+3300
   emit(w,'coda',a.id,m.id)
 }
}

export function irisStrike(w,a,b,special,restore,emit){
 const mark=a.stance
 if(a.profile.path===62&&mark?.id===b.id&&mark.until>w.clock){
   if(mark.first===undefined){
     mark.first=special
     emit(w,'stance',a.id,b.id)
   }else if(mark.first!==special){
     delete a.stance;a.mana=Math.min(100,a.mana+16)
     emit(w,'lunge',a.id,b.id)
     return 2.3
   }
 }
 if(!special&&a.profile.path===63&&a.tempo?.until>w.clock&&!--a.tempo.n){
   delete a.tempo
   for(const p of Object.values(w.players)){
     if(!p.hp||p.duel||p.hostile>w.clock||w.clock-p.seen>=3200)continue
     if(p!==a&&(!a.group||p.group!==a.group||p.shelter>w.clock))continue
     if((a.x-p.x)**2+(a.z-p.z)**2>64)continue
     restore(w,p,.14,emit)
     emit(w,'crescendo',a.id,p.id)
   }
   return 2
 }
 return 1
}
