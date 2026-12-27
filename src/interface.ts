import {merit,trackedJob,contracts,complete,perfectWindow,strikesNeeded,current,temperings,pendingDevice} from '../shared/tide.mjs'
import {toggleFirstClear,muteBreaks,routePage,routeTitle,crownButton,stormButton,wardrobe,foxButton,sailingObjective,forgePlan,smith} from './voyage'
import {dawnStep,dawnHunting} from '../shared/dawn.mjs'
import {trackDawn,objective,trophyButton} from './dawn'
import {safeForBreak} from '../shared/store.mjs'
import {riftPanel,extraPane,messenger,mission} from './expedition'
import {forgeSet,clockRecipes,cogCost,forgeLevels,isBoss,standDelay,skills,shrines,allied,onMoon,trials,threat,jobs,classes,rarity,tier,foes,items,moves,level,cap,power,rare,forgeCost,progress,thresholds,tasks,chapters} from '../shared/rules.mjs'
import type {MobState} from './actors'
import {commission,inAurora,merchantAt,citizens} from '../shared/aurora.mjs'
export type Profile={
 guild?:number,livery?:boolean,
 comet?:boolean,peacock?:boolean,fireflies?:boolean,choral?:boolean,arsenal?:boolean,sakura?:boolean,workshop?:boolean,raven?:boolean,cinder?:boolean,nacre?:boolean,zenith?:boolean,mist?:boolean,dusk?:boolean,polar?:boolean,plume?:boolean,sunforge?:boolean,lotus?:boolean,amber?:boolean,sky?:boolean,crimson?:boolean,lunar?:boolean,ember?:boolean,prism?:boolean,restUntil?:number,cogs:number,sets?:Record<number,{path:number,weapon:number,armor:number,ring:number}>,crown?:boolean,stormWings?:boolean,look:number,fox?:number,tide:{medals?:number,stories?:Record<number,{active:number}>,paused?:{active:number},beacon?:number,active:number,done:number,count:number,used:boolean,mods:Record<number,number>},dawn:{step:number,active:boolean,count:number,mask:number,plumes:boolean},rune:number,runes:number[],moonDust:number,path:number,ranks:number[],loot:Record<number,number>,story:number,count:number,accepted:boolean,xp:number,coins:number,ore:number,potions:number,weapon:number,armor:number,ring:number,bag:number[],forge:Record<number,number>,gems:number[],quest:number,stats:Record<string,number>
}
type Sale={i:number,at:number}
export type Packet={livery?:boolean,glow?:number,crown?:boolean,fox?:number,look?:number,plumes?:boolean|2,shelter:number,path:number,group:string,sale?:Sale,x:number,z:number,a:number,j:number,v:number,c:number,n:number,id:string,age:number,weapon:number,armor:number,hp:number,max:number,lv:number,duel:string}
export type BattleEvent={forge?:number,perfect?:boolean,shell?:boolean,charged?:boolean,fox?:boolean,index:number,pvp?:boolean,path:number,item:number,num:number,t:number,type:string,source:string,target:string,weapon:number,points:number,special:boolean,coins:number,xp:number,up:number,potions:number,ore:number,winner:string,x:number,z:number,radius:number}
export type Snapshot={volt?:number,rotor?:{n:number,until:number},plasma?:{id:string,until:number,ready:number},tempo?:{n:number,until:number},stance?:{id:string,until:number,first?:boolean},dream?:{n:number,until:number},mirror?:{armed:boolean,until:number},trail?:{id:string,until:number,far:boolean},voice?:{n:number,until:number,side:number},hymn?:{at:number,x:number,z:number},pendulum?:{id:string,until:number,x:number,z:number,dx:number,dz:number},moonray?:number,blossom?:{step:number,until:number},recall?:{at:number,id:string},banner?:{n:number,until:number},blackMark?:{id:string,n:number,until:number},sprintStart?:{x:number,z:number,until:number},volley?:{x:number,z:number,n:number},flare?:number,tether?:{id:string,n:number,until:number},pearlSong?:number,foam?:number,vow?:number,lightSeed?:number,oath?:number,rage?:{n:number,until:number},thread?:{n:number,until:number},forgeFire?:{n:number,until:number},rippleUntil?:number,ink?:{id:string,until:number},aegisEnd?:number,lineEnd?:number,echoes?:number,echoEnd?:number,pools?:{x:number,z:number,end:number,next:number}[],bulwark?:number,blocks?:number,haste?:number,roses?:number,roseEnd?:number,summon?:number,shells?:number,shellEnd?:number,chain?:number,chainEnd?:number,counter?:number,sandbox?:{voyager?:boolean,breakStatus?:"off"|"party"|"combat"|"cooldown"|"daily"|"intro"|"ready",finished?:number,breakCount?:number,nextAd?:number,history?:{index:number,refund:boolean}[],comet?:boolean,peacock?:boolean,fireflies?:boolean,choral?:boolean,arsenal?:boolean,sakura?:boolean,workshop?:boolean,raven?:boolean,cinder?:boolean,nacre?:boolean,zenith?:boolean,mist?:boolean,dusk?:boolean,polar?:boolean,plume?:boolean,sunforge?:boolean,lotus?:boolean,amber?:boolean,sky?:boolean,crimson?:boolean,lunar?:boolean,ember?:boolean,prism?:boolean,helm?:boolean,plans?:boolean,pearl?:boolean,storm?:boolean,wardrobe?:boolean,gold?:boolean,forge?:boolean,craft?:boolean,noAds:boolean,pass:boolean},intermission?:boolean,anchor:number,revision?:string,attacker:string,hostile:number,shelter:number,grave?:{who:string,n:number|null,kind:number,shrine:number,at:number},moon:{report?:{time:number,rows:{id:string,points:number,n:number}[]},mode:number,ends:number,ready:number,phase:number,actors:MobState[]},mana:number,guard:number,burn:number,slow:number,member:boolean,portrait:number,ask:string,group:string,sale?:Sale,chat:{at:number,text:string,n:number,by:string,group:string}[],id:string,now:number,ordinal:number,x:number,z:number,hp:number,profile:Profile,cd:Record<string,number>,duel:string,limit:number,invite:string,expires:number,dead:number,correct:boolean,message:string,others:Packet[],mobs:MobState[],events:BattleEvent[]}
export type Cmd={type:string,arg:number|string,nonce:string}
export const $=<T extends HTMLElement=HTMLElement>(id:string)=>document.getElementById(id) as T
export const names=['Айра','Эйрин','Лира','Рин','Мира','Астра','Лея','Ирис','Кайра','Тея','Фрея','Альма']
export const nick=(idx:number,id:string)=>names[idx]+' · '+id.slice(0,3).toUpperCase()
export const weaponIds=(p:Profile)=>p.bag.filter(i=>items[i].level<=level(p.xp)&&!!moves[items[i].kind as keyof typeof moves])
export function move(i:number){return moves[items[i].kind as keyof typeof moves]}
const icon=(name:string)=>'<svg aria-hidden="true"><use href="#i-'+name+'"/></svg>'
const money=(coins:number,ore=0)=>'<span class="money">'+icon('coins')+coins+(ore?' '+icon('ore')+ore:'')+'</span>'
const action=(t:string,i:number|string,txt:string,disabled=false)=>'<button data-cmd="'+t+'" data-arg="'+i+'" '+(disabled?'disabled':'')+'>'+txt+'</button>'
export const nextWeapon=(p:Profile)=>{const a=weaponIds(p);return a[(a.indexOf(p.weapon)+1)%a.length]}
export function reward(txt:string){
 const el=document.createElement('span');el.className='reward';el.textContent=txt;$('announcements').append(el)
 if($('announcements').childElementCount>4)$('announcements').firstElementChild?.remove()
 setTimeout(()=>el.remove(),2600)
}
let timer=0
export function note(msg:string){
 const panel=$<HTMLDialogElement>('panel')
 if(panel.open){
   $('panelMsg').textContent=msg
 }else{
   $('note').textContent=msg;$('note').classList.add('show')
 }
 clearTimeout(timer);timer=window.setTimeout(()=>{$('note').classList.remove('show');$('panelMsg').textContent=''},2280)
}
function itemCard(p:Profile,i:number,shop:boolean,forgePass:boolean){
 const item=items[i],kind=item.kind,rank=p.forge[i]||0
 const isWorn=[p.weapon,p.armor,p.ring].includes(i),owned=p.bag.includes(i)
 const isWeapon=!!move(i)
 let stat=kind==='armor'?'Здоровье +'+item.hp+' · Защита +'+item.def:'Урон +'+(item.power||0)
 if(isWeapon){
   // Compare the same hero with each weapon, including tempering and runes.
   const hit=power({...p,weapon:i}),diff=hit-power(p),mv=move(i)
   const change=diff?' <b class="'+(diff>0?'gain':'loss')+'">'+(diff>0?'+':'')+diff+'</b>':''
   const pattern=temperings[p.tide.mods[i]]
   stat='Удар '+hit+change+' · '+mv.range.toFixed(1)+' м · '+(mv.delay/1000).toFixed(2)+' с'+(pattern?' · '+pattern.name:'')
 }
 stat+=' · Ур. '+item.level
 if(i>=14)stat=rarity[tier(i)]+' · '+stat+(p.loot[i]?' · Запас '+p.loot[i]:'')
 let buttons=''
 const locked=level(p.xp)<item.level
 if(!owned){
   buttons=action('buy',i,'Купить',locked||p.coins<item.price)+money(item.price)
 }else if(shop&&isWeapon){
   if(rank>=forgeLevels.length)buttons=action('forge',i,'Макс. закалка',true)
   else if(level(p.xp)<forgeLevels[rank])buttons=action('forge',i,'С уровня '+forgeLevels[rank],true)
   else buttons=action('forge',i,'Улучшить',forgeCost(p,i)>p.coins||!forgePass&&p.ore<rank+2)+money(forgeCost(p,i),forgePass?0:rank+2)
 }else{
   buttons=action('equip',i,isWorn?'Надето':locked?'С уровня '+item.level:'Надеть',isWorn||locked)
 }
 return '<div class="item '+(isWorn?'worn':'')+'"><div class="pic '+rare(p,i)+'">'+icon(kind)+'</div><div><h3>'+item.name+(rank?' +'+rank:'')+'</h3><small>'+stat+'</small></div><div class="actions">'+buttons+'</div></div>'
}
function foundry(p:Profile,plans:boolean){
 const cost=cogCost(plans),unlocked=complete(p,47),cogs=p.cogs||0
 const recipes=clockRecipes.map(i=>{
   const it=items[i],owned=p.bag.includes(i)
   const blocked=owned?'Собрано':!unlocked?'Нужен чертёж':level(p.xp)<it.level?'Уровень '+it.level:cogs<cost?'Ещё '+(cost-cogs)+' шт.':''
   return '<div class="voyageRow"><b>'+icon(it.kind)+'</b><div><h3>'+it.name+'</h3><small>Урон +'+it.power+' · '+move(i).name+' · Ур. '+it.level+'</small></div>'+action('assemble',i,blocked||'Собрать · '+cost,!!blocked)+'</div>'
 }).join('')
 return '<details class="tideMods foundry"><summary>Часовая мастерская · Шестерёнки × '+cogs+'</summary><p>'+
   (unlocked?'Чертежи открыты.':'Сдайте Эвре задание «Сердце времени», чтобы открыть оба чертежа.')+
   ' В Медном квартале и у башни за обычного противника дают 1 шестерёнку, за краба 3, за Архонта 5.</p><p>Для сборки нужно '+cost+' шестерёнок'+(plans?' (точная сборка, обычно '+cogCost(false)+')':'')+'. Оружие появится в рюкзаке.</p>'+recipes+
   '<div class="actions"><button data-tab="clock">Сердце времени</button></div></details>'
}
function collection(p:Profile,shop:boolean,health:number,craft=false,forgePass=false,plans=false){
 const lv=level(p.xp),mv=move(p.weapon)
 const info='<div class="statline"><div class="row"><span>Уровень '+lv+'</span><span>'+(lv===thresholds.length?'Высший уровень':p.xp+' / '+thresholds[lv]+' опыта')+'</span></div><div class="xpbar"><b style="width:'+fraction(p)+'%"></b></div><div class="row"><span>Урон '+power(p)+' · Защита '+items[p.armor].def+'</span><span>Здоровье '+health+' / '+cap(p)+'</span></div></div>'
 const tabs='<div class="tabs"><button class="'+(!shop?'chosen':'')+'" data-tab="bag">Рюкзак</button><button class="'+(shop?'chosen':'')+'" data-tab="forge">Кузница</button>'+money(p.coins,p.ore)+'</div>'
 const list=shop?items.map((_,i)=>i).filter(i=>(i<12&&!p.bag.includes(i))||(p.bag.includes(i)&&!!move(i))):p.bag
 const potion='<div class="item"><div class="pic">'+icon('potion')+'</div><div><h3>Зелье × '+p.potions+'</h3><small>Восстановит 52% здоровья</small></div><div class="actions">'+(shop?action('buy',-1,'Купить',p.coins<12)+money(12):action('heal',0,'Выпить',health>=cap(p)||!p.potions))+'</div></div>'
 const meta=shop?'Каждая закалка даёт +4 к урону. Ступени +4…+8 открываются на уровнях 25, 35, 42, 50 и 55. Сияние меняется от бирюзового до огненного. Цветное число показывает разницу с текущим оружием. Покупки сразу надеваются.':'<b>'+mv.name+'</b> · '+mv.tip+'. Смена оружия — Q.'
 const oath=p.armor===128||[126,127,129].includes(p.weapon)?
   '<p class="fine"><b>Клятва горна · '+(forgeSet(p)?'2/2':'1/2')+'</b><br>Латы чёрного солнца и оружие из шахт возвращают 10% здоровья за точный блок против монстра.</p>':''
 return (shop?'':info)+tabs+oath+(shop?forgePlan(p,forgePass)+foundry(p,plans)+smith(p,craft):'')+'<p class="fine">'+meta+'</p><div class="items">'+(shop?potion:'')+list.map(i=>itemCard(p,i,shop,forgePass)).join('')+(shop?'':potion)+'</div>'
}
function journal(p:Profile){
 const q=tasks[p.quest],done=progress(p,q),ready=done===q.need
 const start='<div class="chapter"><div class="row"><span>'+chapters[q.chapter]+'</span><span>'+done+' / '+q.need+'</span></div><h3>'+q.name+'</h3><p>'+q.text+'. '+q.tip+'</p><div class="row"><span>+'+q.xp+' опыта · '+q.gold+' монет</span><span>Руда +1 · Зелье +1</span></div>'+(q.item>=0?'<p>'+items[q.item].name+'</p>':'')+(ready?'<button class="primary" data-cmd="claim" data-arg="'+p.quest+'">Забрать награду</button>':'<button class="primary" data-tab="atlas">Показать на карте</button>')+'</div>'
 return start+tasks.map((t,i)=>'<div class="history '+(i<p.quest?'done':'')+'"><span>'+t.name+'</span><small>'+(i<p.quest?'Выполнено':i===p.quest?'Активно':chapters[t.chapter])+'</small></div>').join('')
}
function fraction(p:Profile){
 let lv=level(p.xp)
 return lv===thresholds.length?100:(p.xp-thresholds[lv-1])/(thresholds[lv]-thresholds[lv-1])*100
}
function setText(node:Element,value:string){
 if(node.textContent!==value)node.textContent=value
}

