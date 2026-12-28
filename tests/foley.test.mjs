import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {setImmediate} from 'node:timers/promises'
import {build} from 'esbuild'
import {classes,foes,forgeLevels,gems,items,moves,npcs,regionAt} from '../shared/rules.mjs'
import {lanterns,allLights} from '../shared/lanterns.mjs'
import {dials,lenses} from '../shared/dawn.mjs'
import {devices,chapterStart,finishContract,tideProfile} from '../shared/tide.mjs'

await mkdir('.dev',{recursive:true})
await build({
 stdin:{contents:"export * from './src/sound'; export * from './src/foley'; export * from './src/soundscape'; export * from './src/deviceProfiles'; export {weaponProfile} from './src/kinetics'; export {Footwork} from './src/footwork'",resolveDir:process.cwd()},
 platform:'node',bundle:true,format:'esm',outfile:'.dev/test-foley.mjs'
})
const audio=await import('../.dev/test-foley.mjs')
const materials='grass wood stone snow sand water steel cloth glass wind surf embers drizzle flurry creak leaves stream hollow hide spark edge cord plate thunder'.split(' ')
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
 const outside=audio.landscape((...args)=>events.push(args))
 for(let i=0;i<50;i++)outside(1,4.6,0,.1,true)
 assert.equal(events.length,4)
 for(let i=0;i<25;i++)outside(1,4.6,0,.1,false)
 assert.equal(events.length,5)
 assert.equal(events.at(-1)[3],'stream')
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
   createStereoPanner(){return {...node(),pan:param()}}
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

test('Панорама поворачивается вместе с камерой. Моно сохраняет затухание, меню остаётся по центру',async t=>{
 const {position}=audio
 assert.deepEqual(position(0,0,0),{pan:0,gain:1})
 assert.ok(position(3,0,0).pan>.8)
 assert.ok(position(3,0,Math.PI).pan<-.8)
 assert.ok(position(0,3,Math.PI/2).pan<-.8)
 assert.ok(position(0,3,0).gain>position(0,14,0).gain)
 assert.equal(position(34,0,0).gain,0)
 const {music,fire,active,contexts}=setup(t)
 fire('pointerdown');await setImmediate()
 music.environment(-15,12,0,.1,false)
 music.spatial(4,0,0,()=>music.cue('gem',0))
 assert.equal(active().length,2)
 const stereo=active().map(s=>s.next.next.next)
 assert.ok(stereo.every(n=>n.pan.value>0))
 music.environment(-15,12,Math.PI,.1,false)
 assert.ok(stereo.every(n=>n.pan.value<0))
 assert.throws(()=>music.spatial(3,2,1,()=>{throw Error('interrupted')}))
 music.cue('open')
 assert.equal(active().at(-1).next.next.next.pan,undefined)
 contexts[0].createStereoPanner=undefined
 music.spatial(11,0,0,()=>music.cue('portal'))
 assert.equal(active().at(-1).next.next.gain.value,position(11,0,0).gain)
 music.dispose()
 assert.ok(stereo.every(n=>!n.next))
})
test('Каждый кристалл узнаваем при приближении и сборе. У взятого кристалла нет источника',()=>{
 const sounds=gems.map(([x,z],i)=>{
   const p=audio.nearest(x,z,[])
   assert.equal(p.kind,'gem')
   assert.equal(p.index,i)
   assert.notEqual(audio.nearest(x,z,[i])?.kind,'gem')
   const orbit=layers('crystal',i,true),collected=layers('cue','gem',i)
   assert.equal(orbit[0][3],collected[0][3])
   assert.ok(orbit[0][2]<collected[0][2])
   return orbit
 })
 distinct(sounds)
})
test('Фон соответствует местности, осадкам, мельнице, факелам и смене маяков',()=>{
 function local(x,z,forecast='',arc){
   const heard=[],outside=audio.landscape((...args)=>heard.push(args))
   for(let i=0;i<14;i++)outside(x,z,0,.1,false,forecast,[],arc)
   return heard.map(a=>a[3])
 }
 assert.ok(local(-15,12).includes('creak'))
 assert.ok(local(16,8).includes('surf'))
 assert.ok(local(105,-51).includes('stream'))
 assert.ok(local(-60,-14.25).includes('embers'))
 assert.ok(local(0,-16).includes('leaves'))
 assert.ok(local(0,-16,'12:00 · Гроза').includes('drizzle'))
 assert.ok(local(0,-16,'12:00 · Дождь').includes('drizzle'))
 assert.ok(local(0,-16,'12:00 · Снег').includes('flurry'))
 assert.ok(local(0,-16,'12:00 · Под сводами').includes('hollow'))
 for(const radius of [50,51]){
   assert.deepEqual(local(341,30,'',{ax:346,az:34,radius}),[radius===50?'steel':'glass'])
   assert.deepEqual(local(351,30,'',{ax:346,az:34,radius}),[radius===50?'glass':'steel'])
 }
})
test('Смена режима, скрытие вкладки и нулевая громкость прекращают фон без повторных звуков',async t=>{
 const {music,fire,active,knobs,doc}=setup(t,{},true)
 fire('pointerdown');await setImmediate()
 const run=()=>{for(let i=0;i<80;i++)music.environment(-15,12,0,.1,false,'12:00 · Дождь')}
 run()
 assert.ok(active().length>0&&active().length<=3)
 music.environment(-15,12,0,.1,true)
 assert.equal(active().length,0)
 run()
 doc.hidden=true;fire('visibilitychange');run()
 assert.equal(active().length,0)
 doc.hidden=false;fire('visibilitychange')
 assert.equal(active().length,0)
 run()
 knobs.effects.value='0';knobs.effects.oninput();run()
 assert.equal(active().length,0)
 music.dispose()
})

