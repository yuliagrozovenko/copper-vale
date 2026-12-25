// Stable indices are shared by the save, wire format, atlas and quest journal.
export const contracts=[
 {name:'Цепи у причала',npc:7,kind:12,need:2,xp:125,coins:42,item:20,
  story:'Крабы перерезали швартовы. Прогони двух со старого причала. Уходи в сторону, когда клешни поднимутся.'},
 {name:'Паруса из света',npc:7,kind:13,need:2,xp:205,coins:68,item:21,
  story:'Скаты запутались в сигнальных сетях. Сбей двух над мозаикой. Их разряд забирает ману. Затем зажги маяк в центре гавани.'},
 {name:'Хозяин отмели',npc:8,kind:14,need:1,xp:345,coins:110,item:22,
  story:'Карапас перекрыл вход в топку. Пока он прячется за панцирем, твои удары слабее. Береги приём до замаха.'},
 {name:'Угли над водой',npc:8,kind:15,need:2,xp:500,coins:154,item:23,
  story:'Два огненных ската разносят пепел в западном дворе. Не стой в круге. Затем открой синий клапан у входа и охлади топку.'},
 {name:'Два молота',npc:9,kind:16,need:2,xp:740,coins:220,item:24,
  story:'Отбери ключи у двух латников. Выманивай их по одному. В кольце молота безопаснее встать вплотную к врагу.'},
 {name:'Сердце горнила',npc:9,kind:17,need:1,xp:1120,coins:350,item:25,
  story:'Келтар куёт новую цепь для моря. Когда он поднимет оба молота, шагни внутрь бирюзового круга. При вспышке под ногами сразу отбегай.'}
]
export const inHarbour=(x,z)=>x>=-79&&x<=-29&&z>=10&&z<=40
export const onCauseway=(x,z)=>x>=-30&&x<=-16&&Math.abs(z-17)<2.12
export const stops=[{x:-32.4,z:16.5},{x:-50,z:21},{x:-63,z:22}]
export const temperings=[
 {name:'Пламя',cost:2,tip:'Каждый удар наносит на 12% больше урона'},
 {name:'Роса',cost:3,tip:'Оружейный приём исцеляет на 12% максимального здоровья'},
 {name:'Гроза',cost:4,tip:'Оружейный приём возвращает 20 маны'},
 {name:'Барьер',cost:5,tip:'Оружейный приём снижает входящий урон на 65% на 1,4 секунды'}
]
export const tideProfile=()=>({active:-1,done:0,count:0,used:false,mods:{}})
export const complete=(p,i)=>!!(p.tide.done&(1<<i))
export const available=(p,i,pass=false)=>!!contracts[i]&&(i===chapterStart(i)||pass||complete(p,i-1)||complete(p,i)||p.tide.active===i)
export const current=p=>contracts[p.tide.active]
export const suggested=(p,first=0)=>current(p)&&chapterStart(p.tide.active)===first?p.tide.active:contracts.findIndex((_,i)=>chapterStart(i)===first&&!complete(p,i))
export const mod=p=>p.tide?.mods[p.weapon]
export const spark=(p,n)=>mod(p)===0?Math.round(n*1.12):n
export const tideHit=(actor,cap,emit,w)=>{
 const p=actor.profile
 if(mod(p)===1){
   const hp=actor.hp
   actor.hp=Math.min(cap(p),hp+Math.ceil(cap(p)*.12))
   if(actor.hp>hp)emit(w,'heal',actor.id,actor.id,{points:actor.hp-hp})
 }
 if(mod(p)===4&&actor.cd.cast>w.clock)actor.cd.cast=Math.max(w.clock,actor.cd.cast-1500)
 if(mod(p)===3)actor.guard=Math.max(actor.guard||0,w.clock+1400)
 if(mod(p)===2)actor.mana=Math.min(100,actor.mana+20)
}
export const devices=[
 {quest:1,x:-39.5,z:28,name:'Сигнальный огонь',action:'Зажечь маяк'},
 {quest:3,x:-62,z:17,name:'Клапан топки',action:'Охладить топку'}
]
export const pendingDevice=p=>current(p)&&p.tide.count>=current(p).need&&!p.tide.used?stations.get(p.tide.active)?.[p.tide.beacon||0]:undefined
export const deviceHere=(p,x,z)=>{
 const q=pendingDevice(p)
 return q&&Math.hypot(x-q.x,z-q.z)<=2.65?q:undefined
}

