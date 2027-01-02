declare const __PRODUCTION__: boolean
import {merit,milestones,extraSet,hasFox,foxColor,chapterStart,contracts,complete,current,suggested,available,pendingDevice,temperings,mod} from '../shared/tide.mjs'
import {products,earnedProducts,cosmeticQuests,safeForBreak} from '../shared/store.mjs'
import {power,cap,moves,forgeLevels,forgeCost,classes,items,npcs,foes,level,regionAt} from '../shared/rules.mjs'
import type {Snapshot,Profile} from './interface'

const action=(cmd:string,i:number,label:string,disabled=false)=>'<button data-cmd="'+cmd+'" data-arg="'+i+'" '+(disabled?'disabled':'')+'>'+label+'</button>'
const routes=['tide','stars','oasis','dragon','grove','tempest','abyss','clock','lion','prism','phoenix','selene','port','crimson','skywhale','amber','lotus','furnace','garden','fjord','vesper','mist','solara','reef','wyvern','raven','hanami','abbey','dream','iris','zephyr']
const titles=['Кузница прилива','Звёздный предел','Пески сапфира','Клятва дракона','Сердце рощи','Крылья бури','Зов глубин','Сердце времени','Львиный престол','Аметистовый разлом','Храм феникса','Сады Селены','Порт Буревестника','Алый собор','Колыбель небес','Янтарная крона','Песнь лотоса','Горнило титана','Сад тысячи глаз','Рога зимы','Крылья заката','Пробуждение Тёрна','Золотой меридиан','Песнь глубин','Клятва виверны','Осада Чёрного шпиля','Девять хвостов','Реквием глубин','Белый олень','Ария Витры','Небесный караван']
export const routePage=(index:number)=>index<0?'journal':routes[Math.floor(index/6)]
export const routeTitle=(index:number)=>titles[Math.floor(index/6)].toUpperCase()
const tab=(id:string,label:string)=>'<button data-tab="'+id+'">'+label+'</button>'
const distance=(f:Snapshot,b:{x:number,z:number})=>Math.hypot(f.x-b.x,f.z-b.z)
export function sailingObjective(f:Snapshot,index=f.profile.tide.active){
 const p=f.profile,q=contracts[index]
 if(!current(p)){
   if(p.tide.stories?.[chapterStart(index)])return 'Продолжить в журнале'
   const n=npcs[q.npc]
   return 'Говорить · '+n.name+' · '+Math.round(distance(f,n))+' м'
 }
 const device=pendingDevice(p)
 if(device)return device.action+' · '+Math.round(distance(f,device))+' м'
 if(p.tide.count>=q.need)return 'Сдать · '+npcs[q.npc].name+' · '+Math.round(distance(f,npcs[q.npc]))+' м'
 let nearest=Infinity
 for(const m of f.mobs)if(m.kind===q.kind&&m.hp)nearest=Math.min(nearest,distance(f,m))
 return foes[q.kind].name+' · '+p.tide.count+'/'+q.need+(nearest<Infinity?' · '+Math.round(nearest)+' м':' · Возрождение')
}
function details(f:Snapshot,i:number){
 const p=f.profile,q=contracts[i],active=i===p.tide.active,n=npcs[q.npc],again=complete(p,i),near=distance(f,n)<=4.4
 const done=active&&p.tide.count===q.need&&!pendingDevice(p)
 const prize=again?'Повтор · +'+Math.round(q.xp/3)+' опыта · '+Math.round(q.coins/3)+' монет · 1 руда · 1 зелье':'+'+q.xp+' опыта · '+q.coins+' монет · 4 руды · 3 зелья'+(p.bag.includes(q.item)?'':' · '+items[q.item].name)
 let buttons=''
 if(active&&!done)buttons=tab('atlas','Цели на карте')
 if(!near&&(!active||done||distance(f,n)>24))buttons+=action('sail',i,q.npc===102?'К Иве':q.npc===103?'К Вальду':q.npc===104?'К Тее':q.npc===99?'К Флоре':q.npc===100?'К Раулю':q.npc===101?'К Лоре':q.npc===96?'К Энне':q.npc===97?'К Торену':q.npc===98?'К Лайне':q.npc===93?'К Агнес':q.npc===94?'К Освальду':q.npc===95?'К Беате':q.npc===90?'К Юки':q.npc===91?'К Дайти':q.npc===92?'К Чиё':q.npc===87?'К Эрне':q.npc===88?'К Торвальду':q.npc===89?'К Лив':q.npc===84?'К Ивару':q.npc===85?'К Руне':q.npc===86?'К Кейлу':q.npc===81?'К Нэе':q.npc===82?'К Вареку':q.npc===83?'К Талии':q.npc===78?'К Ясмин':q.npc===79?'К Фариду':q.npc===80?'К Лее':q.npc===75?'К Мирре':q.npc===76?'К Арану':q.npc===77?'К Наире':q.npc===72?'К Ливии':q.npc===73?'К Дарио':q.npc===74?'К Элизе':q.npc===69?'К Эйде':q.npc===70?'К Рунару':q.npc===71?'К Инге':q.npc===66?'К Юри':q.npc===67?'К Севану':q.npc===68?'К Ори':q.npc===63?'К Брину':q.npc===64?'К Илме':q.npc===65?'К Тореку':q.npc===60?'К Мэйлин':q.npc===61?'К Сэну':q.npc===62?'К Кохару':q.npc===57?'К Ладе':q.npc===58?'К Радану':q.npc===59?'К Ивайн':q.npc===54?'К Яне':q.npc===55?'К Велесу':q.npc===56?'К Мэй':q.npc===51?'К Эстер':q.npc===52?'К Сильвану':q.npc===53?'К Виоле':q.npc===48?'К Иве':q.npc===49?'К Бруно':q.npc===50?'К Марен':q.npc===45?'К Лее':q.npc===46?'К Тарену':q.npc===47?'К Элире':q.npc===42?'К Рин':q.npc===43?'К Орэну':q.npc===44?'К Айле':q.npc===34?'К Ниме':q.npc===35?'К Кадену':q.npc===36?'В чертог':q.npc===31?'В город':q.npc===32?'К Леону':q.npc===33?'Во двор':q.npc===28?'В квартал':q.npc===29?'К Браму':q.npc===30?'К башне':q.npc===25?'В грот':q.npc===26?'К Кайру':q.npc===27?'В зал':q.npc===22?'В сады':q.npc===23?'К Руну':q.npc===24?'На верфь':q.npc===19?'В чащу':q.npc===20?'К Финну':q.npc===21?'К собору':q.npc===16?'В деревню':q.npc===17?'К Рэну':q.npc===18?'В храм':q.npc===13?'В оазис':q.npc===14?'К Фариду':q.npc===15?'Во дворец':q.npc===10?'В рощу':q.npc===11?'К Эрвину':q.npc===12?'В храм':q.npc===7?'В гавань':q.npc===8?'К Тареку':'В кузницу')
 else if(done)buttons+=action('deliver',i,'Сдать задание')
 else if(!current(p))buttons+=action('contract',i,again?'Повторить':'Взять задание')
 return '<div class="chapter tideCard"><small>ЗАДАНИЕ '+(i%6+1)+' / 6　·　'+n.name+'</small><h3>'+q.name+'</h3><p>'+q.story+'</p>'+
 '<strong>'+(active?sailingObjective(f):regionAt(n.x,n.z)+' · '+foes[q.kind].name+' × '+q.need)+'</strong><p>'+prize+(!again&&i===185?' · Хвост кометы':!again&&i===179?' · Перо Вейра':!again&&i===173?' · Светляки Альвара':!again&&i===167?' · Небесный хор':!again&&i===161?' · Цветение сакуры':!again&&i===155?' · Воронья стая':!again&&i===149?' · Огненные перья':!again&&i===143?' · Свет медуз':!again&&i===137?' · Кольца зенита':!again&&i===131?' · Лесные огни':!again&&i===125?' · Королевский флёр':!again&&i===119?' · Полярное сияние':!again&&i===113?' · Перо Арвена':!again&&i===107?' · Осколки солнца':!again&&i===101?' · Танец карпов':!again&&i===95?' · Листопад':!again&&i===89?' · Небесная стая':!again&&i===83?' · Рой ночи':!again&&i===71?' · Лунный сад':!again&&i===65?' · Пламя Каэна':!again&&i===59?' · Сияние Веспера':!again&&i===53?' · Облик «Белый лев»':!again&&i===47?' · Два чертежа':!again&&i===41?' · Венец прилива':!again&&i===35?' · Крылья грозы':!again&&i===18?' · Белый лисёнок':!again&&i===23?' · Золотой окрас':'')+'</p><div class="actions">'+buttons+'</div></div>'
}
// Preview the real loadout at fixed XP, including that item's forge rank
// and engraving. The preview never equips a reward or grants a pass.
function routeLoot(p:Profile,first:number){
 const attack=power(p),health=cap(p),def=items[p.armor].def??0
 const stat=(label:string,base:number,next:number)=>label+' '+base+' → <b class="'+(next===base?'':next>base?'gain':'loss')+'">'+next+'</b>'
 const rows=contracts.slice(first,first+6).map(({item,name},i)=>{
   const gear=items[item],armor=gear.kind==='armor'
   const owned=p.bag.includes(item),worn=(armor?p.armor:p.weapon)===item
   const locked=level(p.xp)<gear.level
   const result=armor
     ?stat('Здоровье',health,cap({...p,armor:item}))+' · '+stat('Защита',def,gear.def??0)
     :stat('Удар',attack,power({...p,weapon:item}))+' · '+moves[gear.kind as keyof typeof moves].name
   return '<div class="lootRow"><small>'+(i+1)+' · '+name+'</small><h3>'+gear.name+'</h3>'+
     '<span class="'+(locked?'high':'')+'">С '+gear.level+' ур.</span>'+
     (worn?' · Надето':owned?' · В рюкзаке':'')+'<p>'+result+'</p></div>'
 }).join('')
 return '<details class="tideMods routeLoot"><summary>Сравнить награды со снаряжением</summary>'+
   '<p>Все предметы можно добыть за игру. Сравнение при текущем уровне героя учитывает закалку и гравировку каждого оружия. Пропуск не меняет характеристики.</p>'+rows+'</details>'
}
export function tidePanel(f:Snapshot,speaker=-1,first=speaker>=102?180:speaker>=99?174:speaker>=96?168:speaker>=93?162:speaker>=90?156:speaker>=87?150:speaker>=84?144:speaker>=81?138:speaker>=78?132:speaker>=75?126:speaker>=72?120:speaker>=69?114:speaker>=66?108:speaker>=63?102:speaker>=60?96:speaker>=57?90:speaker>=54?84:speaker>=51?78:speaker>=48?72:speaker>=45?66:speaker>=42?60:speaker>=34?54:speaker>=31?48:speaker>=28?42:speaker>=25?36:speaker>=22?30:speaker>=19?24:speaker>=16?18:speaker>=13?12:speaker>=10?6:0){
 const p=f.profile,a=p.tide.active,i=suggested(p,first),page=routePage(first)
 const inn=speaker===78||speaker===79?'<div class="inn solara"><b>Базар Солары · '+p.coins+' мон.</b><div class="actions">'+(speaker===78?action('bazaar',0,'Два зелья · 16 мон.',p.coins<16):action('bazaar',1,'Четыре руды · 42 мон.',p.coins<42))+'</div></div>':speaker===31?'<div class="inn"><p>Бесплатный обед полностью восстановит здоровье и ману. Раз в минуту вне боя.</p>'+action('rest',0,'Обед у Адель')+'</div>':''
 const saved=p.tide.stories?.[first]??p.tide.paused
 const resume=saved&&chapterStart(saved.active)===first
 const other=a>=0&&chapterStart(a)!==first
 if(resume||other){
   const title=resume?'Отложено · '+contracts[saved.active].name:'В пути · '+current(p)!.name
   const info=other?'Прогресс текущего задания сохранится. Для продолжения вернитесь к его маршруту.':'Вы вернётесь к сохранённой цели.'
   return inn+'<div class="chapter tideCard"><h3>'+title+'</h3><p>'+info+'</p><div class="actions">'+action('chapter',first,resume?'Продолжить задание':'Сменить маршрут')+(other?tab(routePage(a),'К текущему заданию'):'')+'</div></div>'
 }
 const pass=f.sandbox?.pass||merit(p).pass
 const order=Array.from({length:6},(_,n)=>first+n)
 if(speaker>=0&&i!==-1)order.unshift(...order.splice(i-first,1))
 const list=order.map(k=>{
   const q=contracts[k]
   if(speaker>=0&&speaker!==q.npc)return ''
   const known=available(p,k,pass),cleared=complete(p,k)
   const npc=npcs[q.npc],lv=foes[q.kind].level
   if(speaker>=0&&known&&a<0)return details(f,k)
   const status=cleared?'Пройдено':!known?'После задания '+(k-first):k===a?'В работе':'Доступно'
   let button=''
   if(known&&(a<0||a===k))button=distance(f,npc)>4.4?action('sail',k,'К герою'):tab('dialogue','Говорить')
   return '<div class="voyageRow '+(cleared?'finished':!known?'locked':'')+'"><b>'+(cleared?'✓':k-first+1)+'</b><div><h3>'+q.name+'</h3><small>'+npc.name+' · <span class="'+(level(p.xp)<lv?'high':'')+'">Ур. '+lv+'</span> · '+status+'</small></div>'+button+'</div>'
 }).join('')
 if(speaker>=0)return inn+(a>=0&&current(p)?.npc===speaker?details(f,a)+list:list)+'<div class="actions">'+tab(page,'Весь маршрут')+'</div>'
 return (i>=0?details(f,i):'<div class="chapter tideCard"><h3>'+(first===180?'Последний рейс уходит в грозу':first===174?'Витра поёт на рассвете':first===168?'Ночь снова полна звёзд':first===162?'Аурель услышал хор':first===156?'Роща снова цветёт':first===150?'Проклятие Малрика снято':first===144?'Белый сокол вернулся':first===138?'Море вернуло голоса':first===132?'Солнце вновь над Соларой':first===126?'В лес вернулись светляки':first===120?'Виарра встречает рассвет':first===114?'Гавань снова открыта':first===108?'Над садом снова идёт дождь':first===102?'Огонь Громара погас':first===96?'Сэйрин вернул реке луну':first===90?'Корни Эрдана зачарованы':first===84?'Орион вернулся в небо':first===78?'Изольда повержена':first===72?'Фарватер свободен':first===66?'Сады вновь цветут':first===60?'Храм спасён':first===54?'Веспер повержен':first===48?'Корона разбита':first===42?'Часы вновь идут':first===36?'Ныряльщики спасены':first===30?'Флот снова в небе':first===24?'Роща свободна':first===18?'Клятва исполнена':first===12?'Вода вернулась в оазис':first?'Звёзды вернулись':'Море свободно')+'</h3><p>Все шесть заданий пройдены. Любое можно повторить.</p></div>')+
 routeLoot(p,first)+
 (first===180?'<div class="actions">'+tab('school','Аэронавт и Громовица')+'</div>':'')+
 (first===174?'<div class="actions">'+tab('school','Дуэлянтка и Маэстро')+'</div>':'')+
 (first===168?'<div class="actions">'+tab('school','Следопытка и Сновидец')+'</div>':'')+
 (first===162?'<div class="actions">'+tab('school','Инквизитор и Кантор')+'</div>':'')+
 (first===156?'<div class="actions">'+tab('school','Страж сакуры и Мико')+'</div>':'')+
 (first===150?'<div class="actions">'+tab('school','Знаменосец и Чернокнижница')+'</div>':'')+
 (first===144?'<div class="actions">'+tab('school','Драгун и Охотница на виверн')+'</div>':'')+
 (first===138?'<div class="actions">'+tab('school','Рыцарь бездны и Жрица прилива')+'</div>':'')+
 (first===132?'<div class="actions">'+tab('school','Храмовник и Навигатор')+'</div>':'')+
 (first===126?'<div class="actions">'+tab('school','Следопыт и Чародейка')+'</div>':'')+
 (first===120?'<div class="actions">'+tab('school','Гвардеец и Картомантка')+'</div>':'')+
 (first===114?'<div class="actions">'+tab('school','Берсерк и Скальд')+'</div>':'')+
 (first===108?'<div class="actions">'+tab('school','Хранитель ветра и Ткачиха росы')+'</div>':'')+
 (first===102?'<div class="actions">'+tab('school','Рыцарь пепла и Пиромантка')+'</div>':'')+
 (first===96?'<div class="actions">'+tab('school','Каллиграф и Звонарь')+'</div>':'')+
 (first===90?'<div class="actions">'+tab('school','Друид и Ловчая')+'</div>':'')+
 (first===84?'<div class="actions">'+tab('school','Страж неба и Буревестница')+'</div>':'')+
 (first===78?'<div class="actions">'+tab('school','Вампир и Скрипачка')+'</div>':'')+
 (first===72?'<div class="actions">'+tab('school','Корсар и Гарпунщица')+'</div>':'')+
 (first===66?'<div class="actions">'+tab('school','Валькирия и Оракул')+'</div>':'')+
 (first===60?'<div class="actions">'+tab('school','Страж зари и Проводница')+'</div>':'')+
 (first===54?'<div class="actions">'+tab('school','Лунный танцор и Астромант')+'</div>':'')+
 (first===48?'<div class="actions">'+tab('school','Рыцарь льва и Егерь')+'</div>':'')+
 (first===42?'<div class="actions">'+tab('school','Цепной страж и Хрономант')+'</div>':'')+
 (first===36?'<div class="actions">'+tab('school','Фехтовальщик и Заклинательница')+'</div>':'')+
 '<p class="fine">'+(pass?'Пропуск активен. Выберите любое задание.':'Пройдите задания по порядку.')+' Треугольник у названия показывает направление к цели. Указанный уровень — рекомендация.</p>'+list+
 '<div class="actions">'+tab('forge','Кузница')+tab('support','Награды')+'</div>'+
 (a>=0?'<details class="tideMods"><summary>Отказаться от задания</summary><p>Только текущая цель и её счётчик будут сброшены.</p><div class="actions">'+action('withdraw',a,'Отказаться')+tab(page,'Назад')+'</div></details>':'')
}
// Cumulate costs for the equipped weapon, keeping the real profile immutable.
export function forgePlan(p:Profile,freeOre:boolean){
 const id=p.weapon,rank=p.forge[id]||0,base=power(p)
 if(rank>=forgeLevels.length)return '<p class="fine">Закалка этого оружия достигла предела.</p>'
 let coins=0,ore=0,rows=''
 const next={...p,forge:{...p.forge}}
 for(let i=rank;i<forgeLevels.length;i++){
   coins+=forgeCost(next,id);ore+=i+2
   next.forge[id]=i+1
   const missing=[]
   if(level(p.xp)<forgeLevels[i])missing.push('уровень '+forgeLevels[i])
   if(coins>p.coins)missing.push((coins-p.coins)+' мон.')
   if(!freeOre&&ore>p.ore)missing.push((ore-p.ore)+' руды')
   rows+='<details class="planStep"'+(i===rank?' open':'')+'><summary><strong>Удар '+base+' → '+power(next)+'</strong>До +'+(i+1)+'</summary>'+
     '<span class="'+(missing.length?'need':'can')+'">'+(missing.length?'Нужно ещё · '+missing.join(' · '):'Ресурсов хватает')+'</span>'+
     '<br>Всего · ур. '+forgeLevels[i]+' · '+coins+' мон. · '+(freeOre?0:ore)+' руды'+
     '<span class="payoff">'+(freeOre?'Экономия · '+ore+' руды':'С абонементом · экономия '+ore+' руды')+'</span></details>'
 }
 return '<details class="tideMods forgePlan"><summary>План закалки · '+items[id].name+' +'+rank+'</summary>'+
   '<p>Затраты от текущего оружия до каждой ступени. Урон рассчитан на вашем уровне. Улучшайте оружие по одной ступени в кузнице.</p>'+
   rows+'<p>После 18 разных заданий закалка не требует руды. Цена в монетах и сила оружия сохраняются.</p></details>'
}
export function smith(p:Profile,craft=false){
 const item=items[p.weapon],active=mod(p),hit=power(p)
 const preview=(i:number)=>power({...p,tide:{...p.tide,mods:{...p.tide.mods,[p.weapon]:i}}})
 return '<details class="tideMods"><summary>Гравировка · '+item.name+'</summary>'+
 '<p>Удар '+hit+' · '+(temperings[active]?.name||'Без гравировки')+' · Руда '+p.ore+'</p>'+
 '<p>Замена стирает предыдущий узор.'+(craft?' Гравировки открыты без расхода руды.':'')+'</p>'+
 temperings.map((q,i)=>{
   const next=preview(i),worn=active===i
   const diff=next===hit?'':' · <b class="'+(next>hit?'gain':'loss')+'">Удар '+hit+' → '+next+'</b>'
   const label=worn?'Нанесено':craft?'Нанести':q.cost+' ед. руды'
   return '<div class="voyageRow"><b>✧</b><div><h3>'+q.name+'</h3><small>'+q.tip+diff+'</small></div>'+action('temper',i,label,worn||!craft&&p.ore<q.cost)+'</div>'
 }).join('')+'</details>'
}
export function foxButton(f:Snapshot){
 const p=f.profile,color=foxColor(p),gold=complete(p,23)||f.sandbox?.gold
 if(!hasFox(p))return '<div class="foxCard"><h3>Лисёнок</h3><p>Выполните задание Юны «Следы под снегом», чтобы получить спутника.</p>'+tab('dragon','К Юне')+'</div>'
 return '<div class="foxCard"><h3>Лисёнок · '+['отдыхает','белый','золотой'][color]+'</h3>'+
 '<p>Если здоровья меньше половины, при ударе по монстру лисёнок восстанавливает 10% раз в 14 с. В PvP лечение отключено.</p>'+
 '<div class="actions">'+action('fox',1,'Белый',color===1)+action('fox',2,'Золотой',!gold||color===2)+action('fox',0,'Отдыхать',!color)+'</div>'+
 (gold?'':'<p>Победите Рэйна и сдайте последнее задание, чтобы открыть золотой окрас. Сдайте Илваре последнее задание верфи, чтобы получить крылья грозы. За спасение ныряльщиков Севера даст венец прилива.</p>')+'</div>'
}
export function wardrobe(f:Snapshot){
 const p=f.profile,unlocked=extraSet(p)||f.sandbox?.wardrobe
 const reserve=merit(p).count>=milestones.arsenal||f.sandbox?.arsenal
 const rows=[0,1,2,3].map(i=>{
   if(i===3&&!reserve)return '<p class="fine">Четвёртый комплект откроется за 9 разных заданий.</p>'
   if(i===2&&!unlocked)return '<p class="fine">Третий комплект откроется за шесть заданий одного маршрута.</p>'
   const s=p.sets?.[i]
   const summary=s?[classes[s.path].name,items[s.weapon].name,items[s.armor].name,...(s.ring>=0?[items[s.ring].name]:[])].join(' · '):'Пустая ячейка'
   return '<div class="outfit"><span><b>'+(i+1)+'</b> '+summary+'</span><div class="actions">'+
     (s?action('wearSet',i,'Надеть')+'<details><summary>Заменить</summary>'+action('saveSet',i,'Подтвердить')+'</details>':action('saveSet',i,'Сохранить'))+'</div></div>'
 }).join('')
 return '<div class="foxCard wardrobe"><h3>Комплекты</h3><p>Сохраните класс, оружие, доспех и кольцо. Меняйте их вне боя.</p>'+rows+'</div>'
}
export function crownButton(f:Snapshot){
 const p=f.profile
 return complete(p,41)||f.sandbox?.pearl?action('crown',0,p.crown?'Снять венец прилива':'Надеть венец прилива'):''
}
export function stormButton(f:Snapshot){
 const p=f.profile
 return complete(p,35)||f.sandbox?.storm?action('stormWings',0,p.stormWings?'Снять крылья грозы':'Надеть крылья грозы'):''
}
// The test display can be dismissed for this page without changing an
// entitlement or shifting the server cooldown to a later encounter.
let muted=false,firstClearOnly=false
export function toggleFirstClear(){firstClearOnly=!firstClearOnly}
export function skipRepeat(p:Profile,cmd?:{type:string,arg:number|string}){
 return firstClearOnly&&cmd?.type==='deliver'&&complete(p,Number(cmd.arg))
}
export const breaksMuted=()=>muted
export function muteBreaks(value:boolean){muted=value}
function pauseInfo(f:Snapshot){
 const demo=typeof __PRODUCTION__!=='undefined'&&__PRODUCTION__?undefined:f.sandbox
 if(!demo?.breakStatus)return ''
 const disabled=demo.breakStatus==='off'
 const button=disabled?'':'<div class="actions"><button data-pauses="'+(muted?'resume':'mute')+'">'+
   (muted?'Возобновить проверку':'Без пауз до перезагрузки')+'</button>'+
   (muted?'':'<button data-pauses="first" aria-pressed="'+firstClearOnly+'">'+(firstClearOnly?'Повторы без пауз ✓':'Пропускать паузы на повторах')+'</button>')+'</div>'
 const status=muted&&!disabled?'На этой странице паузы скрыты.':{
   off:'Паузы отключены.',
   daily:'Достигнут лимит за сутки. Следующая пауза возможна через <b data-break-time></b>.',
   party:'В отряде или при других игроках пауз нет.',
   combat:'Дождитесь безопасного момента и 10 секунд вне боя.',
   cooldown:'До следующей возможной паузы <b data-break-time></b>.',
   intro:'Первая пауза возможна при сдаче второго задания.',
   ready:'Пауза возможна при следующей сдаче задания.'
 }[demo.breakStatus]
 return '<div class="chapter"><small>ПРОВЕРКА ПАУЗ · СДАНО '+demo.finished+'</small><p>Пауз за последние сутки · '+(demo.breakCount||0)+' из 3</p><p>'+status+'</p>'+button+'<p class="fine">Пример длится до четырёх секунд. Можно сразу вернуться в игру. Повтор возможен только после сдачи задания, не чаще раза в 10 минут.</p></div>'
}
function rewards(p:Profile,sandbox:boolean){
 const earned=merit(p)
 const steps=[
   [milestones.noAds,'guard','Без рекламы'],
   [milestones.arsenal,'poleaxe','Четвёртый комплект'],
   [milestones.craft,'mirror','Гравировки без руды'],
   [milestones.forge,'hammer','Закалка без руды'],
   [milestones.pass,'harpoon','Выбор всех заданий']
 ] as const
 return '<div class="chapter"><small>НАГРАДЫ ЗА ПЕРВОЕ ПРОХОЖДЕНИЕ</small><h3>Разных заданий сдано · '+earned.count+' из '+contracts.length+'</h3>'+
 '<div class="merits">'+steps.filter(([n])=>sandbox||n!==milestones.noAds).map(([n,icon,title])=>{
   const done=earned.count>=n
   return '<div class="'+(done?'earned':'')+'"><svg aria-hidden="true"><use href="#i-'+icon+'"/></svg><b>'+title+'</b>'+
     '<progress aria-label="'+title+'" max="'+n+'" value="'+Math.min(earned.count,n)+'"></progress><small>'+(done?'Открыто за игру':earned.count+' / '+n)+'</small></div>'
 }).join('')+'</div><p class="fine">Повторные задания не учитываются. Выбор задания не даёт опыта и не меняет силу врагов. После 18 заданий сборка в часовой мастерской также дешевле вдвое. Для закалки по-прежнему нужны монеты и уровень.</p></div>'
}
// Link each appearance directly to the same quest the server checks.
const goals:Record<string,number>={
 field_armory:milestones.arsenal,workshop:milestones.forge,voyager:milestones.pass,no_ads:milestones.noAds,smith_pass:milestones.craft,forge_pass:milestones.forge,
 clock_plans:milestones.forge,tide_pass:milestones.pass
}
function earnLink(id:string,count:number){
 if(goals[id]){
   const left=goals[id]-count
   return '<span class="access">Бесплатно за разные задания · осталось '+left+'</span>'
 }
 if(id==='armory_slot')return '<span class="access">Бесплатно за все задания любого маршрута</span>'
 const quest=(cosmeticQuests as Record<string,number>)[id]
 if(quest===undefined)return ''
 return '<div class="actions">'+tab(routePage(quest),'За игру · '+contracts[quest].name)+'</div>'
}
const productFlags:Record<string,keyof NonNullable<Snapshot['sandbox']>>={
 field_armory:'arsenal',workshop:'workshop',voyager:'voyager',no_ads:'noAds',tide_pass:'pass',smith_pass:'craft',forge_pass:'forge',armory_slot:'wardrobe',
 fox_gold:'gold',storm_wings:'storm',pearl_crown:'pearl',clock_plans:'plans',lion_helm:'helm',
 prism_glow:'prism',ember_flame:'ember',lunar_bloom:'lunar',night_swarm:'crimson',sky_flock:'sky',leaf_fall:'amber',koi_dance:'lotus',sun_splinters:'sunforge',royal_plume:'plume',northern_lights:'polar',royal_dusk:'dusk',forest_lights:'mist',solar_rings:'zenith',reef_lights:'nacre',wyvern_plume:'cinder',raven_flock:'raven',cherry_bloom:'sakura',heavenly_choir:'choral',white_stag:'fireflies',aria:'peacock',comet_trail:'comet'
}
function itinerary(f:Snapshot){
 const p=f.profile
 let done=0
 const rows=routes.map((id,j)=>{
   let count=0
   for(let i=0;i<6;i++)if(complete(p,j*6+i))count++
   if(count===6)done++
   return '<button data-tab="'+id+'"><span>'+titles[j]+'</span><b>'+(count===6?'✓ ':'')+count+' / 6</b></button>'
 })
 const available=f.sandbox?.pass||merit(p).pass
 return '<details class="tideMods"><summary>Завершено маршрутов · '+done+' / '+routes.length+'</summary>'+
   '<p>'+(available?'Можно выбрать любое задание. Уровень героя и награды по-прежнему зависят от прохождения.':'В каждом маршруте первое задание доступно сразу. За '+milestones.pass+' разных заданий откроется свободный выбор.')+'</p>'+
   '<div class="itinerary">'+rows.reverse().join('')+'</div></details>'
}
// Preview the effect on this hero using the same rules as the server.
function comparison(p:Profile,id:string):string{
 if(id==='workshop')return comparison(p,'forge_pass')+' '+comparison(p,'smith_pass')
 const weapon=p.weapon,rank=p.forge[weapon]||0
 if(id==='tide_pass'||id==='voyager'){
   const n=contracts.filter((_,i)=>available(p,i)).length
   return 'Выбор заданий сейчас · '+n+' из '+contracts.length+'. Пропуск откроет ещё '+(contracts.length-n)+'. Опыт и награды за них нужно заработать.'
 }
 if(id==='forge_pass'){
   if(rank>=forgeLevels.length)return 'На этом оружии уже максимальная закалка.'
   const next={...p,forge:{...p.forge,[weapon]:rank+1}}
   return items[weapon].name+' +'+(rank+1)+' · урон '+power(p)+' → '+power(next)+'. В обоих случаях нужны уровень '+forgeLevels[rank]+' и монеты ('+forgeCost(p,weapon)+'). Расход руды · '+(rank+2)+' → 0.'
 }
 if(id==='smith_pass'){
   const spark=temperings[32]
   return 'Гравировка «'+spark.name+'» · расход руды '+spark.cost+' → 0. Эффект одинаковый при обоих способах получения.'
 }
 if(id==='no_ads')return 'Сейчас в публичной игре нет рекламных показов. В тесте исчезнет макет паузы после заданий.'
 return ''
}
// Only suggest quests which are available to this character without a trial pass.
function nextReward(p:Profile,sandbox:boolean){
 const progress=merit(p)
 if(progress.pass)return ''
 const goal=progress.forge?[milestones.pass,'Выбор любого задания']:progress.craft?[milestones.forge,'Закалка без руды']:
   sandbox&&!progress.noAds?[milestones.noAds,'Без рекламы']:
   progress.count<milestones.arsenal?[milestones.arsenal,'Четвёртый комплект']:[milestones.craft,'Гравировки без руды']
 const active=p.tide.active
 let i=active>=0&&!complete(p,active)&&available(p,active)?active:-1
 if(i<0){
   // Prefer an unfinished chapter at the hero's level, then the easiest new start.
   let best=Infinity
   for(let j=contracts.length-1;j>=0;j--){
     if(complete(p,j)||!available(p,j))continue
     const difficulty=foes[contracts[j].kind].level
     const score=10*Math.max(0,difficulty-level(p.xp)-2)+difficulty-(j%6?30:0)
     if(score<best){best=score;i=j}
   }
 }
 if(i<0)return ''
 const quest=contracts[i],left=Number(goal[0])-progress.count
 return '<div class="chapter nextReward"><small>БЛИЖАЙШАЯ НАГРАДА ЗА ИГРУ</small><h3>'+goal[1]+'</h3>'+
   '<p>Осталось разных заданий · '+left+'</p><p>'+npcs[quest.npc].name+' · '+foes[quest.kind].name+' · ур. '+foes[quest.kind].level+'</p>'+
   '<div class="actions">'+tab(routePage(i),(i===active?'Продолжить · ':'К заданию · ')+quest.name)+'</div></div>'
}
function pauseSample(f:Snapshot){
 const reason=f.group||f.others.length?'В совместной игре пауз нет.':!f.hp||f.dead?'Сначала вернитесь к жизни.':
   !safeForBreak(f)?'Проверка доступна в спокойном месте вне боя.':''
 return '<div class="breakSample"><small>МАКЕТ ПАУЗЫ · ДО 4 С</small><h3>Награда получена</h3><p>До трёх пауз за 24 часа. Первая возможна после второго задания, следующая через 10 минут или позже. В бою и с другими игроками показов нет.</p>'+
   '<span>Задание сохранено. Рекламная сеть отключена.</span>'+
   '<div class="actions"><button data-preview="pause"'+(reason?' disabled':'')+'>Посмотреть паузу · 4 с</button></div>'+
   (reason?'<p role="status">'+reason+'</p>':'')+'</div>'
}

