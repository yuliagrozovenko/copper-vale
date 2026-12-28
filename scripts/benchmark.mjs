import {build} from 'esbuild'
import {mkdir} from 'node:fs/promises'
import {execFileSync} from 'node:child_process'
import {localDB} from '../localdb.mjs'
import {play} from '../server.mjs'
import {createRealm,simulate,saveRealm} from '../battle.mjs'

await mkdir('.dev',{recursive:true})
const outfile='.dev/benchmark.mjs'
await build({entryPoints:['scripts/meadow.ts'],platform:'node',bundle:true,format:'esm',outfile})
const samples=Array.from({length:5},()=>JSON.parse(execFileSync(process.execPath,[outfile,...process.argv.slice(2)],{encoding:'utf8'}).trim().split('\n').at(-1)))
const median=k=>samples.map(x=>x[k]).sort((a,b)=>a-b)[2]
console.table(Object.fromEntries(['ms','rssMiB','shadowBytes','staticBytes','lanternBytes','effectMeshes','heroBytes','draws','vertices','nearHero','farHero'].map(k=>[k,median(k)])))

const db=localDB(),ack=[null,null]
let bytes=0,count=0
for(let seq=1;seq<=52;seq++){
 for(let i=0;i<2;i++){
   const session=(i?'b':'a').repeat(12)
   const body=JSON.stringify({x:i*1.55,z:-16,room:'bench',key:session.padEnd(32,'c'),c:i||undefined,n:i||undefined,wire:37,session,seq,revision:ack[i]})
   const r=await play(new Request('https://game.local/play',{method:'POST',headers:{'content-type':'application/json'},body}),db,100000+seq*198)
   if(!r.ok)throw Error('Network failed')
   const raw=await r.text()
   const rev=JSON.parse(raw).revision
   if(rev!==1)ack[i]=rev
   if(seq>2){count++;bytes+=Buffer.byteLength(raw)}
 }
}
console.log('Средняя длина ответа /play в байтах по '+count+' пакетам — '+bytes/count)

// Compare both encodings of the exact same instance, independent of network payloads.
const world=createRealm()
for(let tick=0;tick<30;tick++)for(const id of ['a','b']){
 simulate(world,id,{x:id==='a'?0:1.55,z:-16,c:0,a:0,n:0,j:0,v:0,wire:37},null,200000+200*tick)
}
const full=Buffer.byteLength(JSON.stringify(world)),short=Buffer.byteLength(saveRealm(world))
console.log('Запись мира с двумя героями в покое, байт. Полная '+full+', компактная '+short+' (−'+(100-100*short/full).toFixed(1)+'%)')
