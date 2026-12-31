import test from 'node:test'
import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {lanterns,allLights,bridgeLight} from '../shared/lanterns.mjs'

const {outputFiles}=await build({stdin:{contents:`
 export {NullEngine} from '@babylonjs/core/Engines/nullEngine'
 export {Scene} from '@babylonjs/core/scene'
 export {Constants} from '@babylonjs/core/Engines/constants'
 export {Vector3} from '@babylonjs/core/Maths/math.vector'
 export {FreeCamera} from '@babylonjs/core/Cameras/freeCamera'
 export {bridgeLights} from './src/bridge'
 export {waypoint} from './src/relics'
 export {walkable,crystals,ground,bridge} from './src/land'
 export {world} from './src/world'
`,resolveDir:process.cwd()},format:'esm',platform:'node',bundle:true,write:false})
const {NullEngine,Scene,Vector3,FreeCamera,Constants,bridgeLights,waypoint,walkable,crystals,ground,bridge,world}=
 await import('data:text/javascript;base64,'+Buffer.from(outputFiles[0].contents).toString('base64'))

function setup(t,lean=false){
 const engine=new NullEngine(),scene=new Scene(engine)
 t.after(()=>engine.dispose())
 const lights=bridgeLights(scene,lean),eye=new Vector3(0,4,-13)
 function frame(time,mask=0,reduced=false,economy=false,x=0,z=-6.5){
   lights.update(time,eye,x,z,mask,reduced,economy)
   return scene.meshes[0]
 }
 return {engine,scene,lights,eye,frame}
}

function ages(mat){
 const {first,last}=mat.serialize().vectors3
 return [...first,...last]
}

test('Вдали свет не создаётся. Возврат на мост переиспользует тот же слой',t=>{
 const {scene,lights,frame}=setup(t)
 lights.trigger(3,1,6)
 for(const [x,z] of [[-60,1],[44,1],[0,-50],[0,71]])frame(1,0,false,false,x,z)
 assert.equal(scene.meshes.length,0)
 assert.equal(scene.materials.length,0)
 assert.equal(scene.geometries.length,0)
 const mesh=frame(5)
 const {geometry,material}=mesh
 assert.deepEqual(ages(material),Array(6).fill(-1))
 for(let i=0;i<60;i++){
   frame(6+i,0,false,false,34,2)
   assert.ok(!mesh.isEnabled())
   assert.equal(frame(6+i+.5,i,i%2===0,i%3===0),mesh)
   assert.ok(mesh.isEnabled())
   assert.equal(mesh.geometry,geometry)
   assert.equal(mesh.material,material)
 }
 assert.equal(scene.meshes.length,1)
 assert.equal(scene.geometries.length,1)
 assert.equal(scene.materials.length,1)
 scene.dispose()
 assert.ok(mesh.isDisposed())
})

test('Все 64 состояния сохраняют порядок огней, завершение и настройки движения',t=>{
 const {frame,eye}=setup(t)
 for(let mask=0;mask<=allLights;mask++){
   const reduced=!!(mask&1),economy=!!(mask&2)
   const {material}=frame(mask+.5,mask,reduced,economy)
   const {vectors3,floats}=material.serialize()
   assert.deepEqual([...vectors3.first,...vectors3.last],lanterns.map(q=>mask&(1<<q.index)?4:-1))
   assert.deepEqual(vectors3.eye,eye.asArray())
   assert.equal(floats.completed,Number(mask===allLights))
   assert.equal(floats.quiet,+reduced)
   assert.equal(floats.economy,+economy)
   assert.equal(floats.time,mask+.5)
 }
})

test('Чужие вспышки гаснут через 1,4 с, собственные печати остаются. Закалка относится к паре',t=>{
 const {frame,lights}=setup(t)
 const {material}=frame(1)
 for(const i of [-1,6,99])lights.trigger(i,2,7)
 frame(2.1)
 assert.deepEqual(ages(material),Array(6).fill(-1))
 for(const q of lanterns)lights.trigger(q.index,3+.1*q.index,[-2,-1,2,4,7,9][q.index])
 const local=0b100010
 frame(3.64,local)
 const flash=ages(material)
 for(const q of lanterns)assert.ok(Math.abs(flash[q.index]-(.64-.1*q.index))<1e-5)
 assert.deepEqual(material.serialize().vectors3.charges,[0,.5,1])
 frame(4.55,local)
 assert.deepEqual(ages(material).map(v=>v>=0),[false,true,true,true,true,true])
 frame(5,local)
 assert.deepEqual(ages(material).map(v=>v>=0),[false,true,false,false,false,true])
 frame(8,local)
 assert.deepEqual(ages(material),[-1,4,-1,-1,-1,4])
 lights.trigger(4,8,2)
 frame(8,local,true,true)
 assert.deepEqual(ages(material),[-1,4,-1,-1,0,4])
 assert.deepEqual(material.serialize().vectors3.charges,[0,.5,.25])
})

