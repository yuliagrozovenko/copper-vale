import test from 'node:test'
import assert from 'node:assert/strict'
import {createRealm,simulate,saveRealm,readRealm} from '../battle.mjs'
import {cap,power,gleam,level,threat,sealAt} from '../shared/rules.mjs'
import {finishContract,strikesNeeded} from '../shared/tide.mjs'
import {beforeRaven,depths,unpack} from '../shared/wire.mjs'
import {localDB} from '../localdb.mjs'
import {play} from '../server.mjs'
import {earnedProducts} from '../shared/store.mjs'

const origin={x:0,z:-16,c:0,n:0,j:0,a:0,v:0,wire:32}
let nonce=0
const command=(type,arg)=>({type,arg,nonce:(++nonce).toString(16).padStart(12,'0')})
function setup(){
 const w=createRealm()
 const go=(id,ms=1,type,arg=0)=>{
   const p=w.players[id],cmd=type?command(type,arg):undefined
   return simulate(w,id,{...origin,x:p?.x??0,z:p?.z??-16,anchor:p?.revive,cmd},null,(w.clock||200000)+ms)
 }
 go('a');go('b')
 return {go,w,a:w.players.a,b:w.players.b,m:w.mobs[287]}
}


test('Версия 3.2 не получает предметы шпиля, в 3.3 видны клинок и лампада',()=>{
 const {go}=setup()
 go('a',1,'path',54);go('a',1,'saveSet',0)
 go('b',1,'path',55)
 go('a',1,'sail',150)
 const frame=go('a',1,'contract',150),old=beforeRaven(frame)
 assert.equal(old.profile.tide.active,-1)
 assert.deepEqual(old.profile.sets,{})
 assert.ok(old.profile.bag.every(i=>i<172))
 assert.equal(old.others[0].path,0)
 assert.equal(old.mobs.length,278)
 const decoded=unpack(JSON.parse(JSON.stringify(depths(frame,null,'rev'))))
 assert.equal(decoded.others[0].weapon,173)
 assert.equal(decoded.mobs.length,308)
 assert.equal(decoded.profile.sets[0].weapon,172)
})
test('Публичный сервер отклоняет тестовую покупку, в песочнице возврат снимает Воронью стаю',async()=>{
 const db=localDB(),shop=new Map()
 let seq=0
 async function post(type,arg,sandbox){
   const body={room:'forest',session:'c'.repeat(12),key:'c'.repeat(32),seq:++seq,x:0,z:-16,wire:32,raven:true,cmd:command(type,arg)}
   const res=await play(new Request('https://game.local/play',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)}),db,200000+seq*240,sandbox)
   assert.equal(res.status,200)
   return res.json()
 }
 const initial=await post('simulateProduct',26)
 assert.equal(initial.sandbox,undefined)
 assert.equal((await post('raven',0)).profile.raven||false,false)
 const demo=(await post('simulateProduct',26,shop)).sandbox
 assert.ok(demo.raven)
 assert.equal(demo.breakStatus,'intro')
 assert.equal(demo.finished,0)
 assert.equal((await post('simulateProduct',0,shop)).sandbox.breakStatus,'off')
 const dressed=await post('raven',0,shop)
 assert.equal(dressed.profile.raven,true)
 assert.equal(power(initial.profile),power(dressed.profile))
 const refund=await post('simulateRefund',26,shop)
 assert.equal(refund.profile.raven||false,false)
 assert.equal(refund.sandbox.noAds,true)
 assert.deepEqual(refund.sandbox.history[0],{index:26,refund:true})
 assert.equal((await post('raven',0,shop)).profile.raven||false,false)
})
test('Эффект «Воронья стая» выдаётся навсегда за финал и не увеличивает силу',()=>{
 const {go,a,w}=setup()
 finishContract(a.profile,155)
 const strength=power(a.profile)
 go('a',1,'raven')
 const hero=readRealm(saveRealm(w)).players.a.profile
 assert.equal(gleam(hero),24)
 assert.equal(power(hero),strength)
 assert.ok(earnedProducts(hero).has('raven_flock'))
 assert.equal(level(2484299),139)
 assert.equal(level(2484300),140)
})
test('Боевые приёмы PvP не дают знамя и метку по монстрам',()=>{
 for(const path of [54,55]){
   const {go,a,b,w}=setup()
   go('a',1,'path',path)
   b.profile.xp=200000;b.hp=cap(b.profile);a.hp=45;a.battle=w.clock
   go('a',1,'pvpCast','b')
   assert.ok(b.hp<cap(b.profile))
   assert.ok(!a.blackMark&&!a.banner)
 }
})
test('Захват в одиночку занимает два залпа. Две разные печати открывают щит за один залп',()=>{
 for(const duo of [true,false]){
   const {go,m,a,b,w}=setup()
   for(const p of [a,b]){p.x=-202;p.z=35;p.profile.xp=200000;p.hp=cap(p.profile)}
   const resolve=()=>{
     while(m.wind>w.clock+200){go('b',99);go('a',100)}
     go('a',201)
   }
   m.focus='a';m.next=w.clock
   go('a')
   assert.equal(m.radius,40)
   assert.equal(m.wind-w.clock,4700)
   assert.ok(threat(m,-202,34))
   assert.equal(threat(m,-202,22),false)
   assert.equal(sealAt(m,-206,36.35),1)
   assert.equal(sealAt(m,-198,36.35),2)
   assert.ok(threat(m,-198,36.36))
   const hp=a.hp
   a.x=-206;a.z=34;b.x=duo?-198:-206;b.z=34
   resolve()
   assert.equal(a.hp,hp)
   if(!duo){
     assert.equal(m.chime,1)
     assert.ok(!m.open)
     m.cycle=2;m.next=w.clock
     go('a')
     assert.equal(m.radius,41)
     assert.equal(m.inner,1)
     assert.ok(threat(m,-198,34))
     b.x=-202;b.z=31;a.x=-198;a.z=30
     resolve()
     assert.ok(b.hp<hp)
     assert.equal(a.hp,hp)
   }
   assert.equal(m.open,w.clock+8100)
   assert.equal(m.next,m.open)
   assert.ok(!m.chime)
 }
})
test('Знамя лечит за два удара и достигает только союзников в пределах 11 м',()=>{
 for(const [party,d,should] of [[true,11,true],[true,11.01,false],[false,5,false]]){
   const {go,m,a,b,w}=setup()
   go('a',1,'path',54)
   a.x=m.x;a.z=35;b.x=a.x+d;b.z=35
   if(party)a.leader=b.leader=a.group=b.group='a'
   for(const c of w.mobs)c.frozen=w.clock+10000
   const f=go('a',1,'cast',m.id)
   assert.deepEqual(f.banner,{n:2,until:w.clock+8000})
   assert.equal(!!b.banner,should)
   a.hp=35
   for(let i=0;i<3;i++){
     const hp=a.hp
     go('a',970,'attack',m.id)
     assert.equal(a.hp-hp,i===2?0:Math.round(.06*cap(a.profile)))
     assert.equal(a.banner?.n||0,i?0:1)
   }
 }
})
test('Печать на противнике накапливает до трёх перьев и расходуется только особым ударом',()=>{
 const {go,m,a,w}=setup()
 go('a',1,'path',55)
 a.x=m.x;a.z=35
 m.frozen=w.clock+10000
 const f=go('a',1,'cast',m.id)
 assert.deepEqual(f.blackMark,{id:m.id,n:0,until:w.clock+9000})
 for(let i=1;i<=4;i++){
   go('a',975,'attack',m.id)
   assert.equal(a.blackMark.n,Math.min(i,3))
 }
 const hp=m.hp
 go('a',975,'special',m.id)
 assert.ok(hp>m.hp)
 assert.ok(!a.blackMark)
})
test('Клич гарнизона ускоряет восстановление умения только за заряженный удар',()=>{
 for(const charged of [true,false]){
   const {go,m,w,a}=setup()
   const p=a.profile
   a.x=m.x;a.z=m.z-2;m.next=w.clock+9000
   p.tide.mods[p.weapon]=27
   a.chain=charged?strikesNeeded(p):0;a.chainEnd=w.clock+1000
   const end=a.cd.cast=w.clock+7000
   go('a',1,'special',m.id)
   assert.equal(end-a.cd.cast,charged?4000:0)
 }
})