// Both stories have independent entry points and share one tracked objective.
contracts.push(
 {name:'Перо с неба',npc:10,kind:18,need:2,xp:164,coins:46,item:26,
  story:'Два ворона унесли перья с моей карты. Верни их с южной тропы. По взмаху крыльев угадаешь удар.'},
 {name:'Линии судьбы',npc:10,kind:19,need:2,xp:260,coins:82,item:27,
  story:'Погаси два блуждающих ока. Затем соедини звёзды у трёх обелисков по подсказке компаса.'},
 {name:'Зимнее дыхание',npc:11,kind:20,need:1,xp:440,coins:140,item:28,
  story:'Найди Вирида в северной роще. Лёд защищает его от дальних ударов. Подойди на четыре шага и береги блок для дыхания стужи.'},
 {name:'Пепел кометы',npc:11,kind:21,need:2,xp:655,coins:186,item:29,
  story:'На юге храма висят два пламенных ока. Прерви их охоту и направь их свет через призму у лестницы.'},
 {name:'Танец грифонов',npc:12,kind:22,need:2,xp:890,coins:256,item:30,
  story:'Грифоны разделились. Сначала победи западного, затем восточного или наоборот. Во время вихря встань в центр кольца.'},
 {name:'Последнее затмение',npc:12,kind:23,need:1,xp:1530,coins:430,item:31,
  story:'Победи Астраэля на северном алтаре. Скройся внутри кольца, отступи от вспышки под ногами, затем отойди от самого змея.'}
)
stops.push({x:58,z:33},{x:71,z:22},{x:84,z:22})
devices.push(
 {quest:7,x:57,z:20,name:'Лира',action:'Зажечь Лиру'},
 {quest:7,x:63,z:22,name:'Лебедь',action:'Зажечь Лебедя'},
 {quest:7,x:70,z:28,name:'Дракон',action:'Зажечь Дракона'},
 {quest:9,x:77,z:19,name:'Призма',action:'Повернуть призму'}
)
export const inStars=(x,z)=>x>=55&&x<=96&&z>=11&&z<=41||x>52&&x<55&&Math.abs(z-32)<2.13
export const inOasis=(x,z)=>Math.abs(x)<=22&&z>=-70&&z<=-40||Math.abs(x-7)<2.6&&z>=-40&&z< -30
temperings.push({name:'Стремительность',cost:6,tip:'Оружейный приём ускоряет восстановление умения класса на 1,5 с'})
contracts.push(
 {name:'Пропавший караван',npc:13,kind:24,need:2,xp:175,coins:56,item:32,
  story:'Караван сбросил бурдюки у финиковых пальм. Прогони двух скорпионов. Шагни в сторону, когда взлетит жало.'},
 {name:'Песня колодца',npc:13,kind:25,need:2,xp:335,coins:96,item:33,
  story:'У колодца на западе свернулись две кобры. Уклоняйся от яда. Когда путь будет чист, открой шлюз и наполни чашу у шатра.'},
 {name:'Корона из хитина',npc:14,kind:26,need:1,xp:566,coins:168,item:34,
  story:'Царица сторожит ступени. Встань в центр её ловушки, затем сразу отскочи от неё. Пока она держит клешни вместе, её панцирь вдвое прочнее.'},
 {name:'Три отражения',npc:14,kind:27,need:2,xp:890,coins:235,item:35,
  story:'Крылатые наги замедляют путника. Освободи два крыла дворца. Направь луч с западного зеркала на восточное, затем на лунный диск.'},
 {name:'Безмолвный караул',npc:15,kind:28,need:2,xp:1100,coins:320,item:36,
  story:'Два стража стерегут зал. Уходи от солнечной вспышки и возвращайся к стражу, как только появится кольцо.'},
 {name:'Цена дождя',npc:15,kind:29,need:1,xp:1920,coins:560,item:37,
  story:'Азхар заточил реку в огненную клетку. Стой в бирюзовом центре ловушки, затем выходи из вспышки. Беги к ифриту, когда он призовёт бурю, и отступи при взрыве.'}
)
stops.push({x:7,z:-42},{x:-12,z:-50},{x:6,z:-57})
devices.push(
 {quest:13,x:-12,z:-42,name:'Шлюз',action:'Открыть шлюз'},
 {quest:13,x:15,z:-42,name:'Чаша',action:'Наполнить чашу'},
 {quest:15,x:-18,z:-61,name:'Западное зеркало',action:'Повернуть западное зеркало'},
 {quest:15,x:18,z:-61,name:'Восточное зеркало',action:'Повернуть восточное зеркало'},
 {quest:15,x:0,z:-57,name:'Лунный диск',action:'Отразить луну'}
)
export const chapterStart=i=>i>=12?12:i>=6?6:0
const stations=new Map()
for(const device of devices){
 if(!stations.has(device.quest))stations.set(device.quest,[])
 stations.get(device.quest).push(device)
}
