import test from 'node:test'
import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {camps,foes} from '../shared/rules.mjs'

const modules=await build({stdin:{contents:`
 export {cityScene} from './src/aurora'
 export {creature} from './src/actors'
 export {atmosphere} from './src/sky'
 export {sunfall} from './src/sunfall'
 export {hero} from './src/hero'
 export {NullEngine} from '@babylonjs/core/Engines/nullEngine'
 export {Scene} from '@babylonjs/core/scene'
`,resolveDir:process.cwd()},bundle:true,format:'esm',platform:'node',write:false})
const game=await import('data:text/javascript;base64,'+Buffer.from(modules.outputFiles[0].contents).toString('base64'))
const {NullEngine,Scene,creature}=game
function setup(t){
 const engine=new NullEngine(),s=new Scene(engine)
 t.after(()=>engine.dispose())
 return s
}
const mob=kind=>{
 const [,x,z]=camps.find(([i])=>i===kind)
 return {kind,x,z,hp:foes[kind].hp,id:'m1',wind:0,focus:''}
}
test('Пять обитателей долины сохраняют силуэт и подвижные части при низкой детализации',t=>{
 const s=setup(t),mat={}
 for(let k=0;k<5;k++){
   const q=mob(k),full=creature(s,mat,q),low=creature(s,mat,q,true)
   const parts=g=>g.root.getChildMeshes().filter(m=>m.isEnabled())
   const count=g=>parts(g).reduce((n,m)=>n+(m.isUnIndexed?m.getTotalVertices():m.getTotalIndices())/3,0)
   assert.deepEqual(parts(full).map(m=>m.name),parts(low).map(m=>m.name))
   t.diagnostic(foes[k].name+' '+count(full)+' / '+count(low))
   assert.ok(count(low)<count(full))
   assert.ok(parts(low).every(m=>m.getVerticesData('normal').every(Number.isFinite)))
   full.update(q,.47,.03,1000,true)
   const twin=creature(s,mat,{...q,id:'m2'})
   if(k!==3)assert.ok(parts(twin).every((m,i)=>m.geometry===parts(full)[i].geometry))
   const pose=()=>parts(twin)[0].metadata.palette.slice()
   assert.equal(parts(twin).length,1)
   assert.notEqual(parts(twin)[0].metadata.palette,parts(full)[0].metadata.palette)
   twin.update(q,.47,.03,1000,true)
   const rest=pose()
   twin.update({...q,wind:1020},.47,.03,1000,true)
   assert.notDeepEqual(pose(),rest)
   full.dispose()
   assert.ok(parts(twin).every(m=>m.geometry&&!m.isDisposed()))
   twin.dispose();low.dispose()
 }
 assert.equal(s.meshes.length,0)
})

test('Тень повторяет клинок, смену солнца и две ближайшие цели без следов после ухода',t=>{
 const s=setup(t),mat={setArray4(){}},shadow=game.sunfall(mat)
 const p=game.hero(s,mat,0,0,7,false,-1),sun={x:0,y:1,z:0}
 p.pose(0,-16,0,0,0,1,.04)
 const q=mob(4),m=creature(s,mat,q)
 m.update(q,1,.04,1000,true)
 const render=()=>{shadow.update(p,sun,false);return shadow.data.slice()}
 shadow.begin(false);shadow.consider(m,120)
 const rest=render()
 assert.ok(rest.every(Number.isFinite))
 assert.ok(rest[22]>0&&rest[22]<1)
 const b=mob(1),bird=creature(s,mat,b)
 bird.update(b,1,.04,1000,true)
 shadow.consider(bird,3)
 assert.ok(render()[23]>0&&render()[30]>0)
 p.swing(true);p.pose(0,-16,0,0,0,1.14,.14)
 assert.notDeepEqual(render().slice(14,16),rest.slice(14,16))
 sun.x=1;sun.y=0
 assert.notEqual(render()[16],rest[16])
 shadow.begin(false)
 assert.ok(render().slice(16).every(x=>x===0))
 shadow.begin(true);shadow.consider(m,1)
 assert.ok(render().slice(16).every(x=>x===0))
})

test('Погода сразу реагирует на ручной выбор, укрытие и уменьшение движения',t=>{
 const s=setup(t),values={}
 const mat={setFloat(){},setVector4(k,v){values[k]=v.asArray()}}
 const sky=game.atmosphere(s,mat,false)
 assert.match(sky(1000,0,-16,'day','rain'),/Дождь/)
 const rain=s.getMeshByName('Осадки')
 assert.ok(rain.isEnabled())
 assert.match(sky(1001,0,-16,'night','mist'),/00:00 · Туман/)
 assert.ok(!rain.isEnabled())
 assert.match(sky(1002,42,58,'day','rain'),/Снег/)
 assert.deepEqual(values.climate,[0,1,0,1])
 sky(1003,42,58,'day','rain',false,true)
 assert.ok(!rain.isEnabled())
 assert.equal(values.climate[3],0)
 assert.match(sky(1004,-65,-18,'day','rain'),/Под сводами/)
 assert.ok(!rain.isEnabled())
 sky(1005,0,-16,'day','rain',true)
 assert.ok(rain.isDisposed())
 assert.equal(s.getMeshByName('Осадки').getTotalVertices(),395*3)
})

