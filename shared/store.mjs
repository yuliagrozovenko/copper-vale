// Permanent products. No SDK, real prices or payment credentials in this build.
export const products=[
 {id:'no_ads',name:'Без рекламы',detail:'Отключает рекламные паузы после заданий.'},
 {id:'tide_pass',name:'Весь маршрут',detail:'Открывает выбор всех двенадцати заданий побережья и Звёздного предела. Рекомендуемый уровень, сложность и награды сохраняются.'},
 {id:'smith_pass',name:'Мастер гравировки',detail:'Позволяет менять узор на своём оружии без расхода руды. Сила узоров та же, что и при оплате рудой.'}
]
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