// Group the two catalogues identically, preserving the transaction index.
function catalog(render:(q:typeof products[number],index:number)=>string){
 const groups=[['Доступ и паузы',['no_ads','tide_pass','voyager']],['Мастерская и комплекты',['smith_pass','forge_pass','workshop','armory_slot','field_armory','clock_plans']],['Облики и свечение',Object.keys(cosmeticQuests)]] as const
 return groups.map(([title,ids])=>{
   const rows=products.map((q,i)=>(ids as readonly string[]).includes(q.id)?render(q,i):'').filter(Boolean)
   if(title==='Облики и свечение')rows.reverse()
   return '<details class="tideMods shopGroup"'+(title==='Доступ и паузы'?' open':'')+'><summary>'+title+' · '+rows.length+'</summary>'+rows.join('')+'</details>'
 }).join('')
}

export function support(f:Snapshot){
 const demo=typeof __PRODUCTION__!=='undefined'&&__PRODUCTION__?undefined:f.sandbox,free=earnedProducts(f.profile),count=merit(f.profile).count
 const compare=(id:string)=>{
   if(free.has(id))return ''
   const text=comparison(f.profile,id)
   return text?'<p class="comparison">'+text+'</p>':''
 }
 const earned='<strong class="shopEarned">Открыто за игру</strong>'
 return '<div class="chapter tideCard"><small>'+(demo?'ЛОКАЛЬНЫЙ ТЕСТ':'БЕСПЛАТНАЯ ВЕРСИЯ')+'</small><h3>'+(demo?'Проверка магазина':'Все задания доступны в игре')+'</h3><p>'+(demo?'Платёжная система отключена. Тестовые права действуют только на этом сервере.':'Сейчас в игре нет рекламы и списаний. За сдачу задания открывается следующее. Всё оружие и гравировки можно получить за игру.')+'</p>'+itinerary(f)+'</div>'+
 nextReward(f.profile,!!demo)+rewards(f.profile,!!demo)+pauseInfo(f)+((typeof __PRODUCTION__==='undefined'||!__PRODUCTION__)&&demo?pauseSample(f)+catalog((q,i)=>{
    const owned=demo[productFlags[q.id]]
    if(demo.workshop&&(q.id==='smith_pass'||q.id==='forge_pass'))return '<div class="chapter"><h3>'+q.name+'</h3><strong>Входит в «Оружейную мастерскую»</strong></div>'
    if(q.id==='workshop'&&!owned&&(demo.craft||demo.forge||free.has('smith_pass')))return ''
    if(demo.voyager&&(q.id==='no_ads'||q.id==='tide_pass'))return '<div class="chapter"><h3>'+q.name+'</h3><strong>Входит в «Вольный странник»</strong></div>'
    if(q.id==='voyager'&&!owned&&(demo.noAds||demo.pass||free.has('no_ads')))return ''
    return '<div class="chapter"><h3>'+q.name+'</h3><p>'+q.detail+'</p>'+(owned?'':compare(q.id))+(free.has(q.id)?earned:earnLink(q.id,count))+(owned?'<strong>Активно</strong><details class="tideMods"><summary>Проверить возврат</summary><p>Отключится только тестовая покупка. Награды за задания сохранятся.</p><div class="actions">'+action('simulateRefund',i,'Подтвердить возврат')+tab('support','Отмена')+'</div></details>':free.has(q.id)?'':'<details class="tideMods"><summary>Проверить покупку</summary><p>Только имитация. Деньги не списываются.</p><div class="actions">'+action('simulateProduct',i,'Подтвердить тест')+tab('support','Отмена')+'</div></details>')+'</div>'
 })+(demo.history?.length?'<div class="chapter"><h3>Последние операции</h3>'+demo.history.map(e=>'<p>'+(e.index===-1?'Сброс покупок':(e.refund?'Возврат':'Покупка')+' · '+products[e.index].name)+'</p>').join('')+'</div>':'')+
 '<div class="actions">'+action('simulateProduct',-1,'Сбросить тестовые покупки')+'</div><p class="fine">Восстановление при входе автоматическое. Пример паузы возможен при сдаче второго и следующих заданий, не чаще раза в 10 минут. В бою и с другими игроками пауз нет.</p>':
 '<details class="tideMods shopPlan"><summary>Задания с наградами за оформление</summary>'+
 products.filter(q=>Object.hasOwn(cosmeticQuests,q.id)).map(q=>
   '<div class="shopReward"><b>'+q.name+'</b>'+(free.has(q.id)?earned:earnLink(q.id,count))+'</div>'
 ).join('')+'</details>'+
 '<div class="chapter"><h3>Как открыть всё бесплатно</h3><p>С первого уровня доступен 31 маршрут. Проходите задания по порядку, добывайте руду и улучшайте оружие в кузнице. Закалка +4 доступна с уровня 25, +5 с уровня 35, +6 с уровня 42, +7 с уровня 50 и +8 с уровня 55.</p><p>Шесть заданий одного маршрута открывают третий комплект. За помощь Юне вы получите лисёнка, за завершение «Клятвы дракона» — золотой окрас. Сдайте Илваре последнее задание верфи, чтобы получить крылья грозы. За спасение ныряльщиков Севера даст венец прилива.</p><p>Сдайте Эвре «Сердце времени» и соберите 12 шестерёнок на оружие или 6 с точной сборкой. С уровня 20 оно доступно в часовой мастерской.</p><p>За последнюю миссию Мэй в Храме ветра откроется «Небесная стая». За сдачу «Львиного престола» Ильве откроется шлем «Белый лев». Наденьте его в меню «Внешность». Победите Изольду и сдайте последнее задание Виоле, чтобы включить «Рой ночи» в кузнице. За последнюю миссию Элиры вы получите эффект «Лунный сад». Сдайте Айле задание «Храм феникса», чтобы получить «Пламя Каэна». Эйра откроет в кузнице сияние оружия за победу над Веспером и сдачу задания.</p></div>')
}
