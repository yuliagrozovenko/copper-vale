import test from 'node:test'
import assert from 'node:assert/strict'
import {localDB} from '../localdb.mjs'
import {play} from '../server.mjs'

test('A second guest sees the returning player and fresh motion after presence expires',async()=>{
 const db=localDB(),start=Date.now()
 function guest(digit){
   const key=digit.repeat(32),session=digit.repeat(12)
   let seq=0
   return async(ms,x=0,z=-16)=>{
     const body=JSON.stringify({wire:37,room:'rejoin',key,session,seq:++seq,x,z})
     const response=await play(new Request('https://game.test/play',{
       method:'POST',headers:{'content-type':'application/json'},body
     }),db,start+ms)
     assert.equal(response.status,200)
     return response.json()
   }
 }
 const observe=guest('1'),move=guest('2')
 const observer=await observe(0)
 const first=await move(100)
 const visible=await observe(7100)
 assert.deepEqual(visible.others.map(p=>p[0]),[first.id])
 assert.deepEqual((await observe(12200)).others??[],[])
 const back=await move(15400)
 assert.equal(back.id,first.id)
 assert.ok(back.profile)
 assert.deepEqual(back.others.map(p=>p[0]),[observer.id])
 const seen=await observe(15500)
 assert.deepEqual(seen.others.map(p=>p[0]),[first.id])
 await move(15800,back.x,back.z+1)
 const moved=await observe(15900)
 assert.deepEqual(moved.others.map(p=>p[0]),[first.id])
 assert.ok(moved.others[0][2]>seen.others[0][2])
})
