import test from 'node:test'
import assert from 'node:assert/strict'
import {sync} from '../server.mjs'
import {localDB} from '../localdb.mjs'
const db=localDB()
const update=async(char,params={},tm=0)=>{
 const resp=await sync(new Request('http://local/presence',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({room:'start',key:char.repeat(32),x:2,z:5,a:.77,j:0,v:0,c:1,n:5,...params})}),db,tm)
 return {...await resp.json(),status:resp.status}
}
test('Два игрока видят координаты, повороты и прыжок друг друга',async()=>{
 const first=await update('a');assert.equal(first.others.length,0)
 const second=await update('b',{j:.81,a:1.75})
 assert.equal(second.others[0].id,first.id)
 const frame=await update('a',{x:3,z:-16})
 assert.equal(frame.others[0].id,second.id)
 assert.equal(frame.others[0].j,.81)
 assert.equal(frame.others[0].a,1.75)
 assert.equal((await update('b')).others[0].z,-16)
 assert.equal((await update('c',{room:'other'})).others.length,0)
 await update('a',{leave:true})
 assert.equal((await update('b')).others.length,0)
 assert.equal((await update('d',{},12500)).others.length,0)
})
test('Невозможные данные не попадают в мир',async()=>{
 for(let item of [{c:11},{room:'bad!'},{j:81},{x:'0'},{n:200}])assert.equal((await update('a',item)).status,400)
})
