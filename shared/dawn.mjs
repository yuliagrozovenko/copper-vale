// Quest progress is personal, even when two parties are at the same instrument.
export const dawnQuests=[
 {from:4,to:5,name:'Три осколка утра',hint:'Соберите линзы',line:'Ветер выбил линзы из фонарей. Подбери три золотые искры на мосту и передай садовнице на том берегу. Я открою путь к мосту.',need:3,xp:75,gold:36},
 {from:5,to:5,name:'Звери в цвету',hint:'Победите двух оленей',line:'Солнечная пыльца опутала рога белых оленей. Победи двух стражей сада, пока пыльца не поглотила их. Удар рогами замедляет.',need:2,xp:135,gold:55,kind:9},
 {from:5,to:6,name:'Память светил',hint:'Настройте светила',line:'Каждый рассвет начинается ночью. Зажги луну у западного дерева, потом звезду на востоке и наконец солнце у лестницы. Остерегайся мотыльков. После настройки найди астронома.',need:3,xp:165,gold:80},
 {from:6,to:6,name:'Слепое солнце',hint:'Победите Арктура',line:'Арктур пробудился и гасит наши светила. Уклоняйся от солнечного удара. Когда он расправит крылья и поднимет огненное кольцо, беги в светлый центр. Принеси мне его последнее перо.',need:1,xp:355,gold:156,kind:11}
]
export const lenses=[{x:41,z:-4.7,name:'Янтарь'},{x:43,z:2.6,name:'Опал'},{x:41,z:9.6,name:'Топаз'}]
export const dials=[{x:33,z:15.5,name:'Луна'},{x:50,z:18,name:'Звезда'},{x:42,z:23.6,name:'Солнце'}]
export const dawnStart={x:4.7,z:-15.3}
export const dawnLandings=[{x:42,z:-8.75},{x:41,z:13.6},{x:40,z:25.7}]
export const dawnStep=p=>dawnQuests[p.dawn?.step]
export function dawnSpeaker(p){
 const d=p.dawn,q=dawnStep(p)
 return q?(d.active&&d.count>=q.need?q.to:q.from):-1
}
export const dawnHunting=p=>p.dawn?.active&&p.dawn.count<dawnStep(p)?.need
export function dawnPoint(p){
 const d=p.dawn
 if(!d?.step&&!d?.active)return dawnStart
 const step=d.step+Number(d.active&&!dawnHunting(p))
 return dawnLandings[step===0?0:step<3?1:2]
}
export const atDial=(x,z)=>dials.findIndex(q=>Math.hypot(q.x-x,q.z-z)<2.25)
export const moonKind=k=>k===7||k===8
// m21 to m23 already belong to the moon encounter in saved realms.
export const campId=i=>'m'+(i<21?i:i+3)
