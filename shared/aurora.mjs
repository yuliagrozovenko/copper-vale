// Fixed anchor points also drive the atlas, the courier route and the stalls.
export const inAurora=(x,z)=>x>=87&&x<=125&&z>=-71&&z<=-31||x>78&&x<87&&Math.abs(z+51)<2.24
export const cityGate={x:91.8,z:-51}
export const citizens=[
 {x:94,z:-53.4,name:'Рауль',role:'Магистр гильдии',color:1,wp:70,line:'Подмастерья готовят доспехи к празднику. Доставишь трём мастерам мой заказ? За работу получишь герб гильдии.'},
 {x:100,z:-56.8,name:'Брен',role:'Кузнец',color:5,wp:44,line:'Эту сталь я привёз с верфи. Она достаточно податлива, чтобы выковать из неё даже перья.'},
 {x:110,z:-56.8,name:'Эльма',role:'Травница',color:4,wp:45,line:'Настой можжевельника спасает после тяжёлого удара. А корой лиственницы мы красим кожу.'},
 {x:110,z:-45.2,name:'Ливия',role:'Вышивальщица',color:2,wp:56,line:'Герб города вышивают золотом по тёмно-синему бархату. Вечером в свете фонарей он особенно красив.'},
 {x:100,z:-45.2,name:'Марк',role:'Хозяин трактира',color:3,wp:1,line:'Похлёбка и горячий хлеб за пять монет. После дороги нужно восстановить силы.'}
]
export const errands=[
 {id:37,action:'Взять поручение',text:'Заказ гильдии'},
 {id:38,action:'Получить стальные перья',text:'Забрать перья у кузнеца'},
 {id:39,action:'Взять краситель',text:'Получить краску у травницы'},
 {id:40,action:'Заказать вышивку',text:'Передать материалы Ливии'},
 {id:37,action:'Вручить герб',text:'Отнести герб магистру'}
]
export const commission=p=>errands[p.guild||0]
export const shops=[
 {id:38,name:'Связка руды',price:30,ore:3},
 {id:39,name:'Три зелья',price:27,potions:3},
 {id:41,name:'Горячий обед',price:5,meal:true}
]
export const merchantAt=(q,id)=>{
 const npc=citizens[id-37]
 return !!npc&&Math.hypot(npc.x-q.x,npc.z-q.z)<=4.4
}
