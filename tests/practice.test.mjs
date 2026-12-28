import test from 'node:test'
import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {items,moves} from '../shared/rules.mjs'
import {tideProfile} from '../shared/tide.mjs'

// Bundle the same Babylon classes as the hall, with no worker, DOM or server.
const bundle=await build({stdin:{contents:`
 export {NullEngine} from '@babylonjs/core/Engines/nullEngine'
 export {Scene} from '@babylonjs/core/scene'
 export {Matrix,Vector3} from '@babylonjs/core/Maths/math.vector'
 export {practiceHall} from './src/practice'
 export {weaponProfile} from './src/kinetics'
`,resolveDir:process.cwd()},platform:'node',bundle:true,format:'esm',write:false})
const {NullEngine,Scene,Matrix,Vector3,practiceHall,weaponProfile}=await import(
  'data:text/javascript;base64,'+Buffer.from(bundle.outputFiles[0].contents).toString('base64'))
const weapons=items.map((_,i)=>i).filter(i=>items[i].kind in moves)
const profile=()=>({weapon:0,armor:7,look:1,forge:{0:2},tide:tideProfile(),dawn:{plumes:false}})
const effects=s=>s.meshes.filter(m=>m.metadata?.fxInstance&&m.isEnabled())
function setup(t,width=390,height=844,p=profile()){
 const engine=new NullEngine({renderWidth:width,renderHeight:height,textureSize:256,deterministicLockstep:false,lockstepMaxSteps:4})
 t.after(()=>engine.dispose())
 const valley=new Scene(engine),hall=practiceHall(engine,p,0)
 const scene=hall.scene,target=scene.getMeshByName('Мишень из кожи')
 assert.equal(scene.activeCamera,hall.camera)
 assert.ok(target)
 return {engine,valley,hall,scene,target}
}

test('В оружейной сменяются все '+weapons.length+' предметов, мишень реагирует только после попадания',t=>{
 const p=profile(),before=structuredClone(p)
 const {scene,hall,target}=setup(t,390,844,p)
 assert.equal(hall.weapon,p.weapon)
 assert.equal(hall.rank,p.forge[0])
 hall.rank=7
 hall.charged=true
 hall.resize(390,844,390,580)
 const fixed=scene.meshes.length
 const nodes=scene.transformNodes.length
 const queue=[...weapons.slice(1),weapons[0]]
 let maxMeshes=0,maxGeometries=0
 for(let iteration=0;iteration<2;iteration++){
   for(const id of queue){
     const name=items[id].name,old=scene.getMeshByName('Фигура')
     hall.equip(id)
     assert.equal(hall.weapon,id,name)
     assert.ok(old.isDisposed(),name)
     assert.equal(hall.rank,7)
     assert.equal(hall.charged,true)
     assert.equal(effects(scene).length,0,name)
     hall.render(0,false)
     assert.ok(Math.abs(target.rotation.z)<1e-8,name)
     const model=scene.getMeshByName('Фигура'),weapon=scene.getMeshByName(name)
     assert.ok(model&&weapon?.isEnabled(),name)
     assert.equal(scene.meshes.filter(m=>m.name==='Фигура').length,1)
     const neutral=model.metadata.palette.slice()
     const initial=weapon.computeWorldMatrix(true).m.slice()
     const {contact,impact}=weaponProfile(id)
     assert.ok(hall.strike(true,false,false),name)
     const phase=Math.min(contact,impact)*.8
     hall.render(phase,false)
     assert.ok(model.metadata.palette.every(Number.isFinite),name)
     assert.notDeepEqual(model.metadata.palette,neutral,name)
     assert.notDeepEqual(weapon.computeWorldMatrix(true).m,initial,name)
     hall.render(impact-phase-.002,false)
     assert.ok(Math.abs(target.rotation.z)<1e-8,name+' сработал раньше времени')
     assert.ok(!effects(scene).some(m=>m.name==='Искры'),name)
     hall.render(.033,false)
     assert.ok(Math.abs(target.rotation.z)>.02,name+' не раскачал мишень')
     assert.ok(effects(scene).some(m=>m.name==='Искры'),name)
     assert.ok(scene.transformNodes.length<=nodes+2,name)
     assert.ok(scene.meshes.filter(m=>!m.metadata?.fxInstance).length<=fixed+3,name)
     if(!iteration){
       maxMeshes=Math.max(maxMeshes,scene.meshes.length)
       maxGeometries=Math.max(maxGeometries,scene.geometries.length)
     }else{
       // Once the recipes are warm a full tour must not allocate another
       // pool. Allow offhand, ornaments and shield on different loadouts.
       assert.ok(scene.meshes.length<=maxMeshes+3,name)
       assert.ok(scene.geometries.length<=maxGeometries+3,name)
     }
   }
 }
 assert.ok(maxMeshes<fixed+weapons.length)
 assert.deepEqual(p,before)
 hall.render(2,false)
 assert.equal(effects(scene).length,0)
 assert.ok(Math.abs(target.rotation.z)<1e-8)
})

