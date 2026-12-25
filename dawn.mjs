import {npcs} from './shared/rules.mjs'
import {lenses,dials,atDial,dawnPoint,dawnStep,dawnHunting,dawnQuests,dawnSpeaker} from './shared/dawn.mjs'

export function gatherLight(w,a,emit){
 const p=a.profile,d=p.dawn
 if(d.step!==0||!dawnHunting(p)||a.x<38)return
 for(const [i,lens] of lenses.entries()){
   if(d.mask&(1<<i)||Math.hypot(a.x-lens.x,a.z-lens.z)>1.85)continue
   d.mask|=1<<i;d.count++
   emit(w,'lens',a.id,a.id,{index:i})
 }
}
export function dawnAction(w,a,t,i,emit,reward,clearFocus){
 const p=a.profile,d=p.dawn,q=dawnStep(p)
 if(t==='plumes'){
   if(d.step!==dawnQuests.length)return 'Завершите «Слепое солнце»'
   d.plumes=!d.plumes
   if(d.plumes)p.stormWings=false
   return d.plumes?'Крылья рассвета надеты':'Крылья рассвета сняты'
 }
 if(a.duel)return 'Сначала завершите дуэль'
 if(t==='dawnTravel'){
   if(a.hostile>w.clock||w.clock-a.battle<5300)return 'Перенос доступен вне боя'
   if(a.voyage>w.clock&&a.lastStop===dawnPoint(p).z)return 'Переход восстанавливается'
   const {x,z}=dawnPoint(p)
   clearFocus(w,a)
   a.x=x;a.z=z;a.v=a.j=a.a=0;a.revive=w.clock;a.voyage=w.clock+2200;a.lastStop=z
   emit(w,'journey',a.id,a.id,{x,z})
   return ''
 }
 if(!q)return 'Солнце вернулось в сады'
 if(t==='dial'){
   if(d.step!==2||!dawnHunting(p)||!Number.isInteger(i)||i<0||atDial(a.x,a.z)!==i)return 'Подойдите к светилу'
   if(i!==d.count)return 'Следующее светило · '+dials[d.count].name
   d.count++
   emit(w,'light',a.id,a.id,{index:i})
   return 'Светило пробудилось · '+dials[i].name
 }
 const npc=npcs[dawnSpeaker(p)]
 if(i!==d.step||Math.hypot(npc.x-a.x,npc.z-a.z)>4.4)return 'Подойдите к собеседнику'
 if(t==='dawnTake'&&!d.active){
   d.active=true;d.count=d.mask=0
   return 'Принято · '+q.name
 }
 if(t==='dawnFinish'&&d.active&&d.count>=q.need){
   d.active=false;d.step++;d.count=d.mask=0
   reward(w,a,q.xp,q.gold,2,2)
   if(!dawnStep(p)){d.plumes=!p.stormWings;return 'Получены крылья рассвета'}
   return 'Завершено · '+q.name
 }
 return 'Сначала выполните цель'
}
