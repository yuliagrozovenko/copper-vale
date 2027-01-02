import {current} from './shared/tide.mjs'
import {dawnStep} from './shared/dawn.mjs'
import {items,isBoss,classes,level,prices,supply,npcs,jobs,jobNPC,tier,rarity} from './shared/rules.mjs'

const change=(p,i,n)=>{
 if(!i)p.ore+=n
 else if(i===1)p.potions+=n
 else p.loot[i+12]=(p.loot[i+12]||0)+n
}
export function earn(w,player,kind,emit){
 const p=player.profile
 const q=current(p)
 if(q?.kind===kind)p.tide.count=Math.min(q.need,p.tide.count+1)
 const dawn=dawnStep(p)
 if(p.dawn.active&&dawn?.kind===kind)p.dawn.count=Math.min(dawn.need,p.dawn.count+1)
 if(p.accepted&&jobs[p.story]?.kind===kind)p.count=Math.min(jobs[p.story].need,p.count+1)
 const roll=Math.random(),boss=isBoss(kind)
 if(!boss&&roll>.42)return
 const band=boss?(kind===3?2:3):kind>=4?(roll<.08?3:2):kind===2&&roll<.15?2:1
 const index=12+band*2+Math.floor(Math.random()*2)
 if(p.bag.includes(index))change(p,index-12,1)
 else p.bag.push(index)
 emit(w,'drop',player.id,player.id,{item:index})
}
export function interact(w,a,t,i,emit,reward){
 const p=a.profile,now=w.clock
 if(t==='report'){
   // Resolve against visible server messages only. Never echo reports to clients.
   const line=w.chat.find(m=>m.by+':'+m.at===i&&(!m.group||m.group===a.group))
   if(!line||line.by===a.id)return 'Сообщение недоступно'
   const reports=w.reports??=[]
   if(reports.some(r=>r.by===line.by&&r.sent===line.at))return 'Жалоба уже в очереди'
   if(reports.length>=100||reports.some(r=>r.from===a.id&&now-r.at<10000))return 'Очередь занята. Попробуйте позже'
   reports.push({by:line.by,sent:line.at,text:line.text,at:now,from:a.id})
   return 'Жалоба сохранена для проверки'
 }
 if(t==='chat'||t==='groupchat'){
   if(typeof i!=='string'||!i.trim()||i.length>120)return 'До 120 символов'
   if((a.sayAt||0)>now)return 'Подождите две секунды'
   if(t==='groupchat'&&!a.group)return 'Вы не в группе'
   a.sayAt=now+2000
   const text=i.replace(/[\u0000-\u001F\u007F-\u009F\u200B-\u200F\u202A-\u202E\u2066-\u2069]/g,' ').trim()
   if(!text||/(?:https?:|www[.]|t[.]me\/)/i.test(text.normalize('NFKC')))return 'Введите сообщение без ссылок'
   w.chat.push({by:a.id,n:a.n,text,at:now,group:t==='groupchat'?a.group:''})
   w.chat=w.chat.slice(-30)
   return ''
 }
 if(t==='party'){
   const b=Object.hasOwn(w.players,i)?w.players[i]:null
   if(!b||a===b||b.group||a.partyCD>now||b.ask)return 'Приглашение недоступно'
   if(a.group&&a.leader!==a.id)return 'Приглашает лидер'
   b.ask=a.id;b.askUntil=now+30000;a.partyCD=now+3500
   return 'Приглашение отправлено'
 }
 if(t==='join'){
   const host=w.players[a.ask]
   if(!host||a.ask!==i||a.group||host.group&&host.leader!==host.id)return 'Приглашение истекло'
   if(host.group&&Object.values(w.players).filter(q=>q.group===host.group).length>=4)return 'В группе четыре героя'
   host.group||=host.id+'-'+now;host.leader=host.id
   a.group=host.group;a.leader=host.id;a.ask=''
   return 'Вы вступили в группу'
 }
 if(t==='refuse'){a.ask='';return ''}
 if(t==='quit'){
   if(a.leader===a.id)for(const b of Object.values(w.players))if(b.group===a.group)b.group=b.leader=''
   a.group=a.leader='';return 'Вы вышли из группы'
 }
 if(a.duel)return 'Сначала завершите дуэль'
 if(t==='path'&&Number.isInteger(i)&&classes[i]){
   if(now-a.battle<5300)return 'Смена класса доступна вне боя'
   p.path=i;p.weapon=classes[i].weapon
   if(!p.bag.includes(p.weapon))p.bag.push(p.weapon)
   return 'Класс · '+classes[i].name
 }
 if(t==='rank'){
   const rank=p.ranks[p.path],cost=35*(1+rank)
   if(rank>=4||level(p.xp)<rank+2||p.coins<cost||p.ore<rank+1)return 'Не хватает ресурсов или уровня'
   p.coins-=cost;p.ore-=rank+1;p.ranks[p.path]++
   return 'Умение усилено'
 }
 if(t==='take'||t==='turnin'){
   const q=jobs[p.story],npc=npcs[jobNPC(p)]
   if(!q||i!==p.story||Math.hypot(npc.x-a.x,npc.z-a.z)>4.4)return 'Подойдите к нужному персонажу'
   if(t==='take'&&!p.accepted){
     p.accepted=true;p.count=0;return 'Принято · '+q.name
   }
   if(t==='turnin'&&p.accepted&&p.count>=q.need){
     p.story++;p.accepted=false;p.count=0
     reward(w,a,q.xp,q.gold,2,1);return 'Завершено · '+q.name
   }
   return 'Сначала выполните цель'
 }
 if(t==='offer'){
   if(i===-1){a.sale=null;return 'Лот снят'}
   if(!Number.isInteger(i)||!prices[i]||!supply(p,i))return 'Нет товара'
   a.sale={i,at:now};return 'Товар выставлен на торги'
 }
 if(t==='trade'&&typeof i==='string'){
   const [id,at]=i.split(':')
   const b=Object.hasOwn(w.players,id)?w.players[id]:null
   if(!b||a===b||!b.sale||String(b.sale.at)!==at||b.duel)return 'Предложение устарело'
   const k=b.sale.i,cost=prices[k]
   if(p.coins<cost||!supply(b.profile,k))return 'Недостаточно монет или товара'
   p.coins-=cost;b.profile.coins+=cost;change(b.profile,k,-1);b.sale=null
   if(k>1&&!p.bag.includes(k+12))p.bag.push(k+12)
   else change(p,k,1)
   emit(w,'sold',b.id,a.id,{coins:cost})
   return 'Покупка в рюкзаке'
 }
 if(t==='sell'&&Number.isInteger(i)&&prices[i]&&supply(p,i)){
   if(Math.hypot(a.x-npcs[1].x,a.z-npcs[1].z)>4.4)return 'Подойдите к Лиоре'
   change(p,i,-1);p.coins+=Math.floor(prices[i]*.7);return 'Товар продан'
 }
 return 'Недоступное действие'
}
