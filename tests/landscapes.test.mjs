import test from 'node:test'
import assert from 'node:assert/strict'
import {build} from 'esbuild'
const {outputFiles}=await build({entryPoints:['src/paint.ts'],bundle:true,format:'esm',platform:'node',write:false})
const {landscape,fragmentFor}=await import('data:text/javascript;base64,'+Buffer.from(outputFiles[0].contents).toString('base64'))
test('Пять пейзажей сохраняют материалы героя и предупреждения, южные тени загружаются только на юге',()=>{
 for(const [x,z,id] of [[0,-16,'vale'],[346,37,'east'],[-298,37,'west'],[12,-51,'south'],[18,110,'north']]){
   const area=landscape(x,z),shader=fragmentFor(area)
   assert.equal(area,id)
   assert.equal(shader.includes('texture2D(oasisDepth'),id==='south')
   assert.equal(shader.includes('texture2D(clockDepth'),['south','north'].includes(id))
   assert.ok(shader.includes('hazard')&&shader.includes('float stitch='))
   assert.equal(shader.split('{').length,shader.split('}').length)
   assert.equal(shader.includes('undefined'),false)
 }
})
