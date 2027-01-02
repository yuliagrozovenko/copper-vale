import {accountURL,assetRoot,xsenplay} from './xsenplay'
import {solo} from './edition'
import {commission,inAurora,merchantAt,shops} from '../shared/aurora.mjs'
import {support,tidePanel} from './voyage'
import {dawnPanel} from './dawn'
import {trials,runes,onMoon,classes,moves,items,stock,level,prices,supply,jobs,npcs,jobNPC,regionAt,rarity,tier} from '../shared/rules.mjs'
import type {Snapshot,Profile} from './interface'
const $=(id:string)=>document.getElementById(id)!
const btn=(t:string,i:number|string,label:string,disabled=false)=>'<button data-cmd="'+t+'" data-arg="'+i+'" '+(disabled?'disabled':'')+'>'+label+'</button>'
const tab=(id:string,label:string)=>'<button data-tab="'+id+'">'+label+'</button>'
const icon=(name:string)=>'<svg><use href="#i-'+name+'"/></svg>'
const nearest=(x:number,z:number)=>{
 let index=-1,best=4.4
 npcs.forEach((q,i)=>{const d=Math.hypot(q.x-x,q.z-z);if(d<=best){best=d;index=i}})
 return index
}
const km=(a:number,b:number,x:number,z:number)=>Math.round(Math.hypot(x-a,z-b))+' м'
export function mission(f:Snapshot){
 const p=f.profile,q=jobs[p.story]
 if(!q)return 'История завершена · свободная охота'
 if(p.accepted&&p.count<q.need)return q.text+' · '+p.count+' / '+q.need
 const npc=npcs[jobNPC(p)]
 return (p.accepted?'Сдать':'Поговорить')+' · '+npc.name+' · '+km(npc.x,npc.z,f.x,f.z)
}
function story(f:Snapshot,index:number){
 const p=f.profile,q=jobs[p.story],step=jobNPC(p),near=index===step
 if(!q)return '<p>Пепельная корона разрушена. В журнале остались испытания и охотничий контракт.</p>'
 const n=npcs[step],done=p.accepted&&p.count>=q.need
 return '<div class="chapter"><small>ПЕПЕЛ КОРОНЫ　 '+(p.story+1)+' / 6</small><h3>'+q.name+'</h3><p>'+(near?q.story:mission(f))+'</p>'+
 '<p>'+(!p.accepted?'Поручение выдаёт '+n.name:done?'Награду вручит '+n.name:q.text+' · '+p.count+' / '+q.need)+' · '+regionAt(n.x,n.z)+'</p><small>'+q.xp+' опыта · '+q.gold+' монет · 2 руды · 1 зелье</small>'+
 '<div class="actions">'+(near&&(!p.accepted||done)?btn(done?'turnin':'take',p.story,done?'Сдать задание':'Взять задание'):tab('atlas','Цель на карте'))+'</div></div>'
}
export function school(p:Profile,query='',range='any'){
 const term=query.trim().toLowerCase().replaceAll('ё','е')
 const found=classes.map((c,i)=>i).filter(i=>{
   const c=classes[i],weapon=items[c.weapon]
   if(range!=='any'&&(range==='near')!==(moves[weapon.kind as keyof typeof moves].range<10))return false
   return !term||[c.name,c.skill,c.tip,weapon.name,moves[weapon.kind as keyof typeof moves].name].join(' ').toLowerCase().replaceAll('ё','е').includes(term)
 })
 $('classCount').textContent=found.length?'Найдено классов · '+found.length+' из '+classes.length:'Ничего не найдено. Измените запрос или выберите «Все».'

 const prof=classes[p.path],rank=p.ranks[p.path],l=level(p.xp),cost=35*(rank+1)
 return '<div class="chapter"><small>АКТИВНОЕ УМЕНИЕ　·　 C</small><h3>'+prof.skill+'　'+(rank+1)+' / 5</h3><p>'+prof.tip+'.</p><p>Урон ×'+(prof.rate*(1+rank*.17)).toFixed(2)+' · '+prof.range+' м · '+(prof.cd/1000)+' с · 30 маны</p><div class="actions">'+btn('rank',0,rank>=4?'Высший ранг':l<rank+2?'Нужен уровень '+(rank+2):'Усилить　·　'+cost+' монет　·　'+(rank+1)+' руды',rank>=4||l<rank+2||p.coins<cost||p.ore<rank+1)+'</div></div><p class="fine">Против монстров каждые три обычных удара заряжают приём на +35% урона. Между ударами — до 5,5 с. Гравировка «Созвучие» сокращает серию до двух ударов.</p><div class="items">'+
 found.sort((a,b)=>Math.floor(b/2)-Math.floor(a/2)).map(i=>{
   const c=classes[i],art=i===64?' aeronaut':i===65?' fulgur':i===62?' vanguard':i===63?' maestro':i===60?' moonhunter':i===61?' dreamer':i===58?' inquisitor':i===59?' cantor':i===56?' sentinelSpring':i===57?' miko':i===54?' herald':i===55?' warlock':i===52?' dragoon':i===53?' kestrel':i===50?' deepknight':i===51?' priestess':i===48?' templar':i===49?' navigator':i===46?' tracker':i===47?' enchantress':i===44?' guardsman':i===45?' cartomancer':i===42?' berserker':i===43?' skald':i===40?' windguard':i===41?' weaver':i===38?' ashen':i===39?' pyre':i===36?' brush':i===37?' bell':i===34?' druid':i===35?' huntress':i===32?' aegis':i===33?' parasol':i===30?' vampire':i===31?' violin':i===28?' corsair':i===29?' hunter':i===26?' valor':i===27?' oracle':i===24?' sentinel':i===25?' guide':i===22?' dancer':i===23?' astro':i===20?' knight':i===21?' ranger':i===18?' keeper':i===19?' chrono':i===16?' duelist':i===17?' conjurer':''
   return '<div class="item '+(p.path===i?'worn':'')+art+'"><div class="pic">'+icon(items[c.weapon].kind)+'</div><div><h3>'+c.name+'</h3><small>'+c.skill+' · '+c.range+' м</small></div>'+
     (art?'<img class="portraitArt" alt="" loading="lazy" decoding="async" src="'+assetRoot+(i===56?'spring':art.trim())+'.webp"><small class="ability">'+c.tip+'.</small>':'')+
     '<div class="actions">'+btn('path',i,p.path===i?'Выбран':'Выбрать',p.path===i)+'</div></div>'
 }).join('')+'</div><p class="fine">Класс можно менять вне боя. У каждого своё умение. Оружие выбирается отдельно в рюкзаке.</p>'
}
function stockRows(f:Snapshot,sell=false){
 const p=f.profile
 return stock.map((name,i)=>supply(p,i)?'<div class="history"><div>'+name+' × '+supply(p,i)+'<small>'+(i>=2?' · '+rarity[tier(i+12)]:'')+'</small></div><div class="actions">'+btn(sell?'sell':'offer',i,sell?'Продать за '+Math.floor(prices[i]*.7):f.sale?.i===i?'На торгах':'Выставить за '+prices[i],!sell&&f.sale?.i===i)+'</div></div>':'').join('')
}
function cityPanel(f:Snapshot,id=-1){
 const p=f.profile,job=commission(p),stage=p.guild||0
 const here=inAurora(f.x,f.z),target=job&&npcs[job.id],active=job&&merchantAt(f,job.id)
 const travel=here?'':btn('caravan',0,'В Аурелию · бесплатно')
 const goal=job?'<small>ПОРУЧЕНИЕ ГИЛЬДИИ　·　'+(stage+1)+' / 5</small><h3>'+job.text+'</h3>'+
   '<p>'+target.name+' · '+target.role+(here?' · '+km(target.x,target.z,f.x,f.z):' у городских ворот')+'</p>'+
   '<p class="fine">320 опыта · 85 монет · 3 руды · герб Аурелии</p>':
   '<small>ПОРУЧЕНИЕ ВЫПОЛНЕНО</small><h3>Герб Аурелии</h3><p>Парадный доспех сохраняет силу вашей брони.</p>'
 const act=job?(active&&(id<0||id===job.id)?btn('courier',stage,job.action):''):btn('livery',0,p.livery?'Снять герб':'Надеть герб')
 const sale=shops.findIndex(o=>o.id===id)
 const trade=sale<0?'':btn('stall',sale,shops[sale].name+' · '+shops[sale].price+' мон.',p.coins<shops[sale].price)
 const route=here?'Звезда на карте и стрелка у задания укажут путь.':'Караван довезёт вас до ворот. Пешком можно пройти с Небесной верфи по восточному мосту.'
 return '<div class="tideCard guildCard">'+goal+'<div class="actions">'+travel+act+trade+(id===38?tab('forge','Кузница'):'')+'</div></div>'+
   (id<0?'<p>'+route+'</p>':'')+
   '<h3>Торговая площадь · '+p.coins+' мон.</h3><div class="actions">'+(solo?'':tab('market','Торги игроков'))+(id<0?tab('atlas','Карта'):tab('aurora','Все лавки'))+'</div>'+
   (id<0?shops.map((item,k)=>{
     const q=npcs[item.id],near=merchantAt(f,item.id)
     return '<div class="row"><span>'+q.name+' · '+q.role+'<br><small>'+item.name+(item.meal?' · здоровье и мана':item.ore?' × 3':'')+' · '+item.price+' мон.</small></span>'+
       (near?'<div class="actions">'+btn('stall',k,'Купить',p.coins<item.price)+'</div>':here?km(q.x,q.z,f.x,f.z):'')+'</div>'
   }).join(''):'')
}
export function extraPane(id:string,f:Snapshot,name:(n:number,id:string)=>string){
 const p=f.profile
 const k=nearest(f.x,f.z),npc=npcs[k]
 if(id==='aurora')$('cityRoute').innerHTML=cityPanel(f)
 if(id==='zephyr')$('zephyrRoute').innerHTML=tidePanel(f,-1,180)
 if(id==='iris')$('irisRoute').innerHTML=tidePanel(f,-1,174)
 if(id==='dream')$('dreamRoute').innerHTML=tidePanel(f,-1,168)
 if(id==='abbey')$('abbeyRoute').innerHTML=tidePanel(f,-1,162)
 if(id==='hanami')$('hanamiRoute').innerHTML=tidePanel(f,-1,156)
 if(id==='raven')$('ravenRoute').innerHTML=tidePanel(f,-1,150)
 if(id==='wyvern')$('wyvernRoute').innerHTML=tidePanel(f,-1,144)
 if(id==='reef')$('reefRoute').innerHTML=tidePanel(f,-1,138)
 if(id==='solara')$('solaraRoute').innerHTML=tidePanel(f,-1,132)
 if(id==='mist')$('mistRoute').innerHTML=tidePanel(f,-1,126)
 if(id==='vesper')$('vesperRoute').innerHTML=tidePanel(f,-1,120)
 if(id==='fjord')$('fjordRoute').innerHTML=tidePanel(f,-1,114)
 if(id==='garden')$('gardenRoute').innerHTML=tidePanel(f,-1,108)
 if(id==='furnace')$('furnaceRoute').innerHTML=tidePanel(f,-1,102)
 if(id==='lotus')$('lotusRoute').innerHTML=tidePanel(f,-1,96)
 if(id==='amber')$('amberRoute').innerHTML=tidePanel(f,-1,90)
 if(id==='skywhale')$('heightsRoute').innerHTML=tidePanel(f,-1,84)
 if(id==='crimson')$('crimsonRoute').innerHTML=tidePanel(f,-1,78)
 if(id==='port')$('portRoute').innerHTML=tidePanel(f,-1,72)
 if(id==='selene')$('seleneRoute').innerHTML=tidePanel(f,-1,66)
 if(id==='phoenix')$('phoenixRoute').innerHTML=tidePanel(f,-1,60)
 if(id==='prism')$('prismRoute').innerHTML=tidePanel(f,-1,54)
 if(id==='lion')$('lionRoute').innerHTML=tidePanel(f,-1,48)
 if(id==='clock')$('clockRoute').innerHTML=tidePanel(f,-1,42)
 if(id==='abyss')$('abyssRoute').innerHTML=tidePanel(f,-1,36)
 if(id==='tempest')$('stormRoute').innerHTML=tidePanel(f,-1,30)
 if(id==='grove')$('groveRoute').innerHTML=tidePanel(f,-1,24)
 if(id==='dragon')$('snowRoute').innerHTML=tidePanel(f,-1,18)
 if(id==='oasis')$('sandRoute').innerHTML=tidePanel(f,-1,12)
 if(id==='stars')$('skyRoute').innerHTML=tidePanel(f,-1,6)
 if(id==='tide')$('route').innerHTML=tidePanel(f)
 if(id==='support')$('provisions').innerHTML=support(f)
 if(id==='dawn')$('dawnContent').innerHTML=dawnPanel(f)
 if(id==='journal')$('dawnJournal').innerHTML=dawnPanel(f,true)
 if(id==='school'){
   const search=$('classSearch') as HTMLInputElement
   const tabs=$('classCount').parentElement?.querySelectorAll<HTMLButtonElement>('[data-range]')||[]
   const draw=()=>$('lessons').innerHTML=school(p,search.value||'',search.dataset.range)
   search.oninput=draw
   for(const tab of tabs)tab.onclick=()=>{
     search.dataset.range=tab.dataset.range
     for(const other of tabs)other.setAttribute('aria-pressed',String(other===tab))
     draw()
   }
   draw()
 }
 if(id==='journal')$('campaign').innerHTML=story(f,-1)
 if(id==='dialogue')$('conversation').innerHTML=npc?'<div class="speaker"><i aria-hidden="true" style="background-image:url('+assetRoot+'folk'+Math.floor(k/15)+'.webp);background-position:'+k%5*25+'% '+Math.floor(k%15/5)*50+'%"></i><div><small>'+npc.role.toUpperCase()+'</small><h2>'+npc.name+'</h2><p>«'+npc.line+'»</p></div></div>'+(k>=42?tidePanel(f,k):k>=37?cityPanel(f,k):k>=7?tidePanel(f,k):k>=4?dawnPanel(f,true):story(f,k))+(k===1?'<h3>Лавка Лиоры</h3><div class="actions">'+tab('forge','Купить снаряжение')+'</div>'+stockRows(f,true):''):'<p>Подойдите к собеседнику ближе.</p>'
 if(id==='market'){
   const sale=f.others.filter(q=>q.sale)
   $('offers').innerHTML='<div class="actions">'+tab('aurora','Торговая площадь')+'</div><p class="fine">У вас '+p.coins+' монет. В сделке участвует одна единица товара. Товар и оплата передаются сразу.</p><h3>Предложения игроков</h3>'+
   (sale.map(q=>{const s=q.sale!
     return '<div class="history"><div>'+stock[s.i]+'<br><small>'+name(q.n,q.id)+'</small></div><div class="actions">'+btn('trade',q.id+':'+s.at,'Купить за '+prices[s.i],p.coins<prices[s.i])+'</div></div>'}).join('')||'<p class="fine">Сейчас предложений нет.</p>')+
   '<h3>Мой прилавок</h3><p class="fine">Можно продавать руду, зелья и дубликаты найденного снаряжения. Одновременно доступен один лот до выхода из мира.</p>'+
   (f.sale?'<div class="actions">'+btn('offer',-1,'Снять лот · '+stock[f.sale.i])+'</div>':'')+stockRows(f)
 }
 if(id==='friends'){
   const asker=f.others.find(q=>q.id===f.ask)
   const mates=f.others.filter(q=>q.group&&q.group===f.group)
   $('squad').innerHTML='<h3>Группа　'+(f.group?mates.length+1:'1')+' / 4</h3><p class="fine">Герои группы в радиусе 18 м делят награду за победу.</p>'+
     (asker?'<p>'+name(asker.n,asker.id)+' приглашает в группу</p><div class="actions">'+btn('join',asker.id,'Вступить')+btn('refuse',0,'Отклонить')+'</div>':'')+
     (f.group?'<p>'+mates.map(q=>name(q.n,q.id)).join(' · ')+'</p>':'')+
     '<div class="actions">'+(f.group?btn('quit',0,'Покинуть группу'):'')+tab('chat','Чат')+tab('market','Торги')+'</div>'
 }
 if(id==='account'&&solo){
   $('auth').innerHTML='<div class="chapter"><small>ПРОФИЛЬ ГЕРОЯ</small><h3>'+name(f.portrait??0,f.id)+' · '+classes[p.path].name+'</h3><p>Уровень '+level(p.xp)+' · Добыто трофеев '+p.stats.kills+'</p></div><p>'+(window.valeSolo?.temporary?'Временный герой исчезнет при выходе.':'Герой сохраняется на этом устройстве. При удалении данных приложения или сайта прогресс будет потерян.')+'</p>'
   return
 }
 if(id==='account'){
   const target=encodeURIComponent(location.pathname+location.search)
   $('auth').innerHTML='<div class="chapter"><small>ПРОФИЛЬ ГЕРОЯ</small><h3>'+name(f.portrait??0,f.id)+' · '+classes[p.path].name+'</h3><p>Уровень '+level(p.xp)+' · Победы в PvP '+p.stats.pvp+' · Дуэли '+p.stats.wins+' · Смерти '+p.stats.deaths+' · Добыто трофеев '+p.stats.kills+'</p></div>'+
   (xsenplay?'<p>'+(f.member?'Герой связан с XsenPlay. Войдите в тот же аккаунт и откройте ссылку на этот мир, чтобы продолжить на другом устройстве.':'Сейчас вы играете как гость. При первом входе в XsenPlay герой перейдёт в аккаунт, если в нём ещё нет героя этого мира. Сохраните ссылку на мир.')+'</p><a class="primary" target="_top" href="'+accountURL+'">'+(f.member?'Личный кабинет XsenPlay':'Войти в XsenPlay')+'</a>':
   f.member?'<p>Герой связан с аккаунтом ChatGPT. Для игры на другом устройстве закройте эту вкладку, откройте ту же ссылку и войдите в свой аккаунт.</p><a class="primary" target="_top" href="/signout-with-chatgpt?returnTo='+target+'">Выйти из аккаунта</a>':
   '<p>Сейчас вы играете как гость. Зарегистрируйте героя через ChatGPT, чтобы играть на разных устройствах.</p><p class="fine">При первом входе в этом мире сохранение гостя перейдёт в аккаунт. Если в нём уже есть герой, откроется его прогресс.</p><a class="primary" target="_top" href="/signin-with-chatgpt?returnTo='+target+'">Регистрация или вход через ChatGPT</a>')+
   '<div class="actions">'+tab('friends','Ссылка на мир')+'</div>'
 }
}
export function messenger(send:(type:string,arg:string|number)=>void,nick:(n:number,id:string)=>string){
 const reportInfo=$('chatReportInfo')
 if(reportInfo)reportInfo.hidden=xsenplay||solo
 const chat=$('chatList'),form=$('sendChat'),input=$('phrase') as HTMLInputElement
 const mode=$('channel') as HTMLSelectElement,blocked=new Set<string>()
 let last='',seen=0,owner=''
 form.onsubmit=e=>{
   e.preventDefault()
   if(input.value.trim()){send(mode.value,input.value.trim());input.value='';input.focus()}
 }
 return (f:Snapshot,open:boolean)=>{
   if(owner!==f.id){
     owner=f.id;blocked.clear();last='';seen=0
     try{
       const saved=JSON.parse(localStorage.getItem('vale.blocked.'+owner)||'[]')
       if(Array.isArray(saved))for(const id of saved)if(typeof id==='string')blocked.add(id)
     }catch{}
   }
   const messages=(f.chat||[]).filter(m=>!blocked.has(m.by))
   if(!f.group)mode.value='chat'
   const latest=messages.at(-1)?.at||0
   $('unread').hidden=open||latest<=seen
   if(!open)return
   seen=latest
   const token=messages.length+':'+latest+':'+blocked.size+':'+f.group
   if(token===last)return
   last=token
   chat.replaceChildren()
   for(const m of messages){
     const line=document.createElement('p'),sender=document.createElement('button')
     sender.type='button';sender.textContent=(m.group?'Отряд · ':'')+(m.by===f.id?'Вы':nick(m.n,m.by))
     if(m.by!==f.id){
       sender.title='Скрыть сообщения автора на этом устройстве'
       sender.onclick=()=>{
         blocked.add(m.by);last='';line.remove()
         try{localStorage.setItem('vale.blocked.'+owner,JSON.stringify([...blocked].slice(-150)))}catch{}
       }
       // The deployed wire 37 portal accepts chat but has no report queue.
       if(!xsenplay){
         const report=document.createElement('button')
         report.type='button';report.textContent='Пожаловаться'
         report.onclick=()=>send('report',m.by+':'+m.at)
         line.append(report)
       }
     }
     line.append(sender,document.createTextNode('  '+m.text))
     chat.append(line)
   }
   if(!chat.childElementCount)chat.textContent='Пока нет сообщений'
   chat.scrollTop=chat.scrollHeight
 }
}