test('Удержание, повторы и смена оружия не оставляют запоздалый удар',t=>{
 const {hall,scene,target}=setup(t)
 for(const kind of ['dagger','bow','lute','disc','hammer']){
   const id=items.findIndex(i=>i.kind===kind)
   const {duration,impact}=weaponProfile(id)
   hall.equip(id)
   assert.ok(hall.strike(false,false,false))
   const count=scene.meshes.length
   hall.equip(id)
   for(let j=0;j<40;j++)assert.equal(hall.strike(!!(j%2),false,false),false,kind)
   assert.equal(scene.meshes.length,count)
   hall.render(Math.max(duration,impact+.14)-.001,false)
   assert.equal(hall.strike(true,false,false),false,kind)
   hall.render(.002,false)
   assert.equal(hall.strike(true,false,false),true,kind)
   hall.render(.055,false)
   hall.equip(0)
   hall.render(impact,false)
   assert.ok(Math.abs(target.rotation.z)<1e-8,kind)
   assert.equal(effects(scene).length,0,kind)
 }
})

test('Закалка, заряд и приёмы усиливают отдачу. Экономия не отменяет попадание',t=>{
 const {hall,scene,target}=setup(t)
 const reaction=(rank,charged,special,economy,reduced)=>{
   hall.rank=rank;hall.charged=charged
   assert.equal(hall.strike(special,reduced,economy),true)
   hall.render(weaponProfile(hall.weapon).impact+.035,reduced)
   assert.equal(effects(scene).some(m=>m.metadata.weaponTrace),!economy&&!reduced)
   const value=Math.abs(target.rotation.z)
   hall.render(1.25,reduced)
   assert.equal(effects(scene).length,0)
   return value
 }
 let previous=0
 for(let i=0;i<=8;i++){
   const current=reaction(i,false,false,false,false)
   assert.ok(current>previous)
   previous=current
 }
 const charged=reaction(8,true,false,false,false)
 const special=reaction(8,true,true,false,false)
 assert.ok(special>charged&&charged>previous)
 assert.ok(Math.abs(reaction(8,true,true,true,false)-special)<1e-6)
 assert.equal(reaction(8,true,true,false,true),0)
})

test('Закрытие вычищает отдельную сцену и оставляет движок и долину активными',t=>{
 const {engine,valley,hall}=setup(t)
 for(let i=0;i<3;i++){
   const trial=i?practiceHall(engine,profile(),i):hall
   const {scene,camera}=trial
   assert.equal(engine.scenes.length,2)
   trial.equip(1)
   trial.strike(true,false,false)
   trial.render(.21,false)
   const live=scene.meshes.slice()
   trial.dispose()
   assert.ok(scene.isDisposed&&camera.isDisposed())
   assert.ok(live.every(m=>m.isDisposed()))
   assert.equal(scene.meshes.length,0)
   assert.equal(scene.geometries.length,0)
   assert.equal(engine.scenes.length,1)
   assert.equal(engine.scenes[0],valley)
   assert.ok(!valley.isDisposed)
 }
})

