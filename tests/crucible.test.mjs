import test from 'node:test'
import assert from 'node:assert/strict'
import {createRealm,simulate,saveRealm,readRealm} from '../battle.mjs'
import {foes,cap,power,gleam,smelting,monsterSkill,level} from '../shared/rules.mjs'
import {finishContract,complete,merit,strikesNeeded} from '../shared/tide.mjs'
import {beforeCrucible,depths,unpack} from '../shared/wire.mjs'
import {localDB} from '../localdb.mjs'
import {play} from '../server.mjs'
import {earnedProducts} from '../shared/store.mjs'

const origin={x:0,z:-16,c:0,n:0,j:0,a:0,v:0,wire:24}
let nonce=0
const command=(type,arg)=>({type,arg,nonce:(++nonce).toString(16).padStart(12,'0')})
function setup(){
 const w=createRealm()
 const go=(id,ms=1,type,arg=0)=>{
   const p=w.players[id],cmd=type?command(type,arg):undefined
   return simulate(w,id,{...origin,x:p?.x??0,z:p?.z??-16,anchor:p?.revive,cmd},null,(w.clock||200000)+ms)
 }
 go('a');go('b')
 return {go,w,a:w.players.a,b:w.players.b,m:w.mobs[207]}
}


test('Версия 2.4 не получает предметы горна, в 2.5 видны двуручник и скипетр',()=>{
 const {go}=setup()
 go('a',1,'path',38);go('a',1,'saveSet',0)
 go('b',1,'path',39)
 go('a',1,'sail',102)
 const frame=go('a',1,'contract',102),old=beforeCrucible(frame)
 assert.equal(old.profile.tide.active,-1)
 assert.deepEqual(old.profile.sets,{})
 assert.ok(old.profile.bag.every(i=>i<124))
 assert.equal(old.others[0].path,0)
 assert.equal(old.mobs.length,198)
 const decoded=unpack(JSON.parse(JSON.stringify(depths(frame,null,'rev'))))
 assert.equal(decoded.others[0].weapon,125)
 assert.equal(decoded.mobs.length,238)
 assert.equal(decoded.profile.sets[0].weapon,124)
})
test('Публичный сервер отклоняет тестовую покупку, в песочнице возврат снимает Осколки солнца',async()=>{
 const db=localDB(),shop=new Map()
 let seq=0
 async function post(type,arg,sandbox){
   const body={room:'forest',session:'c'.repeat(12),key:'c'.repeat(32),seq:++seq,x:0,z:-16,wire:24,sunforge:true,cmd:command(type,arg)}
   const res=await play(new Request('https://game.local/play',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)}),db,200000+seq*240,sandbox)
   assert.equal(res.status,200)
   return res.json()
 }
 const initial=await post('simulateProduct',17)
 assert.equal(initial.sandbox,undefined)
 assert.equal((await post('sunforge',0)).profile.sunforge||false,false)
 const demo=(await post('simulateProduct',17,shop)).sandbox
 assert.ok(demo.sunforge)
 assert.equal(demo.breakStatus,'intro')
 assert.equal(demo.finished,0)
 assert.equal((await post('simulateProduct',0,shop)).sandbox.breakStatus,'off')
 const dressed=await post('sunforge',0,shop)
 assert.equal(dressed.profile.sunforge,true)
 assert.equal(power(initial.profile),power(dressed.profile))
 const refund=await post('simulateRefund',17,shop)
 assert.equal(refund.profile.sunforge||false,false)
 assert.equal(refund.sandbox.noAds,true)
 assert.deepEqual(refund.sandbox.history[0],{index:17,refund:true})
 assert.equal((await post('sunforge',0,shop)).profile.sunforge||false,false)
})
test('Эффект «Осколки солнца» выдаётся навсегда за финал и не увеличивает силу',()=>{
 const {go,a,w}=setup()
 finishContract(a.profile,107)
 const strength=power(a.profile)
 go('a',1,'sunforge')
 const hero=readRealm(saveRealm(w)).players.a.profile
 assert.equal(gleam(hero),16)
 assert.equal(power(hero),strength)
 assert.ok(earnedProducts(hero).has('sun_splinters'))
 assert.equal(level(1182299),99)
 assert.equal(level(1182300),100)
})
test('Печати всех трёх страниц независимы. За повторный финал награда не дублируется',()=>{
 const {w,a}=setup()
 const marks=[0,5,47,48,80,95,96,101,102,107]
 for(const i of [...marks,107])finishContract(a.profile,i)
 const profile=readRealm(saveRealm(w)).players.a.profile
 for(let i=0;i<126;i++)assert.equal(complete(profile,i),marks.includes(i))
 assert.equal(merit(profile).count,10)
 assert.equal(profile.tide.seals,1+32+64+2048)
})
function gate(){
 const ctx=setup(),{go,w,a,b,m}=ctx
 assert.equal(monsterSkill.length,foes.length)
 for(const q of [a,b]){
   q.profile.xp=200000;q.hp=cap(q.profile);q.group='party';q.leader='a'
   q.x=m.x+(q===a?0:1);q.z=m.z-2
 }
 m.focus=a.id;m.next=w.clock
 go('a',1)
 assert.equal(m.radius,26)
 assert.ok(smelting(m))
 return ctx
}
test('Плавку прерывают только два попадания в нужном порядке, в одиночку или в паре',()=>{
 for(const next of ['a','b']){
   const {go,w,m,a}=gate()
   go('a',10,'special',m.id)
   assert.equal(m.facets,2)
   assert.ok(a.cd.special>w.clock)
   go('a',1000,'attack',m.id)
   assert.equal(m.facets,1)
   assert.equal(a.cd.special,w.clock)
   go(next,250,'special',m.id)
   assert.equal(m.wind,0)
   assert.equal(m.open,w.clock+4000)
   assert.ok(!smelting(m))
   for(let i=0;i<21;i++){go('a',195);go('b',1)}
   assert.equal(m.inner,4.8)
   assert.equal(m.radius,16)
 }
})
test('Латы восстанавливают здоровье только при полном комплекте и точном блоке',()=>{
 for(const weapon of [124,126,127,129]){
   const {go,w,a,m}=gate()
   Object.assign(a.profile,{armor:128,weapon})
   const max=cap(a.profile)
   a.hp=Math.round(max*.5)
   m.wind=w.clock+180
   go('a',1,'parry')
   const hp=a.hp
   assert.equal(a.perfectAt,m.wind)
   go('a',190)
   assert.ok(Math.abs(a.hp-hp-(weapon===124?0:max*.1))<=1)
 }
})
test('Воля стали лечит четверть потерянного здоровья, в PvP лечение и жар не работают',()=>{
 for(const path of [38,39]){
   for(const pvp of [true,false]){
     const {go,a,b,m}=setup()
     go('a',1,'path',path)
     b.profile.xp=200000;b.hp=cap(b.profile);b.mana=100
     const target=pvp?b:m
     a.x=target.x;a.z=target.z-2
     const max=cap(a.profile),hp=a.hp=Math.floor(max/2)
     go('a',1,pvp?'pvpCast':'cast',target.id)
     assert.ok(Math.abs(a.hp-hp-(!pvp&&path===38?(max-hp)/4:0))<=1)
     assert.equal(!!a.forgeFire,path===39&&!pvp)
     if(pvp&&path===39)assert.equal(b.mana,85)
   }
 }
})
test('Серия Пиромантки расходуется за три обычных удара и ускоряет только один откат',()=>{
 const {go,w,m,a}=setup()
 go('a',1,'path',39)
 a.x=m.x;a.z=m.z-2;m.next=w.clock+10000
 go('a',1,'cast',m.id)
 const until=a.cd.cast
 for(let i=1;i<=4;i++){
   const snap=go('a',1100,'attack',m.id)
   assert.equal(snap.forgeFire?.n,i<3?i:undefined)
   assert.equal(a.cd.cast,until-(i>=3?4000:0))
 }
})
test('Несгораемая искра оставляет заряд и лечит за заряженный приём',()=>{
 const {go,w,m,a}=setup()
 a.profile.ore=10
 go('a',1,'temper',19)
 assert.equal(a.profile.ore,0)
 a.x=m.x;a.z=m.z-2
 a.chainEnd=w.clock+4000;a.chain=strikesNeeded(a.profile)
 const hp=a.hp=55
 go('a',1,'special',m.id)
 assert.equal(a.chain,1)
 assert.equal(a.chainEnd,w.clock+8000)
 assert.ok(Math.abs(a.hp-hp-cap(a.profile)*.03)<1)
})