// Width and height exclude the notch, home indicator and minimum HUD margins.
// In landscape leave 128 px between the thumb zones for the interaction prompt.
// In portrait put the prompt above the combat controls and below the upper HUD.
export function touchPlan(width:number,height:number){
 const strip=width>=416&&height<=484
 const stack=!strip&&width<600
 const hud=strip?'strip':stack?'stack':'wide'
 const roomX=strip?(width-128)/(124+164):stack?(width-8)/(73+187):1.18
 const roomY=strip?(height-104)/186:stack?(height-(height<360?52:104))/(185+56):1.18
 const ceiling=Math.max(1,Math.min(1.18,roomX,roomY))
 return {hud,ceiling,short:height<360,compact:width<300||width<530&&height<=484}
}

function fitControls(){
 if(typeof ResizeObserver==='undefined'||!document.body.classList.contains('mobile'))return
 const body=document.body
 const observer=new ResizeObserver(([entry])=>{
   const {width,height}=entry.contentRect
   if(!width||!height)return
   const plan=touchPlan(width,height)
   body.dataset.hud=plan.hud
   body.classList.toggle('shortHud',plan.short)
   body.classList.toggle('compactHud',plan.compact)
   body.style.setProperty('--touch-limit',String(plan.ceiling))
 })
 observer.observe($('safeBounds'))
}

