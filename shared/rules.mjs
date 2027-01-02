import {inAurora,citizens} from './aurora.mjs'
import {inZephyr,inIris,inDream,inAbbey,inHanami,inRaven,inWyvern,inReef,inSolara,inMist,inVesper,inFjord,inGarden,inForge,inLotus,inAmber,inSky,inCrimson,inPort,inSelene,inPhoenix,inPrism,inLion,inClock,inAbyss,inTempest,inGrove,inSnow,inOasis,inStars,inHarbour,onCauseway,tideProfile,spark} from './tide.mjs'
import {schemaVersion} from './profile.mjs'
// Display data and pure calculations are shared by the client and the Worker.
export const items=[
 {kind:'sword',name:'Клинок дозора',power:16,price:0,level:1,color:0x9bdffc},
 {kind:'bow',name:'Лук следопыта',power:13,price:0,level:1,color:0x8efdba},
 {kind:'staff',name:'Посох искр',power:22,price:65,level:2,color:0xcc99ff},
 {kind:'axe',name:'Колун великана',power:36,price:94,level:3,color:0xff9358},
 {kind:'bow',name:'Лунная тетива',power:31,price:145,level:4,color:0x71e9ff},
 {kind:'sword',name:'Сердце солнца',power:45,price:225,level:5,color:0xffc64a},
 {kind:'staff',name:'Звездочёт',power:49,price:360,level:7,color:0xff80bd},
 {kind:'armor',name:'Куртка разведчика',hp:0,def:0,price:0,level:1,color:0xad8460},
 {kind:'armor',name:'Кольчуга моста',hp:32,def:3,price:70,level:2,color:0x91cfef},
 {kind:'armor',name:'Латы хранителя',hp:70,def:6,price:175,level:4,color:0xffbf57},
 {kind:'ring',name:'Перстень грозы',power:7,price:105,level:3,color:0xa278ff},
 {kind:'ring',name:'Печать короны',power:15,price:280,level:6,color:0xffbc41}
]
export const moves={
 sword:{name:'Круговой удар',range:3.35,delay:610,radius:4.15,rate:1.9,tip:'Поражает всех врагов вокруг героя'},
 axe:{name:'Раскол земли',range:3.45,delay:880,radius:4.8,rate:2.1,tip:'Мощный удар вокруг героя'},
 bow:{name:'Тройной выстрел',range:13,delay:770,radius:0,rate:2.9,tip:'Три стрелы в одну цель'},
 staff:{name:'Вспышка',range:10.8,delay:830,radius:3.9,rate:2.05,tip:'Взрыв вокруг выбранной цели'}
}
export const foes=[
 {name:'Листик',level:1,hp:53,hit:10,range:2.6,delay:1950,xp:27,coins:9},
 {name:'Огнекрыл',level:2,hp:99,hit:16,range:4.6,delay:1750,xp:46,coins:15},
 {name:'Дозорный',level:3,hp:164,hit:24,range:3.45,delay:2050,xp:78,coins:26},
 {name:'Янтарный страж',level:5,hp:615,hit:38,range:5.1,delay:2400,xp:205,coins:75}
]
export const camps=[[0,1.05,-10.65],[0,-4,-12.1],[0,4,-18.5],[1,-.35,-3.3],[1,.65,6.6],[1,-10,-20],[2,-3.5,15.2],[2,4.2,19.5],[3,0,24.2]]
export const gems=[[-4.7,-8],[6.4,14.4],[-14,-19],[-6.5,23.4],[15,-14.5]]
export const tasks=[
 {name:'Шорох в траве',text:'Победите двух духов луга',tip:'Духи прячутся на южном лугу. Подойдите к цели с мечом или достаньте лук.',stat:'f0',need:2,xp:45,gold:25,item:-1,chapter:1},
 {name:'Свет в тумане',text:'Соберите два кристалла',tip:'Кристаллы отмечены на карте. Подойдите к ним вплотную и получите магический посох.',stat:'shards',need:2,xp:55,gold:20,item:2,chapter:1},
 {name:'Переправа',text:'Победите двух Огнекрылов',tip:'На мосту появились крылатые духи. Красный круг показывает место их следующего удара.',stat:'f1',need:2,xp:85,gold:35,item:8,chapter:2},
 {name:'Железный караул',text:'Одолейте двух Дозорных',tip:'Пройдите по мосту к укреплениям. Держите дистанцию или атакуйте обоих круговым ударом.',stat:'f2',need:2,xp:115,gold:50,item:4,chapter:2},
 {name:'Печать крепости',text:'Соберите все кристаллы',tip:'Проверьте оба берега. Собранные кристаллы уже учтены. Наградой станет солнечный клинок.',stat:'shards',need:5,xp:140,gold:60,item:5,chapter:3},
 {name:'Хозяин долины',text:'Победите Янтарного стража',tip:'Ищите стража у ворот замка. Избегайте его ударов по площади. Союзники тоже получат добычу за участие.',stat:'f3',need:1,xp:260,gold:100,item:11,chapter:3},
 {name:'Охотничий контракт',text:'Одолейте пятерых врагов',tip:'Повторяемое задание. После получения награды можно выполнить его снова.',stat:'hunt',need:5,xp:130,gold:60,item:-1,chapter:4}
]
export const chapters=['','Южный луг','Медный мост','Врата замка','Свободная охота']
export const thresholds=[0,80,190,340,540,800,1120,1530,2050,2700,3520,4450,5550,6800,8280,9900,11700,13700,15900,18300,21000,24000,27300,30900,34800,39000,43500,48300,53400,58800,64500,70500,76800,83400,90300,97500,105000,112800,120900,129300,138000,147000,156300,165900,175800,186000,196500,207300,218400,229800,241500,253500,265800,278400,291300,304500,318000,331800,345900,360300,375000,390000,405300,420900,436800,453000,469500,486300,503400,520800,538500,556500,574800,593400,612300,631500,651000,670800,690900,711300,732000,753000,774300,795900,817800,840000,862500,885300,908400,931800,955500,979500,1003800,1028400,1053300,1078500,1104000,1129800,1155900,1182300,1209000,1236000,1263300,1290900,1318800,1347000,1375500,1404300,1433400,1462800,1492500,1522500,1552800,1583400,1614300,1645500,1677000,1708800,1740900,1773300,1806000,1839000,1872300,1905900,1939800,1974000,2008500,2043300,2078400,2113800,2149500,2185500,2221800,2258400,2295300,2332500,2370000,2407800,2445900,2484300,2523000,2562000,2601300,2640900,2680800,2721000,2761500,2802300,2843400,2884800,2926500,2968500,3010800,3053400,3096300,3139500,3183000,3226800,3270900,3315300,3360000,3405000,3450300,3495900,3541800]
export const level=xp=>{
 // Keep the first level for a new hero. The last threshold is inclusive.
 let lo=1,hi=thresholds.length
 while(lo<hi){
   const mid=(lo+hi)>>>1
   if(xp>=thresholds[mid])lo=mid+1
   else hi=mid
 }
 return lo
}
export const cap=p=>105+(level(p.xp)-1)*13+(items[p.armor].hp||0)+blessing(p,1)
export const power=p=>spark(p,items[p.weapon].power+3*(level(p.xp)-1)+(items[p.ring]?.power||0)+4*(p.forge[p.weapon]||0)+blessing(p,0))
export const delay=idx=>moves[items[idx].kind].delay
export const rare=(p,i)=>i>=14?['base','rare','epic','legend'][tier(i)]:items[i].level>=5?'legend':items[i].level>=3?'rare':'base'
export const forgeLevels=[1,1,1,25,35,42,50,55]
export const forgeCost=(p,i)=>30+35*(p.forge[i]||0)
export const progress=(p,q)=>Math.min(q.need,q.stat==='shards'?p.gems.length:p.stats[q.stat]||0)
export const skills={heal:12000,special:4600}
export function recruit(){
 return {xp:0,coins:20,ore:0,potions:3,weapon:0,armor:7,ring:-1,bag:[0,1,7],forge:{},gems:[],quest:0,stats:{f0:0,f1:0,f2:0,f3:0,hunt:0,wins:0,kills:0}}
}

// Beyond the old valley
export const classes=[
 {name:'Воин',weapon:0,skill:'Бастион',tip:'Удар по кругу и защита от 65% урона на 5 с',range:5,rate:1.55,cd:9500,color:0xe6b666},
 {name:'Лучник',weapon:1,skill:'Ливень стрел',tip:'Залп в радиусе 4 м от выбранной цели',range:16,rate:2.55,cd:7800,color:0x85d7ad},
 {name:'Маг',weapon:12,skill:'Ледяная тюрьма',tip:'Взрыв холода обездвиживает монстров на 3 с',range:12,rate:2.15,cd:8600,color:0x95d3ff},
 {name:'Ассасин',weapon:13,skill:'Клеймо тени',tip:'Двойной урон, по раненой цели сильнее вдвое',range:4.5,rate:2.5,cd:6600,color:0xc492ff}
]
items.push(
 {kind:'staff',name:'Жезл ученика',power:15,price:0,level:1,color:0x88ccff},
 {kind:'dagger',name:'Парные жала',power:11,price:0,level:1,color:0xdc93fc},
 {kind:'sword',name:'Чернёная сталь',power:27,price:55,level:2,color:0x60baff},
 {kind:'bow',name:'Клык метели',power:42,price:105,level:4,color:0x7affff},
 {kind:'dagger',name:'Шипы затмения',power:37,price:145,level:5,color:0xbd68ff},
 {kind:'staff',name:'Вечный сумрак',power:59,price:250,level:6,color:0xef83db},
 {kind:'sword',name:'Погибель владык',power:68,price:300,level:7,color:0xff9f40},
 {kind:'ring',name:'Око Бездны',power:21,price:350,level:7,color:0xffbf4f}
)
Object.assign(moves,{dagger:{name:'Рваная рана',range:2.85,delay:405,radius:3.35,rate:2.42,tip:'Два быстрых разреза в ближнем бою'}})
export const rarity=['Обычный','Редкий','Эпический','Легендарный']
export const tier=i=>i>=70?[0,0,1,2,3,3][(i-70)%6]:i>=68?3:i>=20?[0,0,1,2,3,3][(i-20)%6]:i>=18?3:i>=16?2:i>=14?1:0
export const npcs=[
 {x:-2.65,z:-13.55,name:'Элдан',role:'Капитан дозора',line:'Лес у западной дороги почернел за ночь. Нам нужны те, кто не боится выйти за стены.',color:5,wp:0},
 {x:36,z:-18,name:'Лиора',role:'Торговка',line:'Караван из Ровены так и не вернулся. Видишь дымы на западе? За ними исчезли мои люди.',color:1,wp:1},
 {x:-26,z:-17,name:'Нэрис',role:'Проводник',line:'Слушай ветер. Когда он стихнет, начнут охоту волки. Глубже в чаще опаснее.',color:4,wp:12},
 {x:-51,z:-18,name:'Орден',role:'Хранитель склепа',line:'Кто-то разбил печати у врат. Теперь мне приходится держать дозор с этой стороны.',color:3,wp:2}
]
export const jobs=[
 {npc:0,end:0,name:'Первый дозор',text:'Победите двух духов луга',story:'Прогони духов с дороги к мосту. За работу заплачу и укажу путь к каравану.',kind:0,need:2,xp:55,gold:25},
 {npc:0,end:1,name:'Письмо на восток',text:'Отнесите письмо Лиоре в Ровену',story:'Отнеси запечатанное письмо торговке в деревню за восточной рощей. Ровену узнаешь по фонарям и полосатым навесам.',kind:-1,need:0,xp:65,gold:45},
 {npc:1,end:2,name:'Пропавший караван',text:'Найдите Нэрис у Чёрного бора',story:'Проводник на западном тракте видел караван последним. Узнай у него, что случилось.',kind:-1,need:0,xp:85,gold:50},
 {npc:2,end:2,name:'След на снегу',text:'Истребите трёх сумрачных волков',story:'Волки стерегут путь в склеп. Сбей их со следа и принеси мне три клыка.',kind:4,need:3,xp:145,gold:80},
 {npc:2,end:3,name:'Сорванные печати',text:'Уничтожьте двух заклинателей',story:'Заклинатели пробудили мёртвых. Развей их чары и передай печати хранителю западных врат.',kind:5,need:2,xp:195,gold:90},
 {npc:3,end:3,name:'Пепельный трон',text:'Победите Владыку праха',story:'В глубине склепа лежит мой брат. Освободи его от власти короны. Его огонь обжигает даже после удара.',kind:6,need:1,xp:380,gold:180}
]
export const activeJob=p=>jobs[p.story]
export const jobNPC=p=>{const task=activeJob(p);return task?(p.accepted&&p.count>=task.need?task.end:task.npc):-1}
export const regionAt=(x,z)=>inZephyr(x,z)?(x<326?'Подвесная дорога':z<25?'Причал аэростатов':'Гнездо грома'):inIris(x,z)?(x> -278?'Мост витражей':z<25?'Сады Витры':'Амфитеатр ветров'):inDream(x,z)?(x<278?'Тропа росы':z<25?'Лес спящих звёзд':'Озеро снов'):inAbbey(x,z)?(x> -230?'Мост хора':z<25?'Затонувшее аббатство':'Зал органа'):inHanami(x,z)?(x<230?'Мост лепестков':z<25?'Роща сакуры':'Храм девяти хвостов'):inRaven(x,z)?(x> -182?'Мост цепей':z<25?'Вороний перевал':'Чёрный шпиль'):inWyvern(x,z)?(x<182?'Мост соколов':z<25?'Багряная долина':'Цитадель ветра'):inReef(x,z)?(x> -134?'Мост ныряльщиков':z<25?'Коралловый порт':'Храм отлива'):inSolara(x,z)?(x<134?'Золотой мост':z<25?'Базар Солары':'Обсерватория зенита'):inMist(x,z)?(x> -86?'Мост светляков':z<25?'Лес фонарей':'Святилище корней'):inVesper(x,z)?(x<102?'Мост лилий':z<25?'Оранжерея Виарры':'Дворец заката'):inFjord(x,z)?(z<90?'Мост инея':z<108?'Ледяная гавань':'Рога зимы'):inGarden(x,z)?(z<90?'Мост шёлка':z<108?'Террасы глициний':'Сад тысячи глаз'):inForge(x,z)?(z<90?'Спуск литейщиков':z<108?'Лавовые шахты':'Горнило титана'):inLotus(x,z)?(z<90?'Мост фонарей':z<108?'Лотосовая заводь':'Нефритовый дворец'):inAmber(x,z)?(z<90?'Мост оленей':z<108?'Лисий брод':'Сердце дубравы'):inSky(x,z)?(z> -84?'Мост облаков':z> -104?'Облачная пристань':'Храм ветра'):inCrimson(x,z)?(z> -84?'Мост покаяния':z> -104?'Площадь масок':'Алый собор'):inPort(x,z)?(x> -88?'Ветровой мост':x> -108?'Порт Буревестника':'Маяк Семи Ветров'):inSelene(x,z)?(z> -84?'Лунная галерея':z> -104?'Сады Селены':'Обсерватория Нимеи'):inPhoenix(x,z)?(z> -80?'Мост журавлей':z> -101?'Кленовые острова':'Храм феникса'):inAurora(x,z)?(x<87?'Мост гильдии':x>117?'Ратуша Аурелии':Math.abs(z+51)>11?'Улицы Аурелии':'Торговая площадь'):inPrism(x,z)?(z> -80?'Спуск светляков':z> -101?'Грибные террасы':'Чертог призм'):inLion(x,z)?(x> -76?'Мост герцогов':x> -100?'Вальгард':'Львиный двор'):inClock(x,z)?(x<76?'Мост маятника':x<98?'Медный квартал':'Башня двенадцати'):inAbyss(x,z)?(x> -34?'Спуск к приливу':x> -55?'Лазурный грот':'Зал Левиафана'):inTempest(x,z)?(x<34?'Мост ветров':x<54?'Сады грозы':'Небесная верфь'):inGrove(x,z)?(z<50?'Мост мотыльков':z<66?'Янтарная чаща':'Затопленный собор'):inSnow(x,z)?(z<50?'Мост облаков':z<66?'Деревня первых снегов':'Храм алого неба'):inOasis(x,z)?(z> -40?'Караванный путь':z> -55?'Оазис шафрана':'Дворец миражей'):inStars(x,z)?(x<75?'Роща созвездий':'Храм затмения'):inHarbour(x,z)?(x< -54?'Кузница прилива':'Бирюзовая гавань'):onCauseway(x,z)?'Соляной тракт':x>=31&&z>=-8?(z<12?"Мост фонарей":z<25?"Сады рассвета":"Обсерватория ветров"):x< -54?'Склеп праха':x< -23?'Чёрный бор':x>52?'Лунный разлом':x>24?'Ровена':z< -5.8?'Южный луг':z<12?'Медный мост':z<21?'Северный берег':'Врата замка'
export const inside=(x,z)=>inZephyr(x,z)||inIris(x,z)||inDream(x,z)||inAbbey(x,z)||inHanami(x,z)||inRaven(x,z)||inWyvern(x,z)||inReef(x,z)||inSolara(x,z)||inMist(x,z)||inVesper(x,z)||inFjord(x,z)||inGarden(x,z)||inForge(x,z)||inLotus(x,z)||inAmber(x,z)||inSky(x,z)||inCrimson(x,z)||inPort(x,z)||inSelene(x,z)||inPhoenix(x,z)||inAurora(x,z)||inPrism(x,z)||inLion(x,z)||inClock(x,z)||inAbyss(x,z)||inTempest(x,z)||inGrove(x,z)||inSnow(x,z)||inOasis(x,z)||inStars(x,z)||inHarbour(x,z)||onCauseway(x,z)||(Math.abs(x-42)<=2.31&&z>=-9&&z<=13)||(x>=31&&x<=52&&z>=12&&z<=41)||x*x/750+(z+1)**2/1010<=1.003||
 onMoon(x,z)||(x>52&&x<=60&&Math.abs(z+19)<=2.15)||
 (x>=-55&&x<=52&&z>=-30&&z<=-8)||
 (x>=-77&&x< -55&&z>=-26&&z<=-12&&(x<=-59||Math.abs(z+19)<=2.4))
