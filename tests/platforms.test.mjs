import assert from 'node:assert/strict'
import test from 'node:test'
import {privateRealm} from '../platforms/local.mjs'
import {randomBytes} from 'node:crypto'

const key=randomBytes(16).toString('hex')
const start=(storage,edition='yandex')=>{
 const request=privateRealm(storage,edition)
 const session=randomBytes(6).toString('hex')
 let seq=0
 return async(options={})=>{
    const res=await request('/play',{body:JSON.stringify({wire:36,x:0,z:-16,room:'valley',key,session,seq:++seq,...options})})
    assert.equal(res.status,200)
    return res.json()
 }
}

test('Standalone builds resume a private hero, isolate platforms and have no test purchases',async()=>{
 const store=new Map()
 const storage={getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)}
 const post=start(storage)
 const first=await post()
 assert.equal(first.sandbox,undefined)
 const buy=await post({cmd:{type:'simulateProduct',arg:0,nonce:'abbaabbaabba'}})
 assert.equal(buy.sandbox,undefined)
 assert.equal(store.size,1)
 await post({leave:true})
 const next=await start(storage)()
 assert.equal(next.id,first.id)
 for(const edition of ['vk','ok','rustore'])await start(storage,edition)()
 assert.deepEqual(Array.from(store.keys(),k=>k.split('.')[1]),['yandex','vk','ok','rustore'])
})

test('A failed local checkpoint does not advance the private world or poison its request queue',async()=>{
 let full=true,saved=0
 const post=start({getItem:()=>null,setItem(){if(full)throw Error('quota');saved++}})
 await assert.rejects(post(),/quota/)
 assert.equal(saved,0)
 full=false
 const resumed=await post()
 assert.ok(resumed.id)
 assert.equal(saved,1)
})