test('Сигнал маяка Керна вытесняет слабый эффект при лимите 6, но соблюдает паузу и мьют',async t=>{
 const arc={ax:346,az:34,radius:50}
 const events=[],scene=audio.landscape((...args)=>events.push(args))
 scene(341,30,0,0,true,'',[],arc)
 assert.equal(events.length,0)
 for(let i=0;i<10;i++)scene(341,30,0,.1,true,'',[],arc)
 assert.equal(events.length,1)
 assert.equal(events[0][3],'steel')
 assert.equal(events[0][7],2)
 const {music,fire,active,knobs}=setup(t,{},true)
 fire('pointerdown');await setImmediate()
 music.terrain(341,30,0,.1,true)
 for(let i=0;i<6;i++)music.mob(1,.31,'hit',.05+i*.04)
 const full=active()
 assert.equal(full.length,6)
 const warning=()=>music.environment(341,30,0,.1,true,'',[],arc)
 warning()
 assert.equal(active().length,6)
 assert.equal(full.filter(s=>s.stopped).length,1)
 assert.equal(active().at(-1).playbackRate.value,.73)
 music.pause(true);warning()
 assert.equal(active().length,0)
 music.pause(false);warning()
 assert.equal(active().length,1)
 knobs.effects.value='0';knobs.effects.oninput();warning()
 assert.equal(active().length,0)
 music.dispose()
})

test('Удар и гибель следуют за визуальным попаданием, включая дальний удар и нулевую задержку',async t=>{
 for(const delay of [undefined,0,.104,.26]){
   assert.equal(layers('mob',197,.73,'hit',delay)[0][1],delay??.104)
   assert.equal(layers('mob',197,.73,'fall',delay)[0][1],(delay??0)+.02)
   assert.deepEqual(layers('mob',197,.73,'wind',delay),layers('mob',197,.73,'wind'))
 }
 const {music,fire,active,contexts}=setup(t)
 fire('keydown');await setImmediate()
 contexts[0].currentTime=4
 music.mob(197,.73,'hit',.26)
 music.mob(197,.73,'fall',.26)
 assert.deepEqual(active().map(s=>s.schedule[0]),[4.26,4.28])
 music.dispose()
})

