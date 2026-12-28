import test from 'node:test'
import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {devices} from '../shared/tide.mjs'

const bundle=await build({stdin:{contents:`
 export {NullEngine} from '@babylonjs/core/Engines/nullEngine'
 export {Scene} from '@babylonjs/core/scene'
 export {FreeCamera} from '@babylonjs/core/Cameras/freeCamera'
 export {Vector3} from '@babylonjs/core/Maths/math.vector'
 export {ShaderMaterial} from '@babylonjs/core/Materials/shaderMaterial'
 export {deviceProfiles} from './src/deviceProfiles'
 export {deviceMotion} from './src/deviceMotion'
 export {ground} from './src/land'
`,resolveDir:process.cwd()},platform:'node',bundle:true,format:'esm',write:false})
const lib=await import('data:text/javascript;base64,'+Buffer.from(bundle.outputFiles[0].contents).toString('base64'))
const {NullEngine,Scene,ShaderMaterial,FreeCamera,Vector3,deviceMotion,deviceProfiles,ground}=lib
function world(t){
 const engine=new NullEngine(),scene=new Scene(engine)
 t.after(()=>engine.dispose())
 const motion=deviceMotion(scene,new ShaderMaterial('device',scene,{},{}))
 const visible=()=>scene.meshes.filter(m=>m.isEnabled())
 return {scene,motion,visible}
}
const transform=m=>[...m.position.asArray(),...m.rotation.asArray(),...m.scaling.asArray()]
function colors(mesh){
 const rgba=mesh.getVerticesData('color'),set=new Set()
 for(let j=0;j<rgba.length;j+=4){
   const byte=k=>Math.round(rgba[j+k]*255)
   set.add((byte(0)<<16)|(byte(1)<<8)|byte(2))
 }
 return set
}

test('У каждого устройства есть свой цвет, ориентация и второй акцент в момент звука',t=>{
 const {scene,motion,visible}=world(t),shapes=new Map(),angles=new Set()
 assert.equal(scene.meshes.length,0)
 for(const [index,q] of devices.entries()){
   const p=deviceProfiles[index]
   motion.trigger(index,false,false)
   const [mesh]=visible()
   assert.equal(visible().length,1)
   assert.equal(mesh.metadata.deviceFamily,p.family)
   assert.equal(mesh.position.x,q.x)
   assert.equal(mesh.position.z,q.z)
   assert.ok(Math.abs(mesh.position.y-ground(q.x,q.z))<.3)
   assert.ok(colors(mesh).has(p.color),q.name)
   assert.ok(!mesh.isPickable)
   angles.add(mesh.rotation.y)
   const shape=mesh.getVerticesData('position').join(',')
   if(shapes.has(p.family))assert.equal(shape,shapes.get(p.family))
   else shapes.set(p.family,shape)
   const start=transform(mesh)
   motion.update(p.accent-.001,false)
   assert.equal(visible().length,1)
   assert.notDeepEqual(transform(mesh),start)
   motion.update(.002,false)
   assert.equal(visible().length,2)
   for(let frame=0;frame<16;frame++){
     motion.update(.032,false)
     for(const o of visible()){
       assert.ok(o.computeWorldMatrix(true).m.every(Number.isFinite),q.name)
       assert.ok(o.scaling.x>0&&o.scaling.x<=1.5)
     }
   }
   motion.update(3,false)
   assert.equal(visible().length,0)
   assert.ok(scene.meshes.length<=10)
 }
 assert.equal(angles.size,devices.length)
 assert.equal(shapes.size,8)
 assert.equal(new Set(shapes.values()).size,8)
})