foes[0].name='Дух луга'
foes.push(
 {name:'Сумрачный волк',level:3,hp:138,hit:19,range:2.8,delay:1550,xp:54,coins:21},
 {name:'Заклинатель',level:5,hp:248,hit:26,range:8,delay:1950,xp:95,coins:39},
 {name:'Владыка праха',level:8,hp:1060,hit:46,range:7,delay:2150,xp:310,coins:140}
)
camps.push([4,-33,-18],[4,-38,-24],[4,-40,-13],[4,-44,-20],[5,-46,-26],[5,-47,-12],[4,-35,-10],[5,-62,-23],[5,-63,-15],[6,-73,-19],[1,14,-23],[2,1.3,14])
export const monsterSkill=['Удар','Огненный круг','Раскол','Волна короны','Бросок','Оковы холода','Клеймо огня']
export const stock=['Руда','Зелье',...items.slice(14).map(q=>q.name)]
export const prices=[9,8,36,64,95,125,155,185]
export function upgrade(p){
 if(p.schemaVersion!==undefined&&p.schemaVersion!==schemaVersion)throw Error('damaged')
 p.schemaVersion=schemaVersion
 p.tide??=tideProfile()
 p.look??=0
 p.cogs??=0
 p.tide.stories??={}
 if(p.tide.paused)p.tide.stories[6*Math.floor(p.tide.paused.active/6)]??=p.tide.paused
 p.dawn??={step:0,active:false,count:0,mask:0,plumes:false}
 p.stats.deaths??=0;p.stats.pvp??=0
 p.moonDust??=0;p.rune??=-1;p.runes??=[0,0,0];p.stats.moon??=0;p.stats.eclipse??=0
 p.path??=0;p.story??=0;p.accepted??=false;p.count??=0;p.ranks??=[0,0,0,0];p.loot??={}
 while(p.ranks.length<classes.length)p.ranks.push(0)
 // The original quests expect explicit zeros up through the oasis. Newer
 // counters are sparse. Compact old profiles once and retain every kill.
 if(!p.sparseStats){
   p.sparseStats=true
   const stats={...p.stats}
   for(let i=30;i<foes.length;i++)if(stats['f'+i]===0)delete stats['f'+i]
   p.stats=stats
 }
 if(p.stats.f29==null)for(let k=4;k<=29;k++)if(k!==7&&k!==8)p.stats['f'+k]??=0
 return p
}
export function supply(p,i){return i===0?p.ore:i===1?p.potions:(p.loot[i+12]||0)}

// Moonfall is an optional encounter. Its actors never enter the valley respawn loop.
export const moonSite={x:70,z:-19,radius:11.5}
export const onMoon=(x,z)=>Math.hypot(x-moonSite.x,z-moonSite.z)<=moonSite.radius
export const trials=[
 {name:'Сумерки',lv:1,hp:740,seal:74,hit:22,delay:1860,limit:100,xp:105,coins:42,shards:1},
 {name:'Затмение',lv:5,hp:3400,seal:310,hit:54,delay:1130,limit:100,xp:255,coins:95,shards:3}
]
export const runes=[
 {name:'Клык',value:4,stat:'к урону',icon:'sword'},
 {name:'Панцирь',value:16,stat:'к здоровью',icon:'armor'},
 {name:'Родник',value:1.5,stat:'маны в секунду',icon:'staff'}
]
export const blessing=(p,i)=>p.rune===i?runes[i].value*(p.runes?.[i]||0):0
// The lane is centred on the displayed aim point. Both the server and
// the touch HUD use the same boundary, including the edge of the disc.
export const requiem=m=>m.kind===95&&m.radius===22
export const inLight=(m,x,z)=>Math.abs(x-m.ax)<=2.1&&Math.hypot(m.ax-x,m.az-z)<m.radius
// The two mooring lights exchange roles on each storm.
export const tempestArc=m=>m.kind===197&&(m.radius===50||m.radius===51)
export const chargeSide=(m,x)=>((x<m.ax)===(m.radius===50)?1:2)
export const beaconDist=(m,x,z)=>Math.hypot(Math.abs(x-m.ax)-5,z-m.az+4)
export const beaconAt=(m,x,z)=>beaconDist(m,x,z)<=2.65?chargeSide(m,x):0
// The peacock alternates two safe annuli. Keep the attack code separate
// from the actual footprint shared with the shader and the touch guide.
export const irisWave=m=>m.kind===191&&(m.radius===48||m.radius===49)
export const irisRadius=m=>m.radius===48?5.5:8.5
export const irisGap=(m,x,z)=>Math.hypot(m.ax-x,m.az-z)-irisRadius(m)
// The white stag casts a refuge on alternating sides of the lake.
export const dreamWave=m=>m.kind===185&&(m.radius===46||m.radius===47)
export const havenX=m=>m.ax+(m.radius===46?-4.6:4.6)
export const havenDistance=(m,x,z)=>Math.hypot(x-havenX(m),z-m.az+4)
// The organ plays two parallel aisles, switching the slope between volleys.
// The signed lane is also used to score a solo switch or a simultaneous duet.
export const organWave=m=>m.kind===179&&(m.radius===44||m.radius===45)
export const slope=m=>m.radius===44?.6:-.6
export const aisle=(m,x,z)=>{
 const v=z-m.az+4,u=x-m.ax-slope(m)*v
 return Math.abs(v)<=6.8&&Math.abs(Math.abs(u)-5)<=1.97?Math.sign(u):0
}
// The safe crescent is the visible part of a 6 m moon under a
// smaller, offset eclipse. The direction flips at each new moon.
export const moonVeil=m=>m.kind===173&&(m.radius===42||m.radius===43)
export const moonSide=m=>m.radius===42?1:-1
export const inSilver=(m,x,z)=>{
 const dx=x-m.ax,dz=z-m.az+4
 return dx*dx+dz*dz<=36&&(dx+moonSide(m)*2.7)**2+dz*dz>=25
}
// The siege has two capture points. The back row moves closer to
// the gate on alternate volleys. Store the captured sides as two bits.
export const siege=m=>m.kind===167&&(m.radius===40||m.radius===41)
export const sealZ=m=>m.az-(m.radius===40?3:7)
export const sealAt=(m,x,z)=>Math.hypot(Math.abs(x-m.ax)-4,z-sealZ(m))<=2.35+1e-10?(x<m.ax?1:2):0
// The slope is shared by the hit test and the HUD. A safe wedge
// opens downwind of the boss and changes sides between breaths.
export const dragonBreath=m=>m.kind===161&&(m.radius===38||m.radius===39)
export const leeSide=m=>m.radius===38?1:-1
export const leeMargin=(m,x,z)=>(x-m.ax)*leeSide(m)-1.2-.48*Math.abs(z-m.az)
export const sheltered=(m,x,z)=>leeMargin(m,x,z)>=-1e-10&&Math.hypot(x-m.ax,z-m.az)<14
// Two wave types have different safe annuli. Keep the same dimensions
// on the server, in the shader and on the mobile range indicator.
export const undertow=m=>m.kind===155&&(m.radius===36||m.radius===37)
export const calmRadius=m=>m.radius===36?4:8
export const calmWidth=1.8
export function onReefRing(m,x,z){
 return Math.abs(Math.hypot(m.ax-x,m.az-z)-calmRadius(m))<=calmWidth+1e-10
}
// Two possible diameters of the observatory. Clients and server use the
// same centres and closed disk, even at the edge of a rune.
export const conjunction=m=>m.kind===149&&(m.radius===34||m.radius===35)
const lateral=[[149,34],[159,34]],vertical=[[154,29.5],[154,39]]
export const sunSeals=m=>m.radius===34?lateral:vertical
export const sealRadius=2.3
export function standingOn(m,x,z){
 const seals=sunSeals(m)
 for(let i=0;i<2;i++)if((x-seals[i][0])**2+(z-seals[i][1])**2<=sealRadius**2+1e-10)return i
 return -1
}
// Prefer a free pad only while a walking player can still reach it.
// A slower player, or one already sheltered, should never be sent into danger.
export function sealGuide(m,x,z,peers,now,elapsed,slow){
 const seals=sunSeals(m),own=standingOn(m,x,z)
 let occupied=0
 for(const p of peers){
   if(!p.hp||p.duel||p.shelter>now||p.age+elapsed>3200)continue
   const i=standingOn(m,p.x,p.z)
   if(i>=0)occupied|=1<<i
 }
 if(own>=0)return occupied&(1<<(1-own))?'pair':'safe'
 const a=Math.hypot(x-seals[0][0],z-seals[0][1]),b=Math.hypot(x-seals[1][0],z-seals[1][1])
 const walk=Math.max(0,m.wind-now-520)*(slow?.002:.004)
 if(occupied===1&&b-sealRadius<=walk)return 1
 if(occupied===2&&a-sealRadius<=walk)return 0
 return a<=b?0:1
}
export const bloomStorm=m=>m.kind===143&&(m.radius===32||m.radius===33)
export const springX=m=>m.radius===32?-113:-99
export const springZ=32,springRadius=2.24,heartRadius=3.55,stormRange=13
export const gambit=m=>m.kind===137&&(m.radius===30||m.radius===31)
export const onBoard=(x,z)=>x>=102&&x<=126&&z>=24&&z<=41
// Half-open 4 m tiles. The shader uses the same offset and parity.
export const safeSquare=(m,x,z)=>(Math.floor((x-104)/4)+Math.floor((z-24)/4)+m.radius)%2===0
export const polarStorm=m=>m.kind===131&&m.radius===29
export const runeCover=(x,z)=>z<113.6&&z>=90&&Math.abs(Math.abs(x+7)-6)<2.15
export const peacockEye=m=>m.kind===125&&(m.radius===27||m.radius===28)&&m.inner>0
export const smelting=m=>m.kind===119&&m.radius===26&&m.facets>0
export const forgeSet=p=>p.armor===128&&(p.weapon===126||p.weapon===127||p.weapon===129)
export const stillWater=m=>m.kind===113&&m.radius===25
export const calmWindow=1000
export const rootWave=m=>m.kind===107&&m.radius===24
export const leapWindow=850
export const perfectRange=d=>d>=6&&d<=12
export const squall=m=>m.kind===101&&m.radius===23
export const updraft=(m,x,z)=>Math.hypot(Math.abs(x-m.ax)-5,z-m.az-4)<=2.65
export const threat=(m,x,z)=>{
 if(tempestArc(m))return !!m.wind&&Math.hypot(m.ax-x,m.az-z)<15&&!beaconAt(m,x,z)
 if(irisWave(m))return !!m.wind&&Math.hypot(m.ax-x,m.az-z)<15&&Math.abs(irisGap(m,x,z))>1.5
 if(dreamWave(m))return !!m.wind&&Math.hypot(m.ax-x,m.az-z)<15&&havenDistance(m,x,z)>3.15
 if(organWave(m))return !!m.wind&&Math.hypot(m.ax-x,m.az-z)<15&&!aisle(m,x,z)
 if(moonVeil(m))return !!m.wind&&Math.hypot(m.ax-x,m.az-z)<15&&!inSilver(m,x,z)
 if(siege(m))return !!m.wind&&Math.hypot(m.ax-x,m.az-z)<15&&!sealAt(m,x,z)
 if(dragonBreath(m))return !!m.wind&&Math.hypot(m.ax-x,m.az-z)<14&&leeMargin(m,x,z)< -1e-10
 if(undertow(m))return !!m.wind&&Math.hypot(m.ax-x,m.az-z)<14&&!onReefRing(m,x,z)
 if(conjunction(m))return !!m.wind&&Math.hypot(m.ax-x,m.az-z)<14&&standingOn(m,x,z)<0
 if(bloomStorm(m))return !!m.wind&&Math.hypot(m.ax-x,m.az-z)<stormRange
 if(gambit(m))return !!m.wind&&onBoard(x,z)&&!safeSquare(m,x,z)
 if(polarStorm(m)&&runeCover(x,z))return false
 if(squall(m)&&updraft(m,x,z))return false
 if(requiem(m)&&inLight(m,x,z))return false
 const d=Math.hypot(m.ax-x,m.az-z)
 return !!m.wind&&d<m.radius&&d>=(m.inner||0)
}
foes.push(
 {name:'Аэлис, страж луны',level:1,hp:740,hit:22,range:14,delay:1860,xp:105,coins:42},
 {name:'Лунная печать',level:1,hp:74,hit:0,range:0,delay:0,xp:0,coins:0}
)
monsterSkill.push('Лунный удар','Печать')

// An intentional player target works everywhere. A party or an active duel
// takes precedence over open combat. Timers use the realm clock.
export const shrines=[
 {name:'Южный луг',x:0,z:-16},
 {name:'Ровена',x:36,z:-19},
 {name:'Западный тракт',x:-25,z:-19},
 {name:'Северный берег',x:0,z:13.6}
]
export const nearestShrine=(x,z)=>shrines.reduce((i,q,k)=>
 (k<7||k<9&&inStars(x,z)||k>=9&&k<11&&inOasis(x,z)||k>=11&&k<13&&inSnow(x,z)||k>=13&&k<15&&inGrove(x,z)||k>=15&&k<17&&inTempest(x,z)||k>=17&&k<19&&inAbyss(x,z)||k>=19&&k<21&&inClock(x,z)||k>=21&&k<23&&inLion(x,z)||k>=23&&k<25&&inPrism(x,z)||k===25&&inAurora(x,z)||k>=26&&k<=27&&inPhoenix(x,z)||k>=28&&k<=29&&inSelene(x,z)||k>=30&&k<=31&&inPort(x,z)||k>=32&&k<=33&&inCrimson(x,z)||k>=34&&k<=35&&inSky(x,z)||k>=36&&k<=37&&inAmber(x,z)||k>=38&&k<=39&&inLotus(x,z)||k>=40&&k<=41&&inForge(x,z)||k>=42&&k<=43&&inGarden(x,z)||k>=44&&k<=45&&inFjord(x,z)||k>=46&&k<=47&&inVesper(x,z)||k>=48&&k<=49&&inMist(x,z)||k>=50&&k<=51&&inSolara(x,z)||k>=52&&k<=53&&inReef(x,z)||k>=54&&k<=55&&inWyvern(x,z)||k>=56&&k<=57&&inRaven(x,z)||k>=58&&k<=59&&inHanami(x,z)||k>=60&&k<=61&&inAbbey(x,z)||k>=62&&k<=63&&inDream(x,z)||k>=64&&k<=65&&inIris(x,z)||k>=66&&k<=67&&inZephyr(x,z))&&Math.hypot(q.x-x,q.z-z)<Math.hypot(shrines[i].x-x,shrines[i].z-z)?k:i,0)
export const allied=(a,b)=>!!a.group&&a.group===b.group
export const pvpLock=7000
export const grace=8000
export const respawnDelay=10000
export const standDelay=2200

// Gardens of Dawn and the Wind Observatory. Append-only indices preserve saves.
npcs.push(
 {x:4.8,z:-13.65,name:'Ивена',role:'Вестница рассвета',line:'В Ровене уже полдень, а за мостом всё ещё не взошло солнце.',color:2,wp:1},
 {x:38.7,z:13.8,name:'Саэль',role:'Хранительница сада',line:'Здесь лепестки помнят каждый рассвет. Слышишь шелест?',color:4,wp:12},
 {x:38,z:25.65,name:'Мейр',role:'Астроном',line:'Лишь тот, кто знает ход светил, сможет вернуть свет.',color:3,wp:17}
)
foes.push(
 {name:'Белый олень',level:2,hp:79,hit:12,range:3.1,delay:1860,xp:39,coins:12},
 {name:'Зеркальный мотылёк',level:3,hp:107,hit:15,range:6.5,delay:2090,xp:47,coins:15},
 {name:'Арктур, птица солнца',level:5,hp:535,hit:24,range:9.5,delay:1800,xp:174,coins:62}
)
monsterSkill.push('Ледяные рога','Пыльца сна','Солнечный удар')
camps.push([9,35,18.3],[9,36,22.4],[9,46.6,15.8],[10,47.5,21.5],[10,33.6,24.8],[10,51,26.8],[11,42,34.4])
shrines.push({name:'Сады рассвета',x:41,z:13.6})

// Tides of the Forge. Keep previous gear and trade indices unchanged.
items.push(
 {kind:'trident',name:'Острога прилива',power:21,level:1,price:0,color:0x50f8ec},
 {kind:'disc',name:'Кольцо зари',power:18,level:1,price:0,color:0xffb956},
 {kind:'trident',name:'Зуб Карапаса',power:45,level:4,price:0,color:0x65bfff},
 {kind:'disc',name:'Затмение',power:61,level:6,price:0,color:0xff5e94},
 {kind:'armor',name:'Латы из орихалка',hp:103,def:10,level:8,price:0,color:0x72efff},
 {kind:'trident',name:'Шторм Келтара',power:91,level:9,price:0,color:0xff793e}
)
Object.assign(moves,{
 trident:{name:'Девятый вал',range:4.7,delay:795,radius:5.35,rate:2.24,tip:'Волна поражает всех врагов в радиусе 5,35 м'},
 disc:{name:'Возвратный бросок',range:12,delay:740,radius:3.6,rate:2.52,tip:'Круг лезвий поражает цель и врагов в радиусе 3,6 м'}
})
classes.push(
 {name:'Страж прилива',weapon:20,skill:'Прибой',tip:'Волна у выбранной цели восстанавливает герою 18% здоровья при попадании',range:7,rate:1.75,cd:10200,color:0x58ede3},
 {name:'Танцор солнца',weapon:21,skill:'Зенит',tip:'Один точный бросок. По цели с запасом здоровья выше 70% урон растёт в 1,6 раза',range:14,rate:2.55,cd:8800,color:0xffb54a}
)
npcs.push(
 {x:-30.9,z:14.5,name:'Эйна',role:'Капитан «Иволги»',line:'Слышишь колокол? Прилив унёс наш якорь. Команда ждёт на пирсе.',color:0,wp:20},
 {x:-51.1,z:19.2,name:'Тарек',role:'Мастер цепей',line:'Раньше эта кузница держала море в узде. Теперь она кипятит его.',color:5,wp:3},
 {x:-65,z:21,name:'Сольвейг',role:'Хранительница горнила',line:'Расплавленное сердце нужно остудить, пока город ещё стоит.',color:3,wp:23}
)
foes.push(
 {name:'Рифовый краб',level:1,hp:66,hit:10,range:3,delay:2160,xp:35,coins:10},
 {name:'Парусник',level:3,hp:154,hit:17,range:7,delay:2010,xp:56,coins:18},
 {name:'Карапас',level:5,hp:488,hit:28,range:4.5,delay:1960,xp:177,coins:56},
 {name:'Пепельный скат',level:7,hp:360,hit:32,range:8,delay:1830,xp:141,coins:42},
 {name:'Латник глубин',level:9,hp:635,hit:43,range:6,delay:1750,xp:220,coins:77},
 {name:'Келтар, кузнец бурь',level:12,hp:1970,hit:64,range:10,delay:1550,xp:510,coins:170}
)
monsterSkill.push('Щелчок клешней','Разряд','Камнелом','Угли','Отбой','Сердце горнила')
camps.push([12,-37,15],[12,-44,14],[13,-35,26],[13,-44,25],[14,-41,35],[15,-59,13],[15,-71,14],[16,-59,30],[16,-74,28],[17,-67,36])
shrines.push({name:'Бирюзовая гавань',x:-32.4,z:16.5},{name:'Кузница прилива',x:-63,z:22})

