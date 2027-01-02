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
    const res=await request('/play',{body:JSON.stringify({wire:37,x:0,z:-16,room:'valley',key,session,seq:++seq,...options})})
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

import {preview,readProfile,scopeFor} from '../platforms/profile.mjs'
import {recruit,camps} from '../shared/rules.mjs'
import {unpack} from '../shared/wire.mjs'
import {interact} from '../social.mjs'
import {createRealm,saveRealm,readRealm} from '../battle.mjs'

function fixture(){
 const map=new Map([['valley.hero.0',key]])
 return {
   map,getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v),
   get length(){return map.size},key:i=>[...map.keys()][i]
 }
}
const take={cmd:{type:'take',arg:0,nonce:'1234abcd'}}
test('Wire 37 round-trip, sparse ACK, 36 projection, future refusal and legacy saves',async()=>{
 const storage=fixture(),post=start(storage)
 const first=unpack(await post())
 assert.equal(first.mobs.length,camps.length)
 const name='copper.yandex.valley.'+first.id
 const delta=await post({revision:first.revision})
 assert.equal(delta.revision,1)
 assert.deepEqual(unpack(delta,first).profile,first.profile)
 const legacy={...recruit(),xp:780,coins:107,gems:[1,3],lanterns:41}
 storage.setItem(name,JSON.stringify(legacy))
 const previous=await preview(storage,'yandex')
 assert.deepEqual(previous.profile,legacy)
 const old=await start(storage)({wire:36})
 assert.equal(old.id,first.id)
 const resumed=unpack(await start(storage)())
 for(const k of ['xp','coins','gems','lanterns','bag','weapon','armor'])assert.deepEqual(resumed.profile[k],legacy[k])
 assert.equal(resumed.profile.ranks.length,66)
 const before=[...storage.map]
 const res=await privateRealm(storage,'yandex')('/play',{body:JSON.stringify({wire:38,x:0,z:-16,a:0,c:0,n:0,v:0,j:0,room:'valley',key})})
 assert.equal(res.status,503)
 assert.deepEqual([...storage.map],before)
})
test('An acknowledged quest survives retry, quota failure, conflict and a new tab',async()=>{
 const storage=fixture(),post=start(storage)
 const {id}=await post()
 const name='copper.yandex.valley.'+id,original=storage.getItem(name)
 const write=storage.setItem
 storage.setItem=(k,v)=>{if(k===name)throw Error('quota');write(k,v)}
 await assert.rejects(post(take),/quota/)
 assert.equal(storage.getItem(name),original)
 storage.setItem=write
 await post(take)
 assert.equal(storage.getItem(name+'.previous'),original)
 const saved=await preview(storage,'yandex')
 assert.equal(saved.profile.accepted,true)
 await post(take)
 const second=start(storage)
 assert.equal(unpack(await second()).profile.accepted,true)
 const modified=JSON.stringify({...saved.profile,coins:115})
 write(name,modified)
 await assert.rejects(post({cmd:{type:'path',arg:1,nonce:'1234bcde'}}),/conflict/)
 assert.equal(storage.getItem(name),modified)
})
test('A missing device key, a broken save or primary deletion never starts a blank hero',async()=>{
 const storage=fixture()
 const {id}=await start(storage)()
 const name='copper.yandex.valley.'+id
 storage.setItem(name+'.previous',storage.getItem(name))
 for(const value of ['','null','{','{}','[]']){
   storage.setItem(name,value)
   await assert.rejects(start(storage)(),/damaged/)
   assert.equal(storage.getItem(name),value)
 }
 storage.map.delete(name)
 assert.throws(()=>readProfile(storage,name),/damaged/)
 storage.map.delete('valley.hero.0')
 await assert.rejects(preview(storage,'yandex'),/damaged/)
 await assert.rejects(preview(storage,'vk.1234'),/damaged/)
 assert.equal(storage.getItem('valley.hero.0'),null)
})
test('VK/OK partition by network, app and local user, with the legacy guest untouched',async()=>{
 const params='?vk_user_id=9&vk_app_id=8',storage=fixture()
 const scopes=await Promise.all([scopeFor('vk',params),scopeFor('vk',params+'&vk_client=ok'),scopeFor('vk',params.replace('=9','=7')),scopeFor('vk',params.replace('=8','=6'))])
 assert.equal(scopes[1],await scopeFor('ok',params))
 assert.equal(new Set(scopes).size,4)
 await start(storage,'vk')(take)
 for(const scope of scopes){
   const p=await preview(storage,scope)
   assert.equal(p.profile,null)
   if(scope.startsWith('vk.'))assert.equal(p.legacy,true)
   await start(storage,scope)()
 }
 assert.equal((await preview(storage,'vk')).profile.accepted,true)
 assert.equal((await preview(storage,scopes[0])).profile.accepted,false)
})
test('A report references a visible message, survives a room checkpoint and is de-duplicated',()=>{
 const w=createRealm(),a={id:'alpha'},b={id:'beta'},other={id:'other'}
 w.clock=10000
 assert.equal(interact(w,a,'chat','Привет!'),'')
 assert.match(interact(w,b,'report','alpha:10000'),/сохранена/)
 assert.match(interact(w,b,'report','alpha:10000'),/уже/)
 assert.equal(readRealm(saveRealm(w)).reports.length,1)
 w.clock+=3000
 a.group='team'
 interact(w,a,'groupchat','Рядом с мостом')
 assert.match(interact(w,other,'report','alpha:13000'),/недоступно/)
 assert.match(interact(w,b,'chat','https://example.invalid'),/без ссылок/)
 assert.equal(w.chat.length,2)
})

