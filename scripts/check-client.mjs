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
import {items} from '../shared/rules.mjs'
import assert from 'node:assert/strict'
const code=(await readFile('src/main.ts','utf8')).replace("import {Engine} from '@babylonjs/core/Engines/engine'","import {NullEngine} from '@babylonjs/core/Engines/nullEngine'").replace(/const engine=new Engine\(view,.*/, 'const engine=new NullEngine()').replace('engine.runRenderLoop(frame)','return {atlas,meter,recordFrame,music,fx,mechanisms,camera:()=>[angle,pitch,probeZoom,probeY],jumpSpeed:()=>vy,trail:()=>trailIndex,motion:()=>reduced,gesture:()=>[pressed.length,touches.size,zoom],inputs:()=>[stickX,stickY,held,economy()],engine,processFrame,move:(dx,dz)=>{x=dx;z=dz},frame,send,enqueue,openPanel,player,hero,cast,ui,s,getState:()=>state}').replace(/requestAnimationFrame\(\(\)=>setTimeout.*/,'export {start}')
await build({stdin:{loader:'ts',contents:code,resolveDir:process.cwd()+'/src'},platform:'node',bundle:true,format:'esm',outfile:out})
const elements=new Map()
const make=()=>({
  value:'',textContent:'',style:{setProperty(){}},dataset:{},children:[],classList:{add(){},remove(){},toggle(){}},setPointerCapture(){},addEventListener(ev,cb){if(ev==='click')this[ev]=cb},appendChild(o){elements.set(o.id,o);this.children.push(o)},append(){},querySelector(){return {setAttribute(){}}},querySelectorAll(){return []},setAttribute(){},remove(){},showModal(){this.open=true},close(){this.open=false},replaceChildren(){},getContext(){return new Proxy({},{get:()=>()=>{}})}
})
const html=await readFile('src/index.html','utf8')
for(let [,id] of html.matchAll(/ id="([^"]+)"/g))elements.set(id,make())
global.document={body:make(),hidden:false,getElementById:id=>{if(id==='riftTime')return make();if(!elements.has(id))throw Error('Missing '+id);return elements.get(id)},querySelectorAll:()=>[],addEventListener(){},createElement:make,createTextNode:make}
global.location=new URL('https://unit-test/?r=valley')
global.matchMedia=q=>({matches:q==='(pointer:coarse)'&&!process.argv[2]})
global.window=global;global.innerWidth=process.argv[2]?1440:390;global.innerHeight=process.argv[2]?900:844;global.devicePixelRatio=2;const handlers={};global.addEventListener=(ev,cb)=>handlers[ev]=cb
let tm=100000;const sandbox=new Map(),db=localDB()
global.fetch=async (url,args)=>play(new Request('https://unit-test'+url,args),db,tm,sandbox)
const app=await import(pathToFileURL(out).href)
const unit=await app.start()
await unit.send()
for(let i=0;i<6;i++)unit.frame()
assert.equal(unit.getState().mobs.length,338)
for(let id of ['menu','journal','chat','school','forge','bag','friends','options','account','atlas','market','dialogue','dawn','tide','support']){
 unit.openPanel(id);unit.frame()
}
elements.get('panel').close()

const pause=async()=>{await new Promise(r=>setTimeout(r,70));unit.frame();await new Promise(r=>setTimeout(r,85))}
const get=id=>elements.get(id)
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
get('gemTrail').onclick();assert.equal(unit.trail(),0)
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
console.log('Керн · OK',innerWidth)
process.exit(0)