// The eastern terraces are reachable on foot from the observatory.
items.push(
 {kind:'scythe',name:'Коса инея',power:23,level:1,price:0,color:0x69edff},
 {kind:'orb',name:'Искра Лиры',power:19,level:1,price:0,color:0xff9ddd},
 {kind:'scythe',name:'Полуночный серп',power:48,level:4,price:0,color:0xbc90ff},
 {kind:'orb',name:'Сфера полярной звезды',power:74,level:7,price:0,color:0x85eaff},
 {kind:'armor',name:'Доспех серафима',hp:138,def:13,level:9,price:0,color:0xafaaff},
 {kind:'scythe',name:'Крыло Астраэля',power:105,level:12,price:0,color:0xff98be}
)
Object.assign(moves,{
 scythe:{name:'Жатва льда',range:3.85,delay:820,radius:5.2,rate:2.55,tip:'Ледяное лезвие задевает всех врагов в радиусе 5,2 м'},
 orb:{name:'Метеорный дождь',range:14,delay:765,radius:3.9,rate:2.48,tip:'Три звезды обрушиваются на цель и ближайших врагов'}
})
classes.push(
 {name:'Жнец инея',weapon:26,skill:'Раскол',tip:'Удар в момент замаха монстра наносит двойной урон. В бою с героем ломает его защитную стойку',range:6,rate:2.38,cd:8200,color:0x8febff},
 {name:'Звездочёт',weapon:27,skill:'Созвездие',tip:'Вспышка у цели. Возвращает 15 маны вам и живым союзникам в радиусе 9 м',range:15,rate:2.37,cd:8200,color:0xf4a4ff}
)
npcs.push(
 {x:57,z:31.5,name:'Лира',role:'Звездочёт',line:'С неба исчезло созвездие Дракона. На ветвях ещё дрожат его искры.',color:3,wp:27},
 {x:72,z:23.5,name:'Эрвин',role:'Смотритель моста',line:'Мы зажгли созвездие, но свет разбудил того, кто его охраняет.',color:2,wp:28},
 {x:83,z:20.8,name:'Веста',role:'Служительница храма',line:'Астраэль увидел свой последний закат. Помоги ему вернуться на небо.',color:1,wp:29}
)
foes.push(
 {name:'Звёздный ворон',level:1,hp:73,hit:11,range:3.5,delay:2150,xp:46,coins:14},
 {name:'Блуждающее око',level:3,hp:188,hit:19,range:6.5,delay:2030,xp:83,coins:22},
 {name:'Вирид, страж рощи',level:5,hp:620,hit:32,range:5,delay:1920,xp:226,coins:68},
 {name:'Пламенное око',level:7,hp:510,hit:38,range:8,delay:1840,xp:194,coins:56},
 {name:'Сумеречный грифон',level:10,hp:865,hit:49,range:6,delay:1780,xp:285,coins:84},
 {name:'Астраэль, небесный змей',level:13,hp:2840,hit:72,range:11,delay:1470,xp:650,coins:230}
)
monsterSkill.push('Взмах','Похищение света','Дыхание стужи','Звездопад','Вихрь','Затмение')
camps.push([18,59,25],[18,66,29],[19,60,15],[19,68,16],[20,68,36],[21,79,14],[21,91,14],[22,78,30],[22,93,26],[23,86,36])
shrines.push({name:'Роща созвездий',x:58,z:33},{name:'Храм затмения',x:84,z:22})

// Sapphire Sands. Indices of previously acquired equipment stay stable.
items.push(
 {kind:'sabre',name:'Парные шамширы',power:16,level:1,price:0,color:0xffae59},
 {kind:'crossbow',name:'Арбалет кочевника',power:23,level:1,price:0,color:0x50eadd},
 {kind:'sabre',name:'Клыки царевны',power:43,level:5,price:0,color:0xff7651},
 {kind:'crossbow',name:'Глаз сокола',power:87,level:8,price:0,color:0x64fcff},
 {kind:'armor',name:'Доспех падишаха',hp:165,def:15,level:10,price:0,color:0x30dcc7},
 {kind:'sabre',name:'Полумесяцы ифрита',power:96,level:13,price:0,color:0xffc448}
)
Object.assign(moves,{
 sabre:{name:'Самум',range:3.3,delay:555,radius:4.65,rate:2.6,tip:'Вихрь двух сабель поражает противников в радиусе 4,65 м'},
 crossbow:{name:'Гремучий болт',range:16,delay:875,radius:3.8,rate:2.65,tip:'Взрыв поражает противников в радиусе 3,8 м от цели'}
})
classes.push(
 {name:'Дервиш',weapon:32,skill:'Танец ветра',tip:'Круговой удар у цели. Сразу возвращает оружейный приём. Начните бой с приёма',range:4.8,rate:2.15,cd:9500,color:0xffae59},
 {name:'Соколятник',weapon:33,skill:'Соколиная охота',tip:'Один точный выстрел. С расстояния от 8 м наносит на 65% больше урона',range:17,rate:2.38,cd:8500,color:0x50eadd}
)
npcs.push(
 {x:8.6,z:-43,name:'Зара',role:'Водоносица',line:'Под песками ещё течёт река. Без неё к рассвету наш караван погибнет.',color:3,wp:32},
 {x:-13.6,z:-50,name:'Фарид',role:'Заклинатель змей',line:'Змеи пьют лунный свет. Пройдёшь к запруде, если отвлечёшь их отражениями.',color:1,wp:33},
 {x:4.6,z:-58.2,name:'Лейла',role:'Наследница престола',line:'Дворец весь в золоте, а в чаше отца ни капли воды. Кто забрал её?',color:4,wp:37}
)
foes.push(
 {name:'Нефритовый скорпион',level:1,hp:79,hit:12,range:3.2,delay:2100,xp:48,coins:14},
 {name:'Огненная кобра',level:3,hp:209,hit:19,range:6.5,delay:2050,xp:98,coins:26},
 {name:'Царица скорпионов',level:5,hp:740,hit:33,range:5,delay:1820,xp:294,coins:84},
 {name:'Нага миражей',level:8,hp:592,hit:41,range:8,delay:1800,xp:246,coins:65},
 {name:'Страж солнца',level:11,hp:996,hit:52,range:6.4,delay:1630,xp:330,coins:93},
 {name:'Азхар, ифрит пустыни',level:15,hp:3530,hit:79,range:11,delay:1560,xp:820,coins:280}
)
monsterSkill.push('Жало','Ядовитая слюна','Песчаная ловушка','Оковы миража','Солнечный диск','Огненная клетка')
camps.push([24,3,-47],[24,12,-48],[25,-7,-43],[25,-17,-45],[26,-4,-51],[27,-15,-57],[27,16,-57],[28,-11,-64],[28,12,-65],[29,0,-66])
shrines.push({name:'Оазис шафрана',x:7,z:-42},{name:'Дворец миражей',x:6,z:-57})

// Dragon Oath. As with all previous routes, old equipment and camp IDs stay stable.
items.push(
 {kind:'katana',name:'Клинок путника',power:20,level:1,price:0,color:0xff9e98},
 {kind:'fan',name:'Веер зимней сливы',power:21,level:1,price:0,color:0x96fff8},
 {kind:'katana',name:'Иней на лезвии',power:51,level:5,price:0,color:0x8cf5ff},
 {kind:'fan',name:'Тысяча лепестков',power:84,level:8,price:0,color:0xff90b4},
 {kind:'armor',name:'Чешуя дракона',hp:178,def:17,level:11,price:0,color:0xff6a45},
 {kind:'katana',name:'Пламя Рэйна',power:122,level:14,price:0,color:0xff6327}
)
Object.assign(moves,{
 katana:{name:'Рассечение',range:3.72,delay:712,radius:5.1,rate:2.55,tip:'Дуга клинка задевает всех врагов в радиусе 5,1 м'},
 fan:{name:'Буран',range:14,delay:788,radius:4.15,rate:2.57,tip:'Ледяной вихрь у цели, радиус 4,15 м'}
})
classes.push(
 {name:'Ронин',weapon:38,skill:'Ответный клинок',tip:'После успешного блока урон умения удваивается на 4 с. В PvP удар в ответ сильнее на 50%',range:5.6,rate:2.45,cd:7450,color:0xff765f},
 {name:'Хранительница духов',weapon:39,skill:'Весенний ветер',tip:'Бьёт по области и лечит вас и союзников поблизости на 13% здоровья',range:14,rate:2.11,cd:9600,color:0xf9a8d1}
)
npcs.push(
 {x:40.45,z:53.4,name:'Юна',role:'Смотрительница фонарей',line:'Лисёнок спрятался в снегу. Его следы обрываются у тропы к горячим источникам.',color:1,wp:39},
 {x:54.1,z:62,name:'Рэн',role:'Последний оружейник',line:'Раньше звон работы заглушал вьюгу. Остался один клинок, и для него нужен огонь.',color:5,wp:40},
 {x:39.1,z:68.9,name:'Аки',role:'Хранительница клятвы',line:'Мы поклялись охранять его сон. Теперь придётся разбудить его, чтобы спасти деревню.',color:3,wp:41}
)
foes.push(
 {name:'Снежный волк',level:1,hp:85,hit:12,range:3.1,delay:2180,xp:58,coins:18},
 {name:'Блуждающий фонарь',level:3,hp:242,hit:21,range:7,delay:2010,xp:111,coins:39},
 {name:'Белый клык',level:6,hp:838,hit:34,range:5,delay:1950,xp:338,coins:110},
 {name:'Дух вьюги',level:8,hp:688,hit:42,range:8,delay:1770,xp:283,coins:84},
 {name:'Красный они',level:12,hp:1120,hit:55,range:6,delay:1740,xp:451,coins:124},
 {name:'Рэйн, дракон рассвета',level:16,hp:4010,hit:82,range:12,delay:1550,xp:1140,coins:345}
)
monsterSkill.push('Рывок','Тайное пламя','Зимний вой','Снежный плен','Удар палицы','Дыхание дракона')
camps.push([30,36,58],[30,46,58],[31,51,54],[31,59,57],[32,46,62],[33,27,64],[33,59,67],[34,30,74],[34,54,75],[35,42,78])
shrines.push({name:'Деревня первых снегов',x:42,z:52},{name:'Храм алого неба',x:38,z:67})
// Large arena bosses share the same aggro radius across chapters.
// Keep the ad gate consistent with the server's target acquisition.
export const arenaBoss=k=>k>=17&&k<=197&&(k-17)%6===0
export const aggroRange=k=>k<4?0:k>=12?(arenaBoss(k)?5:3.55):k===6?10:k===11?7.2:k===10?4.7:k===9?3.5:6.25
export const isBoss=k=>k===3||k===6||k===11||k>=14&&k<=197&&k%3===2

// Heart of the Grove. Append-only IDs keep previously acquired gear valid.
items.push(
 {kind:'hammer',name:'Молот пасечника',power:23,level:1,price:0,color:0xffae33},
 {kind:'harp',name:'Арфа росы',power:20,level:1,price:0,color:0x7affec},
 {kind:'hammer',name:'Гром в янтаре',power:56,level:5,price:0,color:0xff7c28},
 {kind:'harp',name:'Голос прилива',power:90,level:8,price:0,color:0x62fcff},
 {kind:'armor',name:'Панцирь хранителя',hp:192,def:18,level:11,price:0,color:0x42ffc7},
 {kind:'hammer',name:'Пульс Ортана',power:132,level:15,price:0,color:0x4bfec2}
)
Object.assign(moves,{
 hammer:{name:'Разлом земли',range:3.85,delay:820,radius:5.25,rate:2.68,tip:'Удар по земле в радиусе 5,25 м'},
 harp:{name:'Звон глубин',range:15,delay:711,radius:4.22,rate:2.43,tip:'Звуковая волна вокруг цели в радиусе 4,22 м'}
})
classes.push(
 {name:'Паладин',weapon:44,skill:'Щит зари',tip:'Поражает врагов у цели и снижает урон по вам и союзникам в пределах 8 м на 65% на 3 с',range:5.1,rate:2.26,cd:10200,color:0xffc15d},
 {name:'Сирена',weapon:45,skill:'Лунная песнь',tip:'Удар по области сразу заряжает серию против монстров. В бою с героем замедляет его на 2 с',range:15,rate:2.4,cd:8230,color:0x61ffdc}
)
npcs.push(
 {x:-42.65,z:53.44,name:'Линн',role:'Пчеловод',line:'Из ульев пропал янтарный мёд. Дальше по тропе я видела, как корни уносят его под землю.',color:2,wp:44},
 {x:-54.32,z:61.84,name:'Финн',role:'Мастер струн',line:'Когда-то в этих водах отражался собор. Теперь остались только его голоса.',color:4,wp:47},
 {x:-38.15,z:68.7,name:'Тайра',role:'Страж арки',line:'Подними глаза. Древо ещё сияет, пока жив его последний хранитель.',color:0,wp:49}
)
foes.push(
 {name:'Корневик',level:1,hp:92,hit:13,range:3.1,delay:2110,xp:61,coins:20},
 {name:'Сумеречный мотылёк',level:3,hp:254,hit:24,range:7.5,delay:1920,xp:124,coins:41},
 {name:'Князь жуков',level:6,hp:917,hit:37,range:5,delay:1900,xp:391,coins:125},
 {name:'Утонувшая певчая',level:9,hp:714,hit:43,range:9,delay:1740,xp:310,coins:93},
 {name:'Малахитовый рыцарь',level:13,hp:1190,hit:57,range:6,delay:1800,xp:496,coins:145},
 {name:'Ортан, хранитель корней',level:18,hp:4410,hit:90,range:13,delay:1550,xp:1310,coins:380}
)
monsterSkill.push('Лоза','Пыльца сна','Удар панциря','Зов глубин','Двойной выпад','Гнев корней')
camps.push([36,-47,58],[36,-36,58],[37,-29,55],[37,-22,58],[38,-46,62],[39,-57,64],[39,-25,64],[40,-52,75],[40,-30,74],[41,-41,78])
shrines.push({name:'Янтарная чаща',x:-41,z:52},{name:'Затопленный собор',x:-37,z:67})

items.push(
 {kind:'lance',name:'Копьё курьера',power:24,level:1,price:0,color:0xffe083},
 {kind:'cannon',name:'Искромёт',power:25,level:1,price:0,color:0x68f7ff},
 {kind:'lance',name:'Перо грома',power:61,level:5,price:0,color:0xbba0ff},
 {kind:'cannon',name:'Голос облаков',power:98,level:8,price:0,color:0x40dbff},
 {kind:'armor',name:'Латы небесного флота',hp:215,def:20,level:11,price:0,color:0xb08dff},
 {kind:'lance',name:'Молния Эйрона',power:145,level:16,price:0,color:0x77edff}
)
Object.assign(moves,{
 lance:{name:'Круговерть',range:4.85,delay:795,radius:5.7,rate:2.43,tip:'Круговой взмах копья поражает всех врагов в радиусе 5,7 м'},
 cannon:{name:'Взрывная картечь',range:15.6,delay:902,radius:4.5,rate:2.7,tip:'Снаряд разрывается в радиусе 4,5 м вокруг цели'}
})
classes.push(
 {name:'Копейщик',weapon:50,skill:'Стяг натиска',tip:'Удар по области сразу восстанавливает блок. В бою с героем даёт защиту на 2,5 с',range:6.5,rate:2.6,cd:9500,color:0xffdf8f},
 {name:'Артиллерист',weapon:51,skill:'Перегрузка',tip:'Взрыв заряжает два обычных выстрела на +60% урона против монстров на 6 с. У героя отнимает 15 маны',range:16,rate:2.41,cd:9300,color:0x8bcfff}
)
npcs.push(
 {x:37.67,z:-49.68,name:'Элли',role:'Почтальон',line:'Слышишь гром? Наш корабль уже вторые сутки висит над скалами. Некому доставить письма.',color:3,wp:50},
 {x:49.5,z:-64.08,name:'Рун',role:'Инженер',line:'Ветер поёт в трубах, а винты стоят. Защитные механизмы сошли с ума.',color:5,wp:53},
 {x:58.46,z:-45.56,name:'Илвара',role:'Адмирал',line:'На мачте ещё развевается наш вымпел. Пока он там, корабль можно вернуть.',color:1,wp:55}
)
foes.push(
 {name:'Ветролис',level:1,hp:99,hit:14,range:3.1,delay:2130,xp:69,coins:22},
 {name:'Грозовой скат',level:3,hp:273,hit:25,range:8,delay:1920,xp:146,coins:45},
 {name:'Привратник',level:6,hp:989,hit:41,range:5,delay:1950,xp:417,coins:137},
 {name:'Крылатый разведчик',level:10,hp:789,hit:48,range:9,delay:1760,xp:359,coins:105},
 {name:'Призрачный капитан',level:14,hp:1310,hit:59,range:6,delay:1870,xp:550,coins:159},
 {name:'Эйрон, грифон бури',level:20,hp:5150,hit:97,range:13,delay:1590,xp:1570,coins:430}
)
monsterSkill.push('Хватка ветра','Разряд','Медный звон','Пике','Залп','Око бури')
camps.push([42,42,-57],[42,42,-46],[43,39,-40],[43,43,-63],[44,46,-51],[45,48,-38],[45,53,-65],[46,65,-61],[46,67,-42],[47,74,-51])
shrines.push({name:'Сады грозы',x:36,z:-51},{name:'Небесная верфь',x:57,z:-47})

