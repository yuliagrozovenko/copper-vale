import test from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {localDB} from '../localdb.mjs'
import {play} from '../server.mjs'
import {readRealm,saveRealm} from '../battle.mjs'
import {privateRealm} from '../platforms/local.mjs'
import {preview,scopeFor} from '../platforms/profile.mjs'
import {level,recruit,upgrade} from '../shared/rules.mjs'
import {finishContract,merit} from '../shared/tide.mjs'
import {earnedProducts} from '../shared/store.mjs'
import {unpack} from '../shared/wire.mjs'

const room='valley',key='a'.repeat(32),start=1700000000000
const hash=s=>createHash('sha256').update(s).digest('hex').slice(0,24)
const guest=hash('vale-'+key),member=name=>hash('member-'+name)
const take={cmd:{type:'take',arg:0,nonce:'1234abcd'}}
const payload={room,key,session:'b'.repeat(12),wire:37,x:0,z:-16}
function legacy(rich){
 const p=upgrade({...recruit(),xp:rich?9945:340,coins:rich?773:22})
 delete p.schemaVersion
 for(const i of rich?[0,6,7,8,9,10,11,12,185]:[0])finishContract(p,i)
 return p
}
function checkHero(p,old){
 assert.equal(level(p.xp),level(old.xp))
 for(const k of ['xp','coins','bag','gems','tide'])assert.deepEqual(p[k],old[k],k)
 assert.equal(merit(p).count,merit(old).count)
 assert.deepEqual(earnedProducts(p),earnedProducts(old))
 assert.equal(p.schemaVersion,1)
}
function server(){
 const db=localDB()
 const sql=(s,...args)=>db.prepare(s).bind(...args)
 const seed=(id,p)=>sql('INSERT OR REPLACE INTO heroes VALUES(?,?,?)',room,id,typeof p==='string'?p:JSON.stringify(p)).run()
 const read=id=>sql('SELECT profile FROM heroes WHERE room=? AND owner=?',room,id).first()?.profile
 const state=()=>sql('SELECT state FROM realms WHERE room=?',room).first()?.state
 let seq=0
 const post=async(name,opts={},ms=(seq+1)*100,status=200)=>{
   const headers={'content-type':'application/json'}
   if(name)headers['oai-authenticated-user-id']=name
   const body=JSON.stringify({...payload,seq:++seq,...opts})
   const r=await play(new Request('https://game.test/play',{method:'POST',headers,body}),db,start+ms)
   assert.equal(r.status,status)
   return r.json()
 }
 return {seed,read,state,post,sql}
}
function device(){
 const map=new Map([['valley.hero.0',key]])
 return {map,getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)}
}
function tab(s,scope,opening){
 const request=privateRealm(s,scope,()=>start,opening)
 let seq=0
 return async options=>{
   const r=await request('/play',{body:JSON.stringify({...payload,seq:++seq,...options})})
   assert.equal(r.status,200)
   return r.json()
 }
}
for(const edition of ['vk','ok'])test(edition+' reload restores the committed hero, not another account, app or backup',async()=>{
 const s=device(),params=(id,app=51)=>scopeFor(edition,'?vk_app_id='+app+'&vk_user_id='+id)
 const a=await params(101),b=await params(202),other=await params(101,52)
 const slot=scope=>'copper.'+scope+'.valley.'+guest
 const old=legacy(true),poor=legacy(false)
 for(const scope of [edition,a,b,other])s.setItem(slot(scope),JSON.stringify(scope===a?old:poor))
 s.setItem(slot(a)+'.previous',JSON.stringify(poor))
 s.setItem(slot(b)+'.previous',JSON.stringify(old))
 const open=tab(s,a),first=unpack(await open())
 const changed=unpack(await open({...take,revision:first.revision}),first)
 assert.notEqual(changed.revision,first.revision)
 assert.equal(changed.profile.accepted,true)
 assert.equal((await open({revision:changed.revision})).revision,1)
 const saved=s.getItem(slot(a))
 assert.deepEqual(JSON.parse(saved),changed.profile)
 const second=unpack(await tab(s,b)({revision:changed.revision}))
 checkHero(second.profile,poor)
 assert.equal(second.profile.accepted,false)
 assert.equal(s.getItem(slot(b)+'.previous'),JSON.stringify(old))
 assert.equal(s.getItem(slot(other)),JSON.stringify(poor))
 assert.equal(s.getItem(slot(edition)),JSON.stringify(poor))
 const snap=await preview(s,a)
 const reopened=unpack(await tab(s,a,snap)({revision:changed.revision}))
 assert.equal(reopened.id,changed.id)
 assert.notEqual(reopened.revision,changed.revision)
 assert.deepEqual(reopened.profile,snap.profile)
 assert.equal(s.getItem(slot(a)),saved)
 checkHero(reopened.profile,old)
})
test('A stale local tab cannot acknowledge another checkpoint, even when idle',async()=>{
 const s=device(),a=tab(s,'vk'),first=await a()
 await tab(s,'vk')(take)
 const before=[...s.map]
 await assert.rejects(a({revision:first.revision}),/conflict/)
 assert.deepEqual([...s.map],before)
})
test('A changed preview or device key cannot silently select a different hero',async()=>{
 const s=device(),snap=await preview(s,'ok')
 await tab(s,'ok')(take)
 await assert.rejects(tab(s,'ok',snap)(),/conflict/)
 const post=tab(s,'ok',await preview(s,'ok'))
 await post()
 s.setItem('valley.hero.0','f'.repeat(32))
 await assert.rejects(post(),/conflict/)
})
test('Unknown save schemas and malformed masks never commit, including guest conversion',async()=>{
 for(const bad of ['{',{...legacy(true),schemaVersion:2},{...legacy(true),schemaVersion:'1'},
   {...legacy(true),schemaVersion:1,tide:undefined},{...legacy(false),tide:{done:'511'}}]){
   const raw=typeof bad==='string'?bad:JSON.stringify(bad)
   for(const [id,who] of [[guest,null],[member('A'),'A'],[guest,'A']]){
     const db=server()
     db.seed(id,raw)
     assert.equal((await db.post(who,take,0,503)).retry,true)
     assert.equal(db.state(),undefined)
     assert.equal(db.read(id),raw)
     if(id===guest)assert.equal(db.read(member('A')),undefined)
   }
   const s=device()
   s.setItem('copper.vk.valley.'+guest,raw)
   const before=[...s.map]
   await assert.rejects(tab(s,'vk')(),/damaged/)
   assert.deepEqual([...s.map],before)
 }
})
test('A live invalid profile cannot be upgraded or grant rights to another player',async()=>{
 const db=server()
 await db.post('A')
 const w=readRealm(db.state())
 w.players[member('A')].profile.tide.done=-1
 db.sql('UPDATE realms SET state=?',saveRealm(w)).run()
 const state=db.state(),saved=db.read(member('A'))
 await db.post('B',{},1000,503)
 assert.equal(db.state(),state)
 assert.equal(db.read(member('A')),saved)
 assert.equal(db.read(member('B')),undefined)
 await db.post('B',{},15000)
})
test('Reconnect, busy device and wire 36 to 37 preserve both members and the unclaimed guest',async()=>{
 const db=server(),a=legacy(true),b=legacy(false)
 db.seed(member('A'),a);db.seed(member('B'),b);db.seed(guest,b)
 const old=await db.post('A',{wire:36},0)
 assert.notDeepEqual(old.profile.tide.wings,a.tide.wings)
 const now=await db.post('A',{revision:old.revision},100)
 assert.ok(now.profile)
 checkHero(now.profile,a)
 const second=await db.post('B',{revision:now.revision},200)
 checkHero(second.profile,b)
 assert.equal((await db.post('A',{key:'d'.repeat(32)},300,409)).busy,true)
 const back=await db.post('A',{key:'d'.repeat(32),session:'c'.repeat(12),revision:now.revision},15000)
 checkHero(back.profile,a)
 assert.equal(back.id,now.id)
 assert.equal(db.read(guest),JSON.stringify(b))
 checkHero(JSON.parse(db.read(member('B'))),b)
})
test('One tick migrating two active players issues independent profile revisions',async()=>{
 const db=server()
 await db.post('A');await db.post('B')
 const w=readRealm(db.state())
 for(const who of ['A','B']){
   const actor=w.players[member(who)]
   actor.profile=legacy(who==='A')
   delete actor.profile.sparseStats
 }
 db.sql('UPDATE realms SET state=?',saveRealm(w)).run()
 const a=await db.post('A')
 const b=await db.post('B',{revision:a.revision})
 assert.ok(b.profile)
 assert.notEqual(a.revision,b.revision)
 checkHero(b.profile,legacy(false))
 checkHero(a.profile,legacy(true))
})
test('Stale commands from A cannot be applied as B or consume the device guest',async()=>{
 const db=server(),guestRaw=legacy(false)
 db.seed(member('A'),legacy(true));db.seed(guest,guestRaw)
 const a=await db.post('A'),before=db.state()
 const r=await db.post('B',{...take,expectedId:a.id},500,409)
 assert.equal(r.accountChanged,true)
 assert.equal(db.state(),before)
 assert.equal(db.read(member('B')),undefined)
 assert.equal(db.read(guest),JSON.stringify(guestRaw))
 const b=await db.post('B',{},600)
 checkHero(b.profile,guestRaw)
 assert.equal(b.profile.accepted,false)
 assert.equal(db.read(guest),undefined)
 checkHero(JSON.parse(db.read(member('A'))),legacy(true))
})
test('Concurrent first sign-ins consume the guest only once, even on a lost room revision',async()=>{
 const db=server(),p=legacy(true)
 db.seed(guest,p)
 const frames=await Promise.all(['A','B'].map(who=>db.post(who,{},0)))
 assert.equal(db.read(guest),undefined)
 assert.deepEqual(frames.map(f=>f.profile.xp).sort((a,b)=>a-b),[0,p.xp])
 for(const f of frames){
   assert.deepEqual(f.profile,JSON.parse(db.read(f.id)))
   if(f.profile.xp)checkHero(f.profile,p)
   else assert.equal(earnedProducts(f.profile).size,0)
 }
})
