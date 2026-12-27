import test from 'node:test'
import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {devices,pendingDevice,contracts} from '../shared/tide.mjs'
const {outputFiles}=await build({entryPoints:['src/deviceProfiles.ts'],bundle:true,format:'esm',platform:'node',write:false})
const {deviceProfiles,deviceIndex}=await import('data:text/javascript;base64,'+Buffer.from(outputFiles[0].contents).toString('base64'))
test('У каждого этапа механизма свой профиль по подтверждённым координатам',()=>{
 assert.equal(deviceProfiles.length,devices.length)
 assert.equal(new Set(deviceProfiles.map(p=>p.seed)).size,devices.length)
 assert.equal(new Set(deviceProfiles.map(p=>p.family)).size,8)
 for(const [i,d] of devices.entries()){
   assert.equal(deviceIndex(d.quest,d.x,d.z),i)
   assert.equal(deviceIndex(d.quest,d.x+.001,d.z),-1)
   const {slot,color,seed,accent,pulse}=deviceProfiles[i]
   assert.equal(pendingDevice({tide:{active:d.quest,count:contracts[d.quest].need,beacon:slot}}),d)
   assert.ok(Number.isInteger(color)&&color>0&&color<=0xffffff)
   assert.ok(Number.isInteger(seed)&&seed>0&&seed<=65535)
   assert.ok(accent>=.095&&accent<=.235&&pulse>=3.4&&pulse<=5)
 }
 assert.equal(deviceIndex(-1,NaN,Infinity),-1)
})
test('Материал зависит от задания даже при совпадении имён',()=>{
 const moons=devices.flatMap((d,i)=>d.name==='Луна'?[deviceProfiles[i].family]:[])
 assert.deepEqual(new Set(moons),new Set(['bloom','chime','light']))
})