// A NullEngine has no framebuffer. Project the vertices, not Babylon's
// conservative skinned bounding box, which also reserves space for wings.
// Reconstruct the rigid pose and the two weighted mantle joints. Tiny
// vertex-shader-only motions (hair, fabrics, blinking) aren't sampled.
function projected(mesh,width,height){
 const matrix=mesh.computeWorldMatrix(true).multiply(mesh.getScene().getTransformMatrix())
 const v=mesh.getVerticesData('position'),palette=mesh.metadata?.palette
 const channels=palette&&mesh.getVerticesData('color')
 const joints=palette&&Array.from({length:palette.length/16},(_,i)=>Matrix.FromArray(palette,i*16))
 const point=new Vector3(),local=new Vector3(),end=new Vector3()
 let left=Infinity,top=Infinity,right=-Infinity,bottom=-Infinity
 for(let i=0;i<v.length;i+=3){
   local.set(v[i],v[i+1],v[i+2])
   if(palette){
     local.scaleInPlace(32767/16384)
     const index=Math.floor((Math.round(channels[4*i/3+3]*255)-96)/10)
     if(index===9)local.set(local.x*.873,local.y*.878,local.z*.914)
     if(index===2||index===6){local.x*=.94;local.z*=.94}
     if(index===3||index===7){local.x*=.948;local.z*=.948}
     Vector3.TransformCoordinatesToRef(local,joints[index],point)
     if(index===10){
       const u=Math.min(1,Math.max(0,(local.y+.52)/.88))
       Vector3.TransformCoordinatesToRef(local,joints[11],end)
       Vector3.LerpToRef(end,point,u*u*(3-2*u),point)
     }
     local.copyFrom(point)
   }
   Vector3.TransformCoordinatesToRef(local,matrix,point)
   const x=(1+point.x)*width/2,y=(1-point.y)*height/2
   left=Math.min(left,x);right=Math.max(right,x)
   top=Math.min(top,y);bottom=Math.max(bottom,y)
 }
 return {left,top,right,bottom}
}

for(const [width,height,freeWidth,freeHeight] of [
 [320,568,320,228],[390,844,390,564],[844,390,544,390],
 [1024,1366,1024,1142],[1366,768,1366,546],[1920,1080,1920,854]
]){
 test('Видимая область вне панели · '+width+'×'+height,t=>{
   const {hall,scene,target}=setup(t,width,height)
   const figure=scene.getMeshByName('Фигура')
   const blade=scene.getMeshByName(items[hall.weapon].name)
   function inside(mesh,freeX,freeY){
     const box=projected(mesh,width,height)
     const {left,top,right,bottom}=box
     assert.ok(left>0&&top>0&&right<freeX&&bottom<freeY,mesh.name+' '+JSON.stringify(box))
     assert.ok(right>left&&bottom>top)
     return box
   }
   hall.resize(width,height,freeWidth,freeHeight)
   hall.render(0,false)
   const body=inside(figure,freeWidth,freeHeight)
   const dummy=inside(target,freeWidth,freeHeight)
   inside(blade,freeWidth,freeHeight)
   assert.ok(body.right<dummy.left)
   assert.ok(body.bottom-body.top>Math.min(freeWidth,freeHeight)*.28)
   hall.strike(false,false,false)
   hall.render(weaponProfile(hall.weapon).impact+.04,false)
   inside(figure,freeWidth,freeHeight)
   inside(target,freeWidth,freeHeight)
   hall.render(1.3,false)
   // Verify that clearing the dock offset actually moves the composition.
   hall.resize(width,height,width,height)
   hall.render(0,false)
   const full=inside(target,width,height)
   if(freeWidth<width)assert.ok(full.left>dummy.left)
   else assert.ok(full.top>dummy.top)
   hall.resize(width,height,freeWidth,freeHeight)
   // Long blades previously left the top and the left edge during recovery.
   for(const kind of ['halberd','partisan','flamberge','naginata','atlas']){
     const id=items.findIndex(i=>i.kind===kind)
     hall.equip(id)
     hall.render(0,false)
     const weapon=scene.getMeshByName(items[id].name)
     inside(weapon,freeWidth,freeHeight)
     hall.strike(true,false,false)
     hall.render(weaponProfile(id).contact,false)
     inside(weapon,freeWidth,freeHeight)
     for(let step=0;step<4;step++){
       hall.render(.032,false)
       inside(weapon,freeWidth,freeHeight)
     }
   }
 })
}
