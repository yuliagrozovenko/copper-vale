// Port attacks use the same positions and timestamps as the visible rings.
export function portAttack(m,target,now){
 m.inner=0
 const cycle=m.cycle||0
 m.ax=target.x;m.az=target.z
 if(m.kind===89){
   if(!cycle){
     m.ax=m.x;m.az=m.z;m.radius=21;m.wind=now+(m.fury?2600:3200)
   }else if(cycle===1){
     m.radius=4.4;m.wind=now+(m.fury?1330:1730)
   }else{
     m.ax=m.x;m.az=m.z;m.radius=9;m.wind=now+2150
   }
   m.cycle=(cycle+1)%3
 }else if(m.kind===86){
   m.radius=cycle?14:4.7;m.wind=now+(cycle?2500:1810)
   if(cycle){m.ax=m.x;m.az=m.z;m.inner=3.14}
   m.cycle=1-cycle
 }else{
   m.radius=m.kind===84?2.81:m.kind===85?3.5:m.kind===87?4:3.64
   m.wind=now+(m.kind===88?1420:1690)
 }
}
// One shared flash per wave. A late or duplicated request cannot consume
// the player's personal block, nor can it reopen the damage window.
export function flash(w,a,emit){
 const m=w.mobs.find(q=>q.kind===89&&q.hp&&q.wind>w.clock&&q.radius===21)
 if(!m||!a.hp||a.duel||a.shelter>w.clock||Math.hypot(m.x-a.x,m.z-a.z)>m.radius)return 'Маяк недоступен'
 if(m.wind-w.clock>1250)return 'Дождитесь бирюзового сигнала'
 m.wind=0;m.open=w.clock+3500;m.next=m.open
 a.battle=w.clock
 emit(w,'beacon',a.id,m.id)
 return 'Маяк зажжён · урон группы +35%'
}
