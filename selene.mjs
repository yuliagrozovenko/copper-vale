// Alternate between two sides of the arena. The refuge and the follow-up
// use the same coordinates so the telegraph never follows a fleeing player.
export function eclipse(m,target,now){
 const cycle=m.cycle||0
 m.inner=0
 if(m.kind===83||m.kind===80){
   if(cycle===0){
     m.side=m.side===1?-1:1
     m.ax=Math.max(-14,Math.min(14,m.x+m.side*(m.kind===83?4.8:3.9)))
     m.az=m.z;m.radius=23;m.inner=2.65
     m.wind=now+(m.fury?2320:2820)
   }else if(cycle===1){
     m.radius=5.1;m.wind=now+1800
   }else{
     m.ax=target.x;m.az=target.z;m.radius=4.2;m.wind=now+1650
   }
   m.cycle=(cycle+1)%(m.kind===83?3:2)
   return
 }
 m.ax=target.x;m.az=target.z
 m.radius=m.kind===78?2.75:m.kind===79?3.47:m.kind===81?4.25:3.75
 m.wind=now+(m.kind===82?1510:1700)
}
export function breakEclipse(w,m,players,emit){
 if(!m.inner||m.kind!==83&&m.kind!==80)return
 m.next=w.clock+620
 for(const a of players){
   if(!a.hp||a.duel||a.shelter>w.clock||w.clock-a.seen>3200)continue
   if((a.x-m.ax)**2+(a.z-m.az)**2>=m.inner**2)continue
   m.open=w.clock+3000
   emit(w,'eclipse',a.id,m.id)
   break
 }
}
