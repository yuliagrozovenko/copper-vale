import {milestones,merit,complete,extraSet} from './tide.mjs'
import {aggroRange} from './rules.mjs'
// Permanent products. No SDK, real prices or payment credentials in this build.
export const products=[
 {id:'no_ads',name:'Без рекламы',detail:'Отключает рекламные паузы после заданий.'},
 {id:'tide_pass',name:'Весь маршрут',detail:'Открывает выбор всех 186 заданий на 31 маршруте. Рекомендуемый уровень, сложность и награды сохраняются.'},
 {id:'smith_pass',name:'Мастер гравировки',detail:'Позволяет менять узор на своём оружии без расхода руды. Сила узоров та же, что и при оплате рудой.'},
 {id:'forge_pass',name:'Абонемент кузницы',detail:'Закалка оружия без расхода руды. Цена в монетах и требования к уровню для +4…+8 сохраняются.'},
 {id:'fox_gold',name:'Золотой лисёнок',detail:'Открывает окрас спутника после первого задания Юны. Бесплатно за победу над Рэйном и сдачу задания «Клятва дракона». Цвет не влияет на лечение.'},
 {id:'armory_slot',name:'Третий комплект',detail:'Даёт дополнительную ячейку для сохранения экипировки. Также открывается за все шесть заданий любого маршрута. Снаряжение нужно добыть в игре.'},
 {id:'storm_wings',name:'Крылья грозы',detail:'Косметические крылья из молний и золота. Бесплатно за финальное задание Илвары. Не влияют на бой и скорость.'},
 {id:'pearl_crown',name:'Венец прилива',detail:'Жемчужный ореол над головой. Бесплатно за сдачу задания «Зов глубин». Только внешний вид.'},
 {id:'clock_plans',name:'Точная сборка',detail:'На одно оружие тратится 6 шестерёнок вместо 12. Бесплатно за 18 разных заданий. Уровень 20 и задание «Сердце времени» обязательны. Характеристики совпадают.'},
 {id:'lion_helm',name:'Белый лев',detail:'Церемониальный шлем с белой гривой. Открывается и за сдачу задания «Львиный престол». Облик можно выбрать в меню «Внешность». Боевых бонусов нет.'},
 {id:'prism_glow',name:'Сияние Веспера',detail:'Аметистовый след для любого оружия. Бесплатно за сдачу «Аметистового разлома». Цвет включается в кузнице и не меняет силу оружия.'},
 {id:'ember_flame',name:'Пламя Каэна',detail:'Золотые перья и искры на любом оружии. Бесплатно за сдачу «Храма феникса». Меняет только внешний вид.'},
 {id:'lunar_bloom',name:'Лунный сад',detail:'Хрустальные лепестки на оружии. За завершение «Садов Селены» Элира открывает тот же эффект бесплатно. Сила оружия сохраняется.'},
 {id:'night_swarm',name:'Рой ночи',detail:'Алые летучие мыши вокруг оружия. Бесплатно за сдачу Виоле задания «Последний танец». Только внешний вид.'},
 {id:'sky_flock',name:'Небесная стая',detail:'Летящие скаты на оружии. Бесплатно за сдачу Мэй задания «Колыбель небес». Не меняет силу удара.'},
 {id:'leaf_fall',name:'Листопад',detail:'Хоровод светящихся листьев вокруг оружия. Доступен и за прохождение «Янтарной кроны». Урон не меняется.'},
 {id:'koi_dance',name:'Танец карпов',detail:'Вокруг оружия плывут золотые рыбки. Завершите «Песнь лотоса», чтобы получить этот же облик бесплатно. Урон сохраняется.'},
 {id:'sun_splinters',name:'Осколки солнца',detail:'Огненные кристаллы вокруг оружия. Сдайте Тореку «Горнило титана», чтобы получить облик бесплатно. Урон сохраняется.'},
 {id:'royal_plume',name:'Перо Арвена',detail:'Вокруг оружия плывут павлиньи перья. Тот же облик даёт Ори за задание «Сад тысячи глаз». На силу героя не влияет.'},
 {id:'northern_lights',name:'Полярное сияние',detail:'Ленты бирюзового и лилового света вокруг оружия. Сдайте Инге «Рога зимы», чтобы получить их бесплатно. Урон не меняется.'},
 {id:'royal_dusk',name:'Королевский флёр',detail:'Хрустальные лилии в лучах заката. Сдайте Элизе «Крылья заката», чтобы получить эффект за игру. Сила оружия сохраняется.'},
 {id:'forest_lights',name:'Лесные огни',detail:'Светляки и нефритовые листья у оружия. Сдайте Наире «Пробуждение Тёрна», чтобы получить этот же эффект за игру. Сила оружия сохраняется.'},
 {id:'solar_rings',name:'Кольца зенита',detail:'Венец из тонких золотых орбит вокруг оружия. Сдайте Лее «Золотой меридиан», чтобы получить этот же эффект за игру. Урон не меняется.'},
 {id:'reef_lights',name:'Свет медуз',detail:'Жемчужные нити и бирюзовые искры вокруг оружия. Сдайте Талии «Песнь глубин», чтобы получить тот же облик за игру. Сила оружия сохраняется.'},
 {id:'wyvern_plume',name:'Огненные перья',detail:'Огненный венец и шлейф искр. Сдайте Кейлу «Клятву виверны» и откройте оформление без покупки. Урон не меняется.'},
 {id:'voyager',name:'Вольный странник',detail:'Выбор любого задания и отключение рекламных пауз. Не выдаёт опыт, броню или урон. Бесплатно после 24 разных заданий.'},
 {id:'raven_flock',name:'Воронья стая',detail:'Тёмные перья с изумрудными искрами. Награда за финал «Осады Чёрного шпиля». Можно получить за игру, урон не меняется.'},
 {id:'cherry_bloom',name:'Цветение сакуры',detail:'Хоровод светлых цветов вокруг оружия. Сдайте Чиё задание «Девять хвостов» для бесплатного открытия. Урон не меняется.'},
 {id:'workshop',name:'Оружейная мастерская',detail:'Гравировка и закалка без руды. Уровень оружия, стоимость в монетах и сила прежние. Обе льготы можно заработать за 18 разных заданий.'},
 {id:'heavenly_choir',name:'Небесный хор',detail:'Венец из золотых труб и искр над оружием. Пройдите «Реквием глубин» для бесплатного открытия. Сила оружия сохраняется.'},
 {id:'field_armory',name:'Походный арсенал',detail:'Четвёртая ячейка для смены класса, оружия, доспеха и кольца вне боя. Открывается за 9 разных заданий. Только из вашего снаряжения.'},
 {id:'white_stag',name:'Светляки Альвара',detail:'Созвездие с изумрудными искрами над оружием. Пройдите «Белый олень» для бесплатного открытия. Сила оружия сохраняется.'},
 {id:'aria',name:'Перо Вейра',detail:'Бирюзовое перо с золотым глазком у оружия. Сдайте «Арию Витры» для бесплатного открытия. Сила оружия сохраняется.'},
 {id:'comet_trail',name:'Хвост кометы',detail:'Три звезды с огненными следами у оружия. Сдайте «Небесный караван» Тее для бесплатного открытия. Урон не меняется.'}
]
// The UI and the local store use the same free unlocks. A refunded
// shortcut never consumes a quest completion or disables its reward.
export const weaponGlows={prism_glow:9,ember_flame:10,lunar_bloom:11,night_swarm:12,sky_flock:13,leaf_fall:14,koi_dance:15,sun_splinters:16,royal_plume:17,northern_lights:18,royal_dusk:19,forest_lights:20,solar_rings:21,reef_lights:22,wyvern_plume:23,raven_flock:24,cherry_bloom:25,heavenly_choir:26,white_stag:27,aria:28,comet_trail:29}
export const cosmeticQuests={fox_gold:23,storm_wings:35,pearl_crown:41,lion_helm:53,prism_glow:59,ember_flame:65,lunar_bloom:71,night_swarm:83,sky_flock:89,leaf_fall:95,koi_dance:101,sun_splinters:107,royal_plume:113,northern_lights:119,royal_dusk:125,forest_lights:131,solar_rings:137,reef_lights:143,wyvern_plume:149,raven_flock:155,cherry_bloom:161,heavenly_choir:167,white_stag:173,aria:179,comet_trail:185}
export function earnedProducts(profile){
 const result=new Set()
 if(!profile?.tide)return result
 const free=merit(profile)
 if(free.noAds)result.add('no_ads')
 if(free.pass){result.add('tide_pass');result.add('voyager')}
 if(free.craft)result.add('smith_pass')
 if(free.forge){result.add('workshop');result.add('forge_pass');result.add('clock_plans')}
 if(free.count>=milestones.arsenal)result.add('field_armory')
 if(extraSet(profile))result.add('armory_slot')
 for(const [id,index] of Object.entries(cosmeticQuests))if(complete(profile,index))result.add(id)
 return result
}
// The local simulator records the test command once, including reset.
// Nothing received from the browser here could authorize a real purchase.
export function simulateProduct(account,cmd,profile){
 const refund=cmd?.type==='simulateRefund'
 if((!refund&&cmd?.type!=='simulateProduct')||!Number.isInteger(cmd.arg))return
 const product=products[cmd.arg]
 if(!product&&(refund||cmd.arg!==-1))return
 const processed=account.processed??=new Set()
 if(processed.has(cmd.nonce))return
 processed.add(cmd.nonce)
 if(product){
   if(!!account[product.id]!==refund||!refund&&earnedProducts(profile).has(product.id))return
   // No overlapping purchases. Keep the receipt on the bundle only.
   if(!refund&&product.id==='voyager'&&(account.no_ads||account.tide_pass||earnedProducts(profile).has('no_ads')))return
   if(!refund&&account.voyager&&(product.id==='no_ads'||product.id==='tide_pass'))return
   if(!refund&&product.id==='workshop'&&(account.smith_pass||account.forge_pass||earnedProducts(profile).has('smith_pass')))return
   if(!refund&&account.workshop&&(product.id==='smith_pass'||product.id==='forge_pass'))return
   account[product.id]=!refund
 }else for(const q of products)account[q.id]=false
 account.history=[{index:cmd.arg,refund},...(account.history||[])].slice(0,6)
}
export const adInterval=10*60*1000
// The client re-checks this for the whole pause because the world keeps ticking.
export function safeForBreak(f){
 return f.hp>0&&!f.group&&!f.dead&&!f.duel&&!f.invite&&!f.ask&&!f.others.length&&!f.moon?.phase&&
   !(f.hostile>f.now)&&!(f.burn>f.now)&&
   !f.mobs.some(m=>m.focus===f.id||
    m.hp>0&&m.kind>=4&&(m.x-f.x)**2+(m.z-f.z)**2<=Math.max(6,aggroRange(m.kind)+1)**2||
    m.wind&&Math.hypot(m.ax-f.x,m.az-f.z)<m.radius+2)
}
// Evaluate once on delivery. The status shown in the sandbox uses the
// same checks and never schedules a delayed display in a new encounter.
export function breakStatus(f,actor,account){
 if(!account||account.no_ads||account.voyager||merit(f.profile).noAds)return 'off'
 if(f.others.length||f.group)return 'party'
 if(f.now-actor.battle<10000||!safeForBreak(f))return 'combat'
 if((account.breaks||[]).filter(at=>at>f.now-86400000).length>=3)return 'daily'
 if(f.now<account.nextAd)return 'cooldown'
 if(account.finished<2)return 'intro'
 return 'ready'
}
export function adBreak(f,actor,account){
 return breakStatus(f,actor,account)==='ready'
}
// Only sandbox accounts receive this counter. A muted or background tab
// can suppress a break, but cannot obtain entitlements or reset history.
export function breakWindow(now,account){
 const shown=(account.breaks||[]).filter(at=>at>now-86400000)
 return {breakCount:shown.length,nextAd:Math.max(account.nextAd||0,shown.length>=3?shown[0]+86400000:0)}
}
export function recordFinish(f,actor,account,skip=false){
 account.finished++
 if(skip||!adBreak(f,actor,account))return false
 account.breaks=[...(account.breaks||[]).filter(at=>at>f.now-86400000),f.now]
 account.nextAd=f.now+adInterval
 return true
}
