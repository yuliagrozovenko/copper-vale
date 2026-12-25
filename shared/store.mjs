// Permanent products. No SDK, real prices or payment credentials in this build.
export const products=[
 {id:'no_ads',name:'Без рекламы',detail:'Отключает рекламные паузы после заданий.'},
 {id:'tide_pass',name:'Весь маршрут',detail:'Открывает выбор всех 24 заданий четырёх маршрутов. Рекомендуемый уровень, сложность и награды сохраняются.'},
 {id:'smith_pass',name:'Мастер гравировки',detail:'Позволяет менять узор на своём оружии без расхода руды. Сила узоров та же, что и при оплате рудой.'},
 {id:'forge_pass',name:'Абонемент кузницы',detail:'Закалка оружия без расхода руды. Цена в монетах и предел +3 сохраняются.'},
 {id:'fox_gold',name:'Золотой лисёнок',detail:'Открывает окрас спутника после первого задания Юны. Бесплатно за победу над Рэйном и сдачу задания «Клятва дракона». Цвет не влияет на лечение.'}
]
// The local simulator records the test command once, including reset.
// Nothing received from the browser here could authorize a real purchase.
export function simulateProduct(account,cmd){
 if(cmd?.type!=='simulateProduct'||!Number.isInteger(cmd.arg))return
 const product=products[cmd.arg]
 if(!product&&cmd.arg!==-1)return
 const processed=account.processed??=new Set()
 if(processed.has(cmd.nonce))return
 processed.add(cmd.nonce)
 if(product)account[product.id]=true
 else for(const q of products)account[q.id]=false
}
export const adInterval=10*60*1000
export function adBreak(f,actor,account){
 return !!account&&!account.no_ads&&account.finished>=2&&f.now>=account.nextAd&&
   f.hp>0&&!f.duel&&!f.invite&&!f.others.length&&!(f.hostile>f.now)&&
   f.now-actor.battle>=10000&&!f.mobs.some(m=>m.focus===f.id||m.wind&&Math.hypot(m.ax-f.x,m.az-f.z)<m.radius+2)
}
export function recordFinish(f,actor,account){
 account.finished++
 if(!adBreak(f,actor,account))return false
 account.nextAd=f.now+adInterval
 return true
}
