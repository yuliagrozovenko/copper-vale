import test from 'node:test'
import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {items,moves,threat} from '../shared/rules.mjs'

const bundle=await build({stdin:{contents:`
 export {NullEngine} from '@babylonjs/core/Engines/nullEngine'
 export {Scene} from '@babylonjs/core/scene'
 export {Vector3} from '@babylonjs/core/Maths/math.vector'
 export {ShaderMaterial} from '@babylonjs/core/Materials/shaderMaterial'
 export {hero} from './src/hero'
 export {creature,effects} from './src/actors'
 export * from './src/kinetics'
`,resolveDir:process.cwd()},platform:'node',bundle:true,format:'esm',write:false})
const lib=await import('data:text/javascript;base64,'+Buffer.from(bundle.outputFiles[0].contents).toString('base64'))
const {NullEngine,Scene,ShaderMaterial,Vector3,hero,creature,effects,weaponProfile,force,swingPhase,warningRadius}=lib
const weapons=items.map((_,i)=>i).filter(i=>items[i].kind in moves)
const world=t=>{
 const engine=new NullEngine(),scene=new Scene(engine)
 t.after(()=>engine.dispose())
 return {scene,mat:new ShaderMaterial('motion',scene,{},{}),src:new Vector3(12,0,-12),dst:new Vector3(14,0,-11)}
}
test('У каждого оружия один момент контакта, закалка и уровень меняют силу жеста',()=>{
 const families=new Set()
 for(const id of weapons){
   const profile=weaponProfile(id),{contact,duration,family}=profile
   families.add(family)
   assert.ok(duration<moves[items[id].kind].delay/1000)
   assert.ok(contact>0&&contact<duration)
   const base=force(profile,0,false,false)
   assert.equal(force(profile,29,false,false),base)
   let previous=base
   for(let rank=1;rank<=8;rank++){
     const next=force(profile,rank,false,false)
     assert.ok(next>previous)
     previous=next
   }
   for(const strength of [base,force(profile,8,true,true)]){
     assert.equal(swingPhase(profile,0,strength),0)
     assert.equal(swingPhase(profile,contact,strength),.5)
     assert.equal(swingPhase(profile,duration,strength),1)
     let f=0
     for(let step=1;step<=100;step++){
       const next=swingPhase(profile,duration*step/100,strength)
       assert.ok(next>f&&next<=1,items[id].name)
       f=next
     }
   }
 }
 assert.equal(families.size,7)
 assert.ok(force(weaponProfile(5),0,false,false)>force(weaponProfile(0),0,false,false))
})

test('Все виды оружия меняют реальную позу в NullEngine и возвращаются в стойку',t=>{
 const {scene,mat}=world(t)
 const ids=[...new Map(weapons.map(id=>[items[id].kind,id])).values()]
 const basic=hero(scene,mat,0)
 const pose=(h,dt)=>{
   h.pose(0,-16,0,0,0,1.4,dt)
   assert.ok(h.figure.metadata.palette.every(Number.isFinite))
   const result=[h.figure.parent,h.held,...h.joints.slice(0,8)].flatMap(n=>n.rotation.asArray())
   assert.ok(result.every(Number.isFinite))
   return result
 }
 const strike=(h,time,rank=0,charged=false)=>{
   h.swing(false,rank,charged)
   const result=pose(h,time)
   h.swing(false) // keep the same combo side for the next comparison
   return result
 }
 for(const id of ids){
   const h=hero(scene,mat,0,id)
   const {contact}=weaponProfile(id),name=items[id].name
   const normal=strike(h,contact*.79)
   const tempered=strike(h,contact*.79,8)
   assert.notDeepEqual(tempered,normal,name)
   assert.notDeepEqual(tempered,strike(h,contact*.79,8,true),name)
   assert.deepEqual(normal,strike(h,contact*.79,29),name)
   assert.deepEqual(pose(h,1),pose(h,0),name)
   if(items[id].kind==='sword')assert.notDeepEqual(normal,strike(basic,contact*.79))
   h.dispose()
 }
 basic.dispose()
})