items.push(
 {kind:'rapier',name:'Шип розы',power:18,level:1,price:0,color:0xff7daa},
 {kind:'grimoire',name:'Книга волн',power:26,level:1,price:0,color:0x5fffee},
 {kind:'rapier',name:'Серебряный отлив',power:52,level:5,price:0,color:0x7effff},
 {kind:'grimoire',name:'Атлас утонувших звёзд',power:107,level:8,price:0,color:0xb887ff},
 {kind:'armor',name:'Панцирь ночной жемчужины',hp:229,def:21,level:11,price:0,color:0x85e2ff},
 {kind:'rapier',name:'Игла Левиафана',power:127,level:16,price:0,color:0xe389ff}
)
Object.assign(moves,{
 rapier:{name:'Танец лезвий',range:3.85,delay:555,radius:4.7,rate:2.73,tip:'Серия выпадов поражает противников в радиусе 4,7 м'},
 grimoire:{name:'Водоворот',range:15,delay:935,radius:5.25,rate:2.81,tip:'Заклинание накрывает область в 5,25 м вокруг цели'}
})
classes.push(
 {name:'Фехтовальщик',weapon:56,skill:'Кровавая роза',tip:'После выпада два обычных удара по монстрам лечат на 8% каждый в течение 5 с. В PvP сразу лечит на 10%',range:5.75,rate:3.19,cd:8200,color:0xffa4c4},
 {name:'Заклинательница',weapon:57,skill:'Дух прилива',tip:'Дух трижды бьёт отмеченную цель. Держитесь в 18 м от неё. В PvP замедляет соперника и снимает защитную стойку',range:16,rate:2.05,cd:9700,color:0x92ffee}
)
npcs.push(
 {x:-37.7,z:-49.4,name:'Мираль',role:'Ловец жемчуга',line:'Раньше здесь слышали прибой. Теперь под водой звучит колокол. Вчера мой брат пошёл на его зов.',color:2,wp:57},
 {x:-50.4,z:-63.7,name:'Кайр',role:'Мастер прилива',line:'Я запер ворота тремя нотами. Сначала поёт раковина, за ней луна, последней звезда.',color:0,wp:58},
 {x:-58.5,z:-43.6,name:'Севера',role:'Хранительница хора',line:'Вода хранит голоса пропавших. Заглуши колокол, и мы выведем людей по их песням.',color:3,wp:59}
)
foes.push(
 {name:'Аксолотль',level:2,hp:106,hit:15,range:3.2,delay:2070,xp:78,coins:23},
 {name:'Лунная медуза',level:4,hp:299,hit:26,range:8,delay:1910,xp:152,coins:48},
 {name:'Наутилус',level:7,hp:1040,hit:46,range:6,delay:1950,xp:480,coins:162},
 {name:'Певчая гарпия',level:11,hp:815,hit:49,range:8,delay:1730,xp:399,coins:121},
 {name:'Безмолвный рыцарь',level:15,hp:1390,hit:64,range:5.75,delay:1790,xp:628,coins:186},
 {name:'Левиафан',level:22,hp:5570,hit:102,range:14,delay:1530,xp:1960,coins:515}
)
monsterSkill.push('Всплеск','Разряд луны','Раковина','Пронзительный крик','Двойной разрез','Девятый вал')
camps.push([48,-42,-55],[48,-43,-43],[49,-39,-63],[49,-49,-38],[50,-49,-50],[51,-56,-64],[51,-60,-38],[52,-66,-61],[52,-68,-42],[53,-74,-51])
shrines.push({name:'Лазурный грот',x:-36,z:-48},{name:'Зал Левиафана',x:-57,z:-45})

items.push(
 {kind:'flail',name:'Утренняя звезда',power:27,level:1,price:0,color:0xffae58},
 {kind:'hourglass',name:'Часы ученика',power:23,level:1,price:0,color:0x9feaff},
 {kind:'flail',name:'Громовой шар',power:63,level:5,price:0,color:0x93f6ff},
 {kind:'hourglass',name:'Вечерняя заря',power:110,level:8,price:0,color:0xff9f44},
 {kind:'armor',name:'Латы хранителя эпох',hp:242,def:22,level:11,price:0,color:0xedb16c},
 {kind:'flail',name:'Глас полуночи',power:132,level:17,price:0,color:0xe98aff},
 {kind:'hourglass',name:'Пески вечности',power:142,level:20,price:0,color:0x55ffde},
 {kind:'flail',name:'Осколок солнца',power:155,level:20,price:0,color:0xff6524}
)
export const clockRecipes=[68,69]
export const cogCost=discount=>discount?6:12
Object.assign(moves,{
 flail:{name:'Круг цепей',range:4.03,delay:820,radius:5.5,rate:2.86,tip:'Цепь проходит по кругу и задевает монстров в радиусе 5,5 м'},
 hourglass:{name:'Песчаный вихрь',range:15.5,delay:730,radius:5,rate:2.65,tip:'Вихрь накрывает монстров в радиусе 5 м от цели'}
})
classes.push(
 {name:'Цепной страж',weapon:62,skill:'Кандалы',tip:'На 5 с снижает урон выбранного монстра на 35% для всей группы. В PvP замедляет противника на 2,4 с',range:7,rate:3.26,cd:9300,color:0xffab5c},
 {name:'Хрономант',weapon:63,skill:'Заём времени',tip:'На 4 с сокращает паузу обычных ударов по монстрам на 45%. В PvP возвращает 20 маны',range:16,rate:2.49,cd:9700,color:0x82eaff}
)
npcs.push(
 {x:79.4,z:56.2,name:'Лета',role:'Заводчица птиц',line:'Каждый вечер мои птицы приносили домой минуту света. Сегодня они вернулись с пустыми клювами.',color:5,wp:63},
 {x:92.4,z:77.2,name:'Брам',role:'Часовой мастер',line:'Когда остановился Архонт, мы разобрали мост на детали. Теперь я знаю, как его запустить.',color:1,wp:64},
 {x:101.6,z:53.4,name:'Эвра',role:'Хранительница башни',line:'В полночь мы проживаем последний день заново. Разомкни цепь маятника и подари городу утро.',color:2,wp:65}
)
foes.push(
 {name:'Искрохвост',level:2,hp:113,hit:16,range:3.4,delay:1960,xp:82,coins:26},
 {name:'Заводная сова',level:5,hp:325,hit:30,range:9,delay:1860,xp:166,coins:54},
 {name:'Бронзовый краб',level:8,hp:1190,hit:48,range:6,delay:1900,xp:510,coins:178},
 {name:'Часовая оса',level:12,hp:887,hit:52,range:8,delay:1750,xp:430,coins:136},
 {name:'Рыцарь раскола',level:16,hp:1510,hit:68,range:6,delay:1660,xp:705,coins:205},
 {name:'Архонт маятника',level:24,hp:6130,hit:106,range:14,delay:1570,xp:2390,coins:611}
)
monsterSkill.push('Вспышка','Кража мгновения','Тиски','Укол','Раскол','Полночь')
camps.push([54,84,53],[54,85,64],[55,80,74],[55,93,53],[56,91,60],[57,99,77],[57,104,52],[58,110,76],[58,110,54],[59,116,64])
shrines.push({name:'Медный квартал',x:78,z:58},{name:'Башня двенадцати',x:100,z:55})

items.push(
 {kind:'bastard',name:'Меч дозорного',power:28,level:1,price:0,color:0xffd06a},
 {kind:'warbow',name:'Тисовый лук',power:26,level:1,price:0,color:0x5fffb0},
 {kind:'bastard',name:'Клятва графа',power:69,level:6,price:0,color:0x85e2ff},
 {kind:'warbow',name:'Песня ветра',power:115,level:9,price:0,color:0x4effd4},
 {kind:'armor',name:'Латы львиного ордена',hp:267,def:24,level:12,price:0,color:0xffce8a},
 {kind:'bastard',name:'Наследник престола',power:158,level:20,price:0,color:0xff6423}
)
Object.assign(moves,{
 bastard:{name:'Полумесяц',range:3.71,delay:810,radius:5.76,rate:2.91,tip:'Широкий взмах меча задевает всех монстров в радиусе 5,76 м'},
 warbow:{name:'Ливень стрел',range:17,delay:780,radius:4.7,rate:2.91,tip:'Стрелы поражают группу монстров вокруг цели в радиусе 4,7 м'}
})
classes.push(
 {name:'Рыцарь льва',weapon:70,skill:'Живая сталь',tip:'На 7 с поднимает щит. Два следующих удара монстров слабее на 60% и дают по 10 маны. В PvP защищает на 3 с',range:6,rate:3.14,cd:11300,color:0xffb358},
 {name:'Егерь',weapon:71,skill:'Метка стаи',tip:'На 8 с помечает монстра. Следующие три попадания любого героя сильнее на 40%. В PvP сбивает защиту и замедляет на 1,6 с',range:17,rate:2.69,cd:9400,color:0x79ffad}
)
npcs.push(
 {x:-79.5,z:61.1,name:'Адель',role:'Хозяйка таверны',line:'Вчера из дворца вернулся один конь. Сегодня звери бродят по рынку. Здесь можно согреться и перевязать раны.',color:1,wp:71},
 {x:-93.3,z:77.2,name:'Леон',role:'Капитан караула',line:'Каждое утро я вижу одни и те же следы у кузницы. Мой отряд пал, но до сих пор держит ворота.',color:2,wp:72},
 {x:-103.7,z:54.6,name:'Ильва',role:'Последняя наследница',line:'Мой отец поклялся защищать город до последнего вздоха. Теперь корона не даёт ему умереть. Разбей её.',color:3,wp:73}
)
foes.push(
 {name:'Вепрь',level:2,hp:119,hit:17,range:3.1,delay:1950,xp:87,coins:31},
 {name:'Ястреб дозора',level:5,hp:338,hit:31,range:10,delay:1770,xp:175,coins:56},
 {name:'Медведь в латах',level:9,hp:1370,hit:52,range:8,delay:1920,xp:575,coins:188},
 {name:'Пепельная гончая',level:13,hp:978,hit:58,range:4,delay:1650,xp:460,coins:137},
 {name:'Гвардеец',level:17,hp:1710,hit:73,range:7,delay:1660,xp:747,coins:234},
 {name:'Король Альдрен',level:26,hp:7130,hit:111,range:15,delay:1710,xp:2780,coins:682}
)
monsterSkill.push('Таран','Когти','Рёв','Пепельный след','Двойной выпад','Приговор')
camps.push([60,-85,57],[60,-85,69],[61,-82,76],[61,-94,53],[62,-94,66],[63,-100,78],[63,-108,54],[64,-111,77],[64,-116,54],[65,-118,64])
shrines.push({name:'Таверна Вальгарда',x:-78,z:63},{name:'Львиный двор',x:-102,z:56})

// The prism caverns. Keep old equipment, class and spawn indices stable.
items.push(
 {kind:'crescent',name:'Парные серпы',power:27,level:1,price:0,color:0x48fff5},
 {kind:'orrery',name:'Посох планет',power:26,level:1,price:0,color:0xfa76ff},
 {kind:'crescent',name:'Два полумесяца',power:73,level:6,price:0,color:0x65ffe1},
 {kind:'orrery',name:'Орбита Веспера',power:122,level:10,price:0,color:0x89bfff},
 {kind:'armor',name:'Панцирь звёздной ночи',hp:289,def:26,level:13,price:0,color:0x70fbff},
 {kind:'orrery',name:'Ось мироздания',power:166,level:21,price:0,color:0xff6aee}
)
Object.assign(moves,{
 crescent:{name:'Затмение',range:3.64,delay:646,radius:5.44,rate:2.66,tip:'Два встречных взмаха поражают всех монстров в радиусе 5,44 м'},
 orrery:{name:'Звездопад',range:17,delay:815,radius:5.3,rate:3.02,tip:'Кометы бьют всех монстров в радиусе 5,3 м от цели'}
})
classes.push(
 {name:'Лунный танцор',weapon:76,skill:'Эхо клинков',tip:'На 7 с даёт две усиленные обычные атаки. Они наносят на 65% больше урона и снимают две грани панциря. В PvP лечит на 12%',range:6.5,rate:2.74,cd:10200,color:0x76fff9},
 {name:'Астромант',weapon:77,skill:'Колыбель звёзд',tip:'Создаёт круг на 6 с. Каждые 2 с вы и отряд в радиусе 5 м восстанавливаете 8% здоровья и 6 маны. В PvP крадёт до 14 маны',range:17,rate:2.69,cd:12700,color:0xf875ff}
)
npcs.push(
 {x:-46.1,z:-83.5,name:'Нима',role:'Зажигает фонари',line:'Каждую ночь на шляпках грибов загораются огни. Сегодня внизу темно. Кто-то забрал наших светляков.',color:4,wp:77},
 {x:-64.4,z:-97,name:'Каден',role:'Мастер огранки',line:'Здесь звенят даже камни. Слышишь низкий гул? Это дрожит панцирь матки. Расколи его, пока она не оплела нас паутиной.',color:0,wp:78},
 {x:-30.4,z:-104.6,name:'Эйра',role:'Стражница звёзд',line:'Звёзды здесь под ногами. Дракон спит на самой яркой из них. Когда она погаснет, все выходы в долину закроются.',color:3,wp:79}
)
foes.push(
 {name:'Грибной бегун',level:2,hp:122,hit:17,range:3,delay:1860,xp:97,coins:34},
 {name:'Ночная крылатка',level:5,hp:365,hit:32,range:10,delay:1740,xp:192,coins:59},
 {name:'Шёлковая матка',level:10,hp:1460,hit:56,range:8,delay:1970,xp:620,coins:208},
 {name:'Скорпион из стекла',level:14,hp:1050,hit:63,range:5,delay:1670,xp:517,coins:160},
 {name:'Ониксовый исполин',level:18,hp:1850,hit:79,range:7.8,delay:1620,xp:811,coins:262},
 {name:'Веспер',level:28,hp:7790,hit:116,range:16,delay:1690,xp:3010,coins:775}
)
monsterSkill.push('Облако спор','Сумерки','Шёлковая сеть','Жало','Камнепад','Взрыв призм')
camps.push([66,-41,-89],[66,-55,-89],[67,-34,-86],[67,-63,-86],[68,-48,-97],[69,-68,-111],[69,-28,-115],[70,-59,-107],[70,-37,-108],[71,-48,-117])
shrines.push({name:'Дерево светляков',x:-48,z:-82},{name:'Алтарь призм',x:-32,z:-104})
npcs.push(...citizens)
shrines.push({name:'Ворота Аурелии',x:91.8,z:-51})
export const gleam=p=>p.comet?29:p.peacock?28:p.fireflies?27:p.choral?26:p.sakura?25:p.raven?24:p.cinder?23:p.nacre?22:p.zenith?21:p.mist?20:p.dusk?19:p.polar?18:p.plume?17:p.sunforge?16:p.lotus?15:p.amber?14:p.sky?13:p.crimson?12:p.lunar?11:p.ember?10:p.prism?9:p.forge[p.weapon]||0

items.push(
 {kind:'glaive',name:'Клинок клёна',power:26,level:1,price:0,color:0xffae56},
 {kind:'lantern',name:'Фонарь странницы',power:25,level:1,price:0,color:0x5ffadb},
 {kind:'glaive',name:'Крыло журавля',power:74,level:6,price:0,color:0x8fffee},
 {kind:'lantern',name:'Лунное пламя',power:124,level:10,price:0,color:0x61efff},
 {kind:'armor',name:'Латы киновари',hp:295,def:27,level:13,price:0,color:0xffb451},
 {kind:'glaive',name:'Перо бессмертия',power:169,level:21,price:0,color:0xff6147}
)
Object.assign(moves,{
 glaive:{name:'Красный прилив',range:4.7,delay:748,radius:6.25,rate:2.86,tip:'Широкий взмах поражает врагов в 6,25 м от вас'},
 lantern:{name:'Рой светляков',range:16,delay:813,radius:5.8,rate:2.96,tip:'Поток искр накрывает врагов в 5,8 м от цели'}
})
classes.push(
 {name:'Страж зари',weapon:82,skill:'Раскол солнца',tip:'Во время замаха врага урон выше на 50%, а вы лечитесь на 12%. В PvP на 4 с замедляет соперника',range:7,rate:2.7,cd:9100,color:0xff9958},
 {name:'Проводница',weapon:83,skill:'Блуждающий огонь',tip:'Огонь перескакивает на двух ближайших врагов в 9 м и возвращает 6 маны за каждый переход. По одиночной цели урон выше на 35%. В PvP возвращает 12 маны',range:16,rate:2.47,cd:10800,color:0x52fff0}
)
npcs.push(
 {x:44.2,z:-83.3,name:'Рин',role:'Смотрительница моста',color:1,wp:82,line:'Прежде журавли уносили к солнцу записки с нашими желаниями. Теперь на крыльях у них тлеет пепел.'},
 {x:29.2,z:-97,name:'Орэн',role:'Хранитель чаш',color:3,wp:85,line:'В горах звон тоньше, чем в долине. Прислушайся. В чашах поёт вода, которая помнит первый рассвет.'},
 {x:63.6,z:-104.6,name:'Айла',role:'Жрица феникса',color:5,wp:87,line:'Не бойся пламени Каэна. Разбей скорлупу, пока он не восстал из пепла. Тебе поможет собственная тень под его крылом.'}
)
foes.push(
 {name:'Кленовая лисица',level:2,hp:126,hit:16,range:3,delay:1750,xp:102,coins:35},
 {name:'Пепельный журавль',level:5,hp:374,hit:32,range:9,delay:1700,xp:202,coins:62},
 {name:'Медный ки́рин',level:10,hp:1480,hit:56,range:8,delay:1900,xp:710,coins:223},
 {name:'Огонёк реки',level:14,hp:1090,hit:64,range:8.5,delay:1620,xp:530,coins:168},
 {name:'Самурай пепла',level:18,hp:1860,hit:77,range:6,delay:1560,xp:840,coins:273},
 {name:'Каэн',level:29,hp:8040,hit:118,range:16,delay:1720,xp:3140,coins:811}
)
monsterSkill.push('Лисий след','Порыв ветра','Медный круг','Болотный огонь','Двойной разрез','Возрождение')
camps.push([72,39,-89],[72,53,-89],[73,31,-87],[73,62,-87],[74,46,-97],[75,29,-105],[75,62,-111],[76,31,-114],[76,38,-120],[77,46,-117])
shrines.push({name:'Кленовые острова',x:46,z:-82},{name:'Храм феникса',x:62,z:-104})

