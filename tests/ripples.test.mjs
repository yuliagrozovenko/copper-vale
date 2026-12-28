import test from 'node:test'
import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {foes} from '../shared/rules.mjs'

const {outputFiles}=await build({stdin:{contents:`
 export {Geo,r} from './src/geo'
 export {ferns,riverbed} from './src/river'
 export {fragmentFor,vertexSource} from './src/paint'
 export {creature,effects} from './src/actors'
 export {Vector3} from '@babylonjs/core/Maths/math.vector'
 export {NullEngine} from '@babylonjs/core/Engines/nullEngine'
 export {Scene} from '@babylonjs/core/scene'
`,resolveDir:process.cwd()},bundle:true,format:'esm',platform:'node',write:false})
const game=await import('data:text/javascript;base64,'+Buffer.from(outputFiles[0].contents).toString('base64'))
const {Geo,ferns,riverbed,NullEngine,Scene,creature,effects,Vector3}=game
function setup(t){
 const engine=new NullEngine(),s=new Scene(engine)
 t.after(()=>engine.dispose())
 return s
}

test('Водная сетка и кувшинки используют одну геометрию, обе детализации совпадают по границам',t=>{
 const s=setup(t)
 const count=low=>{
   const geo=new Geo()
   riverbed(geo,low)
   const m=geo.make('Вода',s,null)
   const p=m.getVerticesData('position'),c=m.getVerticesData('color')
   const corners=new Set(),pads=new Set()
   for(let j=0;j<p.length;j+=3){
     const x=p[j],y=p[j+1],z=p[j+2],id=Math.round(c[j/3*4+3]*255)
     assert.ok(Number.isFinite(x+y+z))
     if(id===1){
       assert.equal(y,0)
       corners.add(x+','+z)
     }else{
       assert.equal(id,16)
       assert.ok(y>.045&&y<.24)
       if(Math.abs(y-.052)<.001)pads.add(x+','+z)
     }
   }
   for(const x of [-48,49])for(const z of [-12,28])assert.ok(corners.has(x+','+z))
   assert.equal(corners.size,low?22*8:41*14)
   assert.equal(pads.size,low?28:56)
   return m.isUnIndexed?m.getTotalVertices():m.getTotalIndices()
 }
 assert.ok(count(true)<count(false)*.41)
})

test('У папоротников остаются те же корни после смены качества',()=>{
 const roots=low=>{
   const g=new Geo()
   ferns(g,low)
   const a=g.pos,roots=new Set()
   for(let i=0;i<a.length;i+=9){
     assert.ok(Number.isFinite(a[i]+a[i+1]+a[i+2]))
     if(i%(low?3*6*9:6*20*9)===0)roots.add(a.slice(i,i+3).join(','))
   }
   assert.equal(roots.size,36)
   return roots
 }
 assert.deepEqual(roots(false),roots(true))
})

test('Десять новых вариантов моделей используют только заданные суставы и реагируют на замах и гибель',t=>{
 const s=setup(t)
 for(const kind of [5,6,9,10,11]){
   const q={kind,id:'m1',x:0,z:-16,hp:foes[kind].hp,focus:'',wind:0}
   const sizes=[false,true].map(low=>{
     const m=creature(s,{},q,low)
     m.update(q,1,.04,1000,true)
     const [body,...others]=m.root.getChildMeshes().filter(mesh=>mesh.metadata?.palette)
     assert.equal(others.length,0)
     const pose=body.metadata.palette,first=pose.slice(),colors=body.getVerticesData('color')
     for(let i=3;i<colors.length;i+=4){
       const tag=Math.round(255*colors[i])
       const joint=Math.floor(tag>=236?(tag-236)/2:(tag-96)/10)
       assert.ok(joint>=0&&joint<13)
       assert.equal(pose[joint*16+15],1)
     }
     m.update({...q,wind:1100,focus:'hero'},1.06,.06,1060,true)
     assert.notDeepEqual(pose,first)
     assert.equal(pose[208],0)
     const dead={...q,hp:0}
     for(let i=1;i<=17;i++)m.update(dead,1.06+i*.05,.05,1060+i*50,true)
     assert.ok(pose.every(Number.isFinite)&&pose[208]>0)
     m.update(q,2,.09,2000,true)
     assert.equal(pose[208],0)
     const size=body.isUnIndexed?body.getTotalVertices():body.getTotalIndices()
     m.dispose()
     return size
   })
   assert.ok(sizes[1]<sizes[0],foes[kind].name)
 }
})

test('У 66 заклинаний один ограниченный пул сияний. При экономии и крупном плане остаётся базовый эффект',t=>{
 const s=setup(t),point=new Vector3(0,0,-16)
 let detailed=false
 const fx=effects(s,{},false,()=>detailed),glows=()=>s.meshes.filter(m=>m.name==='Сияние заклинания')
 for(const mode of [effects(s,{},true),fx]){
   mode.magic(point,2);mode.update(.11,1,null,[])
   assert.equal(glows().length,0)
   assert.ok(s.meshes.some(m=>m.metadata?.fxInstance&&m.isEnabled()))
   mode.clear()
 }
 detailed=true
 const hues=new Set()
 for(let path=0;path<66;path++){
   fx.magic(point,path)
   fx.update(.05,1,null,[])
   const current=glows().find(m=>m.isEnabled()&&m.metadata.age<.06)
   assert.ok(current&&Number.isFinite(current.metadata.hue))
   hues.add(current.metadata.hue)
 }
 assert.equal(hues.size,6)
 const list=glows()
 assert.equal(list.length,5)
 assert.equal(new Set(list.map(m=>m.geometry)).size,1)
 assert.equal(new Set(list.map(m=>m.material)).size,1)
 assert.ok(list[0].material.needAlphaBlending()&&list[0].material.disableDepthWrite)
 const angle=list[0].rotation.y
 fx.update(.12,1.12,null,[])
 assert.notEqual(list[0].rotation.y,angle)
 fx.clear()
 assert.ok(list.every(m=>!m.isEnabled()))
 fx.magic(point,2);fx.update(.11,2,null,[]);fx.update(1.3,3.3,null,[])
 assert.ok(list.every(m=>!m.isEnabled()))
})
