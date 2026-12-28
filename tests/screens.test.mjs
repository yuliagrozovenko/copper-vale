import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {build,transform} from 'esbuild'
import {createRealm,simulate} from '../battle.mjs'
import {contracts} from '../shared/tide.mjs'
import {classes,npcs,regionAt} from '../shared/rules.mjs'

const html=await readFile('src/index.html','utf8')
const sections=new Map(Array.from(html.matchAll(/<section id="([^"]+)" hidden>([\s\S]*?)<\/section>/g),m=>[m[1],m[2]]))
const values=(text,re)=>Array.from(text.matchAll(re),m=>m[1])
const links=text=>values(text,/data-(?:tab|panel)="([^"]+)"/g)
const ids=text=>values(text,/ id="([^"]+)"/g)

test('Все разделы достижимы из меню и с игрового экрана, ссылка и значок ведут к существующей цели',()=>{
 const targets=new Set(ids(html))
 assert.equal(targets.size,ids(html).length)
 assert.equal(sections.size,(html.match(/<section\b/g)||[]).length)
 for(const target of values(html,/(?:href="#|aria-(?:controls|labelledby|describedby)=")([^"]+)"/g))
   assert.ok(targets.has(target),target)
 const reachable=new Set(links(html.split('<dialog')[0]))
 assert.ok(reachable.has('menu'))
 assert.ok(reachable.has('dialogue'))
 for(const page of reachable){
   assert.ok(sections.has(page),'Не найден раздел '+page)
   for(const next of links(sections.get(page)))reachable.add(next)
 }
 assert.deepEqual(reachable,new Set(sections.keys()))
 for(const source of ['menu','journal','atlas']){
   const direct=links(sections.get(source))
   assert.ok(direct.includes('routes'),source)
   if(source!=='menu')assert.ok(direct.includes('zephyr'),source)
 }
 assert.match(sections.get('support'),/<h2>Награды<\/h2>/)
 assert.match(sections.get('menu'),/data-panel="support"[^<]*<svg>.*Награды/)
})

test('На телефоне доступны выбор кнопки навыка, ведущей руки и яркости ударов',async()=>{
 const options=sections.get('options')
 const choices=id=>values(options.split('id="'+id+'"')[1].split('</select>')[0],/<option value="([^"]+)"/g)
 assert.deepEqual(choices('thumbLayout'),['weapon','spell','potion'])
 assert.deepEqual(choices('lookSpeed'),['slow','normal','fast'])
 assert.deepEqual(choices('combatDetail'),['auto','low','high'])
 assert.deepEqual(choices('motionMode'),['auto','reduce','full'])
 assert.deepEqual(choices('touchSize'),['normal','large','xl'])
 assert.match(sections.get('atlas'),/id="gemTrail" aria-pressed="false" aria-describedby="gemList"/)
 assert.match(sections.get('menu'),/3\.9(?:\.\d+)? · ЖИВАЯ ДОЛИНА/)
 assert.match(options,/id="leftHand"[^>]+aria-pressed="false"/)
 const css=await readFile('src/ui.css','utf8')
 const {warnings}=await transform(css,{loader:'css',logLevel:'silent'})
 assert.deepEqual(warnings,[])
 for(const edge of ['top','bottom','left','right'])assert.ok(css.includes('env(safe-area-inset-'+edge+')'))
 for(const control of ['#stick','#sprint','#leap','#parry','#hotbar .slot'])assert.ok(css.includes('.mobile.leftHand '+control),control)
})

// Render the real UI for one frame. No network request, browser, or build output on disk.
async function screenUI(t,edition){
 const nodes=new Map()
 const stub=()=>({
   value:'',focus(){this.focused=true},style:{},dataset:{},classList:{toggle(){}},querySelector:()=>({setAttribute(){}}),
   addEventListener(event,handler){this['on'+event]=handler},
   setAttribute(key,value){this[key]=value},
   replaceChildren(){this.textContent=''},appendChild(node){nodes.set(node.id,node)}
 })
 for(const id of ids(html))nodes.set(id,stub())
 const get=id=>{assert.ok(nodes.has(id),'Не найден элемент '+id);return nodes.get(id)}
 const cards=Array.from(sections.get('routes').matchAll(/<button data-panel="([^"]+)"[^>]*>(.*?)<\/button>/g),
   ([,id,label])=>({...stub(),dataset:{panel:id},hidden:false,textContent:label.replace(/<[^>]*>/g,'')}))
 get('routes').querySelectorAll=()=>cards
 const filters=values(sections.get('school'),/data-range="([^"]+)"/g).map(range=>({...stub(),dataset:{range}}))
 get('classCount').parentElement={querySelectorAll:()=>filters}
 global.document={getElementById:get,createElement:stub}
 global.location={pathname:'/world/',search:'?r=valley'}
 global.window={valeSolo:{request(){assert.fail('Запрос к серверу в тесте экранов')}}}
 t.after(()=>{delete global.document;delete global.location;delete global.window})
 const {outputFiles}=await build({
   stdin:{contents:"export {gameUI,touchPlan} from './src/interface';export {routePage} from './src/voyage';export {panelNavigation} from './src/panelNavigation'",resolveDir:process.cwd()},
   platform:'node',bundle:true,format:'esm',write:false,
   define:{__XSENPLAY__:String(edition==='xsenplay'),__SOLO__:String(edition==='solo')}
 })
 const {gameUI,touchPlan,routePage,panelNavigation}=await import('data:text/javascript;base64,'+Buffer.from(outputFiles[0].contents).toString('base64'))
 const panel=get('panel')
 panel.open=true
 panel.close=()=>{panel.open=false;panel.onclose()}
 const opened=[],commands=[]
 const ui=gameUI((...command)=>commands.push(command),id=>opened.push(id),()=>assert.fail('Пробный показ'))
 const navigation=panelNavigation(openPage)
 function openPage(id){
   navigation.beforeOpen(id)
   ui.show(id)
   panel.scrollTop=0
   navigation.afterOpen(id)
   opened.push(id)
 }
 for(const card of cards)card.onclick=()=>openPage(card.dataset.panel)
 const frame=simulate(createRealm(),'hero',{x:0,z:-16,c:1,n:3,v:0,j:0,a:0},null,50000)
 ui.update(frame,3)
 return {get,ui,panel,openPage,opened,commands,routePage,frame,filters,cards,touchPlan}
}

