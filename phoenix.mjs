import {foes} from './shared/rules.mjs'

// A fresh target is selected for each warning. The second kirin attack
// covers the shelter at the centre of its first ring.
export function windUp(m,q,now){
 const cycle=m.cycle||0,phoenix=m.kind===77,kirin=m.kind===74
 const self=(phoenix||kirin)&&cycle<2
 const ring=self&&cycle===0
 m.cycle=(cycle+1)%(phoenix?3:2)
 m.ax=self?m.x:q.x;m.az=self?m.z:q.z
 m.inner=ring?(phoenix?3:3.5):0
 m.radius=ring?(phoenix?17:11):self?(phoenix?7.2:5.35):[2.79,3.54,0,4.27,3.96,4.45][m.kind-72]
 m.wind=now+(ring?2360:self?2140:phoenix&&m.fury?1430:1650)
}

// Enter at most once per life. All party members can break the same shell.
export function kindle(w,m,emit){
 m.echo=false;m.open=0;m.facets=3;m.ax=m.x;m.az=m.z
 m.wind=w.clock+3900;m.inner=3;m.radius=18
 emit(w,'kindle',m.id,m.focus)
}
export function rekindle(w,m,emit){
 const points=Math.min(foes[77].hp-m.hp,Math.round(foes[77].hp*.22))
 m.hp+=points
 emit(w,'rekindle',m.id,m.focus,{points})
}

// Choose the two closest additional targets in one pass. Stable field
// order resolves equal distances. Never jump between PvE and PvP.
export function sparks(field,primary,valid){
 let a,b,d1=Infinity,d2=Infinity
 for(const q of field){
   if(q===primary||!valid(q))continue
   const d=(q.x-primary.x)**2+(q.z-primary.z)**2
   if(d>81)continue
   if(d<d1){b=a;d2=d1;a=q;d1=d}
   else if(d<d2){b=q;d2=d}
 }
 return b?[a,b]:a?[a]:[]
}
