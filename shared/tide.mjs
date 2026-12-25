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
// Do not truncate existing progress to a signed 32-bit mask. JSON numbers
// represent all 48 flags exactly, including the boundary between 31 and 32.
export const complete=(p,i)=>!!contracts[i]&&Math.floor(p.tide.done/2**i)%2===1
export const available=(p,i,pass=false)=>!!contracts[i]&&(i===chapterStart(i)||pass||complete(p,i-1)||complete(p,i)||p.tide.active===i)
export const current=p=>contracts[p.tide.active]
export function suggested(p,first=0){
 if(current(p)&&chapterStart(p.tide.active)===first)return p.tide.active
 for(let i=first;i<first+6&&contracts[i];i++)if(!complete(p,i))return i
 return -1
}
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
export const inSnow=(x,z)=>x>=20&&x<=64&&z>=50&&z<=82||Math.abs(x-42)<2.36&&z>41&&z<50
export const hasFox=p=>complete(p,18)
export const foxColor=p=>hasFox(p)&&p.fox!==0?(p.fox||1):0
temperings.push({name:'Решимость',cost:7,tip:'Если осталось менее половины здоровья, оружейный приём наносит на 30% больше урона'})
export const resolveHit=(a,maxHp)=>mod(a.profile)===5&&2*a.hp<maxHp(a.profile)?1.3:1
contracts.push(
 {name:'Следы под снегом',npc:16,kind:30,need:2,xp:209,coins:64,item:38,
  story:'Два волка окружили лисёнка у северной тропы. Прогони их и возвращайся. Лисёнок станет твоим спутником и поможет залечивать раны.'},
 {name:'Заблудшие огни',npc:16,kind:31,need:2,xp:387,coins:110,item:39,
  story:'Справа от моста парят украденные фонари. Освободи два огонька, затем разожги чаши по обе стороны дороги. Начни с востока.'},
 {name:'Первый клинок',npc:17,kind:32,need:1,xp:674,coins:178,item:40,
  story:'Белый клык не впускает меня в кузницу. Сблизься, когда он завоет, а затем увернись от прыжка. Его лёд замедляет ноги.'},
 {name:'Колокола зимы',npc:17,kind:33,need:2,xp:1010,coins:270,item:41,
  story:'Уйми двух духов вьюги. Чтобы поднять завесу, позвони в три колокола по порядку. Компас укажет на следующий звон.'},
 {name:'Красные маски',npc:18,kind:34,need:2,xp:1450,coins:390,item:42,
  story:'Два они охраняют двор. Не пропусти их второй, быстрый удар. Прибереги для него блок. Из осколков масок я соберу для тебя доспех.'},
 {name:'Клятва дракона',npc:18,kind:35,need:1,xp:2430,coins:670,item:43,
  story:'Рэйн чередует дыхание, два огненных следа и взмах крыльев. Прячься в центре кольца, уходи с меток и отступай при взмахе. Вернись ко мне за клинком и золотым окрасом лисёнка.'}
)
stops.push({x:42,z:52},{x:53,z:60.5},{x:38,z:67})
devices.push(
 {quest:19,x:56,z:53,name:'Восточная чаша',action:'Зажечь восток'},
 {quest:19,x:31,z:54,name:'Западная чаша',action:'Зажечь запад'},
 {quest:21,x:24,z:67,name:'Лёд',action:'Ударить в колокол льда'},
 {quest:21,x:60,z:72,name:'Облако',action:'Ударить в колокол облаков'},
 {quest:21,x:45,z:68,name:'Весна',action:'Пробудить весну'}
)
// Northern grove.
export const inGrove=(x,z)=>x>=-63&&x<=-19&&z>=50&&z<=82||Math.abs(x+41)<2.33&&z>40&&z<50
export const extraSet=p=>[0,6,12,18,24,30,36,42].some(first=>Math.floor(p.tide.done/2**first)%64===63)
temperings.push({name:'Созвучие',cost:6,tip:'Два обычных удара вместо трёх заряжают усиленный приём против монстров'})
export const strikesNeeded=p=>mod(p)===6?2:3
contracts.push(
 {name:'Голодные корни',npc:19,kind:36,need:2,xp:225,coins:75,item:44,
  story:'Два корневика грызут настил за аркой. Прогони их и принеси мне смолу. Она нужна для рукояти молота.'},
 {name:'Свет в кувшинках',npc:19,kind:37,need:2,xp:421,coins:124,item:45,
  story:'Сбей двух сумеречных мотыльков. Отнеси их пыльцу к западной кувшинке, затем к восточной. На воде появится отражение арфы.'},
 {name:'Янтарный страж',npc:20,kind:38,need:1,xp:725,coins:191,item:46,
  story:'Князь жуков прячет уязвимое брюшко. Бей, когда он замахнётся. Во время звона панциря подойди вплотную.'},
 {name:'Голоса под водой',npc:20,kind:39,need:2,xp:1140,coins:295,item:47,
  story:'Успокой двух утонувших певчих и повтори их напев на трёх струнах собора. Ищи струны на западе, востоке и у входа.'},
 {name:'Пустые латы',npc:21,kind:40,need:2,xp:1620,coins:420,item:48,
  story:'За вратами бродят двое малахитовых рыцарей. Сойди с первой метки и приготовься ко второму удару. Из осколков я выкую тебе панцирь.'},
 {name:'Сердце рощи',npc:21,kind:41,need:1,xp:2760,coins:725,item:49,
  story:'Освободи Ортана от чар. Когда корни образуют кольцо, ищи светлый центр. Отступи перед ударом по земле и прерви следующий замах заряженным приёмом.'}
)
stops.push({x:-41,z:52},{x:-53,z:60.5},{x:-37,z:67})
devices.push(
 {quest:25,x:-56,z:53,name:'Луна',action:'Зажечь западную кувшинку'},
 {quest:25,x:-27,z:54,name:'Солнце',action:'Зажечь восточную кувшинку'},
 {quest:27,x:-59,z:69,name:'Бас',action:'Коснуться первой струны'},
 {quest:27,x:-23,z:72,name:'Октава',action:'Коснуться второй струны'},
 {quest:27,x:-44,z:68,name:'Терция',action:'Коснуться третьей струны'}
)
export const inTempest=(x,z)=>x>=34&&x<=78&&z>=-68&&z<=-36||x>22&&x<34&&Math.abs(z+51)<2.24
export const perfectWindow=p=>mod(p)===7?1050:650
temperings.push({name:'Точный расчёт',cost:5,tip:'Окно точного блока против монстров увеличивается с 0,65 до 1,05 с'})
contracts.push(
 {name:'Почта над облаками',npc:22,kind:42,need:2,xp:247,coins:87,item:50,
  story:'Ветролисы растащили наши посылки. Два зверя спрятались по сторонам моста. Верни письма, пока капитан не отчалил.'},
 {name:'Искры в саду',npc:22,kind:43,need:2,xp:467,coins:146,item:51,
  story:'С двух грозовых скатов сыплются искры. Собери их, затем зажги южный и северный маяки. Лиловые кроны укажут дорогу.'},
 {name:'Бронзовый привратник',npc:23,kind:44,need:1,xp:796,coins:215,item:52,
  story:'Страж не слышит приказов. Подойди в центр кольца. Когда пластины разойдутся, бей по сердцевине. Следующий удар придётся прямо под ноги.'},
 {name:'Код небесной верфи',npc:23,kind:45,need:2,xp:1238,coins:318,item:53,
  story:'Сбей двух крылатых разведчиков. Для запуска двигателя поверни штурвалы от малого к большому. Отметки на карте будут появляться по очереди.'},
 {name:'Забытый караул',npc:24,kind:46,need:2,xp:1780,coins:488,item:54,
  story:'Два капитана преградили путь к кораблю. Отступи после первого залпа. Второй снаряд они наводят заново. За помощь отдам тебе доспех пилота.'},
 {name:'Крылья бури',npc:24,kind:47,need:1,xp:3220,coins:820,item:55,
  story:'Грифон Эйрон попал в грозу. Прячься в центре вихря, уходи с двух меток, а перед взмахом отбеги на семь метров. Точный блок зарядит твой приём.'}
)
stops.push({x:36,z:-51},{x:48,z:-63},{x:57,z:-47})
devices.push(
 {quest:31,x:38,z:-66,name:'Южный маяк',action:'Зажечь южный маяк'},
 {quest:31,x:42,z:-38,name:'Северный маяк',action:'Зажечь северный маяк'},
 {quest:33,x:61,z:-65,name:'Малый штурвал',action:'Повернуть малый штурвал'},
 {quest:33,x:64,z:-39,name:'Средний штурвал',action:'Повернуть средний штурвал'},
 {quest:33,x:57,z:-54,name:'Большой штурвал',action:'Запустить двигатель'}
)
export const inAbyss=(x,z)=>x<=-34&&x>=-78&&z>=-68&&z<=-36||x< -22&&x> -34&&Math.abs(z+48)<2.24
temperings.push({name:'Перламутр',cost:6,tip:'Заряженный приём по монстру возвращает 12 маны и 6% здоровья'})
contracts.push(
 {name:'Потерянная нить',npc:25,kind:48,need:2,xp:279,coins:95,item:56,
  story:'Два аксолотля утащили нить, по которой ныряльщики возвращались домой. Собери оба конца. Один ищи на севере, другой на юге.'},
 {name:'Фонари ныряльщиков',npc:25,kind:49,need:2,xp:496,coins:153,item:57,
  story:'У двух лунных медуз остался свет. Зажги им фонарь на южном причале и второй у северной скалы. Успей выйти из круга, пока медуза не забрала ману.'},
 {name:'Спираль тишины',npc:26,kind:50,need:1,xp:856,coins:240,item:58,
  story:'Наутилус закрыл нам проход. Пока он молчит, раковина гасит удары. Атакуй во время замаха из центра кольца. Затем отойди от панциря.'},
 {name:'Три голоса',npc:26,kind:51,need:2,xp:1400,coins:347,item:59,
  story:'Верни голоса двух гарпий. Сыграй на каменных струнах в порядке, который я назвал. Карта укажет на следующую ноту.'},
 {name:'Часовые хора',npc:27,kind:52,need:2,xp:1960,coins:515,item:60,
  story:'Два рыцаря не дают мне допеть. Уходи в сторону дважды, они заносят клинок ещё раз. Я отдам тебе жемчужную броню.'},
 {name:'Зов глубин',npc:27,kind:53,need:1,xp:3640,coins:918,item:61,
  story:'Головы Левиафана по очереди поднимают волну. Пережди первую в бирюзовом центре. Дальше отбеги от пасти. Последняя волна ударит дважды в твоё место. Заглуши колокол, и ныряльщики смогут вернуться.'}
)
stops.push({x:-36,z:-48},{x:-49,z:-62},{x:-57,z:-45})
devices.push(
 {quest:37,x:-44,z:-66,name:'Южный фонарь',action:'Зажечь южный фонарь'},
 {quest:37,x:-37,z:-39,name:'Северный фонарь',action:'Зажечь северный фонарь'},
 {quest:39,x:-61,z:-62,name:'Раковина',action:'Сыграть раковину'},
 {quest:39,x:-54,z:-39,name:'Луна',action:'Сыграть луну'},
 {quest:39,x:-62,z:-53,name:'Звезда',action:'Сыграть звезду'}
)
export const inClock=(x,z)=>x>=76&&x<=120&&z>=50&&z<=82||x>64&&x<76&&Math.abs(z-58)<2.26
temperings.push({name:'Анкер',cost:6,tip:'Каждый обычный удар по монстру сокращает ожидание оружейного приёма на 0,4 с'})
contracts.push(
 {name:'Украденная минута',npc:28,kind:54,need:2,xp:380,coins:102,item:62,
  story:'Два искрохвоста грызут кабель по обе стороны улицы. Верни медные катушки, пока птицы ещё помнят дорогу.'},
 {name:'Свет в окнах',npc:28,kind:55,need:2,xp:740,coins:170,item:63,
  story:'Поймай двух заводных сов. С их искрами заведи сначала северный генератор, потом южный. Ищи луч над катушкой.'},
 {name:'Сломанные тиски',npc:29,kind:56,need:1,xp:1350,coins:268,item:64,
  story:'Краб зажал ключ в клешнях. Во время замаха броня открыта. Укройся в центре кольца, затем отбеги от клешней.'},
 {name:'Ход стрелок',npc:29,kind:57,need:2,xp:2150,coins:384,item:65,
  story:'У двух ос есть штифты. Выставь часы в порядке от самого быстрого колеса к самому медленному. Сначала секунды, потом минуты и часы.'},
 {name:'За порогом',npc:30,kind:58,need:2,xp:2950,coins:570,item:66,
  story:'Рыцари отмечают твои шаги. Дважды уходи с метки. Принеси мне две печати, и я верну блеск доспеху Архонта.'},
 {name:'Сердце времени',npc:30,kind:59,need:1,xp:5150,coins:985,item:67,
  story:'У Архонта три удара. Встань в центр кольца. После вспышки сразу отойди на семь метров. Затем уклонись от двух меток. Когда стрелки пойдут, я открою два чертежа в кузнице.'}
)
stops.push({x:78,z:58},{x:91,z:76},{x:100,z:55})
devices.push(
 {quest:43,x:84,z:78,name:'Северная катушка',action:'Завести север'},
 {quest:43,x:88,z:52,name:'Южная катушка',action:'Завести юг'},
 {quest:45,x:95,z:72,name:'Секунды',action:'Выставить секунды'},
 {quest:45,x:104,z:56,name:'Минуты',action:'Выставить минуты'},
 {quest:45,x:106,z:70,name:'Часы',action:'Выставить часы'}
)
export const chapterStart=i=>Math.floor(i/6)*6
// Show the next local speaker between hand-ins, without starting a quest
// or losing an active objective in another part of the world.
const areas=[inHarbour,inStars,inOasis,inSnow,inGrove,inTempest,inAbyss,inClock]
export function trackedJob({profile:p,x,z}){
 if(current(p))return p.tide.active
 for(let j=0;j<areas.length;j++)if(areas[j](x,z)){
   const first=j*6
   return p.tide.stories?.[first]?.active??suggested(p,first)
 }
 return -1
}
const stations=new Map()
for(const device of devices){
 if(!stations.has(device.quest))stations.set(device.quest,[])
 stations.get(device.quest).push(device)
}
