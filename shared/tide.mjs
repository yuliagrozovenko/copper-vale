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
 {name:'Гроза',cost:4,tip:'Оружейный приём возвращает 20 маны'}
]
export const tideProfile=()=>({active:-1,done:0,count:0,used:false,mods:{}})
export const complete=(p,i)=>!!(p.tide.done&(1<<i))
export const available=(p,i,pass=false)=>!!contracts[i]&&(i===0||pass||complete(p,i-1)||complete(p,i)||p.tide.active===i)
export const current=p=>contracts[p.tide.active]
export const suggested=p=>current(p)?p.tide.active:contracts.findIndex((_,i)=>!complete(p,i))
export const mod=p=>p.tide?.mods[p.weapon]
export const spark=(p,n)=>mod(p)===0?Math.round(n*1.12):n
export const tideHit=(actor,cap,emit,w)=>{
 const p=actor.profile
 if(mod(p)===1){
   const hp=actor.hp
   actor.hp=Math.min(cap(p),hp+Math.ceil(cap(p)*.12))
   if(actor.hp>hp)emit(w,'heal',actor.id,actor.id,{points:actor.hp-hp})
 }
 if(mod(p)===2)actor.mana=Math.min(100,actor.mana+20)
}
export const devices=[
 {quest:1,x:-39.5,z:28,name:'Сигнальный огонь',action:'Зажечь маяк'},
 {quest:3,x:-62,z:17,name:'Клапан топки',action:'Охладить топку'}
]
export const pendingDevice=p=>current(p)&&p.tide.count>=current(p).need&&!p.tide.used?devices.find(q=>q.quest===p.tide.active):undefined
export const deviceHere=(p,x,z)=>{
 const q=pendingDevice(p)
 return q&&Math.hypot(x-q.x,z-q.z)<=2.65?q:undefined
}
