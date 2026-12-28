import test from 'node:test'
import assert from 'node:assert/strict'
import {build} from 'esbuild'

const modules=await build({stdin:{contents:`
 export {Geo} from './src/geo'
 export {tress} from './src/steel'
 export {wildflowers} from './src/wildflowers'
 export {NullEngine} from '@babylonjs/core/Engines/nullEngine'
 export {Scene} from '@babylonjs/core/scene'
`,resolveDir:process.cwd()},bundle:true,format:'esm',platform:'node',write:false})
const {Geo,tress,wildflowers,NullEngine,Scene}=await import('data:text/javascript;base64,'+Buffer.from(modules.outputFiles[0].contents).toString('base64'))

test('Вес ветра не зависит от цвета, основание стебля остаётся неподвижным',t=>{
 const e=new NullEngine(),s=new Scene(e)
 t.after(()=>e.dispose())
 const g=new Geo()
 const tags=m=>Array.from(m.getVerticesData('color')).filter((_,i)=>i%4===3).map(v=>Math.round(v*255))
 g.plant([1,0,1],[2,0,1],[2,1,1],0xffffff,0x000000,0x004499,0,1,2)
 assert.deepEqual(tags(g.tiles('sample',s,null)[0]),[80,81,82])
 function bed(low){
   const geo=new Geo()
   wildflowers(geo,low)
   const counts=[0,0,0]
   for(const m of geo.tiles('garden',s,null)){
     for(const tag of tags(m)){
       assert.ok(tag>=80&&tag<=82)
       counts[tag-80]++
     }
     m.dispose()
   }
   assert.ok(counts.every(x=>x>0))
   return counts
 }
 const full=bed(false),lite=bed(true)
 assert.deepEqual(bed(true),lite)
 assert.ok(lite.every((n,i)=>n<full[i]*.42))
})

test('У пряди сохраняются концы, плавные нормали и границы после упаковки',t=>{
 const e=new NullEngine(),s=new Scene(e)
 t.after(()=>e.dispose())
 const guide=[[0,.3,0],[.09,.21,.03],[.13,.14,-.01],[.12,.01,-.11],[.16,-.08,-.16]]
 for(const compact of [false,true]){
   const g=new Geo(4,false,compact)
   g.mode=15;g.joint=9
   tress(g,guide,.02,0xc0ad75)
   const m=g.make('tress',s,null)
   const n=compact?4:6,k=compact?5:9
   assert.equal(m.getTotalVertices(),n*k)
   assert.equal(m.getTotalIndices(),6*n*(k-1))
   assert.ok(m.getVerticesData('normal').every(Number.isFinite))
   const pos=m.getVerticesData('position')
   for(const [idx,p] of [[0,guide[0]],[k-1,guide.at(-1)]]){
     // Indices are packed in face order. Pick the first vertex of each
     // lower edge, or the corresponding end of the last upper edge.
     const indices=m.getIndices(),ring=[]
     for(let i=0;i<n;i++){
       const corner=idx?6*((k-2)*n+i)+2:6*i+1
       const start=indices[corner]*3
       ring.push(...pos.slice(start,start+3))
     }
     for(let j=0;j<3;j++){
       const avg=ring.filter((_,i)=>i%3===j).reduce((a,b)=>a+b,0)/n
       assert.ok(Math.abs(avg*32767/16384-p[j])<.0001)
     }
   }
 }
})
