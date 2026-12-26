import {cityGate,commission,errands,merchantAt,shops} from './shared/aurora.mjs'
import {cap} from './shared/rules.mjs'
export function cityAction(w,a,t,i,emit,reward,clearFocus){
 const p=a.profile,now=w.clock
 if(!Number.isInteger(i))return 'Выберите действие'
 if(a.duel||a.hostile>now||now-a.battle<5300)return 'Сначала завершите бой'
 if(t==='caravan'){
   if(now<a.voyage)return 'Перенос пока недоступен'
   clearFocus(w,a)
   Object.assign(a,cityGate,{a:Math.PI/2,j:0,v:0,revive:now,voyage:now+2200})
   emit(w,'caravan',a.id,a.id,cityGate)
   return ''
 }
 if(t==='livery'){
   if(p.guild!==errands.length)return 'Завершите поручение гильдии'
   p.livery=!p.livery
   return p.livery?'Надет герб Аурелии':'Возвращён прежний облик'
 }
 if(t==='courier'){
   const job=commission(p)
   if(!job||i!==(p.guild||0))return 'Проверьте этап поручения'
   if(!merchantAt(a,job.id))return 'Подойдите к мастеру'
   p.guild=i+1
   if(commission(p))return commission(p).text
   reward(w,a,320,85,3)
   p.livery=true
   return 'Получен герб Аурелии · смена облика в рюкзаке'
 }
 const sale=shops[i]
 if(!sale||!merchantAt(a,sale.id))return 'Подойдите к прилавку'
 if(p.coins<sale.price)return 'Не хватает монет'
 if(sale.meal){
   if(a.hp===cap(p)&&a.mana>=100)return 'Силы уже восстановлены'
   a.hp=cap(p);a.mana=100
 }
 p.coins-=sale.price
 p.ore+=sale.ore||0;p.potions+=sale.potions||0
 return sale.name+' · −'+sale.price+' монет'
}
