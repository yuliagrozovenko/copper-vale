import test from 'node:test'
import assert from 'node:assert/strict'
import {runInNewContext} from 'node:vm'
import {setImmediate as flush} from 'node:timers/promises'
import {build} from 'esbuild'

const client=await build({
 entryPoints:['src/xsenplay.ts'],bundle:true,format:'iife',globalName:'client',write:false,
 define:{__XSENPLAY__:'true',__SOLO__:'false'}
})
const guest={account:null},member={account:{id:'test'},ticket:'a'.repeat(43)}
function fixture(){
 let now=0,changes=0
 const calls=[],timers=new Map()
 const context={
   AbortController,location:{hostname:'copper.xsenplay.ru'},performance:{now:()=>now},
   setTimeout(fn,ms){timers.set(fn,ms);return fn},clearTimeout(fn){timers.delete(fn)},
   fetch(url,options){
     const {resolve,reject,promise}=Promise.withResolvers()
     const signal=options.signal
     signal?.addEventListener('abort',()=>reject(Error('aborted')),{once:true})
     calls.push({signal,reply:data=>resolve({ok:true,json:async()=>data}),fail:()=>reject(Error('offline'))})
     return promise
   }
 }
 runInNewContext(client.outputFiles[0].text,context)
 const portal=context.client.identity(()=>changes++)
 const check=()=>portal.check(new AbortController().signal)
 async function enter(data=guest,elapsed=60000){
   const first=check()
   calls[0].reply(data)
   assert.equal(await first,true)
   now=elapsed
 }
 return {portal,enter,check,calls,timers,advance:ms=>now+=ms,changes:()=>changes}
}

test('The XsenPlay adapter can check a guest without an AbortSignal',async()=>{
 const {portal,calls}=fixture()
 const first=portal.check()
 calls[0].reply(guest)
 assert.equal(await first,true)
 assert.equal(portal.headers().authorization,undefined)
})

test('Returning to a verified guest starts a fresh check without blocking world traffic',async()=>{
 const {portal,enter,check,calls,timers,changes}=fixture()
 await enter(guest,7000)
 portal.resume()
 assert.equal(await check(),true)
 assert.equal(await check(),true)
 assert.equal(calls.length,2)
 assert.equal(timers.size,1)
 portal.resume()
 assert.equal(calls[1].signal.aborted,true)
 assert.equal(await check(),true)
 assert.equal(calls.length,3)
 calls[2].reply(member)
 await flush()
 assert.equal(timers.size,0)
 assert.equal(changes(),1)
 assert.equal(portal.headers().authorization,undefined)
})

test('A visibility change cannot bypass first entry, a 401 or member verification',async()=>{
 for(const kind of ['initial','401','member']){
   const {portal,enter,check,calls}=fixture()
   if(kind!=='initial')await enter(kind==='401'?guest:member,7000)
   if(kind==='401')portal.invalidate()
   portal.resume()
   const count=calls.length
   const pending=check()
   assert.equal(calls.length,count+1)
   calls.at(-1).fail()
   await assert.rejects(pending,/offline/)
   const again=check()
   calls.at(-1).reply(guest)
   assert.equal(await again,kind!=='member')
   assert.equal(portal.headers().authorization,undefined)
 }
})

test('A slow guest refresh never blocks /play or starts duplicate checks',async()=>{
 const {portal,enter,check,calls,timers,advance}=fixture()
 await enter()
 const world=new AbortController()
 assert.equal(await portal.check(world.signal),true)
 world.abort()
 assert.equal(calls[1].signal.aborted,false)
 for(let i=0;i<5;i++)assert.equal(await check(),true)
 assert.equal(calls.length,2)
 assert.equal(timers.size,1)
 const [expire]=timers.keys()
 expire()
 await flush()
 assert.equal(calls[1].signal.aborted,true)
 assert.equal(timers.size,0)
 assert.equal(await check(),true)
 assert.equal(calls.length,2)
 advance(5000)
 assert.equal(await check(),true)
 assert.equal(calls.length,3)
 calls[2].reply(guest)
 await flush()
 assert.equal(timers.size,0)
 advance(59999)
 await check()
 assert.equal(calls.length,3)
 assert.equal(portal.headers().authorization,undefined)
})

test('A sign-in during guest play stops the session without adopting a ticket',async()=>{
 const {portal,enter,check,calls,changes}=fixture()
 await enter()
 await check()
 calls[1].reply(member)
 await flush()
 assert.equal(changes(),1)
 assert.equal(portal.headers().authorization,undefined)
})

test('Invalidation cancels an outstanding probe and requires a fresh identity',async()=>{
 const {portal,enter,check,calls,changes}=fixture()
 await enter()
 await check()
 portal.invalidate()
 assert.equal(calls[1].signal.aborted,true)
 const forced=check()
 calls[2].fail()
 await assert.rejects(forced,/offline/)
 const again=check()
 calls[3].reply(member)
 assert.equal(await again,false)
 assert.equal(changes(),0)
 assert.equal(portal.headers().authorization,undefined)
})

test('First entry and authenticated refresh still wait for the portal',async()=>{
 const start=fixture()
 const first=start.check()
 start.calls[0].fail()
 await assert.rejects(first,/offline/)
 const {portal,enter,check,calls}=fixture()
 await enter(member)
 const pending=check()
 calls[1].fail()
 await assert.rejects(pending,/offline/)
 const logout=check()
 calls[2].reply(guest)
 assert.equal(await logout,false)
 assert.equal(portal.headers().authorization,undefined)
})
