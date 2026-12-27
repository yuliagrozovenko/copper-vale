import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {setImmediate} from 'node:timers/promises'
import {build} from 'esbuild'
import {classes,foes,forgeLevels,gems,items,moves,npcs,regionAt} from '../shared/rules.mjs'
import {dials,lenses} from '../shared/dawn.mjs'
import {devices} from '../shared/tide.mjs'

await mkdir('.dev',{recursive:true})
await build({
 stdin:{contents:"export * from './src/sound'; export * from './src/foley'",resolveDir:process.cwd()},
 platform:'node',bundle:true,format:'esm',outfile:'.dev/test-foley.mjs'
})
const audio=await import('../.dev/test-foley.mjs')
const materials='grass wood stone snow sand water steel cloth glass wind surf embers'.split(' ')
function layers(action,...args){
 const events=[]
 audio[action]((clip,delay,level,rate,priority)=>{
   assert.ok(materials.includes(clip)||Number.isInteger(clip)&&clip>=0&&clip<=10)
   assert.ok(delay>=0&&delay<1)
   assert.ok(level>0&&level<=1)
   assert.ok(rate>=.45&&rate<=2.5)
   assert.ok(priority>=0&&priority<=3)
   events.push([clip,delay,level,rate,priority])
 },...args)
 return events
}
function distinct(values){
 assert.ok(values.every(v=>v.length>0&&v.length<=3))
 assert.equal(new Set(values.map(v=>JSON.stringify(v))).size,values.length)
}

test('Всё оружие и умения имеют звуковой профиль, закалка влияет на контакт',()=>{
 const weapons=items.map((_,i)=>i).filter(i=>items[i].kind in moves)
 distinct(weapons.map(id=>layers('strike',id,false,.73)))
 for(const id of weapons){
   distinct([layers('strike',id,false,.73),layers('strike',id,true,.73),layers('strike',id,false,.73,0,true)])
   distinct(Array.from({length:forgeLevels.length+1},(_,n)=>layers('strike',id,false,.73,n)))
   assert.ok(layers('strike',id,false,.73)[0][4]>layers('strike',id,false,.33)[0][4])
 }
 distinct(classes.map((path,i)=>layers('cast',i,path.weapon,.73)))
 assert.deepEqual(layers('strike',-1,false,.73),[])
})
test('У каждого NPC, устройства и врага есть профиль. Замах, удар, ранение и гибель звучат по-разному',()=>{
 distinct(npcs.map((_,i)=>layers('npc',i)))
 distinct(devices.map(d=>layers('device',d.quest,d.x,d.z)))
 distinct(foes.map((_,i)=>layers('mob',i,.73)))
 foes.forEach((_,i)=>distinct(['slam','wind','hit','fury','fall'].map(phase=>layers('mob',i,.73,phase))))
 distinct(gems.map((_,i)=>layers('cue','gem',i)))
 distinct([...lenses.map((_,i)=>layers('cue','lens',i)),...dials.map((_,i)=>layers('cue','light',i))])
 distinct('gem loot forge equip portal open back quest sell potion buy revive'.split(' ').map(key=>layers('cue',key)))
 assert.deepEqual(layers('cue','missing'),[])
})
test('Шумовые слои укладываются в один мегабайт, имеют плавные края и запас до перегрузки',()=>{
 let bytes=0
 for(const kind of materials){
   const pcm=audio.texture(kind)
   bytes+=pcm.byteLength
   assert.equal(Math.abs(pcm[0]),0)
   assert.ok(Math.abs(pcm.at(-1))<.0001)
   const rms=Math.sqrt(pcm.reduce((s,n)=>s+n*n,0)/pcm.length)
   assert.ok(rms>.04&&rms<.15)
   assert.ok(pcm.every(v=>Math.abs(v)<.69))
 }
 assert.ok(bytes<1024*1024)
})
test('Ходьба различает грунт, паузу, телепорт и приземление. В экономном режиме нет фоновых шумов',()=>{
 for(const [region,material] of [['Южный луг','grass'],['Причал аэростатов','wood'],['Торговая площадь','stone'],
   ['Деревня первых снегов','snow'],['Оазис шафрана','sand'],['Лисий брод','water']]){
   const npc=npcs.find(n=>regionAt(n.x,n.z)===region)
   assert.equal(audio.surface(npc.x,npc.z),material)
 }
 const events=[],walk=audio.walker((...args)=>events.push(args))
 for(let i=0;i<70;i++)walk(0,-16,0,.1,true)
 walk(0,0,0,.1,true)
 walk(1,0,0,0,true)
 assert.equal(events.length,0)
 for(let i=1;i<=10;i++)walk(1,i*.4,0,.1,true)
 assert.equal(events.length,3)
 assert.equal(events[0][0],'wood')
 assert.notEqual(events[0][3],events[1][3])
 walk(1,4.2,.3,.1,true)
 walk(1,4.4,.15,.1,true)
 assert.equal(events.length,3)
 walk(1,4.6,0,.1,true)
 walk(1,4.6,0,.1,true)
 assert.equal(events.length,4)
 assert.ok(events[3][2]>events[1][2])
 for(let i=0;i<25;i++)walk(1,4.6,0,.1)
 assert.equal(events.length,5)
 assert.equal(events.at(-1)[0],'wind')
})