test('Одна цель пульсирует с заданным периодом, пропадает при активации и отключается через -1',t=>{
 const {motion,visible}=world(t)
 const index=12,p=deviceProfiles[index]
 const peak=(1.25-p.seed/65536)*p.pulse
 motion.hint(index,peak,false,false)
 const [marker]=visible(),radius=marker.scaling.x
 motion.hint(index,peak+p.pulse/2,false,false)
 assert.ok(marker.scaling.x<radius)
 motion.hint(index,peak+p.pulse,false,false)
 assert.ok(Math.abs(marker.scaling.x-radius)<1e-8)
 motion.hint(index,peak+1.5*p.pulse,true,false)
 const fixed=transform(marker)
 motion.hint(index,peak+2*p.pulse,true,false)
 assert.deepEqual(transform(marker),fixed)
 motion.trigger(index,false,false)
 motion.hint(index,peak+2.01*p.pulse,false,false)
 assert.equal(visible().length,1)
 motion.update(1.3,false)
 motion.hint(index+1,2,false,false)
 assert.equal(visible().length,1)
 assert.equal(visible()[0].position.x,devices[index+1].x)
 motion.hint(-1,2,false,false)
 assert.equal(visible().length,0)
 motion.trigger(devices.length,false,false)
 assert.equal(visible().length,0)
})

test('Экономия сохраняет один слой, уменьшенное движение даёт короткий статичный отклик',t=>{
 const {motion,visible}=world(t)
 motion.trigger(2,false,true)
 const first=transform(visible()[0])
 motion.update(.24,false)
 assert.equal(visible().length,1)
 assert.notDeepEqual(transform(visible()[0]),first)
 motion.update(.01,true)
 assert.equal(visible().length,0)
 motion.trigger(2,true,false)
 const result=transform(visible()[0])
 motion.update(.24,true)
 assert.equal(visible().length,1)
 assert.deepEqual(transform(visible()[0]),result)
 motion.update(.09,true)
 assert.equal(visible().length,0)
})

test('Совпадающие мотивы делят геометрию, массовая смена целей не раздувает пул',t=>{
 const {scene,motion,visible}=world(t)
 const [p]=deviceProfiles
 const other=deviceProfiles.findIndex((q,i)=>i>0&&p.family===q.family&&p.color===q.color)
 assert.ok(other>0)
 motion.trigger(0,false,false)
 motion.trigger(other,false,false)
 assert.equal(visible().length,2)
 assert.equal(visible()[0].geometry,visible()[1].geometry)
 motion.update(.24,false)
 assert.equal(visible().length,4)
 const echoes=visible().filter(m=>!m.metadata.deviceFamily)
 assert.equal(echoes[0].geometry,echoes[1].geometry)
 for(let i=0;i<devices.length;i++){
   motion.hint((i+1)%devices.length,i,false,false)
   motion.trigger(i,false,false)
   motion.update(.24,false)
   assert.ok(visible().length<=5)
   assert.ok(scene.meshes.length<=10)
   assert.ok(scene.geometries.length<=10)
 }
 motion.update(2,false)
 motion.hint(-1,0,false,false)
 assert.equal(visible().length,0)
})

test('Далёкие и находящиеся за камерой цели не загружают геометрию',t=>{
 const {scene,motion,visible}=world(t)
 const {x,z}=devices[0],y=ground(x,z)+1
 const camera=new FreeCamera('view',new Vector3(x,y,z-8),scene)
 function look(z){
   camera.setTarget(new Vector3(x,y,z))
   scene.setTransformMatrix(camera.getViewMatrix(true),camera.getProjectionMatrix(true))
 }
 look(z-20)
 motion.hint(0,0,false,false)
 motion.trigger(0,false,false)
 assert.equal(scene.meshes.length,0)
 look(z)
 motion.hint(devices.length-1,0,false,false)
 motion.trigger(devices.length-1,false,false)
 assert.equal(scene.meshes.length,0)
 motion.hint(0,.1,false,false)
 assert.equal(visible().length,1)
 motion.trigger(0,false,false)
 assert.equal(visible().length,1)
 look(z-20)
 motion.update(.02,false)
 assert.equal(visible().length,0)
})
