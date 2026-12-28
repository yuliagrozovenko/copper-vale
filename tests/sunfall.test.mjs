import test from 'node:test'
import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {camps,foes} from '../shared/rules.mjs'

const modules=await build({stdin:{contents:`
 export {creature} from './src/actors'
 export {atmosphere} from './src/sky'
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
   const pose=()=>parts(twin).map(m=>m.rotation.asArray())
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