test('Второй акцент каждого механизма следует за вспышкой. Фон наследует тембр, а наблюдатели слышат тихий вариант',()=>{
 const active=[],ambient=[]
 devices.forEach(({quest,x,z},i)=>{
   const p=audio.deviceProfiles[i]
   const sounds=layers('device',quest,x,z),distant=layers('device',quest,x,z,.4)
   const quiet=layers('mechanism',i,1,true)
   assert.equal(sounds[0][1],0)
   assert.equal(sounds[1][1],p.accent)
   assert.equal(quiet[1][1],p.accent)
   assert.equal(quiet[1][0],sounds[0][0])
   assert.equal(quiet[1][3],sounds[0][3])
   assert.equal(audio.deviceSounds[i].pulse,p.pulse)
   assert.ok(quiet.every(row=>row[4]===0))
   assert.equal(distant.length,2)
   for(let j=0;j<2;j++){
     assert.equal(distant[j][2],sounds[j][2]*.4)
     assert.equal(distant[j][4],sounds[j][4]-1)
   }
   active.push(sounds);ambient.push(quiet)
 })
 distinct(active);distinct(ambient)
 assert.deepEqual(layers('device',-1,0,0),[])
 assert.deepEqual(layers('device',devices[0].quest,devices[0].x,devices[0].z,0),[])
})
test('Отключаются только пройденные этапы, включая сохранённую главу. Повторный маршрут возвращает звук',()=>{
 devices.forEach(({quest,x,z},i)=>{
   const {slot}=audio.deviceProfiles[i],progress={tide:tideProfile()}
   const current=()=>audio.nearest(x,z,[],progress)
   assert.equal(current()?.index,i)
   finishContract(progress,quest)
   assert.equal(audio.silenced(i,progress),true)
   const repeated={active:quest,beacon:slot,used:false}
   Object.assign(progress.tide,repeated)
   assert.equal(audio.silenced(i,progress),false)
   progress.tide.beacon++
   assert.equal(audio.silenced(i,progress),true)
   progress.tide.active=-1
   progress.tide.stories={[chapterStart(quest)]:repeated}
   assert.equal(audio.silenced(i,progress),false)
   repeated.beacon++
   assert.equal(audio.silenced(i,progress),true)
   assert.ok(current()?.kind!=='device'||current().index!==i)
 })
})
test('Подтверждение гасит фон механизма, локальная активация заменяет тихую, а повтор пакета не удваивает звук',async t=>{
 const {music,fire,active,contexts,knobs}=setup(t,{},true)
 fire('pointerdown');await setImmediate()
 const {quest,x,z}=devices[0]
 const progress={tide:tideProfile()}
 const scene=()=>music.environment(x,z,0,.1,false,'',[],undefined,progress)
 scene();scene()
 const idle=active()
 assert.equal(idle.length,2)
 const trigger=level=>music.spatial(1,0,0,()=>music.device(quest,x,z,level))
 trigger(.4)
 const soft=active()
 assert.equal(soft.length,2)
 assert.ok(idle.every(s=>s.stopped))
 trigger(1)
 const loud=active()
 assert.ok(soft.every(s=>s.stopped))
 assert.equal(loud.length,3)
 assert.equal(loud[1].schedule[0],audio.deviceProfiles[0].accent)
 contexts[0].currentTime+=.12
 trigger(1);trigger(.4)
 assert.deepEqual(active(),loud)
 finishContract(progress,quest)
 scene()
 assert.ok(loud.every(s=>!s.stopped))
 contexts[0].currentTime+=5
 music.terrain(x,z,0,.1,true)
 trigger(1)
 assert.equal(active().length,2)
 music.pause(true);trigger(1)
 assert.equal(active().length,0)
 music.pause(false)
 knobs.effects.value='0';knobs.effects.oninput();trigger(1)
 assert.equal(active().length,0)
 music.dispose()
})
test('Фоновый контакт выбранной цели совпадает с максимумом индикатора, независимо от частоты кадров',()=>{
 devices.forEach(({quest,x,z},index)=>{
   const {slot,pulse,seed}=audio.deviceProfiles[index]
   const progress={tide:{...tideProfile(),active:quest,count:999,beacon:slot}}
   let t=1.723
   const peaks=[],scene=audio.landscape((dx,dz,angle,clip,delay,level,rate,priority,device)=>{
     if(device===index&&clip===audio.deviceSounds[index].touch)peaks.push(t+delay)
   })
   const end=t+2.7*pulse
   while(t<end){
     const dt=[1/30,1/60,.12,.08][index%4]
     t+=dt
     scene(x,z,0,dt,false,'',[],undefined,progress,t)
   }
   assert.ok(peaks.length>=2&&peaks.length<=3)
   for(const at of peaks){
     assert.ok(Math.abs(Math.sin(2*Math.PI*(at/pulse+seed/65536))-1)<1e-8)
   }
   assert.ok(Math.abs(peaks[1]-peaks[0]-pulse)<1e-8)
 })
})

