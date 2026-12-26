import test from 'node:test'
import assert from 'node:assert/strict'
import {createRealm,simulate,saveRealm,readRealm} from '../battle.mjs'
import {cap,power,gleam,level,threat} from '../shared/rules.mjs'
import {finishContract,strikesNeeded} from '../shared/tide.mjs'
import {beforeFjord,depths,unpack} from '../shared/wire.mjs'
import {localDB} from '../localdb.mjs'
import {play} from '../server.mjs'
import {earnedProducts} from '../shared/store.mjs'

const origin={x:0,z:-16,c:0,n:0,j:0,a:0,v:0,wire:26}
let nonce=0
const command=(type,arg)=>({type,arg,nonce:(++nonce).toString(16).padStart(12,'0')})
function setup(){
 const w=createRealm()
 const go=(id,ms=1,type,arg=0)=>{
   const p=w.players[id],cmd=type?command(type,arg):undefined
   return simulate(w,id,{...origin,x:p?.x??0,z:p?.z??-16,anchor:p?.revive,cmd},null,(w.clock||200000)+ms)
 }
 go('a');go('b')
 return {go,w,a:w.players.a,b:w.players.b,m:w.mobs[227]}
}


test('Версия 2.6 не получает предметы фьорда, в 2.7 видны клевец и рог',()=>{
 const {go}=setup()
 go('a',1,'path',42);go('a',1,'saveSet',0)
 go('b',1,'path',43)
 go('a',1,'sail',114)
 const frame=go('a',1,'contract',114),old=beforeFjord(frame)
 assert.equal(old.profile.tide.active,-1)
 assert.deepEqual(old.profile.sets,{})
 assert.ok(old.profile.bag.every(i=>i<136))
 assert.equal(old.others[0].path,0)
 assert.equal(old.mobs.length,218)
 const decoded=unpack(JSON.parse(JSON.stringify(depths(frame,null,'rev'))))
 assert.equal(decoded.others[0].weapon,137)
 assert.equal(decoded.mobs.length,258)
 assert.equal(decoded.profile.sets[0].weapon,136)
})
test('Публичный сервер отклоняет тестовую покупку, в песочнице возврат снимает Полярное сияние',async()=>{
 const db=localDB(),shop=new Map()
 let seq=0
 async function post(type,arg,sandbox){
   const body={room:'forest',session:'c'.repeat(12),key:'c'.repeat(32),seq:++seq,x:0,z:-16,wire:26,polar:true,cmd:command(type,arg)}
   const res=await play(new Request('https://game.local/play',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)}),db,200000+seq*240,sandbox)
   assert.equal(res.status,200)
   return res.json()
 }
 const initial=await post('simulateProduct',19)
 assert.equal(initial.sandbox,undefined)
 assert.equal((await post('polar',0)).profile.polar||false,false)
 const demo=(await post('simulateProduct',19,shop)).sandbox
 assert.ok(demo.polar)
 assert.equal(demo.breakStatus,'intro')
 assert.equal(demo.finished,0)
 assert.equal((await post('simulateProduct',0,shop)).sandbox.breakStatus,'off')
 const dressed=await post('polar',0,shop)
 assert.equal(dressed.profile.polar,true)
 assert.equal(power(initial.profile),power(dressed.profile))
 const refund=await post('simulateRefund',19,shop)
 assert.equal(refund.profile.polar||false,false)
 assert.equal(refund.sandbox.noAds,true)
 assert.deepEqual(refund.sandbox.history[0],{index:19,refund:true})
 assert.equal((await post('polar',0,shop)).profile.polar||false,false)
})
test('Эффект «Полярное сияние» выдаётся навсегда за финал и не увеличивает силу',()=>{
 const {go,a,w}=setup()
 finishContract(a.profile,119)
 const strength=power(a.profile)
 go('a',1,'polar')
 const hero=readRealm(saveRealm(w)).players.a.profile
 assert.equal(gleam(hero),18)
 assert.equal(power(hero),strength)
 assert.ok(earnedProducts(hero).has('northern_lights'))
 assert.equal(level(1462799),109)
 assert.equal(level(1462800),110)
})
function storm(){
 const ctx=setup(),{go,w,a,b,m}=ctx
 for(const q of [a,b]){
   q.profile.xp=200000;q.hp=cap(q.profile);q.group='party';q.leader='a'
   q.x=-7;q.z=115
 }
 m.focus=a.id;m.next=w.clock
 go('a',1)
 assert.equal(m.radius,29)
 return ctx
}
test('Две полосы за рунами защищают от Белой бури, сектор перед ними открыт',()=>{
 const {go,m,a,b}=storm()
 const health=a.hp
 for(const x of [-13,-1]){
   assert.ok(!threat(m,x,112))
   assert.ok(threat(m,x,114))
   assert.ok(threat(m,x-2.16,112))
 }
 a.x=-13;a.z=112
 for(let k=0;k<22;k++){go('a',195);go('b',1)}
 assert.equal(a.hp,health)
 assert.ok(b.hp<health)
})
test('Отражение в последнюю секунду открывает Иргарда на 5 с, ранний блок только защищает',()=>{
 for(const ms of [1001,1000,285]){
   const {w,m,a,b,go}=storm(),health=a.hp
   m.wind=w.clock+ms+1
   go('a',1,'parry')
   go('b',ms)
   assert.equal(a.hp,health)
   assert.ok(b.hp<health)
   assert.equal(m.open>w.clock,ms<=1000)
   if(ms<=1000){
     assert.equal(m.open,w.clock+5000)
     const f=unpack(JSON.parse(JSON.stringify(depths(go('b'),null,'new'))))
     assert.equal(f.mobs[227].open,m.open)
     assert.equal(w.events.filter(e=>e.type==='reflectStorm').length,1)
   }
 }
})
test('Ярость ограничена тремя зарядами, тратится за умение и истекает через восемь секунд',()=>{
 for(const expired of [false,true]){
   const {go,w,m,a}=setup()
   go('a',1,'path',42)
   a.x=m.x;a.z=m.z-2;m.next=w.clock+22000
   for(let i=1;i<=4;i++)assert.equal(go('a',990,'attack',m.id).rage.n,Math.min(i,3))
   if(expired)for(let k=0;k<41;k++)go('a',200)
   const f=go('a',990,'cast',m.id)
   assert.equal(f.rage,undefined)
   assert.equal(w.events.some(e=>e.type==='frenzy'&&e.points===75),!expired)
 }
})
test('Скальд снимает горение и ускоряет приём у союзников в радиусе 12 метров',()=>{
 for(const [party,d,ok] of [[true,12,true],[true,12.1,false],[false,5,false]]){
   const {go,w,m,a,b}=setup()
   go('a',1,'path',43)
   a.x=m.x;a.z=m.z-2;b.x=m.x+d;b.z=a.z
   if(party){a.group=b.group='party';a.leader=b.leader='a'}
   const until=w.clock+8000
   for(const q of [a,b])q.slow=q.burn=q.burnTick=q.cd.special=until
   go('a',1,'cast',m.id)
   assert.equal(a.slow,0);assert.equal(a.burn,0)
   assert.equal(b.cd.special,until-(ok?4000:0))
   assert.equal(b.burn,ok?0:until)
 }
})
test('Ледяной панцирь снимает горение и даёт три секунды защиты',()=>{
 const {go,w,m,a}=setup()
 a.profile.ore=10
 go('a',1,'temper',21)
 a.x=m.x;a.z=m.z-2
 a.chainEnd=w.clock+4000;a.chain=strikesNeeded(a.profile)
 a.burn=a.burnTick=w.clock+1000
 go('a',1,'special',m.id)
 assert.equal(a.burn,0)
 assert.equal(a.guard,w.clock+3000)
})
test('Дальние лагеря спят до приближения игрока, лечение раненых продолжается',()=>{
 const {go,w,a}=setup(),mob=w.mobs[218],other=w.mobs[219]
 const pos=[mob.x,mob.z]
 other.hp-=50
 const hp=other.hp
 go('a',230)
 assert.deepEqual([mob.x,mob.z],pos)
 assert.ok(other.hp>hp)
 a.x=mob.x;a.z=mob.z-8
 go('a',230)
 assert.notDeepEqual([mob.x,mob.z],pos)
})
