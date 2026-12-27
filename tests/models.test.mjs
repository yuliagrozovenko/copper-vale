import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'

for(const model of ['dragoon','kestrel','herald','warlock','spring','miko','inquisitor','cantor','moonhunter','dreamer','vanguard','maestro','aeronaut','fulgur'])test('GLB с полным набором движений · '+model,async()=>{
 const file=await readFile(new URL('../models/'+model+'.glb',import.meta.url))
 assert.equal(file.toString('ascii',0,4),'glTF')
 assert.equal(file.readUInt32LE(4),2)
 assert.equal(file.readUInt32LE(8),file.length)
 const end=20+file.readUInt32LE(12)
 const {animations,nodes,skins,buffers,accessors,bufferViews,meshes}=JSON.parse(file.toString('utf8',20,end))
 const bin=file.subarray(end+8)
 assert.equal(bin.length,buffers[0].byteLength)
 assert.deepEqual(animations.map(a=>a.name),['Idle','Run','Attack','Special','Fall'])
 const joints=skins[0].joints
 assert.equal(joints.length,14)
 assert.equal(accessors[skins[0].inverseBindMatrices].count,joints.length)
 const data=i=>{
   const a=accessors[i],v=bufferViews[a.bufferView]
   assert.ok(v.byteOffset+v.byteLength<=bin.length)
   return bin.subarray(v.byteOffset,v.byteOffset+v.byteLength)
 }
 const checked=new Set()
 for(const {attributes,indices} of meshes[0].primitives){
   const count=accessors[attributes.POSITION].count
   const ids=data(indices)
   for(let i=0;i<ids.length;i+=2)assert.ok(ids.readUInt16LE(i)<count)
   if(checked.has(attributes.POSITION))continue
   checked.add(attributes.POSITION)
   const weights=data(attributes.WEIGHTS_0),bones=data(attributes.JOINTS_0)
   assert.equal(weights.length,count*4)
   assert.ok(bones.every(j=>j<joints.length))
   for(let i=0;i<weights.length;i+=4)assert.equal(weights[i]+weights[i+1]+weights[i+2]+weights[i+3],255)
 }
 assert.equal(checked.size,2)
 for(const clip of animations){
   const targets=new Set(clip.channels.map(q=>q.target.node))
   assert.ok(targets.has(skins[0].skeleton))
   if(clip.name==='Special'||clip.name==='Attack')assert.ok(targets.has(joints.at(-1)))
   if(clip.name==='Run')assert.ok(targets.has(1)&&targets.has(5))
   for(const {target,sampler} of clip.channels){
     const {input,output}=clip.samplers[sampler]
     assert.ok(nodes[target.node]&&joints.includes(target.node))
     assert.equal(accessors[input].count,accessors[output].count)
     const keys=data(input)
     for(let i=4;i<keys.length;i+=4)assert.ok(keys.readFloatLE(i)>keys.readFloatLE(i-4))
     if(target.path==='rotation'){
       const q=data(output)
       for(let i=0;i<q.length;i+=16){
         const length=Math.hypot(q.readFloatLE(i),q.readFloatLE(i+4),q.readFloatLE(i+8),q.readFloatLE(i+12))
         assert.ok(Math.abs(length-1)<1e-5)
       }
     }
   }
 }
})