test('Проба повторяет боевой звук, цель откликается на кадре попадания для каждого оружия и ранга',()=>{
 const families=new Set()
 items.forEach((item,id)=>{
   if(!(item.kind in moves)){
     assert.deepEqual(layers('audition',id,true,8,true),[])
     return
   }
   const p=audio.weaponProfile(id)
   families.add(p.family)
   for(let forge=0;forge<=forgeLevels.length;forge++){
     for(const [special,charged] of [[false,false],[true,false],[true,true]]){
       const preview=layers('audition',id,special,forge,charged)
       assert.deepEqual(preview.slice(0,-1),layers('strike',id,special,.73,forge,charged))
       assert.equal(preview.at(-1)[0],'hide')
       assert.equal(preview.at(-1)[1],p.impact)
       if(p.bolt)assert.equal(preview[0][1],p.release)
       assert.ok(preview.length<=4)
     }
   }
 })
 assert.equal(families.size,7)
 assert.deepEqual(layers('audition',-1,false,0,false),[])
 for(const invalid of [-1,9,1.5,NaN])assert.deepEqual(
   layers('audition',0,true,invalid,true),layers('audition',0,true,0,true)
 )
})
test('Повторная проба заменяет только старую пробу. Выход не прерывает боевые звуки и музыку',async t=>{
 const {music,fire,active,contexts,sources,requests}=setup(t)
 fire('pointerdown');await setImmediate()
 const song=sources.find(s=>s.loop)
 contexts[0].currentTime=1.5
 music.swing(0,false,.73)
 const live=active()
 music.audition(0,false,0,false)
 const first=active().slice(live.length)
 assert.equal(first.length,3)
 assert.equal(first.at(-1).schedule[0],1.5+audio.weaponProfile(0).impact)
 music.audition(207,true,8,true)
 assert.ok(first.every(s=>s.stopped&&!s.next))
 const second=active().slice(live.length)
 assert.equal(second.length,4)
 assert.equal(second.at(-1).schedule[0],1.5+audio.weaponProfile(207).impact)
 assert.equal(first.at(-1).buffer,second.at(-1).buffer)
 music.endAudition()
 music.endAudition()
 assert.deepEqual(active(),live)
 assert.ok(second.every(s=>s.stopped&&!s.next))
 assert.ok(!song.stopped)
 assert.deepEqual(requests,['/fx03.mp3','/music03.mp3'])
 music.dispose()
})
test('Проба соблюдает общий лимит, нулевую громкость и паузы, не вытесняет игровой звук',async t=>{
 const {music,fire,active,knobs,doc}=setup(t,{},true)
 const preview=()=>music.audition(207,true,8,true)
 preview()
 assert.equal(active().length,0)
 fire('pointerdown');await setImmediate()
 music.terrain(0,0,0,.1,true)
 for(let i=0;i<4;i++)music.play(i)
 const game=active()
 for(let i=0;i<24;i++){
   preview()
   assert.ok(active().length<=6)
   assert.ok(game.every(s=>!s.stopped))
 }
 music.play(9)
 assert.ok(game.every(s=>!s.stopped))
 assert.equal(active().length,6)
 music.endAudition()
 assert.deepEqual(active().slice(0,4),game)
 assert.equal(active().length,5)
 preview();music.pause(true);preview()
 assert.equal(active().length,0)
 music.pause(false);preview()
 assert.equal(active().length,4)
 doc.hidden=true;fire('visibilitychange');preview()
 assert.equal(active().length,0)
 doc.hidden=false;fire('visibilitychange')
 assert.equal(active().length,0)
 knobs.effects.value='0';knobs.effects.oninput();preview()
 assert.equal(active().length,0)
 music.dispose()
})
test('При обновлении положения источника переиспользуется буфер панорамы',()=>{
 const scratch={pan:0,gain:0}
 for(let i=0;i<500;i++){
   assert.equal(audio.position(7,3,i*.01,scratch),scratch)
   assert.deepEqual(scratch,audio.position(7,3,i*.01))
 }
})