// Some mobile browsers pan the visual viewport instead of resizing the page for a keyboard.
function fitKeyboard(panel:HTMLDialogElement){
 const bar=$('panelBar')
 const viewport=globalThis.visualViewport
 if(!viewport)return
 const fit=()=>{
   const field=document.activeElement
   const typing=panel.open&&field instanceof HTMLInputElement&&['search','text'].includes(field.type)
   const visible=typing&&(viewport.height<innerHeight-60||viewport.height<440)
   panel.classList.toggle('typing',visible)
   if(!visible)return
   panel.style.setProperty('--visible-height',Math.floor(viewport.height)+'px')
   panel.style.setProperty('--visible-top',Math.round(viewport.offsetTop)+'px')
   const rect=field.getBoundingClientRect()
   // The toolbar sits below the device cutout, which can add 50+ CSS pixels.
   const top=bar.getBoundingClientRect().bottom+4
   const bottom=Math.min(panel.getBoundingClientRect().bottom,viewport.offsetTop+viewport.height)-8
   if(rect.bottom>bottom)panel.scrollTop+=rect.bottom-bottom
   else if(rect.top<top)panel.scrollTop-=top-rect.top
 }
 const schedule=()=>{
   if(!pending)pending=requestAnimationFrame(()=>{pending=0;fit()})
 }
 let pending=0
 panel.addEventListener('focusin',schedule)
 panel.addEventListener('focusout',schedule)
 viewport.addEventListener('resize',schedule)
 viewport.addEventListener('scroll',schedule)
}

function routeFilter(){
 const input=$<HTMLInputElement>('routeSearch'),clear=$('clearRoutes')
 const normalize=(text:string)=>text.trim().toLowerCase().replaceAll('ё','е')
 const cards=Array.from($('routes').querySelectorAll<HTMLButtonElement>('[data-panel]'),
   button=>({button,name:normalize(button.textContent||'')}))
 const update=()=>{
   const term=normalize(input.value)
   let found=0
   for(const {button,name} of cards){
     button.hidden=!name.includes(term)
     if(!button.hidden)found++
   }
   clear.hidden=!input.value
   $('routeCount').textContent=found?'Доступно · '+found+' из '+cards.length:'Ничего не найдено. Измените запрос или сбросьте поиск.'
 }
 input.oninput=update
 clear.onclick=()=>{input.value='';update();input.focus()}
 update()
}

