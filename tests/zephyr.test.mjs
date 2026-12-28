import test from 'node:test'
import assert from 'node:assert/strict'
import {createRealm,simulate,saveRealm,readRealm} from '../battle.mjs'
import {cap,power,gleam,level,threat,beaconAt,beaconDist} from '../shared/rules.mjs'
import {finishContract,strikesNeeded} from '../shared/tide.mjs'
import {beforeZephyr,depths,unpack} from '../shared/wire.mjs'
import {localDB} from '../localdb.mjs'
import {play} from '../server.mjs'
import {earnedProducts,products} from '../shared/store.mjs'

const origin={x:0,z:-16,c:0,n:0,j:0,a:0,v:0,wire:37}
let nonce=0
const command=(type,arg)=>({type,arg,nonce:(++nonce).toString(16).padStart(12,'0')})
function setup(){
 const w=createRealm()
 const go=(id,ms=1,type,arg=0)=>{
   const p=w.players[id],cmd=type?command(type,arg):undefined
   return simulate(w,id,{...origin,x:p?.x??0,z:p?.z??-16,anchor:p?.revive,cmd},null,(w.clock||200000)+ms)
 }
 go('a');go('b')
 return {go,w,a:w.players.a,b:w.players.b,m:w.mobs[337]}
}


test('Версия 3.7 не получает предметы каравана, в 3.8 видны ротор и жезл',()=>{
 const {go}=setup()
 go('a',1,'path',64);go('a',1,'saveSet',0)
 go('b',1,'path',65)
 go('a',1,'sail',180)
 const frame=go('a',1,'contract',180),old=beforeZephyr(frame)
 assert.equal(old.profile.tide.active,-1)
 assert.deepEqual(old.profile.sets,{})
 assert.ok(old.profile.bag.every(i=>i<202))
 assert.equal(old.others[0].path,0)
 assert.equal(old.mobs.length,328)
 const decoded=unpack(JSON.parse(JSON.stringify(depths(frame,null,'rev'))))
 assert.equal(decoded.others[0].weapon,203)
 assert.equal(decoded.mobs.length,338)
 assert.equal(decoded.profile.sets[0].weapon,202)
})
test('Публичный сервер отклоняет тестовую покупку, в песочнице возврат снимает свечение',async()=>{
 const db=localDB(),shop=new Map()
 let seq=0
 async function post(type,arg,sandbox){
   const body={room:'forest',session:'c'.repeat(12),key:'c'.repeat(32),seq:++seq,x:0,z:-16,wire:37,comet:true,cmd:command(type,arg)}
   const res=await play(new Request('https://game.local/play',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)}),db,200000+seq*240,sandbox)
   assert.equal(res.status,200)
   return res.json()
 }
 const initial=await post('simulateProduct',33)
 assert.equal(initial.sandbox,undefined)
 assert.equal((await post('comet',0)).profile.comet||false,false)
 const demo=(await post('simulateProduct',33,shop)).sandbox
 assert.ok(demo.comet)
 assert.equal(demo.breakStatus,'intro')
 assert.equal(demo.finished,0)
 assert.equal((await post('simulateProduct',0,shop)).sandbox.breakStatus,'off')
 const dressed=await post('comet',0,shop)
 assert.equal(dressed.profile.comet,true)
 assert.equal(power(initial.profile),power(dressed.profile))
 const refund=await post('simulateRefund',33,shop)
 assert.equal(refund.profile.comet||false,false)
 assert.equal(refund.sandbox.noAds,true)
 assert.deepEqual(refund.sandbox.history[0],{index:33,refund:true})
 assert.equal((await post('comet',0,shop)).profile.comet||false,false)
})
test('Эффект «Хвост кометы» выдаётся навсегда за финал и не увеличивает силу',()=>{
 const {go,a,w}=setup()
 finishContract(a.profile,185)
 const strength=power(a.profile)
 go('a',1,'comet')
 const hero=readRealm(saveRealm(w)).players.a.profile
 assert.equal(gleam(hero),29)
 assert.equal(power(hero),strength)
 assert.ok(earnedProducts(hero).has('comet_trail'))
 assert.equal(level(3541799),164)
 assert.equal(level(3541800),165)
})
test('Боевые приёмы PvP не дают обороты или шаровую молнию',()=>{
 for(const path of [64,65]){
   const {go,a,b,w}=setup()
   go('a',1,'path',path)
   b.profile.xp=200000;b.hp=cap(b.profile);a.hp=45;a.battle=w.clock
   go('a',1,'pvpCast','b')
   assert.ok(b.hp<cap(b.profile))
   assert.ok(!a.rotor&&!a.plasma)
 }
})
test('Маяки меняются местами. Посетители двух разных маяков открывают Керна',()=>{
 for(const cycle of [0,2])for(const mode of ['split','same','miss','hostile','away']){
   const {go,m,a,b,w}=setup()
   for(const p of [a,b]){p.x=346;p.z=35;p.profile.xp=200000;p.hp=cap(p.profile)-300;p.battle=w.clock}
   const hp=a.hp
   m.focus='a';m.next=w.clock;m.cycle=cycle
   go('a')
   assert.equal(m.radius,cycle?51:50)
   assert.equal(m.wind-w.clock,4640)
   assert.equal(threat(m,346,22),false)
   assert.equal(threat(m,346,33),true)
   const left=cycle?351:341,right=692-left
   a.x=left;a.z=33;b.x=mode==='same'?left:right;b.z=mode==='miss'?29:33
   assert.equal(beaconAt(m,left,33),1);assert.equal(beaconAt(m,right,33),2)
   assert.equal(beaconDist(m,right,33),0)
   assert.ok(!threat(m,right,35.64)&&threat(m,right,35.66))
   if(mode==='hostile')b.hostile=w.clock+10100
   while(m.wind>w.clock+200){if(mode!=='away')go('b',99);go('a',100)}
   go('a',201)
   assert.equal(a.hp,hp)
   assert.equal(a.volt,w.clock+12000)
   assert.equal(!!m.open,mode==='split')
   if(mode==='split'){
     assert.equal(m.open,w.clock+4100)
     assert.equal(m.next,m.open)
     assert.equal(b.hp,Math.min(cap(b.profile),hp+Math.round(.28*cap(b.profile))))
   }
   if(mode==='miss')assert.ok(b.hp<hp)
   if(mode==='same')assert.equal(b.volt,a.volt)
   if(mode==='hostile')assert.equal(b.hp,hp)
   a.x=346;a.z=35
   go('a',1,'attack',m.id)
   assert.equal(a.volt,undefined)
   assert.equal(w.events.filter(q=>q.type==='flashArc').length,1)
 }
})
test('Турбина накапливает до трёх оборотов и тратит их однократно',()=>{
 for(const count of [1,2,3,4]){
   const {go,m,a,w}=setup()
   go('a',1,'path',64)
   a.x=m.x;a.z=35;m.frozen=w.clock+15000
   go('a',1,'cast',m.id)
   for(let j=0;j<count;j++)go('a',1000,'attack',m.id)
   assert.equal(a.rotor.n,Math.min(count,3))
   a.mana=14
   go('a',1000,'special',m.id)
   assert.ok(!a.rotor)
   assert.equal(w.events.filter(e=>e.type==='turbine').length,1)
   assert.equal(w.events.find(e=>e.type==='turbine').points,Math.min(count,3))
   assert.ok(a.mana>=14+5*Math.min(count,3))
 }
})
test('Шаровая молния заряжается две секунды и истекает на девятой',()=>{
 for(const elapsed of [1999,2000,8999,9000]){
   const {go,m,a,w}=setup()
   go('a',1,'path',65)
   a.x=m.x;a.z=35;a.hp=42;a.battle=w.clock;m.frozen=w.clock+15000
   go('a',1,'cast',m.id)
   const at=a.plasma.ready-2000+elapsed
   while(at>w.clock+500){a.battle=w.clock;go('a',500)}
   go('a',at-w.clock,'attack',m.id)
   const active=elapsed>=2000&&elapsed<9000
   assert.equal(a.hp,42+(active?Math.round(.14*cap(a.profile)):0))
   assert.equal(w.events.filter(e=>e.type==='detonate').length,Number(active))
 }
})
test('Тяга небес сокращает время до умения вдвое, максимум на 5 секунд',()=>{
 for(const time of [0,8400,12000]){
   const {go,m,a,w}=setup()
   a.profile.tide.mods[a.profile.weapon]=32
   a.x=m.x;a.z=35;m.frozen=w.clock+15000
   a.chain=strikesNeeded(a.profile);a.chainEnd=w.clock+7000
   a.mana=51;a.cd.cast=w.clock+1+time
   go('a',1,'special',m.id)
   assert.equal(a.cd.cast,w.clock+time-Math.min(time/2,5000))
   assert.ok(a.mana>=59)
 }
})
test('Права тестового каталога можно заработать за прохождение',()=>{
 const {a}=setup()
 for(let i=0;i<186;i++)finishContract(a.profile,i)
 const earned=earnedProducts(a.profile)
 assert.equal(earned.size,products.length)
 for(const q of products)assert.ok(earned.has(q.id),q.id)
})