test('Метки позы заменяют расчёт шага по расстоянию и дают одно приземление на последнем кадре прыжка',()=>{
 const events=[],walk=audio.walker((...args)=>events.push(args))
 const pose=(z,mark,jump=0,dt=.1)=>walk(0,z,jump,dt,false,mark,207,206,8)
 for(let i=0;i<15;i++)pose(i*.4,0)
 assert.equal(events.length,0)
 pose(5.85,-1);pose(6,-1);pose(6.32,0);pose(6.57,1)
 assert.equal(events.length,4)
 assert.equal(events[0][0],'wood')
 assert.notEqual(events[0][3],events[2][3])
 pose(7,-1,.45);pose(7.4,1,.3)
 assert.equal(events.length,4)
 pose(7.6,2,.014);pose(7.8,2,0)
 assert.equal(events.length,7)
 assert.ok(events[4][2]>events[0][2])
 pose(8,1,0,0);pose(70,1);pose(70.25,0)
 assert.equal(events.length,7)
})
test('Слышны границы настила, вес вооружения, закалка и материал каждой брони',()=>{
 for(const z of [-6.5,-6,3,12.25,12.5])assert.equal(audio.surface(0,z),'wood')
 assert.equal(audio.surface(0,-6.7),'grass')
 assert.notEqual(audio.surface(-9,-5.7),'wood')
 const step=(weapon,armor,rank,economy=false)=>layers('footstep',0,3,2,weapon,armor,rank,economy)
 distinct(items.flatMap((it,id)=>it.kind==='armor'?[step(0,id,0)]:[]))
 distinct(Array.from({length:9},(_,rank)=>step(207,206,rank)))
 assert.notDeepEqual(step(0,7,0),step(207,7,0))
 assert.deepEqual(step(207,206,8,true),step(207,206,8).slice(0,1))
 assert.deepEqual(layers('footstep',0,0,0),[])
})
test('У каждого фонаря своя защёлка, вспышка на 140 мс и завершающий отклик',()=>{
 distinct(lanterns.map(({index})=>layers('lantern',index,0,false)))
 for(const {index} of lanterns){
   distinct(Array.from({length:9},(_,n)=>layers('lantern',index,n,false)))
   for(const finale of [false,true]){
     const sounds=layers('lantern',index,8,finale)
     assert.equal(sounds[1][1],.14)
     assert.equal(sounds[2][1],finale?.31:.212)
     assert.deepEqual(layers('lantern',index,8,finale,true),sounds.slice(0,2))
   }
 }
 assert.deepEqual(layers('lantern',-1,0,false),[])
 assert.deepEqual(layers('lantern',6,0,false),[])
})
test('Фонари потрескивают только после зажигания, кристалл важнее. Экономный режим отключает треск',()=>{
 const found=gems.map((_,i)=>i)
 for(const {x,z,index} of lanterns){
   const progress={tide:tideProfile(),lanterns:0}
   assert.notEqual(audio.nearest(x,z,found,progress)?.kind,'lantern')
   progress.lanterns=1<<index
   assert.equal(audio.nearest(x,z,found,progress)?.index,index)
   assert.equal(audio.nearest(x,z,found,progress)?.kind,'lantern')
   const sounds=[],outside=audio.landscape((...args)=>sounds.push(args))
   for(let j=0;j<20;j++)outside(x,z,0,.1,true,'',found,undefined,progress)
   assert.equal(sounds.length,0)
   for(let j=0;j<5;j++)outside(x,z,0,.1,false,'',found,undefined,progress)
   assert.equal(sounds[0][3],'embers')
   assert.equal(sounds[0][7],0)
   assert.equal(sounds[0][9],index)
 }
 const progress={tide:tideProfile(),lanterns:allLights}
 assert.equal(audio.nearest(-2.35,-6.5,[],progress).kind,'gem')
})
test('Стерео фонарей, подавление дублей, бюджет и пауза сохраняют игровой приоритет',async t=>{
 const {music,fire,active,contexts,knobs}=setup(t,{},true)
 fire('pointerdown');await setImmediate()
 music.terrain(0,3,0,.1,true,-1,207,206,8)
 assert.equal(active().length,1)
 music.environment(0,3,0,.1,true)
 const ignite=(id,finale=false)=>music.lantern(id,lanterns[id].x,lanterns[id].z-3,0,8,finale)
 contexts[0].currentTime=1
 ignite(2);ignite(2)
 assert.equal(active().length,2)
 assert.equal(active()[1].schedule[0],contexts[0].currentTime+.14)
 assert.ok(active()[1].next.next.next.pan.value<0)
 ignite(3,true)
 assert.equal(active().length,4)
 assert.ok(active()[3].next.next.next.pan.value>0)
 for(let i=0;i<6;i++)ignite(i)
 assert.ok(active().length<=6)
 music.pause(true);ignite(0)
 assert.equal(active().length,0)
 music.pause(false);ignite(0)
 assert.equal(active().length,2)
 knobs.effects.value='0';knobs.effects.oninput();ignite(4)
 assert.equal(active().length,0)
 music.dispose()
})
test('В пробежке и прыжке от 10 до 120 кадров/с звук следует за фактическим контактом стопы',()=>{
 for(const fps of [10,15,20,30,60,120]){
   const motion=new audio.Footwork(audio.weaponProfile(207))
   motion.loadout(8,false)
   const sounds=[],walk=audio.walker((...args)=>sounds.push(args))
   const contacts=[]
   for(let frame=0;frame<5*fps;frame++){
     const t=frame/fps,v=t>.2&&t<4.6?5.3:0
     const z=-9+5.3*Math.max(0,Math.min(4.4,t-.2))
     const jump=t>2&&t<2.77?.875*Math.sin(Math.PI*(t-2)/.77):0
     motion.sample(0,z,jump,v,t,1/fps)
     sounds.length=0
     walk(0,z,jump,1/fps,false,motion.contact,207,206,8)
     assert.equal(sounds.length>0,!!motion.contact)
     if(motion.contact)contacts.push(motion.contact)
   }
   // Seven alternating steps, a landing and six more steps, even on slow devices.
   assert.deepEqual(contacts,[-1,1,-1,1,-1,1,-1,2,1,-1,1,-1,1,-1],fps+' fps')
 }
})
test('Тетива звучит в момент выпуска, воздух перед касанием, латы и ткань отвечают на удар',()=>{
 for(const [id,item] of items.entries()){
   if(!(item.kind in moves))continue
   const p=audio.weaponProfile(id)
   for(const rank of [0,4,8]){
     const [primary,secondary]=layers('strike',id,false,.73,rank)
     if(p.family==='release')assert.equal(primary[1],p.release)
     if(['longbow','bow','warbow','crossbow','yumi'].includes(item.kind)){
       assert.equal(secondary[0],'cord')
       assert.equal(secondary[1],p.release)
     }
     if(['blade','dual','heavy','thrust'].includes(p.family)){
       assert.equal(secondary[0],'edge')
       assert.ok(secondary[1]>=0&&secondary[1]<p.contact)
     }
   }
 }
 const samples=items.flatMap((item,i)=>item.kind==='armor'?[i]:[])
 distinct(samples.map(i=>layers('armourHit',i,.23,.73,38,false)))
 for(const id of samples){
   const normal=layers('armourHit',id,.23,.73,38,false)
   const lite=layers('armourHit',id,.23,.73,38,true)
   assert.equal(normal.length,2)
   assert.equal(normal[0][1],.23)
   assert.deepEqual(lite,normal.slice(0,1))
 }
 assert.equal(layers('armourHit',8,.2,.73,42,true)[0][0],'plate')
 assert.equal(layers('armourHit',7,.2,.73,42,true)[0][0],'hide')
})