for(const lean of [false,true])test('Один прозрачный проход для шести фонарей, '+(lean?'лёгкая':'полная')+' модель',t=>{
 const {engine,scene,frame,eye}=setup(t,lean)
 new FreeCamera('view',eye,scene)
 const mesh=frame(1,allLights,false,lean)
 const {material}=mesh
 assert.ok(mesh.isWorldMatrixFrozen)
 assert.ok(!mesh.isPickable)
 assert.ok(material.needAlphaBlending())
 assert.equal(material.alphaMode,Constants.ALPHA_ADD)
 assert.ok(!material.backFaceCulling&&material.disableDepthWrite)
 // Check the linked material and its buffers independently of how the
 // vertex and fragment shaders implement individual animations.
 const n=mesh.getTotalVertices(),indices=mesh.getIndices()
 assert.ok(n>0&&n<=(lean?1800:2900))
 assert.ok(indices.length>0&&indices.length<=3*n)
 assert.equal(indices.length%3,0)
 assert.ok(indices.every(i=>Number.isInteger(i)&&i>=0&&i<n))
 for(const attr of material.options.attributes){
   const buffer=mesh.getVertexBuffer(attr)
   assert.ok(buffer,attr)
   const data=mesh.getVerticesData(attr)
   assert.equal(data.length,buffer.getSize()*n)
   assert.ok(data.every(Number.isFinite))
 }
 const {minimum,maximum}=mesh.getBoundingInfo().boundingBox
 const positions=mesh.getVerticesData('position')
 for(let j=0;j<positions.length;j+=3){
   const p=Vector3.FromArray(positions,j)
   assert.ok(p.x>=minimum.x-1e-5&&p.x<=maximum.x+1e-5)
   assert.ok(p.y>=minimum.y-1e-5&&p.y<=maximum.y+1e-5)
   assert.ok(p.z>=minimum.z-1e-5&&p.z<=maximum.z+1e-5)
 }
 assert.ok(minimum.x<=-2.35&&maximum.x>=2.35&&minimum.z<=-6.5&&maximum.z>=12.5)
 assert.ok(minimum.y<1.1&&maximum.y>4.5)
 // Include the moving halo even at its largest camera-facing projection.
 for(const lamp of lanterns){
   const centre=[lamp.x,bridge(lamp.z)+1.79,lamp.z]
   for(const [k,value] of centre.entries()){
     assert.ok(minimum.asArray()[k]<=value-1.96&&maximum.asArray()[k]>=value+1.96)
   }
 }
 const draws=[]
 engine.drawElementsType=(_mode,_start,count)=>draws.push(count)
 scene.render()
 assert.deepEqual(draws,[indices.length])
 frame(2,allLights,true,true,72,0)
 scene.render()
 assert.equal(draws.length,1)
})


test('Оба берега ведут к каждой из шести печатей в собранной долине',t=>{
 const {scene}=setup(t)
 world(scene)
 function follow(x,z,target){
   for(let j=0;j<1100;j++){
     assert.ok(walkable(x,z),target+' blocked at '+x+', '+z)
     const next=waypoint(x,z,target)
     const d=Math.hypot(next.x-x,next.z-z)
     if(d<.05){
       if(target>=crystals.length)assert.equal(bridgeLight(x,z,0),target-crystals.length)
       else assert.ok(Math.hypot(crystals[target][0]-x,crystals[target][1]-z)<.05)
       return
     }
     x+=(next.x-x)*.05/d
     z+=(next.z-z)*.05/d
   }
   assert.fail('Маршрут зациклился для цели '+target)
 }
 for(const i of crystals.keys())follow(0,0,i)
 // From a curved bank the direct line to the far bridgehead enters water.
 follow(-10,-5,1)
 follow(10,11,0)
 for(const q of lanterns){
   follow(-10,-5,crystals.length+q.index)
   follow(10,11,crystals.length+q.index)
 }
 follow(...crystals[0],1)
 follow(...crystals[1],0)
 follow(...crystals[1],4)
 follow(...crystals[4],1)
 for(const q of lanterns){
   assert.ok(!walkable(q.x,q.z),q.name)
   follow(...crystals[4],crystals.length+q.index)
   const target=crystals.length+q.index
   for(const [x,z] of [[-9,-16],[7,-14],[-5,17],[10,14]]){
     follow(x,z,target)
     const gate=waypoint(x,z,target)
     assert.ok(walkable(gate.x,gate.z))
     assert.ok(Math.abs(gate.x)<2.01)
     assert.ok(z<0?gate.z<=-5.9:gate.z>=12.1)
     const end=waypoint(gate.x,gate.z,target)
     assert.deepEqual(end,{x:q.pad,z:q.z})
     const mask=allLights^(1<<q.index)
     assert.equal(bridgeLight(end.x,end.z,mask),q.index)
     let height=ground(gate.x,gate.z)
     for(let step=0;step<=160;step++){
       const u=gate.x+(end.x-gate.x)*step/160,v=gate.z+(end.z-gate.z)*step/160
       assert.ok(walkable(u,v),q.name+' '+u+', '+v)
       const h=ground(u,v)
       assert.ok(Math.abs(h-height)<.24,q.name+' '+v)
       height=h
     }
   }
   for(let i=-16;i<=16;i++)assert.ok(walkable(i*q.pad/16,q.z),q.name)
   assert.ok(Math.abs(ground(q.pad,q.z)-bridge(q.z))<.2)
 }
})
