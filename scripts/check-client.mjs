import {build} from 'esbuild'
import {readFile} from 'node:fs/promises'
import {pathToFileURL} from 'node:url'
import {mkdtempSync,rmSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
// Run this isolated client in a child process. Timers, simulated browser APIs
// and the local sandbox disappear on exit, including when an assertion fails.
const dir=mkdtempSync(join(tmpdir(),'vale-client-'))
process.on('exit',()=>rmSync(dir,{recursive:true,force:true}))
const out=join(dir,'client.mjs')
import {localDB} from '../localdb.mjs'
import {play} from '../server.mjs'
import {devices} from '../shared/tide.mjs'
import {items,moves} from '../shared/rules.mjs'
import assert from 'node:assert/strict'
const code=(await readFile('src/main.ts','utf8')).replace("import {Engine} from '@babylonjs/core/Engines/engine'","import {NullEngine} from '@babylonjs/core/Engines/nullEngine'").replace(/const engine=new Engine\(view,.*/, 'const engine=new NullEngine()').replace('async function start(){','let probes=0;async function start(){').replaceAll('if(walkable(', 'if(++probes&&walkable(').replace('engine.runRenderLoop(frame)','return {updateHunt,aimed:()=>selected,moveHero,probeCount:()=>probes,speed:()=>v,spot:()=>[x,z,jump],drive:(dx,dz)=>{stickX=dx;stickY=dz},lamps,light:()=>lightIndex,atlas,meter,recordFrame,music,fx,label,drawHeading,speakers,mechanisms,trial:()=>practice,scenes:()=>engine.scenes.length,queued:()=>queue.map(q=>q.cmd.type),camera:()=>[angle,pitch,probeZoom,probeY],jumpSpeed:()=>vy,trail:()=>trailIndex,motion:()=>reduced,gesture:()=>[pressed.length,touches.size,zoom],inputs:()=>[stickX,stickY,held,economy()],engine,processFrame,move:(dx,dz)=>{x=dx;z=dz},frame,send,enqueue,openPanel,player,hero,cast,ui,s,getState:()=>state}').replace(/requestAnimationFrame\(\(\)=>setTimeout.*/,'export {start}')
await build({stdin:{loader:'ts',contents:code,resolveDir:process.cwd()+'/src'},platform:'node',bundle:true,format:'esm',outfile:out})
const elements=new Map()
const make=(tag='',id='')=>{
 const classes=new Set(),attributes=new Map()
 return {
  id,tagName:String(tag).toUpperCase(),value:'',textContent:'',style:{setProperty(){}},dataset:{},children:[],
  classList:{
   add(name){classes.add(name)},remove(name){classes.delete(name)},contains:name=>classes.has(name),
   toggle(name,value=!classes.has(name)){if(value)classes.add(name);else classes.delete(name);return value}
  },
  setPointerCapture(){},addEventListener(ev,cb){if(ev==='click')this[ev]=cb},
  appendChild(o){if(o.id)elements.set(o.id,o);this.children.push(o);return o},
  append(...nodes){this.children.push(...nodes)},replaceChildren(...nodes){this.children=nodes},
  get options(){return this.children},add(o){this.appendChild(o)},
  setAttribute(name,value){attributes.set(name,String(value))},getAttribute(name){return attributes.get(name)??null},
  focus(){document.activeElement=this},blur(){document.activeElement=document.body},
  matches(selectors){return selectors.split(',').includes(tag)},closest(){return null},
  querySelector(){return {setAttribute(){}}},querySelectorAll(){return []},
  getBoundingClientRect(){
    const width=Math.min(720,innerWidth-24),height=innerWidth<520?220:160
    const left=(innerWidth-width)/2,top=innerHeight-height-16
    return {width,height,left,top,right:left+width,bottom:top+height}
  },
  remove(){},showModal(){this.open=true},close(){this.open=false},getContext(){return new Proxy({},{get:()=>()=>{}})}
 }
}
global.HTMLSelectElement=class {static [Symbol.hasInstance](node){return node?.tagName==='SELECT'}}
global.HTMLInputElement=class {static [Symbol.hasInstance](node){return node?.tagName==='INPUT'}}
const html=await readFile('src/index.html','utf8')
for(const [,tag,id] of html.matchAll(/<([a-zA-Z0-9]+)\b[^>]*? id="([^"]+)"/g))elements.set(id,make(tag,id))
// Bind the actual panel sections. A no-op querySelectorAll hid bugs where
// two panes stayed open, or a stale expedition card survived navigation.
const sections=Array.from(html.matchAll(/<section id="([^"]+)" hidden>([\s\S]*?)<\/section>/g),([,id,body])=>{
 const el=elements.get(id),title=body.match(/<h2>([^<]+)<\/h2>/)?.[1]
 el.hidden=true
 el.querySelector=selector=>selector==='h2'&&title?{textContent:title}:null
 el.route=body.match(/<div id="(\w*Route|route)"><\/div>/)?.[1]
 return el
})
const panel=elements.get('panel')
panel.querySelectorAll=selector=>selector==='section'?sections:[]
global.document={body:make(),hidden:false,getElementById:id=>{if(id==='riftTime')return make();if(!elements.has(id))throw Error('Missing '+id);return elements.get(id)},querySelectorAll:()=>[],addEventListener(){},createElement:make,createTextNode:make}
global.location=new URL('https://unit-test/?r=valley')
global.matchMedia=q=>({matches:q==='(pointer:coarse)'&&!process.argv[2]})
global.window=global;global.innerWidth=process.argv[2]?1440:390;global.innerHeight=process.argv[2]?900:844;global.devicePixelRatio=2;const handlers={};global.addEventListener=(ev,cb)=>handlers[ev]=cb
let tm=100000;const sandbox=new Map(),db=localDB()
const sent=[]
global.fetch=async (url,args)=>{
 const {cmd}=JSON.parse(args.body)
 if(cmd)sent.push(cmd.type)
 return play(new Request('https://unit-test'+url,args),db,tm,sandbox)
}
const app=await import(pathToFileURL(out).href)
const unit=await app.start()
await unit.send()
for(let i=0;i<6;i++)unit.frame()
assert.equal(unit.getState().mobs.length,338)
{
 const idle=unit.probeCount(),pos=unit.spot()
 for(let j=0;j<600;j++)unit.moveHero(1/30)
 assert.equal(unit.probeCount(),idle)
 assert.deepEqual(unit.spot(),pos)
 unit.drive(0,1)
 unit.moveHero(.1)
 assert.equal(unit.probeCount()-idle,7)
 assert.ok(unit.spot()[1]>pos[1])
 unit.drive(0,0)
 for(let j=0;j<40;j++)unit.moveHero(1/30)
 assert.equal(unit.speed(),0)
 const after=unit.probeCount()
 unit.moveHero(.12)
 assert.equal(unit.probeCount(),after)
 // Pressing a rail should stop the runner, while diagonal input slides.
 unit.move(2.01,0)
 unit.drive(1,0);unit.moveHero(.12)
 assert.equal(unit.speed(),0)
 unit.drive(1,1);unit.moveHero(.12)
 assert.equal(unit.spot()[0],2.01);assert.ok(unit.spot()[1]>0)
 unit.drive(0,0)
 for(let j=0;j<40;j++)unit.moveHero(1/30)
 unit.move(pos[0],pos[1])
}
{
 const ruler=elements.get('ruler')
 assert.equal(ruler.children.length,innerWidth<=800?0:101)
 if(innerWidth>800){
   const ticks=[...ruler.children]
   for(const a of [-Math.PI,-Math.PI/2,0,Math.PI/2,Math.PI,3*Math.PI,Math.PI*2]){
     unit.drawHeading(a)
     const dx=parseFloat(ruler.style.transform.slice(11))
     const at=ticks.find(tick=>Math.abs(parseFloat(tick.style.left)+dx)<1e-4)
     assert.equal(at.textContent,['С','В','Ю','З'][(Math.round(a/(Math.PI/2))+8)%4])
     assert.equal(ruler.children.length,101)
   }
 }
 const tag=make()
 unit.label(tag,'Воин',1,23,'enemy')
 const [title,bar]=tag.children
 // 1/23 and 12/3 used to have the same concatenated cache key.
 unit.label(tag,'Воин',12,3,'enemy')
 assert.equal(bar.style.width,'100%')
 unit.label(tag,'Воин · 9 HP',9,18,'enemy selected')
 assert.equal(tag.children.length,2)
 assert.equal(tag.children[1],bar)
 assert.equal(bar.style.width,'50%')
 assert.equal(title.textContent,'Воин · 9 HP')
 assert.equal(tag.className,'tag enemy selected')
}
assert.equal(sections.length,48)
for(const section of sections){
 const {id,route}=section
 if(route)elements.get(route).innerHTML=''
 panel.scrollTop=555
 unit.openPanel(id);unit.frame()
 assert.ok(panel.open,id)
 assert.deepEqual(sections.filter(el=>!el.hidden).map(el=>el.id),[id])
 assert.equal(panel.scrollTop,0,id)
 assert.equal(elements.get('back').hidden,id==='menu',id)
 assert.equal(panel.getAttribute('aria-label'),section.querySelector('h2')?.textContent||'Игровое меню',id)
 if(route){
   const content=elements.get(route).innerHTML
   assert.ok(content.length>120,id+' пустой маршрут')
   assert.doesNotMatch(content,/undefined|NaN|\[object Object\]/,id)
   for(const [,next] of content.matchAll(/data-tab="([^"]+)"/g))assert.ok(sections.some(el=>el.id===next),id+' → '+next)
 }
}
console.log('Проверены все разделы',sections.length,innerWidth)
panel.close()

const pause=async()=>{await new Promise(r=>setTimeout(r,70));unit.frame();await new Promise(r=>setTimeout(r,85))}
const get=id=>elements.get(id)
// A tap on a live PvE card must never spend a skill, target another
// player, or resurrect an enemy removed by the next snapshot.
{
 const f=unit.getState(),[a,b]=f.mobs,now=f.now
 const enemy={...a,x:f.x+1,z:f.z,ax:f.x,az:f.z,hp:8,wind:now+1050,focus:f.id,radius:2}
 const next={...b,x:f.x+2,z:f.z,hp:11,wind:0,focus:''}
 const test={...f,mobs:[enemy,next,...f.mobs.slice(2)],events:[]}
 const card=get('huntMark')
 card.hidden=true
 unit.move(f.x,f.z);unit.processFrame(test)
 unit.updateHunt(now)
 if(process.argv[2])assert.ok(card.hidden)
 else{
   assert.equal(card.hidden,false)
   assert.ok(card.classList.contains('danger'))
   assert.equal(get('huntTime').textContent,'1,1 с')
   const before=unit.queued(),yaw=unit.camera()[0]
   const mode=get('battleView')
   mode.value='free';mode.onchange()
   card.onclick()
   assert.equal(unit.aimed(),next.id)
   assert.deepEqual(unit.queued(),before)
   assert.match(get('huntTime').textContent,/ м$/)
   assert.ok(!card.classList.contains('danger'))
   unit.frame()
   assert.equal(unit.camera()[0],yaw)
   mode.value='assist';mode.onchange()
   unit.frame()
   const turn=unit.camera()[0]-yaw
   assert.ok(Math.abs(turn)>0&&Math.abs(turn)<.13,'Плавная смена цели')
   assert.deepEqual(unit.queued(),before)
   unit.processFrame({...test,duel:'other'})
   assert.ok(card.hidden)
   card.onclick()
   assert.equal(unit.aimed(),next.id)
   unit.processFrame({...test,hp:0,dead:now+2000})
   assert.ok(card.hidden)
   unit.processFrame({...test,mobs:[{...enemy,hp:0,focus:''},{...next,hp:0},...f.mobs.slice(2)]})
   assert.ok(card.hidden)
 }
 unit.processFrame(f)
}
// Independent pointer IDs must survive simultaneous movement, attack
// and system cancellation with the joystick on either side of the screen.
for(const size of ['large','xl','normal']){
 get('touchSize').value=size;get('touchSize').onchange()
 assert.equal(document.body.dataset.touchSize,size)
}
for(const mode of ['reduce','full','auto']){
 get('motionMode').value=mode;get('motionMode').onchange()
 assert.equal(unit.motion(),mode==='reduce')
}
// The diagnostic loop closes the menu, ignores menu frames and can be
// repeated at a second quality setting without combining both samples.
unit.openPanel('options');get('measureRun').onclick()
assert.ok(!get('panel').open&&unit.meter.active)
unit.recordFrame(2)
unit.openPanel('options');unit.frame()
assert.equal(unit.meter.remaining,12)
assert.match(get('runReport').textContent,/Осталось 12 с/)
get('panel').close()
unit.recordFrame(4)
for(let i=0;i<362;i++)unit.recordFrame(1/30)
assert.match(get('runReport').textContent,/30 FPS · 95% кадров до 34 мс/)
unit.openPanel('options');get('measureRun').onclick()
unit.openPanel('options');get('quality').onchange()
assert.equal(unit.meter.active,false)
get('measureRun').onclick()
for(let i=0;i<723;i++)unit.recordFrame(1/60)
assert.match(get('runReport').textContent,/60 FPS .*Прошлый замер .*30 FPS/)
unit.openPanel('atlas')
assert.match(get('gemList').textContent,/Кристаллы 0 \/ 5/)
assert.equal(get('mapView').width,process.argv[2]?1460:730)
let paints=0
const map=get('mapView'),context=map.getContext
map.getContext=()=>{paints++;return context()}
for(let i=0;i<5;i++)unit.atlas(true)
assert.equal(paints,0)
get('mapZoom').onclick()
assert.equal(paints,1)
get('mapZoom').onclick()
unit.move(.1,-16);unit.atlas(true)
assert.equal(paints,3)
unit.move(0,-16)
map.getContext=context
assert.match(get('bridgeTrail').textContent,/0 \/ 6/)
get('bridgeTrail').onclick()
assert.equal(unit.light(),0)
unit.openPanel('atlas')
assert.equal(get('bridgeTrail').getAttribute('aria-pressed'),'true')
get('gemTrail').onclick();assert.equal(unit.trail(),0);assert.equal(unit.light(),-1)
unit.move(38,12)
unit.openPanel('atlas')
assert.equal(get('gemTrail').disabled,false)
get('gemTrail').onclick();assert.equal(unit.trail(),-1)
unit.openPanel('atlas')
assert.equal(get('gemTrail').disabled,true)
get('panel').close()
unit.move(0,-16)
const key=(code,target,shiftKey=false)=>{
 let consumed=false
 handlers.keydown({code,target,shiftKey,preventDefault(){consumed=true}})
 return consumed
}
// Use the real input handlers and the real training scene. The temporary
// loadout is deliberately different from both the owner and the trial pick.
{
 const original=unit.getState(),snapshot=structuredClone(original)
 const equipped=snapshot.profile.weapon
 snapshot.profile.forge[equipped]=3
 unit.processFrame(snapshot)
 const before=structuredClone(snapshot.profile),baseline=unit.scenes(),network=sent.length
 const weapons=items.flatMap((item,i)=>moves[item.kind]?[i]:[])
 const chooser=get('practiceName'),rank=get('practiceRank'),charge=get('practiceCharge')
 const opened=()=>{
   const trial=unit.trial()
   assert.ok(trial&&get('showcase').classList.contains('training'))
   assert.equal(get('practiceTray').hidden,false)
   assert.equal(get('panel').open,false)
   assert.equal(unit.scenes(),baseline+1)
   assert.equal(trial.weapon,equipped)
   assert.equal(trial.rank,3)
   assert.equal(trial.charged,false)
   assert.equal(+rank.value,3)
   assert.equal(+chooser.value,equipped)
   assert.equal(document.activeElement,get('practiceHit'))
   assert.deepEqual(chooser.options.map(opt=>+opt.value),weapons)
   assert.ok(chooser.options.every(opt=>opt.textContent===items[+opt.value].name))
   assert.equal(charge.getAttribute('aria-pressed'),'false')
   return trial
 }
 const closed=trial=>{
   assert.equal(unit.trial(),undefined)
   assert.equal(get('practiceTray').hidden,true)
   assert.ok(trial.scene.isDisposed)
   assert.equal(unit.scenes(),baseline)
   assert.deepEqual(unit.getState().profile,before)
   assert.deepEqual(unit.queued(),[])
   assert.deepEqual(sent.slice(network),[])
 }

 unit.openPanel('forge')
 get('tryWeapon').onclick()
 const trial=opened()
 unit.frame()
 // The camera must reserve height for the bottom tray and width for a
 // side tray. An orientation change must not recreate the preview scene.
 const tray=get('practiceTray'),bounds=tray.getBoundingClientRect
 const resize=trial.resize,fit=[]
 trial.resize=function(...args){fit.push(args);resize.apply(this,args)}
 const width=innerWidth,height=innerHeight
 global.innerWidth=844;global.innerHeight=390
 tray.getBoundingClientRect=()=>({left:499,top:45,width:286,height:300})
 handlers.resize()
 global.innerWidth=width;global.innerHeight=height
 tray.getBoundingClientRect=bounds
 handlers.resize()
 assert.deepEqual(fit,[[844,390,499,390],[width,height,width,bounds().top]])
 assert.equal(unit.trial(),trial)
 assert.equal(unit.scenes(),baseline+1)
 const initialStats=get('practiceStats').textContent
 // Observe only accepted swings. Call through to the animated model, then
 // advance the local scene past its cooldown without advancing world time.
 const strike=trial.strike,swings=[]
 trial.strike=function(...args){
   const accepted=strike.apply(this,args)
   if(accepted)swings.push(args[0])
   return accepted
 }
 assert.equal(key('ArrowRight',chooser),false)
 assert.equal(key('ArrowLeft',rank),false)
 key('KeyF',chooser)
 assert.deepEqual(swings,[])
 assert.equal(trial.weapon,equipped)
 rank.value='8';rank.onchange()
 assert.notEqual(get('practiceStats').textContent,initialStats)
 assert.equal(trial.rank,8)
 charge.onclick()
 assert.equal(trial.charged,true)
 assert.equal(charge.getAttribute('aria-pressed'),'true')
 get('practiceHit').onclick()
 trial.render(2,false)
 get('practiceSkill').onclick()
 assert.deepEqual(swings,[false,true])
 get('nextWeapon').onclick()
 assert.notEqual(trial.weapon,equipped)
 assert.equal(trial.rank,8)
 get('prevWeapon').onclick()
 assert.equal(trial.weapon,equipped)
 const last=weapons.at(-1)
 chooser.value=String(last);chooser.onchange()
 assert.equal(trial.weapon,last)
 assert.equal(get('practiceIndex').textContent,weapons.length+' / '+weapons.length)
 assert.ok(get('practiceStats').textContent.includes(moves[items[last].kind].name))
 assert.equal(trial.rank,8)
 key('ArrowLeft',document.body)
 assert.notEqual(trial.weapon,last)
 key('ArrowRight',document.body)
 assert.equal(trial.weapon,last)
 key('KeyF',document.body)
 trial.render(2,false)
 key('KeyE',document.body)
 assert.deepEqual(swings,[false,true,false,true])
 assert.deepEqual(unit.getState().profile,before)
 assert.deepEqual(unit.queued(),[])
 key('Escape',document.body)
 closed(trial)

 unit.openPanel('bag');get('inspect').onclick()
 assert.equal(unit.trial(),undefined)
 get('testGear').onclick()
 const again=opened()
 assert.notEqual(again,trial)
 get('endInspect').onclick()
 closed(again)
 unit.openPanel('forge');get('tryWeapon').onclick()
 const interrupted=opened()
 unit.processFrame({...snapshot,hp:snapshot.hp-1})
 closed(interrupted)
 unit.processFrame(original)
 console.log('Пробный удар · OK',innerWidth)
}

for(const code of ['Space','Enter','Tab'])assert.equal(key(code,{matches:()=>true}),false)
assert.equal(key('Tab',document.body,true),false)
assert.equal(key('Tab',document.body),true)
assert.equal(unit.jumpSpeed(),0)
get('leap').onclick({detail:1})
assert.equal(unit.jumpSpeed(),0)
get('leap').onclick({detail:0})
assert.ok(unit.jumpSpeed()>0)
const stick=get('stick'),attack=get('attack')
const touch=(pointerId,clientX,clientY)=>({button:0,pointerId,clientX,clientY,preventDefault(){}})
const view=get('view')
for(const [setting,speed] of [['slow',.62],['fast',1.5],['normal',1]]){
 get('lookSpeed').value=setting;get('lookSpeed').onchange()
 const start=unit.camera()[0]
 view.onpointerdown(touch(9,100,100))
 view.onpointermove(touch(9,120,100))
 const displacement=unit.camera()[0]-start
 assert.ok(Math.abs(displacement-20*speed*(process.argv[2]?.0045:.007))<1e-6)
 view.onpointermove(touch(9,100,100));view.onpointercancel(touch(9,100,100))
}
view.onpointerdown(touch(4,100,100))
view.onpointermove(touch(4,160,100))
view.onpointermove(touch(4,100,100))
assert.equal(unit.gesture()[0],0)
const initialZoom=unit.gesture()[2]
view.onpointerdown(touch(5,220,100))
view.onpointerdown(touch(6,250,100))
assert.equal(unit.gesture()[1],2)
view.onpointermove(touch(5,262,100))
assert.ok(unit.gesture()[2]<initialZoom)
view.onpointercancel(touch(4,100,100));view.onlostpointercapture(touch(5,262,100))
assert.deepEqual(unit.gesture().slice(0,2),[0,0])
for(const mirrored of [true,false]){
 get('leftHand').onclick()
 assert.equal(get('leftHand').textContent,mirrored?'Вкл.':'Выкл.')
 const left=mirrored?innerWidth-145:25
 stick.getBoundingClientRect=()=>({left,top:650,width:120,height:120})
 const p=touch(31,left+62,710),q=touch(32,left+10,710)
 stick.onpointerdown(p)
 assert.equal(Math.hypot(...unit.inputs().slice(0,2)),0)
 stick.onpointermove(touch(31,left+60,658))
 stick.onpointerdown(q)
 stick.onlostpointercapture(q)
 attack.onpointerdown(q)
 attack.onpointercancel(p)
 assert.deepEqual(unit.inputs().slice(0,3),[0,1,true])
 stick.onpointercancel(p)
 assert.deepEqual(unit.inputs().slice(0,3),[0,0,true])
 attack.onlostpointercapture(q)
 assert.equal(unit.inputs()[2],false)
}
for(const v of ['low','high','auto']){
 get('combatDetail').value=v;get('combatDetail').onchange()
 assert.equal(unit.inputs()[3],v==='low'||v==='auto'&&!process.argv[2])
}
for(const value of ['30','45','60','auto']){get('frameLimit').value=value;get('frameLimit').onchange();assert.equal(unit.engine.maxFPS,value==='auto'?undefined:+value)}
const command=async(type,arg=0)=>{
 tm+=180
 get('panel').click({target:{closest:()=>({dataset:{cmd:type,arg:String(arg)}})}})
 await pause();await pause()
}
const advance=async (x,z,dt=1000)=>{
 tm+=dt
 unit.move(x,z)
 await unit.send();await pause()
 const f=unit.getState()
 assert.ok(Math.hypot(f.x-x,f.z-z)<.1,'Position '+f.x+' '+f.z+' expected '+x+' '+z)
}
const talk=async(cmd,arg)=>{
 if(process.argv[2])handlers.keydown({code:'KeyT'})
 else get('talk').onclick()
 assert.match(get('conversation').innerHTML,new RegExp(cmd))
 await command(cmd,arg)
}


unit.openPanel('support')
get('panel').click({target:{closest:()=>({dataset:{preview:'pause'}})}})
assert.equal(get('adTest').open,true)
assert.equal(get('adMute').hidden,true)
get('adClose').onclick()
get('panel').close()
for(const [v,k] of [['weapon','special'],['spell','cast'],['potion','heal']]){get('thumbLayout').value=v;get('thumbLayout').onchange();assert.equal(get(k).dataset.slot,'special')}
unit.openPanel('school')
assert.match(get('lessons').innerHTML,/Шаровая молния/)
await command('path',64)
assert.equal(unit.getState().profile.weapon,202)
unit.openPanel('zephyr')
assert.match(get('zephyrRoute').innerHTML,/Воздушная почта/)
await command('sail',180)
assert.equal(unit.getState().x,346)
await talk('contract',180)
console.log('accept',unit.getState().message,unit.getState().x,unit.getState().z,unit.getState().profile.tide.active)
assert.equal(unit.getState().profile.tide.active,180)
unit.openPanel('atlas')
assert.equal(get('gemTrail').disabled,true)
unit.openPanel('support')
get('tryStyle').onclick()
assert.equal(get('tryName').textContent,'Хвост кометы')
get('nextLook').onclick()
assert.equal(get('tryName').textContent,'Перо Вейра')
get('endInspect').onclick()
unit.openPanel('support')
await command('simulateProduct',33)
assert.ok(unit.getState().sandbox.comet)
unit.openPanel('forge')
await command('comet')
assert.ok(unit.getState().profile.comet)
get('panel').close()
unit.openPanel('support')
await command('simulateRefund',33)
assert.ok(!unit.getState().profile.comet)
assert.ok(unit.getState().sandbox.history[0].refund)
get('panel').close()
await advance(338,15,2200)
const packet=unit.getState()
const kern={...packet.mobs[337],focus:packet.id,wind:packet.now+3500,radius:50,inner:0,ax:346,az:37}
packet.mobs[337]=kern
packet.x=346;packet.z=34
unit.processFrame(packet)
unit.move(346,34);unit.frame()
assert.match(get('eclipseText').textContent,/Лечение/)
packet.x=341;packet.z=33;unit.move(341,33);unit.processFrame(packet);unit.frame()
assert.match(get('eclipseText').textContent,/На маяке/)
get('motionMode').value='reduce';get('motionMode').onchange()
unit.frame()
const camera=unit.camera()
unit.processFrame({...packet,hp:0,dead:packet.now+2000})
unit.frame()
assert.deepEqual(unit.camera().slice(0,3),camera.slice(0,3))
assert.ok(Math.abs(unit.camera()[3]-camera[3])<.9)
unit.processFrame({...packet,hp:1,dead:0,events:[{num:packet.ordinal+1,t:packet.now,type:'revive',target:packet.id}]})
unit.frame()
assert.deepEqual(unit.camera().slice(0,3),camera.slice(0,3))
// Deliver actual client events in the same snapshot. A later damage
// tick from the same player must not inherit the previous projectile.
const sparks=[],impacts=[]
unit.music.mob=(_kind,_vol,phase,delay)=>impacts.push([phase,delay])
unit.fx.burst=(_where,delay)=>sparks.push(delay)
const contact={source:packet.id,target:kern.id,t:packet.now-1,points:9}
const weapon=items.findIndex(i=>i.kind==='boomerang')
const events=['swing','hit','fall','hit'].map((type,i)=>({...contact,type,weapon,num:packet.ordinal+i+2,t:contact.t+(i===3?1:0)}))
unit.processFrame({...packet,events,ordinal:events.at(-1).num})
assert.deepEqual(impacts,[['hit',.32],['fall',.32],['hit',.104]])
assert.deepEqual(sparks,[.32,.104])
// Siblings in a quest share an ID but have distinct coordinates. Only
// accepted events may trigger an effect. Observers do not gain quest credit.
const seen=[],heard=[]
unit.mechanisms.trigger=i=>seen.push(i)
unit.music.spatial=(_x,_z,_angle,run)=>run()
unit.music.device=(q,x,z,volume)=>heard.push(volume)
const near=devices.length-1,station=devices[near]
unit.move(station.x,station.z)
const operate=(d,source,num)=>({type:'device',source,index:d.quest,x:d.x,z:d.z,num:packet.ordinal+num,t:packet.now})
const seq=[operate(station,packet.id,10),operate(devices[0],'far',11),operate({...station,z:0},packet.id,12),
 operate(devices[near-1],'someone',13)]
const frame={...packet,x:station.x,z:station.z,events:seq,ordinal:seq.at(-1).num}
unit.processFrame(frame);unit.processFrame(frame)
assert.deepEqual(seen,[near,near-1])
assert.deepEqual(heard,[1,.4])
// Local and witnessed activations share a pulse, never a save bit.
const pulses=[],chimes=[]
unit.lamps.trigger=(id,t,rank)=>pulses.push([id,rank])
unit.music.lantern=(id,dx,dz,angle,rank,finale)=>chimes.push([id,rank,finale])
unit.move(0,-6.5)
const event=(index,n,source,points)=>({type:'lantern',index,num:frame.ordinal+n,source,target:source,points,forge:5,t:frame.now})
const lamps={...frame,profile:{...frame.profile,lanterns:1},x:0,z:-6.5,ordinal:frame.ordinal+3,
 events:[event(0,1,packet.id,1),event(1,2,'guest',6),event(4,3,'distant',1)]}
unit.processFrame(lamps);unit.processFrame(lamps)
assert.deepEqual(pulses,[[0,5],[1,5]])
assert.deepEqual(chimes,[[0,5,false],[1,5,true]])
unit.openPanel('journal')
assert.match(get('bridgeTask').textContent,/1 \/ 6/)
get('bridgeTask').onclick()
assert.equal(unit.light(),1)
unit.processFrame({...lamps,events:[],profile:{...lamps.profile,lanterns:63}})
unit.openPanel('atlas')
assert.equal(unit.light(),-1);assert.equal(get('bridgeTrail').disabled,true)
assert.match(get('bridgeTrail').textContent,/Награда получена/)
console.log('Керн · OK',innerWidth)
process.exit(0)