items.push(
 {kind:'labrys',name:'Секира лебедя',power:26,level:1,price:0,color:0xffe6ac},
 {kind:'mirror',name:'Серебряное зеркало',power:25,level:1,price:0,color:0x9feaff},
 {kind:'labrys',name:'Два горизонта',power:77,level:6,price:0,color:0x80eaff},
 {kind:'mirror',name:'Отражение луны',power:127,level:10,price:0,color:0xff9ecb},
 {kind:'armor',name:'Доспех лунного павлина',hp:310,def:28,level:13,price:0,color:0x9aeaf9},
 {kind:'mirror',name:'Око Нимеи',power:173,level:21,price:0,color:0x75fff7}
)
Object.assign(moves,{
 labrys:{name:'Круг крыльев',range:4.85,delay:795,radius:6.4,rate:3,tip:'Обе кромки задевают противников вокруг вас в радиусе 6,4 м'},
 mirror:{name:'Блики воды',range:17,delay:835,radius:5.7,rate:2.99,tip:'Свет расходится от цели на 5,7 м'}
})
classes.push(
 {name:'Валькирия',weapon:88,skill:'Крылатый натиск',tip:'Готовит заряженный приём на 5,5 с. Во время замаха монстра дополнительно даёт защиту на 2,5 с. В PvP даёт защиту на 2 с',range:7.5,rate:2.55,cd:10200,color:0xffdc89},
 {name:'Оракул',weapon:89,skill:'Лунное клеймо',tip:'Помечает монстра на 7 с. Следующие три попадания лечат атакующего на 6% здоровья каждое. В PvP возвращает 10% здоровья',range:17,rate:2.61,cd:10200,color:0x80eeff}
)
npcs.push(
 {x:-1.9,z:-86.1,name:'Лея',role:'Садовница',color:1,wp:89,line:'Раньше к закату распускалась одна лилия на каждую звезду. Сегодня вся вода чёрная. Поможешь вернуть свет?'},
 {x:-13.6,z:-97.9,name:'Тарен',role:'Звонарь приливов',color:2,wp:90,line:'Я слышу, как над водой дрожит оборванная нить. Половина созвездия уже упала в пруд.'},
 {x:13.6,z:-106.9,name:'Элира',role:'Картограф неба',color:4,wp:93,line:'Мы привязали небесного ската к сломанной луне. Её тень покажет, где стоит оборвать последнюю нить.'}
)
foes.push(
 {name:'Зеркальный мотылёк',level:2,hp:134,hit:16,range:4,delay:1710,xp:105,coins:36},
 {name:'Мраморная цапля',level:5,hp:391,hit:32,range:9,delay:1740,xp:205,coins:63},
 {name:'Олень затмения',level:11,hp:1530,hit:57,range:8,delay:1880,xp:743,coins:228},
 {name:'Звёздная медуза',level:14,hp:1120,hit:65,range:10,delay:1830,xp:554,coins:168},
 {name:'Бессонная жрица',level:19,hp:1940,hit:79,range:7,delay:1520,xp:878,coins:274},
 {name:'Нимея',level:30,hp:8360,hit:120,range:16,delay:1770,xp:3290,coins:832}
)
monsterSkill.push('Лунная пыль','Белое перо','Корни луны','Морской ожог','Обряд сумерек','Затмение')
camps.push([78,-7,-91],[78,7,-91],[79,-14,-89],[79,14,-89],[80,0,-99],[81,-15,-102],[81,15,-101],[82,-11,-111],[82,11,-111],[83,0,-120])
shrines.push({name:'Сады Селены',x:0,z:-85},{name:'Обсерватория Нимеи',x:12,z:-106})

items.push(
 {kind:'pistol',name:'Пистоль вахтенного',power:24,level:1,price:0,color:0xffae5f},
 {kind:'harpoon',name:'Багор китобоя',power:26,level:1,price:0,color:0x9defff},
 {kind:'pistol',name:'Медный гром',power:79,level:6,price:0,color:0xffa447},
 {kind:'harpoon',name:'Зуб рифа',power:130,level:10,price:0,color:0x70ffe3},
 {kind:'armor',name:'Кираса адмирала',hp:321,def:29,level:14,price:0,color:0x67d9cb},
 {kind:'pistol',name:'Последний довод',power:177,level:22,price:0,color:0xff8438}
)
Object.assign(moves,{
 pistol:{name:'Картечь',range:14,delay:795,radius:5.5,rate:2.94,tip:'Залп поражает всех врагов в 5,5 м от цели'},
 harpoon:{name:'Водоворот',range:7.8,delay:821,radius:5.4,rate:3.05,tip:'Взрыв воды поражает врагов в 5,4 м от цели'}
})
classes.push(
 {name:'Корсар',weapon:94,skill:'Залп в упор',tip:'До 5 м залп наносит на 55% больше урона и готовит следующий обычный выстрел без задержки. В PvP замедляет врага на 2 с',range:14,rate:2.53,cd:10200,color:0xffac55},
 {name:'Гарпунщица',weapon:95,skill:'Линь глубин',tip:'Закрепляет линь на монстре на 7 с. Попадание оружейным приёмом разрывает его, даёт +45% урона и возвращает 20 маны. В PvP снимает защиту',range:15,rate:2.6,cd:10300,color:0x8cfff3}
)
npcs.push(
 {x:-89.9,z:-49.1,name:'Ива',role:'Лоцман',color:1,wp:95,line:'Корабли идут на скалы. Сигнальные огни погасли, и даже рыбы теперь ищут дорогу в небе.'},
 {x:-101.8,z:-37.2,name:'Бруно',role:'Корабельный мастер',color:3,wp:96,line:'Под обшивкой флагмана что-то скребётся. Отгони тварь, пока она не проломила киль.'},
 {x:-110.4,z:-64.6,name:'Марен',role:'Хранительница маяка',color:5,wp:97,line:'Кракен бежит от света. Дай ему подобраться вплотную и поверни линзу в последний миг.'}
)
foes.push(
 {name:'Летучая рыба',level:2,hp:143,hit:17,range:5,delay:1720,xp:113,coins:40},
 {name:'Рифовая черепаха',level:5,hp:415,hit:34,range:5,delay:1810,xp:222,coins:67},
 {name:'Громобой',level:11,hp:1620,hit:60,range:12,delay:1850,xp:720,coins:192},
 {name:'Морская звезда',level:15,hp:1170,hit:67,range:9,delay:1870,xp:584,coins:174},
 {name:'Тень капитана',level:20,hp:2020,hit:82,range:9,delay:1790,xp:831,coins:259},
 {name:'Кракен Ворн',level:32,hp:8790,hit:126,range:17,delay:1870,xp:3530,coins:857}
)
monsterSkill.push('Ливень','Удар панциря','Клешня','Соляной ожог','Двойной залп','Чёрный прилив')
camps.push([84,-95,-44],[84,-95,-58],[85,-92,-36],[85,-92,-66],[86,-103,-51],[87,-107,-35],[87,-106,-67],[88,-115,-40],[88,-116,-63],[89,-122,-51])
shrines.push({name:'Порт Буревестника',x:-89,z:-51},{name:'Маяк Семи Ветров',x:-110,z:-63})

items.push(
 {kind:'claws',name:'Когти ночи',power:27,level:1,price:0,color:0xff5469},
 {kind:'violin',name:'Скрипка менестреля',power:24,level:1,price:0,color:0xffc15f},
 {kind:'claws',name:'Два шипа',power:84,level:6,price:0,color:0xf64062},
 {kind:'violin',name:'Голос осени',power:136,level:11,price:0,color:0xffb665},
 {kind:'armor',name:'Доспех багряной розы',hp:336,def:30,level:15,price:0,color:0xcd2854},
 {kind:'violin',name:'Последний ноктюрн',power:184,level:23,price:0,color:0xffc54e}
)
Object.assign(moves,{
 claws:{name:'Рваный след',range:3.34,delay:604,radius:5.25,rate:2.72,tip:'Двойной взмах режет врагов в 5,25 м от героя'},
 violin:{name:'Крещендо',range:15,delay:863,radius:5.78,rate:3.16,tip:'Звуковая волна бьёт врагов в 5,78 м от цели'}
})
classes.push(
 {name:'Вампир',weapon:100,skill:'Кровавый пир',tip:'Возвращает 12% здоровья. Если у монстра осталось меньше половины здоровья, лечение удваивается. В PvP лечение 10%',range:6,rate:2.86,cd:9950,color:0xff4566},
 {name:'Скрипачка',weapon:101,skill:'Созвучие струн',tip:'Возвращает 18 маны союзникам в 12 м, включая себя, и ускоряет восстановление приёма на 2 с. В PvP замедляет врага на 3 с',range:16,rate:2.71,cd:10200,color:0xffca63}
)
npcs.push(
 {x:106.8,z:-86.3,name:'Эстер',role:'Масочница',color:1,wp:101,line:'Перед балом графиня украла у гостей тени. Лови их, пока они не перелетели через мост.'},
 {x:91.2,z:-97.8,name:'Сильван',role:'Рыцарь хора',color:3,wp:102,line:'Раньше гаргульи охраняли собор. Теперь по первому звону колокола они бросаются на нас.'},
 {x:120.1,z:-105.1,name:'Виола',role:'Капельмейстер',color:5,wp:103,line:'Я помню финал реквиема. Встань там, где ляжет золотой свет витражей. С последним звуком графиня потеряет защиту.'}
)
foes.push(
 {name:'Летучая тень',level:2,hp:146,hit:17,range:5,delay:1770,xp:390,coins:87},
 {name:'Живая маска',level:6,hp:438,hit:34,range:6,delay:1860,xp:542,coins:127},
 {name:'Гаргулья хора',level:12,hp:1740,hit:63,range:13,delay:1910,xp:1420,coins:322},
 {name:'Дух свечи',level:16,hp:1210,hit:66,range:8,delay:1690,xp:733,coins:187},
 {name:'Чёрный кантор',level:21,hp:2040,hit:87,range:10,delay:1900,xp:1220,coins:287},
 {name:'Графиня Изольда',level:34,hp:9430,hit:129,range:18,delay:1910,xp:4050,coins:940}
)
monsterSkill.push('Взмах','Кража маны','Обвал','Огонь свечи','Двойная нота','Реквием')
camps.push([90,98,-90],[90,112,-90],[91,91,-89],[91,119,-89],[92,105,-99],[93,92,-105],[93,118,-99],[94,92,-113],[94,98,-119],[95,105,-116])
shrines.push({name:'Площадь масок',x:105,z:-85},{name:'Алый собор',x:118,z:-104})

items.push(
 {kind:'aegis',name:'Щит облаков',power:28,level:1,price:0,color:0x68ecff},
 {kind:'parasol',name:'Зонт заклинательницы',power:24,level:1,price:0,color:0xff9ca4},
 {kind:'aegis',name:'Оплот зенита',power:89,level:6,price:0,color:0x36defc},
 {kind:'parasol',name:'Весенний ливень',power:139,level:11,price:0,color:0xff7099},
 {kind:'armor',name:'Латы лазурного стража',hp:350,def:31,level:15,price:0,color:0x55ccee},
 {kind:'aegis',name:'Сердце Ориона',power:189,level:24,price:0,color:0xffde70}
)
Object.assign(moves,{
 aegis:{name:'Таран',range:3.38,delay:668,radius:5.7,rate:2.99,tip:'Щит накрывает волной врагов в 5,7 м от героя'},
 parasol:{name:'Ливень',range:15.5,delay:855,radius:5.65,rate:3.21,tip:'Поток дождя бьёт врагов в 5,65 м от цели'}
})
classes.push(
 {name:'Страж неба',weapon:106,skill:'Крылатый заслон',tip:'На 6 с защищает вас и группу в 10 м. Поглощает 60% следующего удара монстра и возвращает 12 маны. В PvP даёт защиту на 3 с',range:6,rate:3.04,cd:10200,color:0x62eeff},
 {name:'Буревестница',weapon:107,skill:'Цепная молния',tip:'Молния бьёт ещё до двух врагов в 7 м друг от друга. По одиночной цели урон выше на 30%. В PvP снимает защиту и 12 маны',range:16,rate:2.65,cd:10700,color:0xff7bad}
)
npcs.push(
 {x:-103.2,z:-86.3,name:'Яна',role:'Почтальон',color:5,wp:107,line:'Письма летят быстрее кораблей. Беда в том, что скаты принимают их за еду.'},
 {x:-118.8,z:-97.8,name:'Велес',role:'Хранитель шлюзов',color:3,wp:108,line:'Мельницы давно остановились. Только две реки продолжают течь вверх. Найди сломанный шлюз.'},
 {x:-89.9,z:-105.1,name:'Мэй',role:'Певчая прилива',color:1,wp:109,line:'Я слышу зов кита в каждой капле. Гром заглушает его. Помоги мне вернуть ему голос.'}
)
foes.push(
 {name:'Небесный скат',level:2,hp:152,hit:17,range:5,delay:1770,xp:402,coins:89},
 {name:'Штормовой змей',level:6,hp:460,hit:35,range:7,delay:1760,xp:550,coins:134},
 {name:'Смотритель шлюза',level:12,hp:1830,hit:64,range:13,delay:1920,xp:1550,coins:345},
 {name:'Жар-птица',level:16,hp:1260,hit:68,range:8,delay:1720,xp:765,coins:200},
 {name:'Ловчий молний',level:22,hp:2130,hit:89,range:11,delay:1900,xp:1280,coins:301},
 {name:'Орион, небесный кит',level:36,hp:10120,hit:133,range:18,delay:1990,xp:4450,coins:980}
)
monsterSkill.push('Взмах плавника','Разряд','Прорыв шлюза','Огненное перо','Двойная вспышка','Шквал')
camps.push([96,-112,-90],[96,-98,-90],[97,-119,-89],[97,-91,-89],[98,-105,-99],[99,-118,-105],[99,-92,-99],[100,-118,-113],[100,-112,-119],[101,-105,-116])
shrines.push({name:'Облачная пристань',x:-105,z:-85},{name:'Храм ветра',x:-92,z:-104})

items.push(
 {kind:'bough',name:'Ветвь лещины',power:25,level:1,price:0,color:0x9be659},
 {kind:'boomerang',name:'Ласточка',power:26,level:1,price:0,color:0xffae40},
 {kind:'boomerang',name:'Крыло сокола',power:86,level:6,price:0,color:0xffd865},
 {kind:'bough',name:'Живой янтарь',power:141,level:11,price:0,color:0x97ffa2},
 {kind:'armor',name:'Панцирь золотого листа',hp:362,def:32,level:15,price:0,color:0x93d651},
 {kind:'boomerang',name:'Восход Эрдана',power:194,level:24,price:0,color:0xffd471}
)
Object.assign(moves,{
 bough:{name:'Терновник',range:14,delay:849,radius:5.7,rate:3.19,tip:'Колючие лозы задевают врагов в 5,7 м от цели'},
 boomerang:{name:'Жатва',range:16,delay:804,radius:2.5,rate:3.24,tip:'Рассекает всех на пути до цели в полосе шириной 5 м'}
})
classes.push(
 {name:'Друид',weapon:112,skill:'Зов весны',tip:'Исцеляет на 23% героя с наименьшей долей здоровья в отряде в 12 м, включая вас. В PvP лечит только вас на 12%',range:14,rate:2.78,cd:10200,color:0xa8ff64},
 {name:'Ловчая',weapon:113,skill:'Золотая дуга',tip:'С расстояния 6–12 м наносит на 50% больше урона и готова снова на 3 с раньше. В PvP бонус урона 25%',range:16,rate:2.86,cd:10300,color:0xffc258}
)
npcs.push(
 {x:106.9,z:92.1,name:'Лада',role:'Пасечница',color:4,wp:112,line:'Вчера из каждого улья вылетело по искре. Сегодня лисы оставляют за собой огненные следы.'},
 {x:91.3,z:104.4,name:'Радан',role:'Следопыт',color:1,wp:114,line:'Узнаёшь рога на гербе города? Это Эрдан. Пока он спит, кто-то другой ведёт его стаю.'},
 {x:120.1,z:110.4,name:'Ивайн',role:'Хранительница семян',color:0,wp:115,line:'Мы храним семена каждого дерева в этом лесу. Все они помнят голос белого оленя.'}
)
foes.push(
 {name:'Лиса-огневка',level:2,hp:159,hit:17,range:4,delay:1760,xp:420,coins:94},
 {name:'Медовый шершень',level:6,hp:465,hit:36,range:8,delay:1790,xp:575,coins:141},
 {name:'Дубовый сторож',level:13,hp:1850,hit:66,range:13,delay:1910,xp:1600,coins:352},
 {name:'Лунная моль',level:17,hp:1290,hit:71,range:9,delay:1710,xp:815,coins:220},
 {name:'Клыкач',level:23,hp:2180,hit:91,range:5,delay:1890,xp:1325,coins:336},
 {name:'Эрдан, белый олень',level:38,hp:10550,hit:136,range:18,delay:1930,xp:4630,coins:1010}
)
monsterSkill.push('Лисий след','Жало','Топот','Пыльца','Двойной натиск','Гул корней')
camps.push([102,98,96],[102,112,96],[103,91,96],[103,119,96],[104,105,104],[105,89,110],[105,116,104],[106,120,116],[106,113,121],[107,105,117])
shrines.push({name:'Лисий брод',x:105,z:91},{name:'Сердце дубравы',x:118,z:109})

