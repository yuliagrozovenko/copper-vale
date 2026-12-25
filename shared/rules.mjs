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
 {name:'Шорох в траве',text:'Победите двух Листиков',tip:'Листики прячутся на южном лугу. Подойдите к цели с мечом или достаньте лук.',stat:'f0',need:2,xp:45,gold:25,item:-1,chapter:1},
 {name:'Свет в тумане',text:'Соберите два кристалла',tip:'Кристаллы отмечены на карте. Подойдите к ним вплотную и получите магический посох.',stat:'shards',need:2,xp:55,gold:20,item:2,chapter:1},
 {name:'Переправа',text:'Победите двух Огнекрылов',tip:'На мосту появились крылатые духи. Красный круг показывает место их следующего удара.',stat:'f1',need:2,xp:85,gold:35,item:8,chapter:2},
 {name:'Железный караул',text:'Одолейте двух Дозорных',tip:'Пройдите по мосту к укреплениям. Держите дистанцию или атакуйте обоих круговым ударом.',stat:'f2',need:2,xp:115,gold:50,item:4,chapter:2},
 {name:'Печать крепости',text:'Соберите все кристаллы',tip:'Проверьте оба берега. Собранные кристаллы уже учтены. Наградой станет солнечный клинок.',stat:'shards',need:5,xp:140,gold:60,item:5,chapter:3},
 {name:'Хозяин долины',text:'Победите Янтарного стража',tip:'Ищите стража у ворот замка. Избегайте его ударов по площади. Союзники тоже получат добычу за участие.',stat:'f3',need:1,xp:260,gold:100,item:11,chapter:3},
 {name:'Охотничий контракт',text:'Одолейте пятерых врагов',tip:'Повторяемое задание. После получения награды можно выполнить его снова.',stat:'hunt',need:5,xp:130,gold:60,item:-1,chapter:4}
]
export const chapters=['','Южный луг','Медный мост','Врата замка','Свободная охота']
export const thresholds=[0,80,190,340,540,800,1120,1530,2050,2700]
export const level=xp=>thresholds.filter(q=>xp>=q).length
export const cap=p=>105+(level(p.xp)-1)*13+(items[p.armor].hp||0)
export const power=p=>items[p.weapon].power+3*(level(p.xp)-1)+(items[p.ring]?.power||0)+4*(p.forge[p.weapon]||0)
export const delay=idx=>moves[items[idx].kind].delay
export const rare=(p,i)=>items[i].level>=5?'legend':items[i].level>=3?'rare':'base'
export const forgeCost=(p,i)=>30+35*(p.forge[i]||0)
export const progress=(p,q)=>Math.min(q.need,q.stat==='shards'?p.gems.length:p.stats[q.stat]||0)
export const skills={heal:12000,special:4600}
export function recruit(){
 return {xp:0,coins:20,ore:0,potions:3,weapon:0,armor:7,ring:-1,bag:[0,1,7],forge:{},gems:[],quest:0,stats:{f0:0,f1:0,f2:0,f3:0,hunt:0,wins:0,kills:0}}
}
