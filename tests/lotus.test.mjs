import test from 'node:test'
import assert from 'node:assert/strict'
import {createRealm,simulate,saveRealm,readRealm} from '../battle.mjs'
import {foes,cap,power,gleam,threat,monsterSkill,level} from '../shared/rules.mjs'
import {finishContract,complete,merit,strikesNeeded} from '../shared/tide.mjs'
import {beforeLotus,depths,unpack} from '../shared/wire.mjs'
import {localDB} from '../localdb.mjs'
import {play} from '../server.mjs'
import {earnedProducts} from '../shared/store.mjs'

const origin={x:0,z:-16,c:0,n:0,j:0,a:0,v:0,wire:23}
let nonce=0
const command=(type,arg)=>({type,arg,nonce:(++nonce).toString(16).padStart(12,'0')})
function setup(){
 const w=createRealm()
 const go=(id,ms=1,type,arg=0)=>{
   const p=w.players[id],cmd=type?command(type,arg):undefined
   return simulate(w,id,{...origin,x:p?.x??0,z:p?.z??-16,anchor:p?.revive,cmd},null,(w.clock||200000)+ms)
 }
 go('a');go('b')
 return {go,w,a:w.players.a,b:w.players.b,m:w.mobs[197]}
}


test('Версия 2.3 не получает предметы заводи, в 2.4 видны кисть и колокол',()=>{
 const {go}=setup()
 go('a',1,'path',36);go('a',1,'saveSet',0)
 go('b',1,'path',37)
 go('a',1,'sail',96)
 const frame=go('a',1,'contract',96),old=beforeLotus(frame)
 assert.equal(old.profile.tide.active,-1)
 assert.deepEqual(old.profile.sets,{})
 assert.ok(old.profile.bag.every(i=>i<118))
 assert.equal(old.others[0].path,0)
 assert.equal(old.mobs.length,188)
 const decoded=unpack(JSON.parse(JSON.stringify(depths(frame,null,'rev'))))
 assert.equal(decoded.others[0].weapon,119)
 assert.equal(decoded.mobs.length,258)
 assert.equal(decoded.profile.sets[0].weapon,118)
})
test('Танец карпов меняет только облик. Возврат тестовой покупки возвращает базовый облик',async()=>{
 const db=localDB(),shop=new Map()
 let seq=0
 async function post(type,arg,sandbox){
   const body={room:'forest',session:'c'.repeat(12),key:'c'.repeat(32),seq:++seq,x:0,z:-16,wire:23,lotus:true,cmd:command(type,arg)}
   const res=await play(new Request('https://game.local/play',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)}),db,200000+seq*240,sandbox)
   assert.equal(res.status,200)
   return res.json()
 }
 const initial=await post('simulateProduct',16)
 assert.equal(initial.sandbox,undefined)
 assert.equal((await post('lotus',0)).profile.lotus||false,false)
 const demo=(await post('simulateProduct',16,shop)).sandbox
 assert.ok(demo.lotus)
 assert.equal(demo.breakStatus,'intro')
 assert.equal(demo.finished,0)
 assert.equal((await post('simulateProduct',0,shop)).sandbox.breakStatus,'off')
 const dressed=await post('lotus',0,shop)
 assert.equal(dressed.profile.lotus,true)
 assert.equal(power(initial.profile),power(dressed.profile))
 const refund=await post('simulateRefund',16,shop)
 assert.equal(refund.profile.lotus||false,false)
 assert.equal(refund.sandbox.noAds,true)
 assert.deepEqual(refund.sandbox.history[0],{index:16,refund:true})
 assert.equal((await post('lotus',0,shop)).profile.lotus||false,false)
})
test('Танец карпов выдаётся навсегда за финал и не увеличивает силу',()=>{
 const {go,a,w}=setup()
 finishContract(a.profile,101)
 const strength=power(a.profile)
 go('a',1,'lotus')
 const hero=readRealm(saveRealm(w)).players.a.profile
 assert.equal(gleam(hero),15)
 assert.equal(power(hero),strength)
 assert.ok(earnedProducts(hero).has('koi_dance'))
 assert.equal(level(1053299),94)
 assert.equal(level(1053300),95)
})
test('Третья страница не пересекается с двумя прежними, повторная сдача безопасна',()=>{
 const {w,a}=setup()
 const marks=[0,5,47,48,80,95]
 for(const i of marks)finishContract(a.profile,i)
 const legacy=readRealm(saveRealm(w)).players.a.profile
 assert.ok(!legacy.tide.seals)
 for(const i of [96,101,96])finishContract(legacy,i)
 for(let i=0;i<138;i++)assert.equal(complete(legacy,i),marks.includes(i)||i===96||i===101)
 assert.equal(merit(legacy).count,8)
 assert.equal(legacy.tide.seals,33)
})
test('Сэйрин различает двух игроков. Перемещение в последнюю секунду вызывает рябь',()=>{
 const {go,w,m,a,b}=setup()
 assert.equal(monsterSkill.length,foes.length)
 for(const q of [a,b]){
   q.profile.xp=200000;q.hp=cap(q.profile);q.mana=15
   q.group='party';q.leader='a';q.x=m.x;q.z=m.z-2
 }
 b.x+=2
 m.focus='a';m.next=w.clock
 go('a',1)
 assert.equal(m.radius,25)
 assert.ok(threat(m,a.x,a.z)&&threat(m,b.x,b.z))
 go('a',1900);go('b',900)
 const frame=simulate(w,'a',{...origin,x:a.x+.48,z:a.z},null,w.clock+100)
 assert.ok(frame.rippleUntil>m.wind)
 go('a',710)
 assert.ok(a.hp<cap(a.profile))
 assert.equal(b.hp,cap(b.profile))
 assert.ok(b.mana-a.mana>19)
 assert.equal(m.open,w.clock+4000)
})
test('Только союзник может раскрыть чужую печать и только один раз',()=>{
 function receive(ally){
   const {go,a,b,m}=setup()
   go('a',1,'path',36)
   a.x=b.x=m.x;a.z=b.z=m.z-2
   if(ally){a.group=b.group='duet';a.leader=b.leader='a'}
   go('a',1,'cast',m.id)
   assert.equal(a.ink.id,m.id)
   const hp=m.hp
   b.mana=55
   go('b',10,'special',m.id)
   assert.equal(!a.ink,ally)
   return [hp-m.hp,b.mana]
 }
 const [base,mp]=receive(false),[marked,bonus]=receive(true)
 assert.ok(Math.abs(marked-base*1.6)<2)
 assert.ok(Math.abs(bonus-mp-20)<1e-8)
})
test('Утренний звон возвращает блок и ускоряет зелье только в радиусе 12 метров',()=>{
 for(const inside of [true,false]){
   const {go,w,m,a,b}=setup()
   go('a',1,'path',37)
   a.x=m.x;a.z=m.z-2;b.x=a.x+(inside?11:13);b.z=a.z
   a.group=b.group='duet';a.leader=b.leader='a'
   const later=w.clock+8000
   a.cd.parry=b.cd.parry=b.cd.heal=later
   go('a',1,'cast',m.id)
   assert.equal(a.cd.parry,w.clock)
   assert.equal(b.cd.parry,inside?w.clock:later)
   assert.equal(b.cd.heal,inside?later-5000:later)
 }
})
test('Перламутр сокращает откат блока на четыре секунды только за заряженный приём',()=>{
 for(const charged of [true,false]){
   const {go,w,m,a}=setup()
   a.profile.ore=10
   go('a',1,'temper',18)
   assert.equal(a.profile.ore,0)
   a.x=m.x;a.z=m.z-2
   const later=a.cd.parry=w.clock+6000
   a.chainEnd=w.clock+4000;a.chain=strikesNeeded(a.profile)-(charged?0:1)
   go('a',1,'special',m.id)
   assert.equal(a.cd.parry,later-(charged?4000:0))
 }
})
test('В PvP кисть забирает ману, звон снимает защиту, эффекты PvE не переносятся',()=>{
 for(const path of [36,37]){
   const {go,a,b,w}=setup()
   go('a',1,'path',path)
   b.profile.xp=200000;b.hp=cap(b.profile);b.mana=100
   if(path===37)b.guard=w.clock+5000
   a.x=b.x;a.z=b.z-2
   go('a',1,'pvpCast',b.id)
   assert.ok(b.hp<cap(b.profile))
   if(path===36)assert.equal(b.mana,90)
   else assert.equal(b.guard,0)
   assert.ok(!a.ink)
 }
})