items.push(
 {kind:'brush',name:'Кисть ученика',power:26,level:1,price:0,color:0x59dfff},
 {kind:'bell',name:'Голос бронзы',power:28,level:1,price:0,color:0xffbb39},
 {kind:'brush',name:'Крыло цапли',power:91,level:6,price:0,color:0x8cddff},
 {kind:'bell',name:'Сердце храма',power:147,level:11,price:0,color:0xffb693},
 {kind:'armor',name:'Чешуя речного дракона',hp:376,def:33,level:16,price:0,color:0x48d9fb},
 {kind:'brush',name:'Автограф Сэйрина',power:198,level:24,price:0,color:0xff93bd}
)
Object.assign(moves,{
 brush:{name:'Круг туши',range:15,delay:820,radius:5.25,rate:3.18,tip:'Волна туши накрывает врагов в 5,25 м от цели'},
 bell:{name:'Гул бронзы',range:3.9,delay:854,radius:6,rate:3.42,tip:'Бьёт по всем врагам в 6 м от вас'}
})
classes.push(
 {name:'Каллиграф',weapon:118,skill:'Знак карпа',tip:'На 7 с отмечает врага. Первый оружейный приём отряда по нему сильнее на 60% и возвращает ударившему 20 маны. В PvP отнимает 10 маны у цели',range:15,rate:2.65,cd:11300,color:0x67deff},
 {name:'Звонарь',weapon:119,skill:'Утренний звон',tip:'Отряд в радиусе 12 м снова может блокировать удар, а зелье готово на 5 с раньше. В PvP снимает защиту противника',range:9,rate:3.04,cd:13500,color:0xffcc66}
)
npcs.push(
 {x:-103.1,z:92.1,name:'Мэйлин',role:'Лодочница',color:5,wp:118,line:'Река не отражает небо с тех пор, как Сэйрин проглотил луну. Помоги мне вернуть лодки домой.'},
 {x:-118.7,z:104.4,name:'Сэн',role:'Хранитель печатей',color:2,wp:119,line:'Письмо из дворца намокло. Я разобрал лишь три слова. Дождь, река и море.'},
 {x:-89.9,z:110.4,name:'Кохару',role:'Смотрительница пруда',color:4,wp:120,line:'Дракон видит каждую рябь. Замри, когда он откроет глаза. Тогда у тебя будет время разбить чары.'}
)
foes.push(
 {name:'Огненный карп',level:2,hp:168,hit:18,range:4,delay:1750,xp:440,coins:100},
 {name:'Синий зимородок',level:7,hp:482,hit:37,range:8,delay:1720,xp:595,coins:144},
 {name:'Храмовый идол',level:14,hp:1940,hit:68,range:13,delay:1890,xp:1690,coins:360},
 {name:'Призрачный фонарь',level:18,hp:1380,hit:74,range:10,delay:1700,xp:840,coins:224},
 {name:'Лев тумана',level:24,hp:2310,hit:95,range:5,delay:1860,xp:1400,coins:342},
 {name:'Сэйрин, хозяин реки',level:40,hp:11950,hit:144,range:19,delay:1890,xp:4920,coins:1150}
)
monsterSkill.push('Всплеск','Ледяное перо','Каменный круг','Блуждающий огонь','Двойной прыжок','Тихая вода')
camps.push([108,-112,96],[108,-98,96],[109,-119,96],[109,-91,96],[110,-105,104],[111,-121,110],[111,-94,104],[112,-90,116],[112,-97,121],[113,-105,117])
shrines.push({name:'Лотосовая заводь',x:-105,z:91},{name:'Нефритовый дворец',x:-92,z:109})

items.push(
 {kind:'greatsword',name:'Двуручник горняка',power:29,level:1,price:0,color:0xff8936},
 {kind:'scepter',name:'Угольная звезда',power:26,level:1,price:0,color:0xffcf5d},
 {kind:'greatsword',name:'Клинок плавильни',power:97,level:6,price:0,color:0xff6548},
 {kind:'scepter',name:'Полуденное солнце',power:149,level:11,price:0,color:0xffc362},
 {kind:'armor',name:'Латы чёрного солнца',hp:392,def:34,level:16,price:0,color:0xff803f},
 {kind:'greatsword',name:'Раскол горы',power:207,level:24,price:0,color:0xff922c}
)
Object.assign(moves,{
 greatsword:{name:'Круговой разруб',range:4.2,delay:890,radius:6.4,rate:3.58,tip:'Двуручник рассекает врагов в 6,4 м от вас'},
 scepter:{name:'Звездопад',range:16,delay:816,radius:5.6,rate:3.23,tip:'Обжигает всех в 5,6 м от цели'}
})
classes.push(
 {name:'Рыцарь пепла',weapon:124,skill:'Воля стали',tip:'Чем больше потеря здоровья, тем сильнее удар, до +80%. В бою с монстром возвращает четверть недостающего здоровья',range:7,rate:2.86,cd:12100,color:0xff6237},
 {name:'Пиромантка',weapon:125,skill:'Нарастающий жар',tip:'За 8 с нанесите три обычных удара с бонусами 25, 50 и 75%. Третий ускорит возврат умения на 4 с. В PvP сжигает 15 маны',range:16,rate:2.82,cd:13000,color:0xffcc63}
)
npcs.push(
 {x:-54.1,z:92.1,name:'Брин',role:'Мастер смены',color:1,wp:124,line:'Сигнальный колокол смолк. На рельсах только следы когтей да красная пыль. Выведи людей к подъёмнику.'},
 {x:-69.7,z:104.4,name:'Илма',role:'Литейщица',color:4,wp:127,line:'Сердце печи стучит в такт шагам великана. На каждом третьем ударе гаснет свет. Помоги пустить воду в трубы.'},
 {x:-40.9,z:110.4,name:'Торек',role:'Мастер клинка',color:3,wp:129,line:'Мы заковали солнце в сталь. Оно полыхает в груди Громара. Открой его обычным ударом, а затем сорви плавку оружейным приёмом.'}
)
foes.push(
 {name:'Угольный краб',level:2,hp:174,hit:19,range:4,delay:1800,xp:460,coins:108},
 {name:'Огнекрыл',level:8,hp:510,hit:38,range:9,delay:1780,xp:650,coins:155},
 {name:'Смотритель печи',level:15,hp:2050,hit:70,range:13,delay:1860,xp:1770,coins:381},
 {name:'Дух шлака',level:20,hp:1450,hit:78,range:10,delay:1670,xp:875,coins:242},
 {name:'Броневой вепрь',level:26,hp:2480,hit:97,range:5,delay:1810,xp:1510,coins:376},
 {name:'Громар, титан горна',level:42,hp:13400,hit:148,range:19,delay:1960,xp:5400,coins:1330}
)
monsterSkill.push('Раскалённая клешня','Огненный след','Пресс','Сгусток шлака','Двойной таран','Плавка')
camps.push([114,-63,96],[114,-49,96],[115,-70,96],[115,-42,96],[116,-56,104],[117,-72,110],[117,-45,104],[118,-41,116],[118,-48,121],[119,-56,117])
shrines.push({name:'Лавовые шахты',x:-56,z:91},{name:'Горнило титана',x:-43,z:109})

items.push(
 {kind:'twinblade',name:'Крылья тростника',power:28,level:1,price:0,color:0x61ffdd},
 {kind:'shuttle',name:'Челнок пряхи',power:27,level:1,price:0,color:0xff9bd9},
 {kind:'twinblade',name:'Порыв ветра',power:99,level:6,price:0,color:0x65feeb},
 {kind:'shuttle',name:'Иголка зари',power:153,level:11,price:0,color:0xff86bf},
 {kind:'armor',name:'Оперение небес',hp:401,def:35,level:16,price:0,color:0x67ece0},
 {kind:'twinblade',name:'Веер Арвена',power:212,level:24,price:0,color:0x85ecff}
)
Object.assign(moves,{
 twinblade:{name:'Танец лезвий',range:4.7,delay:744,radius:5.7,rate:3.26,tip:'Двойной клинок задевает всех в радиусе 5,7 м'},
 shuttle:{name:'Шёлковый узел',range:16,delay:796,radius:5.8,rate:3.21,tip:'Нити бьют по площади в 5,8 м вокруг цели'}
})
classes.push(
 {name:'Хранитель ветра',weapon:130,skill:'Встречный вихрь',tip:'Во время замаха монстра наносит на 50% больше урона и готовит приём. В PvP бьёт на 25% сильнее по цели с защитой',range:7,rate:2.91,cd:12100,color:0x53ffed},
 {name:'Ткачиха росы',weapon:131,skill:'Живая нить',tip:'Два обычных удара за 9 с лечат на 8% самого раненого героя в группе в радиусе 12 м, включая вас. В PvP даёт 2 с защиты',range:16,rate:2.86,cd:13200,color:0xf8a8ff}
)
npcs.push(
 {x:43.9,z:92.1,name:'Юри',role:'Садовница',color:2,wp:131,line:'Послушай. Ветви качаются, а колокольчиков не слышно. Тихие воры утащили их под корни.'},
 {x:28.3,z:104.4,name:'Севан',role:'Хранитель шлюзов',color:4,wp:132,line:'За много лет без дождя камень научился пить росу. Теперь он не отдаёт её цветам.'},
 {x:57.1,z:110.4,name:'Ори',role:'Пряха облаков',color:1,wp:133,line:'Арвен не спит с тех пор, как раскрыл тысячу глаз. Ступай вслед за светом его хвоста. Если успеешь дважды, он закроет глаза.'}
)
foes.push(
 {name:'Норный заяц',level:2,hp:181,hit:19,range:4,delay:1840,xp:470,coins:111},
 {name:'Шёлковая моль',level:8,hp:525,hit:38,range:9,delay:1940,xp:670,coins:254},
 {name:'Каменный ибис',level:15,hp:2120,hit:71,range:13,delay:1850,xp:1810,coins:396},
 {name:'Сумеречная медуза',level:21,hp:1520,hit:79,range:10,delay:1670,xp:884,coins:255},
 {name:'Лунная рысь',level:27,hp:2510,hit:97,range:5,delay:1850,xp:1550,coins:399},
 {name:'Арвен, тысяча глаз',level:44,hp:13900,hit:150,range:19,delay:1870,xp:5660,coins:1380}
)
monsterSkill.push('Взмах лапы','Пыльца сна','Каменное перо','Обжигающая вуаль','Бросок рыси','Взор Арвена')
camps.push([120,35,96],[120,49,96],[121,28,96],[121,56,96],[122,42,104],[123,26,110],[123,53,104],[124,57,116],[124,50,121],[125,42,117])
shrines.push({name:'Террасы глициний',x:42,z:91},{name:'Сад тысячи глаз',x:55,z:109})

items.push(
 {kind:'pick',name:'Клевец морехода',power:29,level:1,price:0,color:0x9bf8ff},
 {kind:'horn',name:'Рог странника',power:27,level:1,price:0,color:0xffbb60},
 {kind:'pick',name:'Клык нарвала',power:104,level:7,price:0,color:0x79ceff},
 {kind:'horn',name:'Глас полюса',power:159,level:12,price:0,color:0x75ffed},
 {kind:'armor',name:'Панцирь ледокола',hp:420,def:37,level:17,price:0,color:0xffbf57},
 {kind:'pick',name:'Сердце Иргарда',power:221,level:25,price:0,color:0x80faff}
)
Object.assign(moves,{
 pick:{name:'Раскол льда',range:4.54,delay:795,radius:5.86,rate:3.34,tip:'Тяжёлый клевец раскалывает землю в радиусе 5,86 м'},
 horn:{name:'Лавина',range:16.5,delay:819,radius:6.14,rate:3.27,tip:'Звуковая волна накрывает врагов в радиусе 6,14 м от цели'}
})
classes.push(
 {name:'Берсерк',weapon:136,skill:'Ярость моря',tip:'Обычные удары по монстрам копят до трёх зарядов на 8 с. Умение тратит их, каждый даёт +25% урона. В PvP бьёт на 25% сильнее при здоровье ниже половины',range:7.1,rate:2.96,cd:11900,color:0xff9446},
 {name:'Скальд',weapon:137,skill:'Песнь льдов',tip:'Снимает горение и замедление у вас и отряда в радиусе 12 м, ускоряет приём оружия на 4 с. В PvP снимает замедление только у вас',range:16.5,rate:2.94,cd:13700,color:0x6bfff1}
)
npcs.push(
 {x:-5.1,z:92.1,name:'Эйда',role:'Смотрительница маяка',color:1,wp:137,line:'По ночам огни на берегу гаснут один за другим. У последнего остались следы ласт.'},
 {x:-20.7,z:104.4,name:'Рунар',role:'Корабел',color:3,wp:138,line:'Сквозь лёд слышен рёв. Разбуди колокола у ворот, иначе корабли не найдут гавань.'},
 {x:8.1,z:110.4,name:'Инга',role:'Хранительница рун',color:4,wp:139,line:'Иргард оберегал наши дома, пока в его рогах не поселилась буря. Верни ему покой.'}
)
foes.push(
 {name:'Клыкастый тюлень',level:2,hp:188,hit:19,range:4,delay:1870,xp:501,coins:115},
 {name:'Снежная сова',level:9,hp:567,hit:39,range:9,delay:1940,xp:737,coins:279},
 {name:'Ярл ледохода',level:16,hp:2250,hit:73,range:13,delay:1780,xp:2070,coins:427},
 {name:'Скат северных вод',level:22,hp:1660,hit:81,range:11,delay:1690,xp:1210,coins:429},
 {name:'Белый медведь',level:28,hp:2790,hit:106,range:5,delay:1560,xp:1690,coins:410},
 {name:'Иргард, дух фьорда',level:46,hp:15100,hit:159,range:19,delay:1970,xp:6480,coins:1480}
)
monsterSkill.push('Ледяной всплеск','Крик полярной ночи','Удар якорем','Ожог сияния','Двойной коготь','Белая буря')
camps.push([126,-14,96],[126,0,96],[127,-21,96],[127,7,96],[128,-7,104],[129,-23,110],[129,4,104],[130,8,116],[130,1,121],[131,-7,117])
shrines.push({name:'Ледяная гавань',x:-7,z:91},{name:'Рога зимы',x:6,z:109})

items.push(
 {kind:'halberd',name:'Алебарда караула',power:30,level:1,price:0,color:0xffae4f},
 {kind:'cards',name:'Колода судьбы',power:28,level:1,price:0,color:0xcfaaff},
 {kind:'halberd',name:'Острие гвардии',power:109,level:7,price:0,color:0x78eeff},
 {kind:'cards',name:'Арканы Виарры',power:176,level:13,price:0,color:0xff82dd},
 {kind:'armor',name:'Кираса грифона',hp:436,def:38,level:18,price:0,color:0xffc15e},
 {kind:'halberd',name:'Перо заката',power:229,level:26,price:0,color:0xff8a26}
)
Object.assign(moves,{
 halberd:{name:'Круговой взмах',range:4.86,delay:795,radius:6.25,rate:3.34,tip:'Круговой удар по всем врагам в радиусе 6,25 м'},
 cards:{name:'Веер клинков',range:16.5,delay:805,radius:6.1,rate:3.29,tip:'Серебряные карты рассекают врагов в радиусе 6,1 м от цели'}
})
classes.push(
 {name:'Гвардеец',weapon:142,skill:'Стальная клятва',tip:'На 6 с защищает от первого замаха монстра в отряде в радиусе 10 м. Удар восстановит 20 маны Гвардейцу. В PvP даёт защиту на 2 с',range:7.3,rate:3.04,cd:14600,color:0xffbd51},
 {name:'Картомантка',weapon:143,skill:'Две судьбы',tip:'При здоровье ниже половины лечит на 30%. Иначе наносит на 45% больше урона. В PvP лечение и бонус составляют 12% и 20%',range:16.5,rate:2.99,cd:12800,color:0xed92ff}
)
npcs.push(
 {x:115.9,z:12.1,name:'Ливия',role:'Ботаник',color:5,wp:143,line:'Сквозь стёкла видно, как у фонтана вспыхивают золотые искры. Это мои семена. Найди тех, кто их утащил.'},
 {x:104.8,z:23.1,name:'Дарио',role:'Капитан караула',color:0,wp:144,line:'Заводной конь сорвался с постамента. Достанешь ключ из седла — я открою ворота.'},
 {x:123.9,z:29.1,name:'Элиза',role:'Хранительница арканов',color:3,wp:145,line:'На белой клетке нас ждёт победа, на чёрной — гибель. Осторожнее. После удара они меняются местами.'}
)
foes.push(
 {name:'Золотой скарабей',level:2,hp:195,hit:19,range:3,delay:1730,xp:520,coins:121},
 {name:'Розовый фламинго',level:9,hp:565,hit:40,range:8,delay:1910,xp:760,coins:163},
 {name:'Бронзовый скакун',level:17,hp:2360,hit:75,range:13,delay:1760,xp:2180,coins:452},
 {name:'Крылатый аркан',level:23,hp:1760,hit:83,range:10,delay:1700,xp:1260,coins:308},
 {name:'Чёрная ладья',level:30,hp:2590,hit:84,range:6,delay:2350,xp:1840,coins:489},
 {name:'Аурекс, король грифонов',level:48,hp:15800,hit:168,range:19,delay:1830,xp:6960,coins:1560}
)
monsterSkill.push('Взрыв пыльцы','Песнь розы','Удар копытом','Масть огня','Рокировка','Королевский гамбит')
camps.push([132,108,15],[132,120,15],[133,105,19],[133,123,19],[134,111.4,22],[135,103,27],[135,125,24],[136,104,33],[136,124,33],[137,114,37])
shrines.push({name:'Оранжерея Виарры',x:114,z:11},{name:'Дворец заката',x:122,z:28})