export function riftPanel(f:Snapshot,nick:(n:number,id:string)=>string){
 const p=f.profile,r=f.moon,mode=trials[r.mode],waiting=r.ready>f.now,here=onMoon(f.x,f.z)
 const trialBtn=(i:number)=>{
   const q=trials[i],locked=level(p.xp)<q.lv
   const best=p.stats[i?'eclipseBest':'moonBest']
   return '<div class="difficulty"><h3>'+q.name+'</h3><small>Ур. '+q.lv+'+ · '+q.hp+' HP</small><p>Пыль × '+q.shards+' · '+q.xp+' опыта</p>'+(best?'<small>Рекорд · '+(best/1000).toFixed(1)+' с</small>':'')+
     btn('moon',i,locked?'С уровня '+q.lv:'Начать бой',locked||!!f.duel||!f.hp)+'</div>'
 }
 const report=r.report
 const results=report?'<div class="chapter"><small>'+mode.name+' · Урон по боссу и печатям</small><h3>Победа за '+(report.time/1000).toFixed(1)+' с</h3>'+
   report.rows.map(line=>'<div class="contribution"><span>'+(line.id===f.id?'Вы':nick(line.n,line.id))+'</span><meter min="0" max="'+report.rows[0].points+'" value="'+line.points+'"></meter><span>'+line.points+'</span></div>').join('')+'</div>':''
 const scene=r.phase?'<div class="chapter"><small>Бой идёт · '+mode.name+'</small><h3>'+(['','Лунный удар','Разбейте печати','Ярость Аэлис'][r.phase])+'</h3>'+
   (here?'<p>Вы на арене.</p>':'<div class="actions">'+btn('moon',r.mode,'Присоединиться',!!f.duel||!f.hp)+'</div>')+'</div>':
   waiting?results+'<p>Разлом восстанавливается. Можно настроить руны.</p>':
   '<p>Выберите сложность. Вы перенесётесь на арену за Ровеной. Любой герой этого мира может присоединиться.</p><div class="difficulties">'+trials.map((_,i)=>trialBtn(i)).join('')+'</div>'
 $('trial').innerHTML=scene+((waiting||r.phase)?'<p id="riftTime"></p>':'')+'<div class="actions">'+tab('friends','Позвать друга')+(f.x>52?btn('home',0,'Вернуться к мосту',!!f.duel):'')+'</div>'
 $('runes').innerHTML='<div class="row"><h3>Лунные руны</h3><span>Пыль × '+p.moonDust+'</span></div><p class="fine">Одна активная руна. Улучшение сразу её активирует. Менять руны можно вне боя.</p>'+
 runes.map((r,i)=>{
   const rank=p.runes[i],active=i===p.rune
   return '<div class="runeRow '+(active?'worn':'')+'"><div class="pic epic">'+icon(r.icon)+'</div><div><h3>'+r.name+' · '+rank+'/3</h3><small>'+(rank?'':'После открытия ' )+'+'+r.value*Math.max(rank,1)+' '+r.stat+'</small></div><div class="actions">'+
     (rank?btn('attune',i,active?'Активна':'Выбрать',active):'')+
     (rank<3?btn('rune',i,(rank?'Усилить':'Открыть')+' · '+(rank+1)+' пыли',p.moonDust<=rank):'')+'</div></div>'
 }).join('')+'<p class="fine">Побед · '+p.stats.moon+'　 Из них в «Затмении» · '+p.stats.eclipse+'</p>'
}
