import {finishContract,chapterStart,contracts,available,complete,current,pendingDevice,deviceHere,stops,temperings} from './shared/tide.mjs'
import {npcs,items,moves} from './shared/rules.mjs'

export function tideAction(w,a,t,i,emit,reward,clearFocus,pass,craft){
 const p=a.profile,d=p.tide,now=w.clock
 if(a.duel||a.hostile>now)return 'Сначала завершите бой с игроком'
 if(!Number.isInteger(i))return 'Неизвестный выбор'
 // Only the tracked chapter receives kill credit. A switch stores its
 // exact progress, including the next star. All inventory remains shared.
 if(t==='chapter'){
   if(!contracts[i]||chapterStart(i)!==i||current(p)&&chapterStart(d.active)===i)return 'Этот маршрут уже выбран'
   const resume=d.stories[i]
   if(current(p))d.stories[chapterStart(d.active)]={active:d.active,count:d.count,used:d.used,beacon:d.beacon||0}
   delete d.stories[i]
   Object.assign(d,resume||{active:-1,count:0,used:false,beacon:0})
   d.paused=Object.values(d.stories)[0]
   return resume?'Продолжение · '+current(p).name:'Прогресс сохранён'
 }
 if(t==='temper'){
   if(now-a.battle<5300)return 'Дождитесь конца боя'
   const v=temperings[i]
   if(!v||!moves[items[p.weapon].kind]||!p.bag.includes(p.weapon))return 'Выберите оружие'
   if(d.mods[p.weapon]===i)return 'Уже нанесено'
   if(!craft&&p.ore<v.cost)return 'Не хватает руды'
   if(!craft)p.ore-=v.cost
   d.mods[p.weapon]=i
   return items[p.weapon].name+' · '+v.name
 }
 const q=contracts[i]
 if(!q||!available(p,i,pass))return 'Пройдите предыдущее задание'
 if(t==='device'){
   const device=deviceHere(p,a.x,a.z)
   if(!device||device.quest!==i)return 'Сначала победите врагов и подойдите к механизму'
   d.beacon=(d.beacon||0)+1
   d.used=!pendingDevice(p)
   emit(w,'device',a.id,a.id,{x:device.x,z:device.z,index:i})
   if(i===181)return d.used?'Караван видит нас':'К восточной мачте'
   if(i===183)return ['','К левой турбине','К средней турбине','Двигатели запущены'][d.beacon]
   if(i===175)return d.used?'Витражи засияли':'Идите к западному витражу'
   if(i===177)return ['','К правой струе','К левой струе','Фонтан запел'][d.beacon]
   if(i===169)return d.used?'Стрелка пошла':'Идите к восточной чаше'
   if(i===171)return ['','К левой звезде','К средней звезде','Лань поднялась в небо'][d.beacon]
   if(i===163)return d.used?'Витраж восстановлен':'Вставьте лазурь на западе'
   if(i===165)return ['','Откройте левую трубу','Откройте правую трубу','Орган запел'][d.beacon]
   if(i===157)return d.used?'Имена вернулись в рощу':'Повесьте свиток на востоке'
   if(i===159)return ['','Сыграйте ветер','Сыграйте гром','Храм пробудился'][d.beacon]
   if(i===151)return d.used?'Путь через перевал освещён':'Зажгите восточный маяк'
   if(i===153)return ['','Подожгите фитиль','Ударьте тараном','Ворота разбиты'][d.beacon]
   if(i===145)return d.used?'Путь открыт':'Выстрелите из второй баллисты'
   if(i===147)return ['','Зажгите чашу ветра','Зажгите чашу гор','Огни дозора горят'][d.beacon]
   if(i===139)return d.used?'Путь освещён':'Зажгите фонарь на востоке'
   if(i===141)return ['','Сыграйте на коралловой раковине','Сыграйте на янтарной раковине','Слышен хор моряков'][d.beacon]
   if(i===133)return d.used?'Стрелки пошли':'Установите минутную стрелку на востоке'
   if(i===135)return ['','К западной линзе','Настройте центральную линзу','Луч укажет на Раэна'][d.beacon]
   if(i===127)return d.used?'Оба фонаря горят':'Зажгите фонарь у арки на востоке'
   if(i===129)return ['','Слышен ветер · к дождю','Начался дождь · к грому','Гроза пришла в лес'][d.beacon]
   if(i===121)return d.used?'Лилии распустились':'Полейте лилии на востоке'
   if(i===123)return ['','Луна открыта · к звезде','Звезда открыта · к солнцу','Расклад завершён'][d.beacon]
   if(i===115)return d.used?'Оба маяка зажжены':'Огонь зажжён · к западному маяку'
   if(i===117)return ['','Слышен бас · к среднему колоколу','Теперь к высокому голосу','Фьорд поёт'][d.beacon]
   if(i===109)return d.used?'Слышна песня дождя':'Арфа настроена · идите на запад'
   if(i===111)return ['','Бутон наполнился · к цветку','Цветок раскрылся · к плоду','Сад оживает'][d.beacon]
   if(i===103)return d.used?'Воздух пошёл в шахты':'Теперь к западным мехам'
   if(i===105)return ['','Источник открыт · к колесу','Колесо вращается · к котлу','Горн остыл'][d.beacon]
   if(i===97)return d.used?'Лодки нашли путь домой':'К восточному причалу'
   if(i===99)return ['','Дождь · найдите реку','Река · найдите море','Письмо прочитано'][d.beacon]
   if(i===91)return d.used?'Пчёлы вернулись':'К восточному улью'
   if(i===93)return ['','Семя · теперь росток','Росток · теперь крона','Дерево проснулось'][d.beacon]
   if(i===85)return d.used?'Флюгеры поют':'Теперь западный флюгер'
   if(i===87)return ['','Туча · теперь река','Река · теперь море','Вода пошла'][d.beacon]
   if(i===79)return d.used?'Гости вернулись на бал':'Осталась серебряная маска'
   if(i===81)return ['','Бас · теперь звон','Звон · теперь эхо','Собор открыт'][d.beacon]
   if(i===73)return d.used?'Путь к верфи открыт':'Зажгите зелёный бакен'
   if(i===75)return ['','Ласточка · поднимите солнце','Солнце · осталась волна','Курс проложен'][d.beacon]
   if(i===67)return d.used?'Лилии снова цветут':'Вода течёт на восток'
   if(i===69)return ['','Рукоять · теперь тетива','Тетива · осталось зажечь стрелу','Охотник снова в небе'][d.beacon]
   if(i===61)return d.used?'Путь домой открыт':'Теперь к западному колоколу'
   if(i===63)return ['','Камень · ищите лист','Лист · осталась чаша солнца','Чаши наполнены'][d.beacon]
   if(i===55)return d.used?'Оба фонаря горят':'К розовому фонарю'
   if(i===57)return ['','Гул','Напев','Звон · проход открыт'][d.beacon]
   return i===49?(d.used?'Письма прочитаны':'К синей печати'):i===51?['','За дом','За город','За короля!'][d.beacon]:i===43?(d.used?'В окнах горит свет':'Осталась южная катушка'):i===45?['','Секунды идут','Минуты идут','Часы запущены'][d.beacon]:i===37?(d.used?'Оба фонаря горят':'Остался северный фонарь'):i===39?(['','♪ Раковина','♫ Луна','Ворота поют!'][d.beacon]):i===31?(d.used?'Маяки зажжены':'Остался северный маяк'):i===33?'Штурвалы · '+d.beacon+' / 3':i===25?(d.used?'Вода засияла':'Теперь восточная кувшинка'):i===27?'Струны · '+d.beacon+' / 3':i===19?(d.used?'Фонари зажжены':'Осталась западная чаша'):i===21?'Колокола · '+d.beacon+' / 3':i===13?(d.used?'Чаша наполнена':'Шлюз открыт'):i===15?'Отражения · '+d.beacon+' / 3':i===1?'Маяк зажжён':i===3?'Топка остыла':i===9?'Призма повёрнута':'Созвездие · '+d.beacon+' / 3'
 }
 if(t==='withdraw'&&i===d.active){
   d.active=-1;d.count=0;d.used=false;d.beacon=0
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
   if(d.stories[chapterStart(i)])return 'Возобновите задание в журнале'
   d.active=i;d.count=0;d.used=false;d.beacon=0
   return 'Принято · '+q.name
 }
 if(d.active!==i||d.count<q.need)return 'Сначала выполните цель'
 if(pendingDevice(p))return pendingDevice(p).action
 const repeat=complete(p,i)
 if(!repeat)finishContract(p,i)
 d.active=-1;d.count=0;d.used=false;d.beacon=0
 reward(w,a,Math.round(q.xp/(repeat?3:1)),Math.round(q.coins/(repeat?3:1)),repeat?1:4,repeat?1:3)
 if(!p.bag.includes(q.item)){p.bag.push(q.item);emit(w,'drop',a.id,a.id,{item:q.item})}
 emit(w,'contractWin',a.id,a.id,{index:i})
 return 'Завершено · '+q.name
}
