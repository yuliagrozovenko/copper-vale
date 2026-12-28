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
