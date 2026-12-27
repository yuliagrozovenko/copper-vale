import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {build,transform} from 'esbuild'
import {createRealm,simulate} from '../battle.mjs'
import {contracts} from '../shared/tide.mjs'
import {classes} from '../shared/rules.mjs'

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
   assert.ok(direct.includes('routes')&&direct.includes('zephyr'),source)
 }
 assert.match(sections.get('support'),/<h2>Награды<\/h2>/)
 assert.match(sections.get('menu'),/data-panel="support"[^<]*<svg>.*Награды/)
})

test('На телефоне доступны выбор кнопки навыка, ведущей руки и яркости ударов',async()=>{
 const options=sections.get('options')
 const choices=id=>values(options.split('id="'+id+'"')[1].split('</select>')[0],/<option value="([^"]+)"/g)
 assert.deepEqual(choices('thumbLayout'),['weapon','spell','potion'])
 assert.deepEqual(choices('combatDetail'),['auto','low','high'])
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
   style:{},dataset:{},classList:{toggle(){}},querySelector:()=>({setAttribute(){}}),
   addEventListener(event,handler){this['on'+event]=handler},
   setAttribute(key,value){this[key]=value},
   replaceChildren(){this.textContent=''},appendChild(node){nodes.set(node.id,node)}
 })
 for(const id of ids(html))nodes.set(id,stub())
 const get=id=>{assert.ok(nodes.has(id),'Не найден элемент '+id);return nodes.get(id)}
 const filters=values(sections.get('school'),/data-range="([^"]+)"/g).map(range=>({...stub(),dataset:{range}}))
 get('classCount').parentElement={querySelectorAll:()=>filters}
 global.document={getElementById:get,createElement:stub}
 global.location={pathname:'/world/',search:'?r=valley'}
 global.window={valeSolo:{request(){assert.fail('Запрос к серверу в тесте экранов')}}}
 t.after(()=>{delete global.document;delete global.location;delete global.window})
 const {outputFiles}=await build({
   stdin:{contents:"export {gameUI} from './src/interface';export {routePage} from './src/voyage'",resolveDir:process.cwd()},
   platform:'node',bundle:true,format:'esm',write:false,
   define:{__XSENPLAY__:String(edition==='xsenplay'),__SOLO__:String(edition==='solo')}
 })
 const {gameUI,routePage}=await import('data:text/javascript;base64,'+Buffer.from(outputFiles[0].contents).toString('base64'))
 const panel=get('panel')
 panel.open=true
 panel.close=()=>{panel.open=false;panel.onclose()}
 const opened=[],commands=[]
 const ui=gameUI((...command)=>commands.push(command),id=>opened.push(id),()=>assert.fail('Пробный показ'))
 const frame=simulate(createRealm(),'hero',{x:0,z:-16,c:1,n:3,v:0,j:0,a:0},null,50000)
 ui.update(frame,3)
 return {get,ui,panel,opened,commands,routePage,frame,filters}
}

test('Переходы по вкладкам, возврат из каждого раздела, все задания и соответствующие награды',async t=>{
 const {get,ui,panel,opened,commands,routePage}=await screenUI(t,'web')
 const pages=new Set(contracts.map((_,i)=>routePage(i)))
 assert.equal(pages.size*6,contracts.length)
 const cards=links(sections.get('routes'))
 assert.equal(new Set(cards).size,cards.length)
 assert.deepEqual(new Set(cards),new Set([...pages,'dawn','rift','aurora']))
 for(const [id,body] of sections){
   ui.show(id)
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