test('Private profiles protect all 48-bit contract pages and keep the previous checkpoint intact',async()=>{
 const storage=fixture()
 const {id}=await start(storage)()
 const name='copper.yandex.valley.'+id
 const previous=storage.getItem(name)
 storage.setItem(name+'.previous',previous)
 const hero={...JSON.parse(previous),xp:9945,coins:773}
 const valid={active:-1,done:2**47+511,count:0,used:false,mods:{}}
 const broken=[null,'',0,false,[],{}, {active:0}]
 for(const field of ['done','medals','seals','wings']){
   for(const n of [false,'511',null,[],{},-1,0.5,2**48,Number.MAX_SAFE_INTEGER])
     broken.push({...valid,[field]:n})
 }
 for(const tide of broken){
   const raw=JSON.stringify({...hero,tide})
   storage.setItem(name,raw)
   assert.throws(()=>readProfile(storage,name),/damaged/,raw)
   await assert.rejects(preview(storage,'yandex'),/damaged/)
   await assert.rejects(start(storage)(),/damaged/)
   assert.equal(storage.getItem(name),raw)
   assert.equal(storage.getItem(name+'.previous'),previous)
 }
})

test('Pre-contract heroes migrate and high bits of all four contract pages survive reload',async()=>{
 const storage=fixture()
 const {id}=await start(storage)()
 const name='copper.yandex.valley.'+id
 const before={...JSON.parse(storage.getItem(name)),xp:9945,coins:773}
 delete before.schemaVersion
 delete before.tide
 for(const fields of [null,{done:0},{done:2**47+511},{done:2**48-1,medals:2**47,seals:2**40+9,wings:2**41+1}]){
   const hero=fields?{...before,tide:{active:-1,count:0,mods:{},used:false,...fields}}:before
   const raw=JSON.stringify(hero)
   storage.setItem(name,raw)
   assert.equal(readProfile(storage,name),raw)
   await start(storage)()
   await start(storage)()
   const current=JSON.parse(readProfile(storage,name))
   assert.equal(current.xp,before.xp)
   assert.equal(current.coins,before.coins)
   for(const [k,v]of Object.entries(fields??{done:0}))assert.equal(current.tide[k],v)
 }
})

test('Contract masks reject unreleased wings and migration does not rotate over an existing reserve',async()=>{
 const storage=fixture()
 const {id}=await start(storage)()
 const name='copper.yandex.valley.'+id,prior=name+'.previous'
 const before={...JSON.parse(storage.getItem(name)),xp:9945,coins:773}
 delete before.schemaVersion
 delete before.tide
 const previous=JSON.stringify({...before,xp:11111,coins:921,tide:{active:-1,done:511,used:false,count:0,mods:{}}})
 storage.setItem(prior,previous)
 storage.setItem(name,JSON.stringify(before))
 await start(storage)()
 const restored=JSON.parse(storage.getItem(name))
 assert.equal(storage.getItem(prior),previous)
 assert.equal(restored.tide.done,0)
 assert.equal(restored.xp,9945)
 for(const wings of [2**42,2**47,2**48-1]){
   const bad=JSON.stringify({...restored,tide:{...restored.tide,wings}})
   storage.setItem(name,bad)
   await assert.rejects(start(storage)(),/damaged/)
   assert.equal(storage.getItem(name),bad)
   assert.equal(storage.getItem(prior),previous)
 }
 storage.setItem(name,JSON.stringify({...restored,tide:{...restored.tide,wings:2**42-1}}))
 const valid=storage.getItem(name)
 await start(storage)(take)
 assert.equal(storage.getItem(prior),valid)
})