test('Аурелия сразу убирает фасады на границе и переиспользует кварталы',t=>{
 function budget(low){
   const s=setup(t),update=game.cityScene(s,{setTexture(){}},low)
   const tiles=()=>s.meshes.filter(m=>m.name.startsWith('Аурелия'))
   const cost=()=>tiles().reduce((n,m)=>n+(m.isUnIndexed?m.getTotalVertices():m.getTotalIndices())/3,0)
   update(1,105,-51,false)
   const original=tiles()
   assert.ok(original.some(m=>m.isEnabled()))
   update(2,105,-29.1,false)
   update(2.01,105,-28.9,false)
   assert.ok(tiles().every(m=>!m.isEnabled()))
   update(2.02,105,-29.1,true)
   assert.ok(tiles().every((m,i)=>m===original[i]))
   assert.ok(tiles().some(m=>m.isEnabled()))
   return cost()
 }
 const full=budget(false),lite=budget(true)
 t.diagnostic('Кварталы '+full+' / '+lite)
 assert.ok(lite>0&&lite<full)
})

test('Обе поножи остаются на корпусе при замахе стража',t=>{
 const s=setup(t)
 for(const compact of [false,true])for(const kind of [2,3]){
   const q=mob(kind),m=creature(s,{},q,compact)
   m.update({...q,wind:1001},1,.04,1000,true)
   const parts=m.root.getChildMeshes(),body=parts.find(m=>m.name==='Существо')
   const p=body.getVerticesData('position'),colors=body.getVerticesData('color')
   const indices=body.isUnIndexed?Array.from({length:p.length/3},(_,i)=>i):body.getIndices()
   const feet=[0,0],arms=[0,0]
   for(const i of indices){
     const tag=Math.round(colors[i*4+3]*255)
     const bone=tag>=236?(tag-236)>>1:(tag-105)/10
     if((bone===5||bone===6)&&p[i*3+1]*32767/16384<-.45)feet[bone-5]++
     if(bone===3||bone===4)arms[bone-3]++
   }
   assert.ok(feet[0]>0&&feet[0]===feet[1])
   assert.ok(arms[0]>0&&arms[0]===arms[1])
   const palette=body.metadata.palette
   assert.equal(palette[5*16+12],-palette[6*16+12])
   assert.equal(palette[5*16+13],palette[6*16+13])
 }
})

test('Конечности и пасть следуют за родителем, при возрождении исчезает посмертный эффект',t=>{
 const s=setup(t)
 for(const kind of [0,1,2,3,4]){
   const q=mob(kind),m=creature(s,{},q),body=m.root.getChildMeshes()[0],data=body.metadata.palette
   m.update({...q,focus:'player',wind:1060},1,.06,1000,true)
   const linked=(a,b)=>Math.hypot(...[12,13,14].map(i=>data[a*16+i]-data[b*16+i]))
   if(kind===4){
     assert.ok(Math.abs(linked(2,1)-Math.hypot(.146,.146))<1e-5)
     assert.ok(Math.abs(linked(5,4)-Math.hypot(.35,.138))<1e-5)
   }
   if(kind===2||kind===3)assert.ok(Math.abs(linked(3,1)-Math.hypot(.074,.218,.026))<1e-5)
   const dead={...q,hp:0},count=s.meshes.length
   m.update(dead,1.1,.05,1100,true)
   assert.ok(Math.abs(m.root.rotation.z)<.1)
   m.update(dead,1.6,.47,1570,true)
   assert.ok(m.root.rotation.z!==0&&m.root.scaling.x===m.size)
   m.update(dead,1.9,kind===3?.54:.3,1900,true)
   assert.ok(data[208]>.2&&data[208]<1)
   assert.ok(data.every(Number.isFinite))
   m.update(q,2,.05,1950,true)
   assert.equal(data[208],0)
   assert.equal(m.root.rotation.z,0)
   assert.ok(m.root.isEnabled())
   assert.equal(count,s.meshes.length)
   m.update(dead,2.1,.43,2380,true,false,true)
   assert.equal(m.root.rotation.z,0)
   m.update(dead,4,1.6,4000,true)
   assert.ok(!m.root.isEnabled())
 }
})

test('Все виды противников завершают падение и сбрасывают позу после возрождения',t=>{
 const s=setup(t)
 for(let kind=0;kind<foes.length;kind++){
   const alive={kind,x:0,z:-16,hp:foes[kind].hp,id:'m'+kind,focus:'',wind:0}
   const model=creature(s,{},alive)
   assert.ok(Number.isFinite(model.height)&&model.height>0,foes[kind].name)
   const {root}=model,dead={...alive,hp:0}
   for(const reduced of [false,true]){
     model.update(alive,1.4,.4,1400,true,false,reduced)
     const idleRoll=root.rotation.z,altitude=root.position.y
     model.update(dead,1.42,.02,1420,true,true,reduced)
     if(!reduced&&altitude-model.loc.y>.35)assert.ok(Math.abs(root.position.y-altitude)<.02)
     model.update(dead,1.86,.44,1860,true,true,reduced)
     assert.ok(root.isEnabled())
     assert.ok(root.position.asArray().every(Number.isFinite),foes[kind].name)
     assert.equal(root.rotation.z===0,reduced)
     model.update(dead,2.7,.84,2700,true,true,reduced)
     assert.equal(root.isEnabled(),false)
     model.update(alive,1.4,.1,2800,true,true,reduced)
     assert.ok(root.isEnabled()&&root.scaling.x>0)
     assert.equal(root.rotation.z,idleRoll,foes[kind].name)
     assert.equal(root.position.x,alive.x)
     assert.equal(root.position.z,alive.z)
   }
   model.dispose()
 }
})