// Simulate the Web Audio lifecycle without a sound card, network or browser.
function setup(t,values={},mobile=false){
 const listeners=new Map(),storage=new Map(Object.entries(values)),requests=[],knobs={},sources=[],contexts=[]
 const add=(name,cb)=>listeners.set(name,cb)
 const remove=name=>listeners.delete(name)
 const fire=(name,event={})=>listeners.get(name)?.(event)
 const param=()=>({value:0,setTargetAtTime(v){this.value=v},setValueAtTime(v){this.value=v},linearRampToValueAtTime(v){this.value=v}})
 const node=()=>({connect(next){this.next=next},disconnect(){this.next=null}})
 class AudioContext{
   constructor(){contexts.push(this)}
   currentTime=0
   destination={}
   state='suspended'
   async resume(){this.state='running'}
   async suspend(){this.state='suspended'}
   async close(){this.state='closed'}
   async decodeAudioData(){return {duration:19.8}}
   createGain(){return {...node(),gain:param()}}
   createDynamicsCompressor(){return {...node(),threshold:param(),knee:param(),ratio:param(),attack:param(),release:param()}}
   createBuffer(_,size,rate){return {duration:size/rate,getChannelData:()=>new Float32Array(size)}}
   createBufferSource(){
     const source={...node(),playbackRate:param(),start(...args){this.schedule=args},stop(){this.stopped=true}}
     sources.push(source)
     return source
   }
 }
 const doc={hidden:false,getElementById:id=>knobs[id]={id},addEventListener:add,removeEventListener:remove}
 const globals={
   window:{AudioContext,matchMedia:()=>({matches:mobile})},AudioContext,document:doc,
   addEventListener:add,removeEventListener:remove,
   localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)},
   fetch:async url=>{requests.push(url);return {ok:true,arrayBuffer:async()=>new ArrayBuffer(16)}}
 }
 for(const [key,value] of Object.entries(globals)){
   const old=Object.getOwnPropertyDescriptor(globalThis,key)
   t.after(()=>old?Object.defineProperty(globalThis,key,old):delete globalThis[key])
   globalThis[key]=value
 }
 const music=audio.sound()
 const active=()=>sources.filter(s=>!s.loop&&!s.stopped)
 return {music,doc,fire,knobs,storage,contexts,requests,sources,active,listeners}
}
test('Микшер запускается по жесту, не дублирует дорожки и останавливает отложенные удары на паузе',async t=>{
 const {music,doc,fire,contexts,requests,sources,active,listeners}=setup(t)
 assert.equal(contexts.length,0)
 fire('pointerdown');fire('keydown')
 await setImmediate()
 assert.deepEqual(requests,['/fx03.mp3','/music03.mp3'])
 assert.equal(sources.filter(s=>s.loop).length,1)
 music.play(3,.1);music.play(3,.1)
 assert.equal(active().length,1)
 assert.deepEqual(active()[0].schedule,[.1,5.4,.25])
 const first=active()[0]
 first.onended()
 assert.equal(first.next,null)
 music.play(4,.25)
 music.pause(true,'platform');music.pause(true);music.pause(false)
 assert.equal(active().length,0)
 doc.hidden=true;fire('visibilitychange')
 music.pause(false,'platform');fire('pointerdown');music.swing(0,true,.73)
 assert.equal(active().length,0)
 assert.equal(contexts[0].state,'suspended')
 doc.hidden=false;fire('visibilitychange')
 assert.equal(contexts[0].state,'running')
 assert.equal(active().length,0)
 music.npc(0)
 assert.ok(active().length>0)
 fire('pagehide',{persisted:true})
 assert.equal(active().length,0)
 fire('pageshow')
 assert.equal(contexts[0].state,'running')
 fire('pagehide',{persisted:false})
 assert.equal(contexts[0].state,'closed')
 assert.equal(listeners.size,0)
 assert.ok(sources.every(s=>s.stopped&&!s.next))
})
test('Мобильный лимит действует при массовом бое. Локальный удар сохраняется, настройки громкости работают независимо',async t=>{
 const {music,fire,knobs,contexts,storage,requests,active}=setup(t,{'vale.music':'0','vale.effects':'0'},true)
 fire('pointerdown')
 assert.equal(contexts.length,0)
 knobs.effects.value='63';knobs.effects.oninput()
 await setImmediate()
 assert.deepEqual(requests,['/fx03.mp3'])
 assert.equal(storage.get('vale.effects'),'63')
 music.swing(0,false,.73)
 const sword=active()[0]
 for(let i=0;i<40;i++)music.mob(i,.35)
 assert.equal(active().length,8)
 assert.ok(active().includes(sword))
 music.terrain(0,0,0,.1,true)
 assert.equal(active().length,6)
 assert.ok(active().includes(sword))
 knobs.effects.value='0';knobs.effects.oninput()
 music.npc(1)
 assert.equal(active().length,0)
 knobs.music.value='29';knobs.music.oninput()
 await setImmediate()
 assert.equal(storage.get('vale.music'),'29')
 assert.deepEqual(requests,['/fx03.mp3','/music03.mp3'])
 music.dispose()
})