test('Эффекты переиспользуют геометрию, облегчённый режим снимает второй слой',t=>{
 const {scene,mat,src,dst}=world(t)
 const fx=effects(scene,mat)
 const step=dt=>fx.update(dt,1,null,[])
 const active=()=>scene.meshes.filter(m=>m.metadata?.fxInstance&&m.isEnabled())
 fx.interact(src,3,true);step(.12)
 assert.equal(active().length,1)
 step(1)
 fx.interact(src,3);step(.12)
 assert.equal(active().length,2)
 step(1)
 for(let i=0;i<20;i++)fx.interact(src,3,true)
 step(.1)
 assert.equal(active().length,5)
 assert.equal(new Set(active().map(o=>o.geometry)).size,1)
 step(1)
 for(const id of weapons){
   fx.swing(src,dst,id,true,8,true,false)
   step(weaponProfile(id).contact)
   assert.ok(active().length,items[id].name)
   for(const m of active()){
     assert.ok(m.computeWorldMatrix(true).m.every(Number.isFinite),items[id].name)
     assert.ok(m.getTotalVertices()>0)
   }
   step(2)
   assert.equal(active().length,0)
 }
 const slash=(rank,economy)=>{
   fx.swing(src,dst,0,false,rank,false,economy)
   step(weaponProfile(0).contact+.08)
   const result=active().filter(m=>m.name==='Взмах').map(m=>m.scaling.x)
   step(1)
   return result
 }
 assert.equal(slash(8,false).length,2)
 assert.equal(slash(8,true).length,1)
 assert.ok(slash(8,true)[0]>slash(0,true)[0])
})

test('Границы атаки совпадают с threat, отсчёт гаснет при отмене и истечении времени',t=>{
 const {scene,mat}=world(t)
 const fx=effects(scene,mat)
 const m={kind:197,id:'m197',radius:51,ax:345,az:32,wind:3000,hp:1800}
 for(const [kind,radius,r] of [[197,51,15],[191,48,15],[185,47,15],[179,44,15],[173,42,15],[167,41,15],[161,38,14],[155,36,14],[149,35,14],[143,33,13],[137,31,0],[4,2.4,2.4]]){
   const mob={...m,kind,radius}
   assert.equal(warningRadius(mob),r)
   assert.equal(threat(mob,m.ax+r+.1,m.az),false)
 }
 fx.update(.01,1,null,[m],[],2200)
 const danger=scene.getMeshByName('Зона удара'),ticks=scene.getMeshByName('Отсчёт удара')
 const initial=ticks.scaling.x
 assert.ok(danger.isEnabled()&&ticks.isEnabled())
 assert.ok(danger.scaling.x>=15&&danger.scaling.x<16)
 fx.update(.3,1.3,null,[m],[],2500)
 assert.ok(ticks.scaling.x>initial&&ticks.scaling.x<danger.scaling.x)
 fx.update(.5,1.8,null,[m],[],3000)
 assert.ok(!danger.isEnabled()&&!ticks.isEnabled())
 fx.update(.1,1.9,null,[{...m,wind:3800}],[],3100)
 fx.update(.1,2,null,[],[],3200)
 assert.ok(!danger.isEnabled()&&!ticks.isEnabled())
})

test('Отмена замаха, завершение удара, получение урона и смерть имеют разные позы',t=>{
 const {scene,mat}=world(t)
 const m={kind:0,x:0,z:-16,hp:50,id:'m0',wind:0,radius:2,focus:''}
 const enemy=creature(scene,mat,m)
 const pitch=(now,wind=0,hp=50)=>{
   enemy.update({...m,hp,wind},1,.016,now,true)
   return enemy.root.rotation.x
 }
 assert.equal(pitch(1000),0)
 assert.ok(pitch(1190,1300)<0)
 assert.equal(pitch(1210),0)
 assert.equal(pitch(1430),0)
 pitch(1550,1600)
 assert.ok(pitch(1730)>0)
 assert.equal(pitch(1930),0)
 assert.ok(pitch(1946,0,30)<0)
 pitch(1962,0,0)
 assert.ok(enemy.root.isEnabled())
 enemy.update({...m,hp:0},2,1,3000,true)
 assert.ok(!enemy.root.isEnabled())
 enemy.dispose()
})

test('Стрелы меняют наклон вдоль дуги и сохраняют тройной выстрел в экономном режиме',t=>{
 const {scene,mat,src,dst}=world(t)
 const fx=effects(scene,mat),id=items.findIndex(i=>i.kind==='bow')
 const arrows=()=>scene.meshes.filter(m=>m.name==='Стрела'&&m.isEnabled())
 fx.swing(src,dst,id,true,3,false,true)
 fx.update(.05,.05,null,[])
 assert.equal(arrows().length,0)
 fx.update(.13,.18,null,[])
 const [arrow]=arrows()
 assert.ok(arrow.rotation.x<0)
 const startY=arrow.position.y
 fx.update(.11,.29,null,[])
 assert.equal(arrows().length,3)
 assert.ok(arrow.position.y>startY&&arrow.rotation.x>0)
 const peakY=arrow.position.y
 fx.update(.10,.39,null,[])
 assert.ok(arrow.position.y<peakY&&arrow.rotation.x>0)
 fx.update(.4,.79,null,[])
 assert.equal(arrows().length,0)
})