items.push(
 {kind:'kukri',name:'Кукри следопыта',power:31,level:1,price:0,color:0x9affe5},
 {kind:'flute',name:'Свирель певчей птицы',power:29,level:1,price:0,color:0xffe6a3},
 {kind:'kukri',name:'Зуб медведя',power:112,level:7,price:0,color:0xf5bd6a},
 {kind:'flute',name:'Голос чащи',power:179,level:13,price:0,color:0x80eaff},
 {kind:'armor',name:'Латы изумрудной стражи',hp:452,def:39,level:18,price:0,color:0x32ba95},
 {kind:'kukri',name:'Сердце Тёрна',power:238,level:27,price:0,color:0x71ffbf}
)
Object.assign(moves,{
 kukri:{name:'Подрез',range:4.15,delay:695,radius:5.7,rate:3.26,tip:'Дуга из листьев поражает всех врагов в радиусе 5,7 м'},
 flute:{name:'Звон капели',range:17,delay:815,radius:6.25,rate:3.37,tip:'Волна звука вокруг цели радиусом 6,25 м'}
})
classes.push(
 {name:'Следопыт',weapon:148,skill:'По следу',tip:'Добавляет два удара к серии. Если у цели осталось до 35% здоровья, вместо этого наносит на 60% больше урона. В PvP бонус 20%',range:7.9,rate:3.12,cd:12600,color:0xa9ffc6},
 {name:'Чародейка',weapon:149,skill:'Песнь родника',tip:'Восстанавливает 15 маны вам и союзникам в 12 м. При полной мане союзник вместо этого восстанавливает 15% здоровья. В PvP возвращает 10 маны',range:17,rate:3.12,cd:14100,color:0x97e9ff}
)
npcs.push(
 {x:-104.1,z:12.1,name:'Мирра',role:'Зажигает фонари',color:5,wp:149,line:'Каждый вечер светляки зажигают фонари на наших ветвях. Сегодня прилетел только один.'},
 {x:-117,z:23.1,name:'Аран',role:'Лесничий',color:2,wp:150,line:'Звери бегут от святилища. Даже медведь перестал узнавать меня. Слышишь, как стучит под землёй сердце Тёрна?'},
 {x:-92,z:29.1,name:'Наира',role:'Хранительница рощи',color:3,wp:151,line:'Корни Тёрна отравлены. Подойди к цветку, когда он загорится, и верни свет к стволу до удара.'}
)
foes.push(
 {name:'Моховой жук',level:2,hp:202,hit:20,range:3,delay:1700,xp:556,coins:125},
 {name:'Стеклянная бабочка',level:9,hp:606,hit:39,range:8,delay:1860,xp:827,coins:170},
 {name:'Медведь в янтаре',level:17,hp:2350,hit:68,range:13,delay:1950,xp:2280,coins:476},
 {name:'Блуждающий огонь',level:24,hp:1830,hit:84,range:10,delay:1670,xp:1310,coins:320},
 {name:'Серебряный волк',level:31,hp:2680,hit:87,range:6,delay:2300,xp:1950,coins:500},
 {name:'Тёрн, древний хранитель',level:50,hp:17100,hit:177,range:20,delay:1760,xp:7430,coins:1670}
)
monsterSkill.push('Лапы в росе','Пыльца сна','Медвежья хватка','Искры болот','Двойной прыжок','Гнев корней')
camps.push([138,-114,15],[138,-98,15],[139,-120,19],[139,-92,19],[140,-109,22],[141,-119.5,26.8],[141,-96,24],[142,-120,35],[142,-92,35],[143,-106,37])
shrines.push({name:'Лес фонарей',x:-106,z:11},{name:'Святилище корней',x:-94,z:28})

items.push(
 {kind:'mace',name:'Булава полудня',power:32,level:1,price:0,color:0xffae41},
 {kind:'atlas',name:'Астролябия ученика',power:30,level:1,price:0,color:0x7adbff},
 {kind:'mace',name:'Печать судьи',power:116,level:8,price:0,color:0xff9644},
 {kind:'atlas',name:'Орбиты странника',power:183,level:14,price:0,color:0x6bbaff},
 {kind:'armor',name:'Доспехи солнечного ордена',hp:466,def:40,level:19,price:0,color:0xf4ca6b},
 {kind:'mace',name:'Корона Раэна',power:246,level:28,price:0,color:0xffbe5b}
)
Object.assign(moves,{
 mace:{name:'Раскол мрамора',range:3.85,delay:795,radius:5.8,rate:3.32,tip:'Удар о землю задевает всех врагов в радиусе 5,8 м'},
 atlas:{name:'Звездопад',range:18,delay:830,radius:6.1,rate:3.42,tip:'Падающие звёзды поражают цель и врагов в радиусе 6,1 м'}
})
classes.push(
 {name:'Храмовник',weapon:154,skill:'Солнечный обет',tip:'На 6 с поглощает следующий удар монстра и сразу открывает заряженный приём. В PvP даёт защиту на 2 с',range:7.8,rate:3.16,cd:13700,color:0xffc97c},
 {name:'Навигатор',weapon:155,skill:'Парад планет',tip:'Сокращает ожидание приёма оружия на 5 с вам и отряду в 13 м. Если приём уже готов, возвращает 20 маны. В PvP сокращает ожидание на 2 с только вам',range:18,rate:3.16,cd:14600,color:0x91e5ff}
)
npcs.push(
 {x:155.9,z:12.1,name:'Ясмин',role:'Картограф',color:1,wp:155,line:'Тень вернулась раньше рассвета. На базаре пропали две стрелки от моих солнечных часов.'},
 {x:143,z:23.1,name:'Фарид',role:'Хранитель ключей',color:2,wp:156,line:'Когда часы встали, бронзовый лев покинул свой пост. Я всё ещё слышу, как стучит его сердце.'},
 {x:168,z:29.1,name:'Лея',role:'Звездочёт',color:3,wp:157,line:'Раэн затмил звезду. Смотри на мрамор под ногами. В момент вспышки укройся на бирюзовой печати.'}
)
foes.push(
 {name:'Скарабей часовщика',level:2,hp:212,hit:20,range:3,delay:1650,xp:590,coins:129},
 {name:'Коршун в лазури',level:10,hp:620,hit:41,range:8,delay:1810,xp:878,coins:178},
 {name:'Бронзовый лев',level:18,hp:2460,hit:70,range:13,delay:1880,xp:2520,coins:485},
 {name:'Джинн затмения',level:25,hp:1910,hit:85,range:10,delay:1640,xp:1445,coins:348},
 {name:'Страж купола',level:32,hp:2820,hit:90,range:6,delay:2250,xp:2110,coins:532},
 {name:'Раэн, пожиратель солнца',level:52,hp:18300,hit:182,range:20,delay:1710,xp:8260,coins:1820}
)
monsterSkill.push('Песчаный след','Крылья ветра','Львиный рёв','Пламя лампы','Двойной приговор','Затмение')
camps.push([144,146,15],[144,162,15],[145,137,17],[145,171,17],[146,151,22],[147,140.5,26],[147,164,25],[148,140,35],[148,168,35],[149,154,37])
shrines.push({name:'Базар Солары',x:154,z:11},{name:'Обсерватория зенита',x:166,z:28})

items.push(
 {kind:'anchor',name:'Якорь искателя',power:33,level:1,price:0,color:0x5ddac7},
 {kind:'conch',name:'Голос моря',power:31,level:1,price:0,color:0xff9ecf},
 {kind:'anchor',name:'Клык барракуды',power:121,level:8,price:0,color:0x47d7ff},
 {kind:'conch',name:'Рог глубин',power:188,level:14,price:0,color:0xb28afa},
 {kind:'armor',name:'Латы из чешуи',hp:483,def:41,level:20,price:0,color:0x48f8ea},
 {kind:'anchor',name:'Погибель Нерея',power:254,level:29,price:0,color:0x53ffea}
)
Object.assign(moves,{
 anchor:{name:'Крушение',range:4.15,delay:820,radius:6,rate:3.47,tip:'Взмах якорем задевает всех врагов в радиусе 6 м'},
 conch:{name:'Глубокое эхо',range:18,delay:810,radius:5.7,rate:3.46,tip:'Звуковая волна поражает цель и врагов в радиусе 5,7 м'}
})
classes.push(
 {name:'Рыцарь бездны',weapon:160,skill:'Цепь глубин',tip:'За 8 секунд ударьте отмеченную цель оружием трижды. Первые два попадания сильнее на 25%, третье наносит двойной урон. В PvP умение сильнее на 15%',range:8,rate:3.14,cd:13700,color:0x60ffe8},
 {name:'Жрица прилива',weapon:161,skill:'Песнь жемчуга',tip:'Трижды за 6 секунд лечит вас и участников отряда в радиусе 12 м на 9% здоровья. В PvP разово лечит только вас на 10%',range:18,rate:3.24,cd:15200,color:0xffaae2}
)
npcs.push(
 {x:-152.1,z:12.1,name:'Нэя',role:'Ловец жемчуга',color:1,wp:161,line:'Море не дышит. Вчера бухту усыпало запечатанными раковинами. В одной я слышала голос отца.'},
 {x:-165,z:23.1,name:'Варек',role:'Смотритель рифа',color:4,wp:162,line:'Сигнальные башни молчат. Узнаю этот звон. Краб забрал колокол с последнего корабля.'},
 {x:-140,z:29.1,name:'Талия',role:'Хранительница хора',color:5,wp:163,line:'Нерей хранит голоса пропавших моряков. Разбей его панцирь в светлом кольце и верни имена живым.'}
)
foes.push(
 {name:'Рак-отшельник',level:2,hp:220,hit:21,range:3,delay:1720,xp:620,coins:133},
 {name:'Медуза-фонарь',level:11,hp:654,hit:42,range:8,delay:1820,xp:914,coins:184},
 {name:'Краб-звонарь',level:19,hp:2580,hit:73,range:13,delay:1880,xp:2760,coins:512},
 {name:'Мурена тьмы',level:26,hp:2040,hit:87,range:10,delay:1630,xp:1630,coins:364},
 {name:'Часовой рифа',level:34,hp:3050,hit:94,range:6,delay:2250,xp:2270,coins:561},
 {name:'Нерей, хранитель голосов',level:54,hp:19860,hit:186,range:20,delay:1710,xp:8890,coins:1930}
)
monsterSkill.push('Мёртвая хватка','Искры планктона','Удар клешней','Ядовитый след','Двойной выпад','Песнь глубин')
camps.push([150,-162,15],[150,-146,15],[151,-171,17],[151,-137,17],[152,-157,22],[153,-167.5,26],[153,-144,25],[154,-168,33],[154,-140,33],[155,-154,37])
shrines.push({name:'Коралловый порт',x:-154,z:11},{name:'Храм отлива',x:-142,z:28})

items.push(
 {kind:'partisan',name:'Копьё дозора',power:34,level:1,price:0,color:0xff9637},
 {kind:'longbow',name:'Крыло ястреба',power:31,level:1,price:0,color:0x81d8ff},
 {kind:'partisan',name:'Зуб виверны',power:126,level:8,price:0,color:0xff6a28},
 {kind:'longbow',name:'Небесный охотник',power:209,level:14,price:0,color:0x6bbaff},
 {kind:'armor',name:'Броня багряной стражи',hp:496,def:42,level:20,price:0,color:0xb93e28},
 {kind:'partisan',name:'Острие Астрагора',power:262,level:30,price:0,color:0xffb03f}
)
Object.assign(moves,{
 partisan:{name:'Крылатый выпад',range:5.25,delay:820,radius:6.7,rate:3.52,tip:'Выпад с круговым взмахом в радиусе 6,7 м'},
 longbow:{name:'Грозовой залп',range:19,delay:810,radius:5.6,rate:3.55,tip:'Взрывная стрела задевает врагов в 5,6 м от цели'}
})
classes.push(
 {name:'Драгун',weapon:166,skill:'Разбег',tip:'Отойдите от места применения на 3 м за 7 с. Следующий удар оружием по монстру наносит двойной урон и лечит на 12%. В PvP умение сильнее на 17%',range:10,rate:3.33,cd:13400,color:0xffae51},
 {name:'Охотница на виверн',weapon:167,skill:'Огненный дождь',tip:'Четыре залпа по участку радиусом 4,5 м. Каждый задевает до четырёх монстров. В PvP один удар по цели сильнее на 18%',range:19,rate:3.13,cd:15800,color:0x9cdbff}
)
npcs.push(
 {x:203.9,z:12.1,name:'Ивар',role:'Сокольничий',color:1,wp:167,line:'Вернулись все соколы, кроме белого. На тропе я нашёл его путы, обожжённые с двух сторон.'},
 {x:191,z:23.1,name:'Руна',role:'Капитан дозора',color:4,wp:168,line:'Наши знамёна больше не видны со стен. Дай мне огонь со спины зверя, и я разожгу сигнальные чаши.'},
 {x:216,z:29.1,name:'Кейл',role:'Последний драгун',color:5,wp:171,line:'Виверна различает огонь и ветер. Поймай в синем клине её искру, верни ударом копья и освободи белого сокола.'}
)
foes.push(
 {name:'Угольный волчонок',level:2,hp:228,hit:21,range:3,delay:1730,xp:650,coins:140},
 {name:'Огнекрылый змей',level:12,hp:691,hit:44,range:8,delay:1880,xp:940,coins:196},
 {name:'Багряный вепрь',level:20,hp:2650,hit:75,range:13,delay:1900,xp:2870,coins:532},
 {name:'Каменная гарпия',level:27,hp:2110,hit:88,range:10,delay:1650,xp:1780,coins:381},
 {name:'Палач цитадели',level:36,hp:3180,hit:99,range:6,delay:2250,xp:2390,coins:595},
 {name:'Астрагор, владыка ветра',level:56,hp:20400,hit:188,range:20,delay:1740,xp:9120,coins:2010}
)
monsterSkill.push('Хватка волка','Огненный вихрь','Удар клыками','Разящий крик','Двойная казнь','Дыхание виверны')
camps.push([156,194,15],[156,210,15],[157,185,17],[157,219,17],[158,199,22],[159,188.5,26],[159,212,25],[160,188,33],[160,216,33],[161,202,37])
shrines.push({name:'Багряная долина',x:202,z:11},{name:'Цитадель ветра',x:214,z:28})

items.push(
 {kind:'flamberge',name:'Клинок гарнизона',power:36,level:1,price:0,color:0xffbd63},
 {kind:'censer',name:'Лампада путника',power:33,level:1,price:0,color:0x5cffe7},
 {kind:'flamberge',name:'Волчья сталь',power:134,level:9,price:0,color:0xe4fdff},
 {kind:'censer',name:'Сердце тумана',power:222,level:15,price:0,color:0x41fff4},
 {kind:'armor',name:'Латы чёрного пера',hp:523,def:45,level:21,price:0,color:0x296963},
 {kind:'flamberge',name:'Рассвет Малрика',power:279,level:31,price:0,color:0xffcb71}
)
Object.assign(moves,{
 flamberge:{name:'Рассечение',range:5.45,delay:850,radius:7.1,rate:3.64,tip:'Двуручный волнистый клинок бьёт вокруг героя на 7,1 м'},
 censer:{name:'Столп тумана',range:18,delay:800,radius:5.8,rate:3.59,tip:'Души вырываются из лампады и атакуют в радиусе 5,8 м от цели'}
})
classes.push(
 {name:'Знаменосец',weapon:172,skill:'Под одним знаменем',tip:'Вы и соратники в 11 м получаете по два удара оружием с бонусом 35% и лечением на 6% на 8 с. В PvP удар умением сильнее на 18%',range:11,rate:3.38,cd:14900,color:0xfccf6d},
 {name:'Чернокнижница',weapon:173,skill:'Клеймо ворона',tip:'На 9 с помечает монстра. Обычные удары накапливают до трёх перьев. Приём оружия тратит их, получая +35% урона за перо. В PvP один удар сильнее на 19%',range:18,rate:3.21,cd:14300,color:0x57ffef}
)
npcs.push(
 {x:-200.1,z:12.1,name:'Эрна',role:'Командир гарнизона',color:1,wp:172,line:'Ночью кто-то погасил огни на перевале. Псы носят на шее наши сигнальные ключи.'},
 {x:-213,z:23.1,name:'Торвальд',role:'Осадный мастер',color:4,wp:174,line:'Я отлил двух братьев из одной стали. Один запер ворота, другой всё ещё ждёт приказа.'},
 {x:-188,z:29.1,name:'Лив',role:'Хранительница клятв',color:2,wp:175,line:'Малрик обещал защищать эти стены до смерти. Смерть пришла, а клятва осталась.'}
)
foes.push(
 {name:'Цепной пёс',level:2,hp:231,hit:20,range:3.2,delay:1700,xp:710,coins:157},
 {name:'Ворон-падальщик',level:13,hp:740,hit:48,range:8,delay:1880,xp:1015,coins:210},
 {name:'Железный привратник',level:21,hp:2890,hit:79,range:13,delay:2010,xp:3190,coins:582},
 {name:'Призрак звонаря',level:28,hp:2280,hit:92,range:10,delay:1640,xp:1960,coins:411},
 {name:'Гвардеец шпиля',level:38,hp:3480,hit:104,range:6,delay:1870,xp:2680,coins:641},
 {name:'Малрик, король воронов',level:59,hp:22100,hit:194,range:19,delay:1810,xp:9940,coins:2260}
)
monsterSkill.push('Рваная цепь','Когти ночи','Грохот ворот','Звон пустоты','Двойное сечение','Осадный залп')
camps.push([162,-210,15],[162,-194,15],[163,-219,17],[163,-185,17],[164,-205,22],[165,-215.5,26],[165,-194,25],[166,-216,33],[166,-188,33],[167,-202,37])
shrines.push({name:'Вороний перевал',x:-202,z:11},{name:'Чёрный шпиль',x:-190,z:28})