test('Переходы по вкладкам, возврат из каждого раздела, все задания и соответствующие награды',async t=>{
 const {get,ui,panel,openPage,opened,commands,routePage}=await screenUI(t,'web')
 const pages=new Set(contracts.map((_,i)=>routePage(i)))
 assert.equal(pages.size*6,contracts.length)
 const cards=links(sections.get('routes'))
 assert.equal(new Set(cards).size,cards.length)
 assert.deepEqual(new Set(cards),new Set([...pages,'dawn','rift','aurora']))
 for(const [id,body] of sections){
   openPage(id)
   assert.equal(get('back').hidden,id==='menu',id)
   const markup=ids(body).map(key=>get(key).innerHTML||'').join('')
   if(id==='chat')assert.ok(get('chatList').textContent)
   else if(!['menu','routes','atlas','options'].includes(id))assert.ok(markup.length>0,'Пустой раздел '+id)
   assert.doesNotMatch(markup,/NaN|undefined/,id)
   if(pages.has(id)){
     const quests=contracts.filter((_,index)=>routePage(index)===id)
     assert.equal(quests.length,6,id)
     assert.equal((markup.match(/class="lootRow"/g)||[]).length,quests.length,id)
     assert.equal((markup.match(/class="voyageRow /g)||[]).length,quests.length,id)
     for(const quest of quests)assert.ok(markup.includes('<h3>'+quest.name+'</h3>'),id+' · '+quest.name)
   }
   for(const tab of values(body+markup,/data-tab="([^"]+)"/g)){
     assert.ok(sections.has(tab),id+' → '+tab)
     panel.onclick({target:{closest:()=>({dataset:{tab}})}})
     assert.equal(opened.pop(),tab)
   }
   if(id!=='menu'){
     get('back').onclick()
     assert.equal(opened.pop(),'menu',id)
   }
 }
 ui.show('menu')
 get('continue').onclick()
 assert.equal(panel.open,false)
 assert.deepEqual(commands,[])
})

test('Смерть закрывает меню, кнопки возрождения отправляют разные команды',async t=>{
 const {get,ui,panel,commands,frame}=await screenUI(t,'web')
 ui.show('bag')
 ui.update({...frame,dead:true,hp:0},3)
 assert.equal(panel.open,false)
 assert.equal(get('death').hidden,false)
 get('returnHome').onclick()
 get('returnNear').onclick()
 assert.deepEqual(commands,[['respawn',0],['respawn',1]])
 ui.update(frame,3)
 assert.equal(get('death').hidden,true)
})

test('Все классы доступны через фильтры, поиск возвращает обе профессии каравана',async t=>{
 const {get,ui,filters}=await screenUI(t,'web')
 ui.show('school')
 const list=filter=>{
   const selected=filters.find(tab=>tab.dataset.range===filter)
   selected.onclick()
   assert.deepEqual(filters.filter(tab=>tab['aria-pressed']==='true'),[selected])
   return values(get('lessons').innerHTML,/data-cmd="path" data-arg="(\d+)"/g).map(Number)
 }
 const near=list('near'),far=list('far')
 assert.ok(near.length&&far.length)
 assert.deepEqual([...near,...far].sort((a,b)=>a-b),classes.map((_,i)=>i))
 list('any')
 const search=get('classSearch')
 for(const id of [64,65]){
   search.value=classes[id].name.toUpperCase()
   search.oninput()
   assert.match(get('classCount').textContent,/· 1 из /)
   assert.ok(get('lessons').innerHTML.includes(classes[id].skill))
 }
})

for(const mode of ['web','xsenplay','solo'])test('Аккаунт и награды без имитации покупок · '+mode,async t=>{
 const {get,ui,frame}=await screenUI(t,mode)
 for(const member of [false,true]){
   ui.update({...frame,member},3)
   ui.show('account')
   const auth=get('auth').innerHTML
   if(mode==='solo'){
     assert.match(auth,/на этом устройстве/)
     assert.doesNotMatch(auth,/href=|data-tab="friends"/)
   }else if(mode==='xsenplay'){
     assert.match(auth,member?/Личный кабинет XsenPlay/:/Войти в XsenPlay/)
     assert.doesNotMatch(auth,/ChatGPT/)
   }else{
     assert.match(auth,/ChatGPT/)
     assert.doesNotMatch(auth,/XsenPlay/)
   }
   ui.show('support')
   const rewards=get('provisions').innerHTML
   assert.match(rewards,/data-tab="zephyr">За игру · /)
   assert.doesNotMatch(rewards,/simulateProduct|simulateRefund|data-preview=|data-pauses=/)
 }
})

test('Карточка продолжает задание, поиск находит маршрут по месту и возвращает весь каталог',async t=>{
 const {get,ui,panel,opened,cards,frame,routePage}=await screenUI(t,'web')
 ui.show('menu')
 assert.equal(get('nextTitle').textContent,get('questTitle').textContent)
 const button=get('nextQuest')
 panel.onclick({target:{closest:()=>button}})
 assert.equal(opened.pop(),'journal')
 ui.update({...frame,profile:{...frame.profile,tide:{...frame.profile.tide,active:180}}},3)
 assert.equal(get('nextTitle').textContent,contracts[180].name)
 panel.onclick({target:{closest:()=>button}})
 assert.equal(opened.pop(),'zephyr')
 ui.show('routes')
 const input=get('routeSearch')
 const find=value=>{
   input.value=value
   input.oninput()
   return cards.filter(card=>!card.hidden).map(card=>card.dataset.panel)
 }
 assert.deepEqual(find('  ГНЕЗДО ГРОМА '),['zephyr'])
 assert.deepEqual(find('аурелия'),['aurora'])
 assert.deepEqual(find(' ЧЁРНЫЙ — шпиль '),['raven'])
 assert.deepEqual(find('шпиль черный'),['raven'])
 assert.deepEqual(find('чёрный шпиль'.normalize('NFD')),['raven'])
 assert.deepEqual(find('фьорд лед'),['fjord'])
 assert.deepEqual(find('спящих звезд'),['dream'])
 assert.deepEqual(find('рынок'),['aurora'])
 assert.deepEqual(find('аэростат'),['zephyr'])
 assert.deepEqual(find('Тея грома'),['zephyr'])
 assert.match(get('routeCount').textContent,/1 из 34/)
 for(const [i,quest] of contracts.entries()){
   const person=npcs[quest.npc]
   assert.ok(find(person.name+' '+regionAt(person.x,person.z)).includes(routePage(i)),quest.name)
 }
 assert.deepEqual(find('ничегонет'),[])
 assert.equal(get('routeEmpty').hidden,false)
 get('showRoutes').onclick()
 assert.equal(get('routeEmpty').hidden,true)
 assert.equal(input.value,'')
 assert.deepEqual(find('ничегонет'),[])
 assert.match(get('routeCount').textContent,/Ничего не найдено/)
 get('clearRoutes').onclick()
 assert.equal(input.value,'')
 assert.ok(get('clearRoutes').hidden&&input.focused)
 assert.equal(cards.filter(card=>!card.hidden).length,34)
})

test('Каталог сохраняет кнопки, прокрутку и фокус при возврате из карточки',async t=>{
 const {get,openPage,panel,opened,cards}=await screenUI(t,'web')
 const input=get('routeSearch'),back=get('backRoutes')
 const key=(el,key)=>{let prevented=false;el.onkeydown({key,preventDefault(){prevented=true}});assert.ok(prevented,key)}
 input.blur=()=>{input.focused=false}
 openPage('routes')
 input.value='сад';input.oninput()
 const matches=cards.filter(card=>!card.hidden)
 assert.ok(matches.length>1)
 key(input,'ArrowDown')
 assert.ok(matches[0].focused)
 key(matches[0],'ArrowDown')
 assert.ok(matches[1].focused)
 key(matches[1],'Home')
 key(matches[0],'ArrowUp')
 assert.ok(input.focused)
 key(input,'Enter')
 assert.equal(input.focused,false)
 assert.equal(opened.at(-1),'routes')
 const last=matches.at(-1)
 panel.scrollTop=245
 last.onclick()
 assert.equal(opened.at(-1),last.dataset.panel)
 assert.equal(panel.scrollTop,0)
 assert.equal(back.hidden,false)
 assert.equal(back.focused,true)
 back.onclick()
 assert.ok(back.hidden)
 assert.equal(panel.scrollTop,245)
 assert.equal(last.focused,true)
 assert.equal(input.value,'сад')
 assert.deepEqual(cards.filter(card=>!card.hidden),matches)
 input.value='рынок';input.oninput()
 assert.equal(panel.scrollTop,0)
 key(input,'Enter')
 assert.equal(opened.at(-1),'aurora')
 let cancelled=false
 panel.oncancel({preventDefault(){cancelled=true}})
 assert.ok(cancelled)
 assert.equal(opened.at(-1),'routes')
 key(input,'Escape')
 assert.equal(input.value,'')
 assert.ok(cards.every(card=>!card.hidden))
 for(const [index,card] of cards.entries()){
   panel.scrollTop=index*44
   card.onclick()
   assert.equal(opened.at(-1),card.dataset.panel)
   assert.equal(back.hidden,false)
   back.onclick()
   assert.equal(opened.at(-1),'routes')
   assert.equal(back.hidden,true)
   assert.equal(panel.scrollTop,index*44)
 }
 openPage('menu')
 openPage('aurora')
 assert.ok(back.hidden,'Прямой переход не должен возвращать к старому поиску')
 panel.oncancel({preventDefault(){assert.fail('Esc должен закрыть обычный диалог')}})
})

test('Повторный поиск не пересоздаёт карточки и не записывает неизменённые состояния',async t=>{
 const {get,cards,openPage,panel}=await screenUI(t,'web')
 const input=get('routeSearch')
 openPage('routes')
 let writes=0
 for(const button of cards){
   let hidden=button.hidden
   Object.defineProperty(button,'hidden',{get:()=>hidden,set(value){writes++;hidden=value}})
 }
 input.value='Чёрный';input.oninput()
 assert.equal(writes,cards.length-1)
 panel.scrollTop=117
 input.value=' черный ';input.oninput()
 assert.equal(panel.scrollTop,117)
 input.value='чёрный шпиль';input.oninput()
 assert.equal(writes,cards.length-1)
 assert.equal(cards.find(card=>!card.hidden).dataset.panel,'raven')
 get('clearRoutes').onclick()
 assert.equal(writes,2*(cards.length-1))
 assert.ok(cards.every(card=>!card.hidden))
})

test('Одинаковые кадры не перезаписывают стили перезарядки, окончание навыка сбрасывает сектор',async t=>{
 const {get,ui,frame}=await screenUI(t,'web')
 const writes=[]
 for(const key of ['attack','special','cast','heal']){
   get(key).style.setProperty=(name,value)=>{if(name==='--rest')writes.push([key,value])}
 }
 ui.timers(frame.now)
 assert.equal(writes.length,4)
 writes.length=0
 for(let tick=0;tick<60;tick++)ui.timers(frame.now+tick*16)
 assert.deepEqual(writes,[])
 ui.update({...frame,cd:{...frame.cd,cast:frame.now+500}},3)
 ui.timers(frame.now)
 ui.timers(frame.now)
 ui.timers(frame.now+501)
 assert.equal(writes.length,2)
 assert.equal(writes[0][0],'cast')
 assert.notEqual(writes[0][1],'0deg')
 assert.deepEqual(writes[1],['cast','0deg'])
})

test('При появлении клавиатуры поиск остаётся в видимой области',async t=>{
 const view={height:288,offsetTop:26,addEventListener(key,handler){this[key]=handler}}
 let draw
 global.visualViewport=view
 global.innerHeight=640
 global.requestAnimationFrame=cb=>{draw=cb;return 1}
 global.HTMLInputElement=class {}
 t.after(()=>{delete global.visualViewport;delete global.innerHeight;delete global.requestAnimationFrame;delete global.HTMLInputElement})
 const {panel,get}=await screenUI(t,'web')
 panel.getBoundingClientRect=()=>({bottom:306})
 get('panelBar').getBoundingClientRect=()=>({bottom:122})
 panel.style.setProperty=(key,value)=>{panel.style[key]=value}
 panel.classList.toggle=(key,value)=>{panel[key]=value}
 panel.scrollTop=0
 global.document.activeElement=Object.assign(new HTMLInputElement(),{type:'search',getBoundingClientRect:()=>({top:345,bottom:390})})
 view.resize()
 draw()
 assert.equal(panel.typing,true)
 assert.equal(panel.style['--visible-height'],'288px')
 assert.equal(panel.style['--visible-top'],'26px')
 assert.equal(panel.scrollTop,92)
 global.document.activeElement.getBoundingClientRect=()=>({top:96,bottom:140})
 view.scroll()
 draw()
 assert.equal(panel.scrollTop,62,'Поле поднялось выше нижней границы закреплённой строки')
 global.document.activeElement=null
 panel.onfocusout()
 draw()
 assert.equal(panel.typing,false)
})

test('Изменения здоровья и состава отряда не пересоздают 66 карточек классов',async t=>{
 const {get,ui,frame}=await screenUI(t,'web')
 let count=0
 Object.defineProperty(get('lessons'),'innerHTML',{set(){count++}})
 ui.show('school')
 for(let i=0;i<30;i++)ui.update({...frame,revision:i+1,hp:frame.hp-i,others:[{id:'p',n:i%3,path:0,lv:1}]},3)
 assert.equal(count,1)
 ui.update({...frame,profile:{...frame.profile,ore:frame.profile.ore+1}},3)
 assert.equal(count,2,'Изменение запаса руды влияет на доступность усиления')
 ui.update({...frame,profile:{...frame.profile,path:1}},3)
 assert.equal(count,3)
})

test('Смена раздела передаёт фокус доступной кнопке и обновляет название диалога',async t=>{
 const {ui,panel,get}=await screenUI(t,'web')
 global.document.activeElement={closest:()=>({hidden:true})}
 get('options').querySelector=()=>({textContent:'Настройки'})
 ui.show('options')
 assert.equal(panel['aria-label'],'Настройки')
 assert.equal(get('back').focused,true)
 ui.show('menu')
 assert.equal(get('exit').focused,true)
 let blurred=false
 const search=get('routeSearch')
 search.blur=()=>{blurred=true}
 search.onkeydown({key:'Enter',isComposing:true})
 assert.equal(blurred,false)
 search.onkeydown({key:'Enter',preventDefault(){}})
 assert.equal(blurred,true)
})

// Geometry in safe-area coordinates. Check the actual scale cap for each orientation.
// Circles use their entire bounding square, including the corners, for a conservative test.
test('Джойстик, навыки, блок и разговор не пересекаются при повороте и смене руки',async t=>{
 const {touchPlan}=await screenUI(t,'web')
 const cases=[
   [280,568,8,8,10,14],[320,480,8,8,10,14],[360,640,8,8,32,14],[390,844,8,8,59,34],
   [375,342,8,8,10,14],[480,320,44,12,8,20],[480,320,44,44,8,20],[500,350,34,14,8,24],[568,320,44,44,8,20],
   [524,375,12,12,8,10],[620,345,20,20,8,20],[667,375,12,12,8,10],[844,390,59,59,8,34],[915,412,12,48,8,20]
 ]
 for(const [w,h,left,right,top,bottom] of cases)for(const size of [1,1.10,1.18])for(const mirror of [true,false]){
   const width=w-left-right,height=h-top-bottom
   const {hud,ceiling,compact,short}=touchPlan(width,height)
   const scale=Math.min(size,ceiling,w<=319||h<=335?(size===1.18?1.08:1.04):1.18)
   const strip=hud==='strip',narrow=w<=560
   const rects=[]
   function add(name,x,y,width,height){
     rects.push({name,x:left+(mirror?w-left-right-x-width:x),y,width,height})
   }
   function pad(name,edge,rise,d,move=false){
     add(name,move?edge*scale:width-(edge+d)*scale,rise*scale,d*scale,d*scale)
   }
   pad('stick',narrow?8:12,6,narrow?99:105,true)
   const sprint=compact||!strip?[28,118]:[129,72]
   pad('sprint',...sprint,45,true)
   pad('attack',10,13,narrow?70:80)
   pad('leap',narrow?88:100,5,w<=620?50:55)
   pad('swap',w<=620?96:122,w<=620?63:72,45)
   pad('special',5,w<=620?96:101,w<=620?58:62)
   pad('heal',w<=369?73:79,w<=620?116:125,46)
   pad('cast',w<=369?126:w<=620?133:139,w<=620?125:132,w<=369?49:54)
   if(strip){
     add('talk',124*scale,10*scale,width-288*scale,50)
     add('parry',width-176*scale-102,68*scale,102,56)
   }else{
     add('talk',0,185*scale,width-112*scale,56)
     add('parry',width-106,185*scale,106,56)
   }
   // Unlike the thumb controls this card stays on the quest side. At most
   // 100 px are available above the strip. Reserve the actual rendered
   // 47 px (two text rows, meter, margins, padding and borders).
   const tight=compact||strip
   const card={name:'huntMark',x:left,y:height-(tight?100:131),width:Math.min(236,width-114),height:tight?47:54}
   assert.ok(card.width>=140&&card.x+card.width<=w-right-114)
   const overlaps=(a,b)=>a.x<b.x+b.width&&b.x<a.x+a.width&&a.y<b.y+b.height&&b.y<a.y+a.height
   for(const [i,a] of rects.entries()){
     // The short stacked layout hides the card for talk or parry only.
     if(!short||strip||!['talk','parry'].includes(a.name)){
       assert.ok(!overlaps(card,a),w+'×'+h+' · карточка пересекает '+a.name)
     }
     const label=w+'×'+h+' · '+size+' · '+a.name
     assert.ok(a.x>=left&&a.x+a.width<=w-right+.01&&a.y>=0&&a.y+a.height<=height-(short&&!strip?48:100),label+' вне зоны')
     assert.ok(a.width>=44&&a.height>=44,label+' слишком мала')
     for(const b of rects.slice(i+1)){
       const overlap=(a,b,key,span)=>Math.min(a[key]+a[span],b[key]+b[span])-Math.max(a[key],b[key])
       assert.ok(overlap(a,b,'x','width')<=0||overlap(a,b,'y','height')<=0,label+' пересекает '+b.name)
     }
   }
 }
})

test('Пробный удар открывается из кузницы и осмотра, элементы тренировки отделены от игровых команд',async()=>{
 const showcase=html.split('<div id="showcase"')[1].split('<div id="hotbar">')[0]
 const tray=showcase.split('<div id="practiceTray"')[1].split('<button id="endInspect"')[0]
 assert.match(sections.get('forge'),/id="tryWeapon" aria-controls="practiceTray".*Пробный удар/)
 assert.match(sections.get('forge'),/id="tryForge"/)
 assert.match(showcase,/id="testGear" aria-controls="practiceTray".*Пробный удар/)
 assert.match(tray,/role="region" aria-label="Пробный удар".*hidden>/)
 assert.match(tray,/id="practiceNotice">Без затрат · Мир не на паузе/)
 assert.match(tray,/<select id="practiceName" aria-label="Выбрать оружие" aria-describedby="practiceStats"/)
 assert.match(tray,/id="practiceStats" role="status" aria-atomic="true"/)
 assert.match(tray,/id="practiceIndex"/)
 assert.deepEqual(values(tray,/<button id="([^"]+)"/g),['prevWeapon','nextWeapon','practiceCharge','practiceHit','practiceSkill'])
 assert.match(tray,/id="practiceCharge" aria-pressed="false">Заряд/)
 for(const id of ['prevWeapon','nextWeapon'])assert.ok(tray.includes('id="'+id+'" aria-label='))
 assert.deepEqual(values(tray.split('id="practiceRank"')[1],/<option value="(\d+)"/g),Array.from({length:9},(_,i)=>String(i)))
 assert.doesNotMatch(tray,/data-(?:cmd|tab|panel)=/)
 const css=await readFile('src/ui.css','utf8')
 assert.match(css,/#showcase\.training :is\(#suitTitle,#lookBar,#tryTitle,#testGear\),#showcase\.fitting #testGear\{display:none\}/)
 assert.match(css,/#practiceTray\{[^}]*pointer-events:auto;overflow:auto/)
 assert.match(css,/#practiceTray :is\(button,select\)\{\s*min-height:44px;min-width:44px/)
 assert.doesNotMatch(css,/#showcase>div\{max-width:/)
})

test('У тренировки остаётся место для героя и отдельного выхода при горизонтальном и вертикальном экране',()=>{
 // CSS dimensions in the safe rectangle, without assuming the length of a weapon name.
 for(const [w,h,l,r,t,b] of [
   [280,568,8,8,10,14],[320,480,8,8,10,14],[375,667,8,8,10,14],[390,844,8,8,59,34],
   [375,342,8,8,10,14],[480,320,44,44,8,20],[568,320,44,44,8,20],[844,390,59,59,8,34],
   [1024,768,26,26,22,25],[1440,900,26,26,22,25]
 ]){
   const side=w>h&&h<=520,width=w-l-r,height=h-t-b
   const tray=side?Math.min(Math.max(204,Math.min(286,.39*w)),width-110):Math.min(720,width)
   const columns=side||w<=520?2:4
   const inner=tray-(columns===2?18:32)
   const label=w<=374||side?44:126
   const other=(inner-label-(columns-1)*7)/(columns-1)
   const selector=side||w<=374?inner:inner-88-3*(columns===2?5:8)
   const free=side?width-tray:height*(w<=374?.4:w<=520?.45:.5)
   const size=w+'×'+h
   assert.ok(free>= (side?110:46),size+' · выход')
   assert.ok(selector>=150,size+' · выбор оружия')
   assert.ok(other>=44,size+' · действие')
 }
})

test('У каждого собеседника своя ячейка портрета в окне диалога',async t=>{
 const {get,ui,openPage,frame}=await screenUI(t,'web')
 const cells=new Set()
 for(const [i,n] of npcs.entries()){
   ui.update({...frame,x:n.x,z:n.z},3)
   openPage('dialogue')
   const text=get('conversation').innerHTML
   assert.ok(text.includes('<h2>'+n.name+'</h2>'),n.name)
   const [,file,x,y]=text.match(/(folk\d+\.webp)\);background-position:(\d+)% (\d+)%/)
   assert.equal(Number(file.slice(4,-5))*15+y/50*5+x/25,i)
   cells.add(file+' '+x+' '+y)
   if(i%15===0){
     const webp=await readFile('assets/'+file)
     assert.equal(webp.toString('ascii',8,16),'WEBPVP8 ')
     assert.equal(webp.readUInt16LE(26),800)
     assert.equal(webp.readUInt16LE(28),480)
   }
 }
 assert.equal(cells.size,npcs.length)
})
