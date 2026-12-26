// Cost of simulating a quiet two-player room, excluding storage and network.
// Use the same input sequence on different revisions to compare changes.
import {depths} from '../shared/wire.mjs'
import {createRealm,simulate,advanceFrame,saveRealm} from '../battle.mjs'
import {performance} from 'node:perf_hooks'

const inputs=[{x:0,z:-16,c:0,a:0,n:0,j:0,v:0,wire:36},{x:1.55,z:-16,c:0,a:0,n:0,j:0,v:0,wire:36}]
// --packet measures simulation and protocol encoding. --snapshot keeps
// the full intermediate list for an apples-to-apples comparison.
const packet=process.argv.includes('--packet')
const direct=packet&&!process.argv.includes('--snapshot')
const step=direct?advanceFrame:simulate
function bench(ticks){
 const w=createRealm()
 const start=performance.now()
 for(let tick=0;tick<ticks;tick++){
   const now=200000+tick*200
   for(let i=0;i<2;i++){
     const frame=step(w,i?'b':'a',inputs[i],null,now)
     if(packet)depths(frame,1,1,direct?w.mobs:undefined)
   }
 }
 return {usPerRequest:Math.round((performance.now()-start)*1000/(ticks*2)),savedBytes:Buffer.byteLength(saveRealm(w))}
}
bench(480)
const samples=Array.from({length:7},()=>bench(1250))
console.log(JSON.stringify(samples.sort((a,b)=>a.usPerRequest-b.usPerRequest)[3]))