export function gameUI(send:(t:string,arg:string|number)=>void,open:(id:string)=>void,previewPause=()=>{}){
 let data:Snapshot|undefined,me=0,stamp='',pane='',key=''
 const strikes:MobState[]=[]
 const panel=$<HTMLDialogElement>('panel')
 const el=document.createElement('div');el.id='panelMsg';el.setAttribute('role','status');panel.appendChild(el)
 fitKeyboard(panel)
 fitControls()
 routeFilter()
 for(const id of ['routeSearch','classSearch']){
   const search=$<HTMLInputElement>(id)
   search.onkeydown=e=>{
     if(e.key==='Enter'&&!e.isComposing){e.preventDefault();search.blur()}
   }
 }
 const messages=messenger(send,nick)
 $('returnHome').onclick=()=>send('respawn',0)
 $('returnNear').onclick=()=>send('respawn',1)
 const decline=()=>send('decline',0)
 $('accept').onclick=()=>{if(data?.invite)send('accept',data.invite)}
 $('decline').onclick=decline
 $('surrender').onclick=()=>send('surrender',0)
 $('back').onclick=()=>open('menu')
 $('continue').onclick=()=>panel.close()
 panel.addEventListener('click',e=>{
   const btn=(e.target as Element).closest('button')
   if(!btn)return
   if(btn.dataset.preview==='pause'&&data?.sandbox){previewPause();return}
   if(btn.dataset.pauses&&data?.sandbox){if(btn.dataset.pauses==='first')toggleFirstClear();else muteBreaks(btn.dataset.pauses==='mute');refresh(true);return}
   if(btn.dataset.tab)open(btn.dataset.tab)
   if(btn.dataset.cmd){
     let {cmd,arg='0'}=btn.dataset
     send(cmd,['invite','accept','trade','party','join'].includes(cmd)?arg:Number(arg))
     if(['accept','take','turnin','home','moon','dawnTravel','dawnFinish','deliver','caravan','courier','sail','contract'].includes(cmd))panel.close()
   }
 })
 panel.addEventListener('close',()=>{pane='';el.textContent=''})
 function refresh(force=false){
   const f=data
   if(!f)return
   if(pane==='menu'){
     const index=trackedJob(f)
     const tab=inAurora(f.x,f.z)?'aurora':index>=0?routePage(index):trackDawn(f)?'dawn':'journal'
     const next=$('nextQuest')
     if(next.dataset.tab!==tab)next.dataset.tab=tab
     setText($('nextTitle'),$('questTitle').textContent||'Задания долины')
     setText($('nextStep'),$('objective').textContent||'Открыть журнал')
     return
   }
   // Static panels and chat have no inventory or party markup to rebuild.
   if(!pane||pane==='atlas'||pane==='options'||pane==='routes'||pane==='chat')return
   const p=f.profile
   // The class catalogue contains 66 entries and lazy-loaded portraits.
   // HP, other players and combat timers have no bearing on the rendered lessons.
   const signature=pane==='school'?JSON.stringify([p.path,p.ranks[p.path],level(p.xp),p.coins,p.ore]):
     JSON.stringify([pane==='support'&&!!f.sandbox&&safeForBreak(f),f.sandbox,f.moon.phase,f.moon.mode,f.moon.ready>f.now,onMoon(f.x,f.z),f.revision||p,f.hp,f.duel,f.invite,f.sale,f.group,f.ask,f.member,f.others.map(a=>[a.id,a.n,a.path,a.duel,a.lv,a.sale,a.group])])
   if(!force&&signature===key)return
   key=signature
   extraPane(pane,f,nick)
   if(pane==='rift')riftPanel(f,nick)
   if(pane==='bag'){$('inventory').innerHTML=collection(p,false,f.hp);$('plumes').innerHTML=(p.guild===5?'<div class="actions">'+action('livery',0,p.livery?'Снять герб Аурелии':'Надеть герб Аурелии')+'</div>':'')+crownButton(f)+stormButton(f)+wardrobe(f)+trophyButton(p)+foxButton(f)}
   if(pane==='forge'){
     const earned=merit(p)
     const glow=f.sandbox?.prism||complete(p,59)
     const flame=f.sandbox?.ember||complete(p,65)
     const comet=f.sandbox?.comet||complete(p,185)
     const peacock=f.sandbox?.peacock||complete(p,179)
     const fireflies=f.sandbox?.fireflies||complete(p,173)
     const choral=f.sandbox?.choral||complete(p,167)
     const sakura=f.sandbox?.sakura||complete(p,161)
     const raven=f.sandbox?.raven||complete(p,155)
     const cinder=f.sandbox?.cinder||complete(p,149)
     const nacre=f.sandbox?.nacre||complete(p,143)
     const zenith=f.sandbox?.zenith||complete(p,137)
     const mist=f.sandbox?.mist||complete(p,131)
     const dusk=f.sandbox?.dusk||complete(p,125)
     const lights=f.sandbox?.polar||complete(p,119)
     const feathers=f.sandbox?.plume||complete(p,113)
     const fragments=f.sandbox?.sunforge||complete(p,107)
     const koi=f.sandbox?.lotus||complete(p,101)
     const leaves=f.sandbox?.amber||complete(p,95)
     const flock=f.sandbox?.sky||complete(p,89)
     const night=f.sandbox?.crimson||complete(p,83)
     const moon=f.sandbox?.lunar||complete(p,71)
     const expanded=$('store').querySelector<HTMLDetailsElement>('#effectsList')?.open
     $('store').innerHTML='<details class="tideMods" id="effectsList"'+(expanded?' open':'')+'><summary>Эффекты оружия · 21</summary>'+
       '<div class="inn zephyr"><p><b>Хвост кометы</b><br>'+(comet?'Три звезды с огненными следами.':'Приведите караван домой.')+'</p>'+
       (comet?action('comet',0,p.comet?'Цвет закалки':'Включить'):'<button data-tab="zephyr">К Керну</button>')+'</div>'+
       '<div class="inn iris"><p><b>Перо Вейра</b><br>'+(peacock?'Бирюзовое перо с золотым глазком.':'Остановите бурю в амфитеатре.')+'</p>'+
       (peacock?action('peacock',0,p.peacock?'Цвет закалки':'Включить'):'<button data-tab="iris">К Вейру</button>')+'</div>'+
       '<div class="inn dream"><p><b>Светляки Альвара</b><br>'+(fireflies?'Звёзды мерцают над оружием.':'Разбудите белого оленя у озера.')+'</p>'+
       (fireflies?action('fireflies',0,p.fireflies?'Цвет закалки':'Включить'):'<button data-tab="dream">К Альвару</button>')+'</div>'+
       '<div class="inn abbey"><p><b>Небесный хор</b><br>'+(choral?'Светящиеся трубы обрамляют оружие.':'Восстановите орган и сдайте последнее задание Беате.')+'</p>'+
       (choral?action('choral',0,p.choral?'Цвет закалки':'Включить'):'<button data-tab="abbey">К Аурелю</button>')+'</div>'+
       '<div class="inn hanami"><p><b>Цветение сакуры</b><br>'+(sakura?'Лепестки кружат вокруг клинка. Урон не меняется.':'Верните лунный луч Хосико и сдайте последнее задание Чиё.')+'</p>'+
       (sakura?action('sakura',0,p.sakura?'Цвет закалки':'Включить'):'<button data-tab="hanami">К Хосико</button>')+'</div>'+
       '<div class="inn raven"><p><b>Воронья стая</b><br>'+(raven?'Изумрудные искры на чёрных перьях. Урон не меняется.':'Разбейте осаду и сдайте последнее задание Лив.')+'</p>'+
       (raven?action('raven',0,p.raven?'Цвет закалки':'Включить'):'<button data-tab="raven">К Малрику</button>')+'</div>'+
       '<div class="inn wyvern"><p><b>Огненные перья</b><br>'+(cinder?'На оружии мерцают горящие перья. Сила остаётся прежней.':'Помогите Кейлу вернуть белого сокола.')+'</p>'+
       (cinder?action('cinder',0,p.cinder?'Цвет закалки':'Включить'):'<button data-tab="wyvern">К Астрагору</button>')+'</div>'+
       '<div class="inn reef"><p><b>Свет медуз</b><br>'+(nacre?'Светящиеся нити обвивают оружие. Сила остаётся прежней.':'Сдайте Талии «Песнь глубин».')+'</p>'+
       (nacre?action('nacre',0,p.nacre?'Цвет закалки':'Включить'):'<button data-tab="reef">К Нерею</button>')+'</div>'+
       '<div class="inn solara"><p><b>Кольца зенита</b><br>'+(zenith?'Золотые орбиты вокруг оружия. Сила остаётся прежней.':'Сдайте Лее «Золотой меридиан».')+'</p>'+
       (zenith?action('zenith',0,p.zenith?'Цвет закалки':'Включить'):'<button data-tab="solara">К Раэну</button>')+'</div>'+
       '<div class="inn mist"><p><b>Лесные огни</b><br>'+(mist?'Оружие окружат светляки. Урон останется прежним.':'Сдайте Наире «Пробуждение Тёрна».')+'</p>'+
       (mist?action('mist',0,p.mist?'Цвет закалки':'Включить'):'<button data-tab="mist">К Тёрну</button>')+'</div>'+
       '<div class="inn vesper"><p><b>Королевский флёр</b><br>'+(dusk?'Лилии в закатных лучах. Сила остаётся прежней.':'Сдайте Элизе задание «Крылья заката».')+'</p>'+
       (dusk?action('dusk',0,p.dusk?'Цвет закалки':'Включить'):'<button data-tab="vesper">К Аурексу</button>')+'</div>'+
       '<div class="inn fjord"><p><b>Полярное сияние</b><br>'+(lights?'Ленты света вокруг оружия. Сила остаётся прежней.':'Сдайте Инге задание «Рога зимы».')+'</p>'+
       (lights?action('polar',0,p.polar?'Цвет закалки':'Включить'):'<button data-tab="fjord">К Иргарду</button>')+'</div>'+
       '<div class="inn garden"><p><b>Перо Арвена</b><br>'+(feathers?'Павлиньи перья вьются вокруг оружия. Сила остаётся прежней.':'Завершите задание Ори «Сад тысячи глаз».')+'</p>'+
       (feathers?action('plume',0,p.plume?'Цвет закалки':'Включить'):'<button data-tab="garden">К Арвену</button>')+'</div>'+
       '<div class="inn furnace"><p><b>Осколки солнца</b><br>'+(fragments?'Огненные осколки вьются вокруг оружия. Сила остаётся прежней.':'Завершите задание Торека «Горнило титана».')+'</p>'+
       (fragments?action('sunforge',0,p.sunforge?'Цвет закалки':'Включить'):'<button data-tab="furnace">К Громару</button>')+'</div>'+
       '<div class="inn lotus"><p><b>Танец карпов</b><br>'+(koi?'Золотые карпы плывут вокруг оружия. Сила остаётся прежней.':'Завершите задание Кохару «Песнь лотоса».')+'</p>'+
       (koi?action('lotus',0,p.lotus?'Цвет закалки':'Включить'):'<button data-tab="lotus">К Сэйрину</button>')+'</div>'+
       '<div class="inn amber"><p><b>Листопад</b><br>'+(leaves?'Золотые листья кружат вокруг оружия. Сила остаётся прежней.':'Завершите последнее задание Ивайн в Янтарной кроне.')+'</p>'+
       (leaves?action('amber',0,p.amber?'Цвет закалки':'Включить'):'<button data-tab="amber">К Эрдану</button>')+'</div>'+
       '<div class="inn sky"><p><b>Небесная стая</b><br>'+(flock?'Вокруг оружия парят лазурные скаты. Сила остаётся прежней.':'Победите Ориона и вернитесь к Мэй.')+'</p>'+
       (flock?action('sky',0,p.sky?'Цвет закалки':'Включить'):'<button data-tab="skywhale">К Ориону</button>')+'</div>'+
       '<div class="inn crimson"><p><b>Рой ночи</b><br>'+(night?'Стая летучих мышей вокруг оружия. Сила остаётся прежней.':'Победите Изольду и сдайте последнее задание Виоле.')+'</p>'+
       (night?action('crimson',0,p.crimson?'Цвет закалки':'Включить'):'<button data-tab="crimson">В собор</button>')+'</div>'+
       '<div class="inn lunar"><p><b>Лунный сад</b><br>'+(moon?'Ледяные лепестки на оружии. Сила остаётся прежней.':'Помогите Элире победить Нимею и сдайте последнее задание садов.')+'</p>'+
       (moon?action('lunar',0,p.lunar?'Цвет закалки':'Включить'):'<button data-tab="selene">В сады</button>')+'</div>'+
       '<div class="inn flame"><p><b>Пламя Каэна</b><br>'+(flame?'Золотые перья вместо обычного сияния. Сила оружия не меняется.':'Сдайте Айле последнее задание храма, чтобы зажечь оружие.')+'</p>'+
       (flame?action('ember',0,p.ember?'Цвет закалки':'Включить'):'<button data-tab="phoenix">К храму</button>')+'</div>'+
       '<div class="inn glow"><p><b>Сияние Веспера</b><br>'+(glow?'Аметистовый ореол для любого оружия. Сила остаётся прежней.':'Сдайте последнее задание Эйре, чтобы изменить цвет сияния оружия.')+'</p>'+
       (glow?action('prism',0,p.prism?'Цвет закалки':'Включить'):'<button data-tab="prism">К разлому</button>')+'</div>'+
       '</details>'+collection(p,true,f.hp,f.sandbox?.craft||earned.craft,f.sandbox?.forge||earned.forge,f.sandbox?.plans||earned.forge)
   }
   if(pane==='journal')$('quests').innerHTML=journal(p)
   if(pane==='friends'){
     $('roster').innerHTML='<div class="row"><span>'+names[me]+' (вы) · Ур. '+level(p.xp)+'</span><span>PvP · '+p.stats.pvp+'　Дуэли · '+p.stats.wins+'　Смерти · '+p.stats.deaths+'</span></div>'+
     f.others.map(q=>'<div class="row"><span>'+nick(q.n,q.id)+' · '+classes[q.path].name+' '+q.lv+'</span><div class="actions">'+(!q.duel&&!f.duel&&!allied(f,q)?'<button data-target="'+q.id+'">Цель PvP</button>':'')+(q.id===f.invite?action('accept',q.id,'Принять'):action('invite',q.id,q.duel?'На дуэли':'Дуэль',!!f.duel||!!q.duel)+(!q.group?action('party',q.id,'В группу'):''))+'</div></div>').join('')
   }
 }
 function update(f:Snapshot,n:number){
   if(f.ask&&f.ask!==data?.ask)note('Приглашение в группу · откройте «Отряд»')
   data=f;me=n
   // Only the countdown changes between two network snapshots.
   strikes.length=0
   if(!f.duel&&f.hp)for(const m of onMoon(f.x,f.z)?f.moon.actors:f.mobs){
     if(m.wind&&m.threatens!==false&&threat(m,f.x,f.z))strikes.push(m)
   }
   messages(f,panel.open&&pane==='chat')
   const mp=$('mp')
   if(mp.style.width!==f.mana+'%'){
     mp.style.width=f.mana+'%'
     mp.parentElement?.setAttribute('title',f.mana+' / 100 маны')
   }
   const index=trackedJob(f),route=contracts[index]
   const dawn=!route&&trackDawn(f)
   const inCity=inAurora(f.x,f.z)
   if(!inCity){
     if(route)setText($('objective'),sailingObjective(f,index))
     else if(dawn||jobs[f.profile.story])setText($('objective'),dawn?objective(f):mission(f))
   }
   const status=f.shelter>f.now?'Защита · '+Math.ceil((f.shelter-f.now)/1000)+' с':f.hostile>f.now?'PvP · '+Math.ceil((f.hostile-f.now)/1000)+' с':f.guard>f.now?'Бастион':f.slow>f.now?'Замедление':f.burn>f.now?'Горение':''
   setText($('ailment'),status)
   const ready=f.profile.path===10&&(f.counter||0)>f.now
   setText($('skillHud'),ready?'Ответ ×2':classes[f.profile.path].skill)
   $('cast').classList.toggle('counter',ready)
   $('cast').classList.toggle('empty',f.mana<30)
   const p=f.profile,q=tasks[p.quest],done=progress(p,q),sig=JSON.stringify([f.revision||p,f.hp,n,f.invite,f.duel,f.dead,dawn,index,inCity])
   if(stamp!==sig){
     stamp=sig
     $('cast').title=classes[p.path].skill+' (C)'
     $('cast').style.setProperty?.('--class','#'+classes[p.path].color.toString(16).padStart(6,'0'))
     $('heroName').textContent=names[n];$('level').textContent=String(level(p.xp))
     $('life').textContent=f.hp+' / '+cap(p);$('hp').style.width=f.hp/cap(p)*100+'%'
     $('xp').style.width=fraction(p)+'%'
     setText($('storyTag'),route?routeTitle(index):dawn?'УГАСШЕЕ СОЛНЦЕ':'ПЕПЕЛ КОРОНЫ')
     $('tracker').classList.toggle('dawn',dawn);$('tracker').classList.toggle('atSea',!!route)
     setText($('questTitle'),route?route.name:dawn?dawnStep(p)!.name:jobs[p.story]?.name||q.name)
     if(!route&&!dawn&&!jobs[p.story])$('objective').textContent=done===q.need?'Забрать награду':q.text+' · '+done+' / '+q.need
     $('tracker').classList.toggle('ready',route?p.tide.count===route.need&&!pendingDevice(p):dawn?p.dawn.active&&!dawnHunting(p):jobs[p.story]?p.accepted&&p.count>=jobs[p.story].need:done===q.need)
     $('score').textContent=p.gems.length+' / 5'
     $('flasks').textContent=String(p.potions)
     const setIcon=(id:string,i:number)=>$(id).querySelector('use')!.setAttribute('href','#i-'+items[i].kind)
     setIcon('attack',p.weapon);setIcon('swap',nextWeapon(p))
     $('special').title=move(p.weapon).name+' (E)'
     $('weaponHint').textContent=move(p.weapon).name
     $('classHint').textContent=classes[p.path].skill
     $('cast').querySelector('use')!.setAttribute('href','#i-'+['guard','volley','frost','veil','trident','disc','scythe','orb','sabre','crossbow','katana','fan','hammer','harp','lance','cannon','rapier','grimoire','flail','hourglass','bastard','warbow','crescent','orrery','glaive','lantern','labrys','mirror','pistol','harpoon','claws','violin','aegis','parasol','bough','boomerang','brush','bell','greatsword','scepter','twinblade','shuttle','pick','horn','halberd','cards','kukri','flute','mace','atlas','anchor','conch','partisan','longbow','flamberge','censer','naginata','yumi','poleaxe','lyre','sickle','dreamorb','estoc','lute','rotor','coil'][p.path])
     $('cast').setAttribute?.('aria-label',classes[p.path].skill)
     $('special').setAttribute?.('aria-label',move(p.weapon).name)
     $('lookName').textContent=['Следопыт','Кочевник','Охотница','Синоби','Наяда','Корсар','Селена','Искра','Валькирия','Белый лев'][p.look||0]
     $('suitName').textContent=items[p.armor].name
     $('suitStats').textContent=items[p.weapon].name+'　·　Урон '+power(p)+'　·　Защита '+items[p.armor].def
     const challenger=f.others.find(o=>o.id===f.invite)
     $('invite').hidden=!challenger||!!f.duel
     if(challenger)$('incoming').textContent=nick(challenger.n,challenger.id)+' вызывает на дуэль'
     $('duelBar').hidden=!f.duel
     $('death').hidden=!f.dead
     if(f.dead&&panel.open)panel.close()
     if(f.dead){
       const g=f.grave
       $('lastHit').textContent=g?'Последний удар · '+(g.n===null?foes[g.kind]?.name:nick(g.n,g.who)):''
       $('returnNear').hidden=!g?.shrine
       if(g)$('returnNear').textContent=shrines[g.shrine].name
     }
   }
   const lunar=!!f.moon.phase&&onMoon(f.x,f.z)&&!f.duel
   const won=!!f.moon.report&&onMoon(f.x,f.z)&&!f.duel
   $('victory').hidden=!won
   if(won)$('victoryTime').textContent='Победа за '+(f.moon.report!.time/1000).toFixed(1)+' с'
   $('moonGate').hidden=!!f.duel||!!f.dead
   $('moonGate').classList.toggle('live',!!f.moon.phase)
   $('moonGate').classList.toggle('battle',lunar)
   $('tracker').hidden=lunar||won
   const boss=lunar?f.moon.actors[0]:f.mobs.find(q=>isBoss(q.kind)&&q.hp>0&&q.focus&&Math.hypot(f.x-q.x,f.z-q.z)<(q.kind===197?26:q.kind===191?26:q.kind===185?26:q.kind===179?26:q.kind===173?26:q.kind===167?26:q.kind===161?25:q.kind===155?25:q.kind===149?25:q.kind===143?24:q.kind===137?31:q.kind===131?29:q.kind===125?28:q.kind===119?26:q.kind===113?25:q.kind===107?24:q.kind===101||q.kind===95?23:q.kind===89?21:16))
   $('boss').hidden=!boss||!!f.duel
   $('boss').classList.toggle('lunar',lunar)
   $('moonTimer').hidden=!lunar
   if(boss){
     const max=boss.max||foes[boss.kind].hp
     const seals=f.moon.actors.filter(q=>q.kind===8&&q.hp).length
     const hint=lunar?(boss.wind?(boss.inner?'В центр круга!':boss.radius>4?'Отойдите от босса!':'Выйдите из круга!'):
       boss.shield?'Разбейте печати · '+seals:boss.fury?'Ярость Аэлис':'Аэлис'):
       boss.kind===197||boss.kind===194?((boss.open||0)>f.now?'Два маяка · +35%':boss.wind?(boss.radius>=50?'Займите маяки':boss.inner?'Под якорь':'Отойдите'):boss.fury?'Ярость':boss.kind===197?'Грозовой фронт':'Цепной обвал'):
       boss.kind===191||boss.kind===188?((boss.open||0)>f.now?'Веер закрыт · +35%':boss.wind?(boss.radius>=48?(boss.facets===1?'Приём или умение':'Обычный удар'):boss.inner?'Под лапы':'Отойдите'):boss.fury?'Ярость':boss.kind===191?'Два такта':'Рёв гвардии'):
       boss.kind===185||boss.kind===182?(boss.wind?(boss.radius>=46?'К свету':boss.inner?'В центр кольца':'Отойдите'):boss.fury?'Ярость':boss.kind===185?'Ищите след':'Кольцо и бросок'):
       boss.kind===179||boss.kind===176?(boss.wind?(boss.radius>=44?'На дорожку':boss.inner?'В центр кольца':'Отойдите'):boss.fury?'Ярость':boss.kind===179?'Аурель':'Рыцарь'):
       boss.kind===173||boss.kind===170?(boss.wind?(boss.radius>=42?'На полумесяц':boss.inner?'В центр кольца':'Отойдите'):boss.fury?'Ярость':boss.kind===173?'Хосико':'Каменный они'):
       boss.kind===167||boss.kind===164?((boss.open||0)>f.now?'Брешь · +35%':boss.wind?(boss.radius>=40?(boss.inner?'Печати 1/2':'На печати'):boss.inner?'К голему':'Отойдите'):boss.fury?'Ярость':'Осада'):
       boss.kind===161||boss.kind===158?(boss.wind?(boss.radius>=38?'В синий клин':boss.inner?'Под клыки':'Отойдите'):boss.fury?'Ярость':'Страж долины'):
       boss.kind===155||boss.kind===152?(boss.wind?(boss.radius>=36?(boss.inner?'Второй голос':'Встаньте в кольцо'):boss.inner?'К центру':'Уйдите от удара'):(boss.open||0)>f.now?'Панцирь разбит · +35%':'Следите за волной'):
       boss.kind===149||boss.kind===146?(boss.wind?(boss.radius>=34?'Займите печати':boss.inner?'К центру':'Уйдите от удара'):(boss.open||0)>f.now?'Уязвимость +35% · '+Math.ceil((boss.open!-f.now)/1000)+' с':'Следите за замахом'):
       boss.kind===143||boss.kind===140?(boss.wind?(boss.radius>=32?(f.lightSeed===boss.wind?'Отнесите свет к стволу':'Соберите свет цветка'):boss.inner?'Внутрь кольца':'Уйдите от удара'):'Следите за замахом'):
       boss.kind===137||boss.kind===134?(boss.wind?(boss.radius===30?'На светлую клетку с кругом':boss.radius===31?'Переходите на соседнюю клетку':boss.inner?'В центр кольца!':boss.radius>6?'Отойдите!':'Уходите от метки!'):(boss.open||0)>f.now?'Гамбит разгадан · +35%':'Следите за замахом'):
       boss.kind===131||boss.kind===128?(boss.wind?(boss.radius===29?'За руну или блок на последней секунде':boss.inner?'В центр кольца!':boss.radius>6?'Отойдите!':'Уходите от метки!'):(boss.open||0)>f.now?'Буря отражена · +35%':'Следите за замахом'):
       boss.kind===125||boss.kind===122?(boss.wind?(boss.radius===27?'В первый круг!':boss.radius===28?'Во второй круг!':boss.inner?'В центр кольца!':boss.radius>6?'Отойдите!':'Уходите от метки!'):(boss.open||0)>f.now?'Арвен уязвим · +35%':foes[boss.kind].name):
       boss.kind===119||boss.kind===116?(boss.wind?(boss.radius===26?(boss.facets===2?'Откройте ядро · удар':'Сбейте плавку · приём'):boss.inner?'В центр кольца!':boss.radius>6?'Отойдите!':'Уходите от метки!'):(boss.open||0)>f.now?'Громар уязвим · +35%':foes[boss.kind].name):
       boss.kind===113||boss.kind===110?(boss.wind?(boss.radius===25?'Тихая вода · замрите':boss.inner?'В центр кольца!':boss.radius>6?'Отойдите!':'Уходите от метки!'):(boss.open||0)>f.now?'Сэйрин уязвим · +35%':foes[boss.kind].name):
       boss.kind===107||boss.kind===104?(boss.wind?(boss.radius===24?'Гул корней · готовьтесь прыгнуть':boss.inner?'В центр кольца!':boss.radius>6?'Отойдите!':'Уходите от метки!'):(boss.open||0)>f.now?'Эрдан уязвим · +35%':foes[boss.kind].name):
       boss.kind===101||boss.kind===98?(boss.wind?(boss.radius===23?'Шквал · в голубой вихрь!':boss.inner?'В центр кольца!':boss.radius>6?'Отойдите!':'Уходите от метки!'):(boss.open||0)>f.now?'Сила вихря · +35%':foes[boss.kind].name):
       boss.kind===95||boss.kind===92?(boss.wind?(boss.radius===22?'Реквием · в золотую полосу!':boss.inner?'В центр кольца!':boss.radius>6?'Отойдите!':'Уходите от метки!'):(boss.open||0)>f.now?'Свет витража · +35%':foes[boss.kind].name):
       boss.kind===89||boss.kind===86?(boss.wind?(boss.radius===21?'Прилив · зажгите маяк':boss.inner?'В центр кольца!':boss.radius>6?'Отойдите!':'Уходите от метки!'):(boss.open||0)>f.now?'Свет маяка · +35%':foes[boss.kind].name):
       boss.kind===83||boss.kind===80?(boss.wind?(boss.inner?'В светлый круг!':boss.radius>5?'Из круга!':'Уходите от метки!'):(boss.open||0)>f.now?'Свет луны · +35%':foes[boss.kind].name):
       boss.kind===77?((boss.open||0)>f.now?'Кокон разбит · +35%':boss.wind?(boss.facets?'Ударов осталось · '+boss.facets:boss.inner?'В центр кольца!':boss.radius>6?'Отойдите на 8 м!':'Уходите от метки!'):'Каэн · огненный феникс'):
       boss.kind===74?(boss.wind?(boss.inner?'В центр кольца!':'Отойдите на 6 м!'):'Кирин'):
       boss.kind===71||boss.kind===68?((boss.open||0)>f.now?'Панцирь разбит · +35%':boss.wind?(boss.facets?'Бейте! Граней · '+boss.facets:boss.radius>5?'Отбегите за круг!':'Смените позицию!'):foes[boss.kind].name):
       boss.kind===65?(boss.wind?(boss.inner?'К золотому знамени!':boss.radius>5?'Отбегите на 8 м!':'Два выпада · двигайтесь!'):boss.fury?'Альдрен · ярость':'Король Альдрен'):
       boss.kind===62?(boss.wind?'Бейте сквозь броню!':'Медведь в латах'):
       boss.kind===59?(boss.wind?(boss.inner?'В центр! Затем наружу':boss.radius>5?'Отбегите на 7 м!':'Две метки · двигайтесь!'):boss.fury?'Архонт · ярость':'Архонт маятника'):
       boss.kind===56?(boss.wind?'Панцирь открыт!':'Бронзовый краб'):
       boss.kind===53?(boss.wind?(boss.inner?'В центр волны!':boss.radius>5?'Отбегите на 7 м!':'Две волны · двигайтесь!'):boss.fury?'Левиафан · ярость':'Левиафан'):
       boss.kind===50?(boss.wind?(boss.inner?'В центр раковины!':'Уйдите с метки!'):'Наутилус'):
       boss.kind===47?(boss.wind?(boss.inner?'В центр вихря!':boss.radius>5?'Отбегите на 7 м!':'Две метки · двигайтесь!'):boss.fury?'Эйрон · ярость':'Эйрон'):
       boss.kind===44?(boss.wind?(boss.inner?'Бейте в центре кольца!':'Сойдите с метки!'):'Привратник'):
       boss.kind===41?(boss.wind?((f.chain||0)>=strikesNeeded(p)&&!(f.cd.special>f.now)?'Приёмом по Ортану!':boss.inner?'В центр кольца!':boss.radius>5?'Отбегите от босса!':'Сойдите с метки!'):boss.fury?'Ортан · ярость':'Ортан'):
       boss.kind===38?(boss.wind?'В центр · панцирь открыт!':'Князь жуков · защита'):
       boss.kind===35||boss.kind===32?(boss.wind?(boss.inner?'В центр кольца!':boss.radius>5?'Отбегите от босса!':boss.kind===35?'Два залпа · двигайтесь!':'Уйдите от укуса!'):boss.kind===35?(boss.fury?'Рэйн · ярость':'Рэйн'):'Белый Клык'):
       boss.kind===29||boss.kind===26?(boss.wind?(boss.inner?'В бирюзовый центр!':boss.radius>5?'Отбегите от босса!':'Покиньте огонь!'):boss.kind===29?(boss.fury?'Азхар · ярость':'Азхар'):'Царица скорпионов'):
       boss.kind===23?(boss.wind?(boss.inner?'В центр кольца!':boss.radius>5?'Отбегите от змея!':'Сойдите с метки!'):boss.fury?'Астраэль · ярость':'Астраэль'):
       boss.kind===20?(boss.wind?'Ледяное дыхание!':'Вирид · подойдите ближе'):
       boss.kind===17?(boss.wind?(boss.inner?'В центр кольца!':'Отойдите от метки!'):boss.fury?'Келтар · ярость':'Келтар'):
       boss.kind===14?(boss.wind?'Панцирь открыт!':'Карапас · защита'):
       boss.kind===11?(boss.wind?(boss.inner?'В центр кольца!':'Солнечный удар!'):boss.fury?'Гнев Арктура':'Арктур'):
       boss.kind===6?(boss.wind?'Клеймо огня!':foes[6].name):boss.wind?(boss.radius>4?'Вторая волна!':'Выйдите из круга!'):boss.fury?'Ярость короны':foes[3].name
     const name=hint+(boss.shield?'':' · '+boss.hp+' / '+max)
     if($('bossTitle').textContent!==name){
       $('bossTitle').textContent=name
       $('bossBar').style.width=boss.hp/max*100+'%'
     }
     $('boss').classList.toggle('warning',!!boss.wind)
   }
   if(inCity){
     const job=commission(p),target=job&&citizens[job.id-37]
     setText($('storyTag'),'АУРЕЛИЯ　·　ГИЛЬДИЯ')
     setText($('questTitle'),job?job.text:'Торговая площадь')
     setText($('objective'),job?target.name+' · '+Math.round(Math.hypot(target.x-f.x,target.z-f.z))+' м':'Лавки и торги игроков')
     $('tracker').classList.toggle('ready',!!job&&merchantAt(f,job.id))
   }
   if(panel.open){
     if(el.textContent==='Ожидаем ответ сервера…')el.textContent=''
     refresh()
   }
 }
 const cds=['attack','special','cast','heal'].map(id=>({id,slot:$(id),el:$(id).querySelector('b')!,angle:-1}))
 function timers(now:number,pvp=false){
   if(!data)return
   const f=data
   const count=(f.chainEnd||0)>now&&!pvp&&!f.duel&&f.hp?f.chain||0:0,needed=strikesNeeded(f.profile)
   const charged=count>=needed,comboText=charged?'+35%':count?count+'/'+needed:''
   if($('combo').textContent!==comboText){
     $('combo').textContent=comboText
     $('special').classList.toggle('charged',charged)
   }
   const sec=(d:number)=>Math.max(0,Math.ceil((d-now)/1000))
   const r=f.moon,remaining=sec(r.phase?r.ends:r.ready)
   const stamp=remaining?Math.floor(remaining/60)+':'+String(remaining%60).padStart(2,'0'):''
   const live=r.phase?trials[r.mode].name+' · '+stamp:remaining?'Отдых · '+stamp:'Событие мира'
   if($('moonClock').textContent!==live)$('moonClock').textContent=live
   if(r.phase&&$('moonTimer').textContent!==live)$('moonTimer').textContent=live
   if(panel.open&&pane==='rift'&&(r.phase||r.ready>f.now)){
      const line=$('riftTime')
      if(line)setText(line,(r.phase?'До конца боя · ':'До следующего боя · ')+stamp)
   }
   if(pane==='dialogue'&&panel.open&&f.profile.restUntil){
     const meal=panel.querySelector<HTMLButtonElement>('[data-cmd="rest"]')
     if(meal){
       const left=sec(f.profile.restUntil)
       const title=left?'Обед через '+left+' с':'Обед у Адель'
       if(meal.textContent!==title){meal.textContent=title;meal.disabled=!!left}
     }
   }
   if(pane==='support'&&panel.open&&(f.sandbox?.breakStatus==='cooldown'||f.sandbox?.breakStatus==='daily')){
     const left=sec(f.sandbox.nextAd||0)
     const timer=panel.querySelector<HTMLElement>('[data-break-time]')
     if(timer){
       const value=(left>=3600?Math.floor(left/3600)+' ч ':'')+Math.floor(left%3600/60)+' мин '+left%60+' с'
       if(timer.textContent!==value)timer.textContent=value
     }
   }
   const loaded=pvp||f.duel||!f.hp?'':(f.volt||0)>now?'Молния ×2':f.rotor&&f.rotor.until>now?'Турбина · '+f.rotor.n+'/3':f.plasma&&f.plasma.until>now?(f.plasma.ready>now?'Заряд · '+Math.ceil((f.plasma.ready-now)/1000):'Молния готова'):f.tempo&&f.tempo.until>now?'Крещендо · '+f.tempo.n:f.stance&&f.stance.until>now?(f.stance.first===undefined?'Смена стойки':f.stance.first?'Обычный удар':'Приём')+' · '+Math.ceil((f.stance.until-now)/1000)+' с':f.mirror&&f.mirror.until>now?(f.mirror.armed?'Ответьте':'Ловец')+' · '+Math.ceil((f.mirror.until-now)/1000)+' с':f.trail&&f.trail.until>now?(f.trail.far?'Ближе 4 м':'От 4 м')+' · '+Math.ceil((f.trail.until-now)/1000)+' с':f.dream&&f.dream.until>now?'Свет × '+f.dream.n:f.hymn&&f.hymn.at>now?((f.x-f.hymn.x)**2+(f.z-f.hymn.z)**2<=25?'Хор':'Вернитесь')+' · '+Math.ceil((f.hymn.at-now)/1000)+' с':f.pendulum&&f.pendulum.until>now?((f.x-f.pendulum.x)*f.pendulum.dx+(f.z-f.pendulum.z)*f.pendulum.dz<-.5?'Бейте!':'За спину')+' · '+Math.ceil((f.pendulum.until-now)/1000)+' с':f.voice&&f.voice.n>0&&f.voice.until>now?'Хор · ×'+f.voice.n:f.moonray&&f.moonray>now?'Луч · '+Math.ceil((f.moonray-now)/1000)+' с':f.blossom&&f.blossom.until>now?(f.blossom.step===1?'Приём':'Удар')+' · '+f.blossom.step+'/3 · '+Math.ceil((f.blossom.until-now)/1000)+' с':f.recall&&f.recall.at>now?'Стрела · '+((f.recall.at-now)/1000).toFixed(1)+' с':f.blackMark&&f.blackMark.until>now?'Перья · '+f.blackMark.n+'/3 · '+Math.ceil((f.blackMark.until-now)/1000)+' с':f.banner&&f.banner.until>now?'Знамя · '+f.banner.n+' · '+Math.ceil((f.banner.until-now)/1000)+' с':f.flare&&f.flare>now?'Искра · '+Math.ceil((f.flare-now)/1000)+' с':f.sprintStart&&f.sprintStart.until>now?(Math.hypot(f.x-f.sprintStart.x,f.z-f.sprintStart.z)>=3?'Разбег · удар ×2':'Разбег · отойдите на 3 м'):f.volley?'Залпы · '+f.volley.n:f.foam&&f.foam>now?'Пена · удар +30%':f.tether&&f.tether.until>now?'Цепь · '+f.tether.n:f.pearlSong?'Песнь · '+f.pearlSong:f.vow&&f.vow>now?'Обет · '+Math.ceil((f.vow-now)/1000)+' с':f.oath&&f.oath>now?'Клятва · '+Math.ceil((f.oath-now)/1000)+' с':f.rage&&f.rage.until>now?'Ярость ×'+f.rage.n:f.thread&&f.thread.until>now?'Нить ×'+f.thread.n:f.forgeFire&&f.forgeFire.until>now?'Жар +'+25*(f.forgeFire.n+1)+'%':f.ink&&f.ink.until>now?'Печать '+sec(f.ink.until)+'с':f.aegisEnd&&f.aegisEnd>now?'Заслон '+sec(f.aegisEnd)+'с':f.lineEnd&&f.lineEnd>now?'⚓ '+sec(f.lineEnd)+'с':f.echoEnd&&f.echoEnd>now?'×'+f.echoes:f.bulwark&&f.bulwark>now?'×'+f.blocks:f.haste&&f.haste>now?sec(f.haste)+'с':f.summon?'×'+f.summon:
     f.roses&&(f.roseEnd||0)>now?'♥'+f.roses:f.shells&&(f.shellEnd||0)>now?'×'+f.shells:''
   if($('shellCount').textContent!==loaded)$('shellCount').textContent=loaded
   let incoming=Infinity,beacon=false,storm=false
   for(const m of strikes){
     if(m.wind>now&&m.wind<incoming){
       incoming=m.wind;storm=m.kind===131&&m.radius===29;beacon=m.kind===89&&m.radius===21
     }
   }
   const danger=incoming!==Infinity
   const guard=$<HTMLButtonElement>('parry')
   if(guard.hidden!==!danger)guard.hidden=!danger
   if(danger){
     const cd=beacon?0:sec(f.cd.parry||0)
     const move=beacon?'beacon':'parry'
     if(guard.dataset.move!==move)guard.dataset.move=move
     if(guard.disabled!==!!cd)guard.disabled=!!cd
     const exact=!cd&&incoming-now<=(storm?1000:beacon?1250:perfectWindow(f.profile))
     guard.classList.toggle('perfect',exact)
     const text=beacon?(exact?'Зажечь маяк':'Маяк · '+((incoming-now)*.001).toFixed(1)+' с'):cd?'Блок · '+cd+' с':exact?(storm?'Отразить!':'Точный блок'):'Блок'
     const caption=guard.querySelector('span')!
     if(caption.textContent!==text){caption.textContent=text;guard.setAttribute('aria-label',text)}
   }
   if(f.duel){
     const q=f.others.find(o=>o.id===f.duel)
     setText($('rival'),'⚔ '+(q?names[q.n]+' · '+q.hp+' HP':'Дуэль')+' · '+sec(f.limit)+' с')
   }
   if(f.dead){
     const wait=(f.grave?.at||0)+standDelay-now
     for(const id of ['returnHome','returnNear']){
       const button=$<HTMLButtonElement>(id)
       if(button.disabled!==(wait>0))button.disabled=wait>0
     }
     setText($('revival'),wait>0?'Возрождение доступно через '+Math.ceil(wait/1000)+' с':'Автовозврат на луг через '+sec(f.dead)+' с')
   }
   for(const cd of cds){
     const {id,el,slot}=cd
     const d=(f.cd[id]||0)-now
     const span=id==='cast'?classes[f.profile.path].cd:id==='special'?skills.special:id==='heal'?skills.heal:move(f.profile.weapon).delay
     const angle=Math.round(Math.max(0,Math.min(1,d/span))*360)
     if(cd.angle!==angle){
       cd.angle=angle
       slot.style.setProperty?.('--rest',angle+'deg')
     }
     const val=d>0?(d<1000?(d*.001).toFixed(1):String(Math.ceil(d/1000))):''
     if(el.textContent!==val)el.textContent=val
   }
 }
 return {update,timers,show(id:string){
   pane=id;el.textContent='';$('back').hidden=id==='menu'
   if(data&&id==='chat')messages(data,true)
   if(!data&&['bag','forge','journal','friends','rift','tide','stars','oasis','dragon','grove','tempest','abyss','clock','lion','zephyr','iris','dream','abbey','hanami','raven','wyvern','reef','solara','mist','vesper','fjord','garden','furnace','lotus','amber','skywhale','crimson','port','selene','phoenix','prism','aurora','support'].includes(id))el.textContent='Ожидаем ответ сервера…'
   refresh(true)
   const section=$(id)
   const heading=section.querySelector('h2')
   panel.setAttribute('aria-label',heading?.textContent||'Игровое меню')
   // Changing a section inside an already open dialog hides the invoking button.
   if(panel.open&&(document.activeElement===document.body||document.activeElement?.closest('section')?.hidden)){
     $(id==='menu'?'exit':'back').focus({preventScroll:true})
   }
 }}
}