items.push(
 {kind:'naginata',name:'Клинок весны',power:37,level:1,price:0,color:0xffae9f},
 {kind:'yumi',name:'Юми стражницы',power:34,level:1,price:0,color:0xefadff},
 {kind:'naginata',name:'Шёлковый вихрь',power:135,level:9,price:0,color:0xffcf84},
 {kind:'yumi',name:'Лунная нить',power:225,level:15,price:0,color:0xadceff},
 {kind:'armor',name:'Доспех девяти хвостов',hp:536,def:46,level:21,price:0,color:0x9a467d},
 {kind:'naginata',name:'Рассвет Хосико',power:286,level:31,price:0,color:0xff97bb}
)
Object.assign(moves,{
 naginata:{name:'Круг лепестков',range:5.7,delay:820,radius:7.4,rate:3.64,tip:'Широкий взмах нагинатой задевает врагов в радиусе 7,4 м'},
 yumi:{name:'Звёздный дождь',range:19,delay:785,radius:5.9,rate:3.57,tip:'Стрелы падают в радиусе 5,9 м вокруг выбранной цели'}
})
classes.push(
 {name:'Страж сакуры',weapon:178,skill:'Три лепестка',tip:'За 10 с проведите серию по монстрам. Удар, приём, удар. Каждый верный шаг даёт +35% урона, последний лечит на 18%. В PvP удар умением сильнее на 19%',range:10,rate:3.41,cd:14600,color:0xffb284},
 {name:'Мико',weapon:179,skill:'Возвратная стрела',tip:'Через 2 с стрела повторно бьёт монстра в пределах 22 м и возвращает 15 маны. Отойдите на 7 м от цели для двойного повторного урона. В PvP удар сильнее на 18%',range:19,rate:3.24,cd:13500,color:0xfab4fe}
)
npcs.push(
 {x:251.9,z:12.1,name:'Юки',role:'Смотрительница рощи',color:1,wp:179,line:'Вчера зацвела первая ветка. К утру за одну ночь опал целый сад. Посмотри, кто грызёт корни.'},
 {x:239,z:23.1,name:'Дайти',role:'Мастер масок',color:4,wp:180,line:'Моя маска стала лицом каменного воина. Теперь он слушает только барабаны из храма.'},
 {x:264,z:29.1,name:'Чиё',role:'Голос храма',color:0,wp:181,line:'Девять хвостов держат небо. Стоило украсть один луч, и Хосико забыла, что оберегает нас.'}
)
foes.push(
 {name:'Лисёнок из пепла',level:2,hp:232,hit:19,range:3.1,delay:1710,xp:723,coins:157},
 {name:'Мотылёк забвения',level:13,hp:753,hit:47,range:8,delay:1890,xp:1066,coins:212},
 {name:'Каменный они',level:22,hp:2940,hit:80,range:13,delay:2060,xp:3230,coins:586},
 {name:'Блуждающий огонь',level:29,hp:2340,hit:93,range:10,delay:1700,xp:2015,coins:419},
 {name:'Ронин в маске',level:39,hp:3580,hit:107,range:6,delay:1900,xp:2710,coins:645},
 {name:'Хосико, лиса новолуния',level:60,hp:22800,hit:197,range:19,delay:1820,xp:10100,coins:2310}
)
monsterSkill.push('Пепельная хватка','Сонная пыль','Каменный круг','Блуждающее пламя','Двойной взмах','Лунная завеса')
camps.push([168,242,15],[168,258,15],[169,233,17],[169,267,17],[170,247,22],[171,236.5,26],[171,258,25],[172,236,33],[172,264,33],[173,250,37])
shrines.push({name:'Роща сакуры',x:250,z:11},{name:'Храм девяти хвостов',x:262,z:28})

items.push(
 {kind:'poleaxe',name:'Долг дозорного',power:38,level:1,price:0,color:0xffbd66},
 {kind:'lyre',name:'Лира послушницы',power:35,level:1,price:0,color:0x72efff},
 {kind:'poleaxe',name:'Отсечённый час',power:139,level:9,price:0,color:0x80e7ff},
 {kind:'lyre',name:'Золотая октава',power:232,level:15,price:0,color:0xffca79},
 {kind:'armor',name:'Латы архонта хора',hp:550,def:47,level:21,price:0,color:0x405e96},
 {kind:'poleaxe',name:'Последний довод',power:294,level:31,price:0,color:0xffdc90}
)
Object.assign(moves,{
 poleaxe:{name:'Крестовый удар',range:5.8,delay:840,radius:7.6,rate:3.72,tip:'Полэкс рубит по дуге, поражая врагов в радиусе 7,6 м'},
 lyre:{name:'Беглый аккорд',range:19,delay:792,radius:6.1,rate:3.61,tip:'Вибрация струн поражает врагов в радиусе 6,1 м от цели'}
})
classes.push(
 {name:'Инквизитор',weapon:184,skill:'Маятник',tip:'За 9 с зайдите с другой стороны отмеченного монстра и ударьте. Урон +110%, лечение 15%. В PvP умение сильнее на 20%',range:10,rate:3.46,cd:14200,color:0xffc561},
 {name:'Кантор',weapon:185,skill:'Антифон',tip:'Через 2,6 с на месте исполнения вы и союзники в радиусе 5 м получите 20% здоровья и 16 маны. В PvP удар сильнее на 18%',range:19,rate:3.29,cd:13900,color:0x91edff}
)
npcs.push(
 {x:-248.1,z:12.1,name:'Агнес',role:'Летописец',color:1,wp:185,line:'Когда вода поднялась до колоколен, хор умолк. Теперь в витражах поют чужие голоса.'},
 {x:-261,z:23.1,name:'Освальд',role:'Мастер органа',color:4,wp:186,line:'Из трёх тысяч труб целы только три. Этого хватит, чтобы открыть дверь в зал.'},
 {x:-236,z:29.1,name:'Беата',role:'Регент хора',color:0,wp:187,line:'Серафим держал свод на крыльях, пока уходили люди. Он всё ещё ждёт, что мы споём ему в ответ.'}
)
foes.push(
 {name:'Соляной краб',level:2,hp:236,hit:19,range:3.3,delay:1700,xp:738,coins:161},
 {name:'Витражный нетопырь',level:13,hp:782,hit:48,range:8,delay:1870,xp:1096,coins:225},
 {name:'Рыцарь водостока',level:22,hp:3080,hit:82,range:13,delay:2020,xp:3280,coins:599},
 {name:'Певчая тень',level:30,hp:2440,hit:95,range:10,delay:1680,xp:2110,coins:428},
 {name:'Крылатый привратник',level:40,hp:3690,hit:111,range:6,delay:1840,xp:2850,coins:661},
 {name:'Аурель, последний серафим',level:61,hp:23600,hit:201,range:19,delay:1800,xp:10400,coins:2390}
)
monsterSkill.push('Мёртвая хватка','Стеклянный визг','Водоворот лат','Тлеющий псалом','Парный раскол','Реквием')
camps.push([174,-258,15],[174,-242,15],[175,-267,17],[175,-233,17],[176,-253,22],[177,-263.5,26],[177,-242,25],[178,-264,33],[178,-236,33],[179,-250,37])
shrines.push({name:'Затонувшее аббатство',x:-250,z:11},{name:'Зал органа',x:-238,z:28})

items.push(
 {kind:'sickle',name:'Серп первой росы',power:39,level:1,price:0,color:0x97ffcf},
 {kind:'dreamorb',name:'Сфера прилива',power:36,level:1,price:0,color:0xb096ff},
 {kind:'sickle',name:'Клык ночи',power:144,level:9,price:0,color:0x60ffe1},
 {kind:'dreamorb',name:'Око небосвода',power:237,level:15,price:0,color:0xa9d9ff},
 {kind:'armor',name:'Кираса лунной чащи',hp:568,def:48,level:21,price:0,color:0x326954},
 {kind:'sickle',name:'Серп вечной охоты',power:302,level:31,price:0,color:0x80ffc4}
)
Object.assign(moves,{
 sickle:{name:'Жатва звёзд',range:5.7,delay:795,radius:7.25,rate:3.64,tip:'Взмах серпа задевает всех врагов в радиусе 7,25 м от героя'},
 dreamorb:{name:'Звёздный дождь',range:19,delay:805,radius:6.25,rate:3.67,tip:'Сфера осыпает звёздами цель и врагов в пределах 6,25 м'}
})
classes.push(
 {name:'Следопытка',weapon:190,skill:'Лунный наскок',tip:'За 10 с ударьте отмеченную цель сначала издали (от 4 м), затем вблизи (до 4 м). Второй удар сильнее на 140% и лечит на 12%. В PvP умение сильнее на 20%',range:12,rate:3.52,cd:13400,color:0x71ffb4},
 {name:'Сновидец',weapon:191,skill:'Ловец снов',tip:'На 7 с ловит следующий удар монстра. Поглощает 80% урона и усиливает ваш ответ оружием на 90%. В PvP умение сильнее на 18%',range:19,rate:3.33,cd:13900,color:0xb6abff}
)
npcs.push(
 {x:299.91,z:12.1,name:'Энна',role:'Звездочёт',color:1,wp:191,line:'Посмотри на небо через листву. Видишь три пустых места? Звёзды упали в озеро, и теперь лесу нечем отмерять ночь.'},
 {x:287,z:23.1,name:'Торен',role:'Лесничий',color:4,wp:192,line:'Каменный волк запомнил запах звёзд. Если он выбрал тебя, держись между его лапами, пока не спадёт кольцо.'},
 {x:312,z:29.1,name:'Лайна',role:'Хранительница озера',color:0,wp:193,line:'Когда-то я шла за белым оленем до самого рассвета. Только след его копыта спас меня от сна.'}
)
foes.push(
 {name:'Мшистый ёж',level:2,hp:241,hit:19,range:3.4,delay:1710,xp:752,coins:168},
 {name:'Ночная цикада',level:13,hp:814,hit:49,range:8,delay:1870,xp:1120,coins:233},
 {name:'Волк из яшмы',level:23,hp:3190,hit:83,range:13,delay:2000,xp:3350,coins:623},
 {name:'Блуждающий сон',level:31,hp:2520,hit:97,range:10,delay:1680,xp:2200,coins:440},
 {name:'Рогатый рысьегрив',level:41,hp:3820,hit:113,range:6,delay:1800,xp:2930,coins:690},
 {name:'Альвар, белый олень',level:62,hp:23900,hit:204,range:19,delay:1800,xp:10800,coins:2460}
)
monsterSkill.push('Веер игл','Сонный звон','Яшмовая пасть','Жар сна','Двойной прыжок','Полночь')
camps.push([180,290,15],[180,306,15],[181,281,17],[181,315,17],[182,295,22],[183,284.5,26],[183,306,25],[184,284,33],[184,312,33],[185,298,37])
shrines.push({name:'Лес спящих звёзд',x:298,z:11},{name:'Озеро снов',x:310,z:28})

items.push(
 {kind:'estoc',name:'Эсток кадета',power:40,level:1,price:0,color:0xffbc8e},
 {kind:'lute',name:'Лютня менестреля',power:37,level:1,price:0,color:0xe9a4ff},
 {kind:'estoc',name:'Стрела Витры',power:149,level:9,price:0,color:0xffc972},
 {kind:'lute',name:'Семь струн ветра',power:243,level:15,price:0,color:0xca99ff},
 {kind:'armor',name:'Латы павлиньей гвардии',hp:588,def:50,level:22,price:0,color:0x244866},
 {kind:'estoc',name:'Клинок последней арии',power:313,level:32,price:0,color:0xffda73}
)
Object.assign(moves,{
 estoc:{name:'Круговой выпад',range:5.35,delay:746,radius:6.7,rate:3.58,tip:'Поворот клинка поражает врагов в 6,7 м вокруг героя'},
 lute:{name:'Грозовой аккорд',range:19.2,delay:806,radius:6.3,rate:3.76,tip:'Волна звука накрывает всех врагов в 6,3 м от цели'}
})
classes.push(
 {name:'Дуэлянтка',weapon:196,skill:'Смена стойки',tip:'За 9 с чередуйте обычный удар и оружейный приём по отмеченному врагу в любом порядке. Второй удар сильнее на 130% и возвращает 16 маны. В PvP умение сильнее на 19%',range:12,rate:3.61,cd:12200,color:0xffb16e},
 {name:'Маэстро',weapon:197,skill:'Крещендо',tip:'За 10 с нанесите три обычных удара. Третий сильнее на 100% и лечит вас и союзников в 8 м на 14% здоровья. В PvP умение сильнее на 18%',range:19,rate:3.41,cd:13700,color:0xd497ff}
)
npcs.push(
 {x:-296.1,z:12.1,name:'Флора',role:'Садовница',color:1,wp:197,line:'Когда пел Вейр, ирисы раскрывались даже зимой. А теперь на каждом стебле осколок с его хвоста.'},
 {x:-311,z:23.1,name:'Рауль',role:'Капитан гвардии',color:4,wp:198,line:'Ни один мой солдат не решится поднять оружие на каменного льва. У него лицо нашего первого короля.'},
 {x:-284,z:29.1,name:'Лора',role:'Прима Витры',color:3,wp:199,line:'Во время бури слушай паузы между нотами. Сначала ударь оружием, затем примени умение. Мы можем сыграть и дуэтом.'}
)
foes.push(
 {name:'Шмель в янтаре',level:2,hp:248,hit:19,range:3.5,delay:1720,xp:790,coins:170},
 {name:'Витражная стрекоза',level:14,hp:846,hit:50,range:8,delay:1880,xp:1680,coins:289},
 {name:'Лев из мрамора',level:24,hp:3280,hit:80,range:13,delay:2180,xp:3550,coins:654},
 {name:'Летучая маска',level:32,hp:2610,hit:97,range:10,delay:1850,xp:2310,coins:413},
 {name:'Лазурный грифон',level:43,hp:3960,hit:107,range:6,delay:1780,xp:3050,coins:473},
 {name:'Вейр, павлин бури',level:64,hp:25100,hit:212,range:19,delay:1840,xp:11400,coins:2600}
)
monsterSkill.push('Липкая пыльца','Лезвие стекла','Рёв гвардии','Огни рампы','Двойное пике','Роза ветров')
camps.push([186,-306,15],[186,-290,15],[187,-315,17],[187,-281,17],[188,-301,22],[189,-315,27.2],[189,-281,24.3],[190,-314,32.2],[190,-281,32.2],[191,-298,37])
shrines.push({name:'Сады Витры',x:-298,z:11},{name:'Амфитеатр ветров',x:-286,z:28})

items.push(
 {kind:'rotor',name:'Ротор курьера',power:41,level:1,price:0,color:0xff9a52},
 {kind:'coil',name:'Жезл молний',power:38,level:1,price:0,color:0x74edff},
 {kind:'rotor',name:'Крыло бриза',power:154,level:9,price:0,color:0xffcd6c},
 {kind:'coil',name:'Сердце тучи',power:251,level:15,price:0,color:0x889dff},
 {kind:'armor',name:'Панцирь адмирала',hp:608,def:52,level:22,price:0,color:0x225068},
 {kind:'rotor',name:'Солнце Керна',power:324,level:32,price:0,color:0xffb95a}
)
Object.assign(moves,{
 rotor:{name:'Воздушный винт',range:5.6,delay:744,radius:6.9,rate:3.57,tip:'Вихрь лезвий бьёт всех в 6,9 м вокруг героя'},
 coil:{name:'Разряд',range:19.2,delay:808,radius:6.4,rate:3.73,tip:'Молнии бьют врагов в 6,4 м от цели'}
})
classes.push(
 {name:'Аэронавт',weapon:202,skill:'Турбина',tip:'За 12 с разгоните ротор обычными ударами. Каждый из трёх оборотов добавит 60% урона к следующему приёму по основной цели и вернёт 5 маны. В PvP умение сильнее на 18%',range:13,rate:3.63,cd:13900,color:0xff9a50},
 {name:'Громовица',weapon:203,skill:'Шаровая молния',tip:'Через 2 с метка зарядится на 7 с. Ударьте отмеченную цель оружием, чтобы нанести на 145% больше урона и вернуть 14% здоровья. В PvP умение сильнее на 19%',range:19,rate:3.46,cd:12800,color:0x73ecff}
)
npcs.push(
 {x:347.9,z:12.1,name:'Ива',role:'Почтальон',color:1,wp:202,line:'Письма упали за борт. Если найдём хотя бы мешок с синей лентой, караван ещё можно вернуть.'},
 {x:333,z:23.1,name:'Вальд',role:'Механик',color:4,wp:204,line:'Лопасти молотят воздух впустую. Взгляни на якорь. Кто-то выдрал трос вместе с гнездом.'},
 {x:360,z:29.1,name:'Тея',role:'Смотрительница маяков',color:3,wp:205,line:'Керн ведёт за собой потерянные корабли. В синем свете заживут раны. В золотом клинок поймает молнию.'}
)
foes.push(
 {name:'Облачный заяц',level:2,hp:255,hit:19,range:3.6,delay:1710,xp:820,coins:178},
 {name:'Медная оса',level:14,hp:865,hit:52,range:8,delay:1870,xp:1720,coins:296},
 {name:'Якорный страж',level:25,hp:3420,hit:79,range:13,delay:2190,xp:3630,coins:671},
 {name:'Грозовой спрут',level:33,hp:2700,hit:96,range:10,delay:1840,xp:2340,coins:417},
 {name:'Стальной змей',level:44,hp:4110,hit:106,range:6,delay:1790,xp:3130,coins:490},
 {name:'Керн, небесный скат',level:66,hp:25400,hit:216,range:19,delay:1850,xp:11950,coins:2710}
)
monsterSkill.push('Встречный ветер','Медное жало','Цепной обвал','Чернильный ливень','Двойной укус','Грозовой фронт')
camps.push([192,338,15],[192,354,15],[193,329,17],[193,363,17],[194,343,22],[195,329,27.2],[195,363,24.3],[196,330,32.2],[196,363,32.2],[197,346,37])
shrines.push({name:'Причал аэростатов',x:346,z:11},{name:'Гнездо грома',x:358,z:28})
