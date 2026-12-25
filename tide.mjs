import {contracts,available,complete,current,pendingDevice,deviceHere,stops,temperings} from './shared/tide.mjs'
import {npcs,items,moves} from './shared/rules.mjs'

export function tideAction(w,a,t,i,emit,reward,clearFocus,pass){
 const p=a.profile,d=p.tide,now=w.clock
 if(a.duel||a.hostile>now)return 'Сначала завершите бой с игроком'
 if(!Number.isInteger(i))return 'Неизвестный выбор'
 if(t==='temper'){
   if(now-a.battle<5300)return 'Дождитесь конца боя'
   const v=temperings[i]
   if(!v||!moves[items[p.weapon].kind]||!p.bag.includes(p.weapon))return 'Выберите оружие'
   if(d.mods[p.weapon]===i)return 'Уже нанесено'
   if(p.ore<v.cost)return 'Не хватает руды'
   p.ore-=v.cost;d.mods[p.weapon]=i
   return items[p.weapon].name+' · '+v.name
 }
 const q=contracts[i]
 if(!q||!available(p,i,pass))return 'Пройдите предыдущее задание'
 if(t==='device'){
   const device=deviceHere(p,a.x,a.z)
   if(!device||device.quest!==i)return 'Сначала победите врагов и подойдите к механизму'
   d.used=true
   emit(w,'device',a.id,a.id,{x:device.x,z:device.z,index:i})
   return i===1?'Маяк зажжён':'Топка остыла'
 }
 if(t==='withdraw'&&i===d.active){
   d.active=-1;d.count=0;d.used=false
   return 'Задание отменено'
 }
 const npc=npcs[q.npc],landing=stops[q.npc-7]
 if(t==='sail'){
   if(now-a.battle<5300||now<a.voyage)return 'Перенос пока недоступен'
   clearFocus(w,a)
   a.x=landing.x;a.z=landing.z;a.v=a.j=a.a=0;a.revive=now;a.voyage=now+2200
   emit(w,'sail',a.id,a.id,{x:a.x,z:a.z,index:i})
   return ''
 }
 if(Math.hypot(npc.x-a.x,npc.z-a.z)>4.4)return 'Подойдите к собеседнику'
 if(t==='contract'){
   if(current(p))return 'Завершите взятое задание'
   d.active=i;d.count=0;d.used=false
   return 'Принято · '+q.name
 }
 if(d.active!==i||d.count<q.need)return 'Сначала выполните цель'
 if(pendingDevice(p))return pendingDevice(p).action
 const repeat=complete(p,i)
 d.done|=1<<i;d.active=-1;d.count=0;d.used=false
 reward(w,a,Math.round(q.xp/(repeat?3:1)),Math.round(q.coins/(repeat?3:1)),repeat?1:4,repeat?1:3)
 if(!p.bag.includes(q.item)){p.bag.push(q.item);emit(w,'drop',a.id,a.id,{item:q.item})}
 emit(w,'contractWin',a.id,a.id,{index:i})
 return 'Завершено · '+q.name
}
