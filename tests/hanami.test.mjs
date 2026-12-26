import test from 'node:test'
import assert from 'node:assert/strict'
import {createRealm,simulate,saveRealm,readRealm} from '../battle.mjs'
import {cap,power,gleam,level,threat,inSilver} from '../shared/rules.mjs'
import {finishContract,strikesNeeded,temperings} from '../shared/tide.mjs'
import {beforeHanami,depths,unpack} from '../shared/wire.mjs'
import {localDB} from '../localdb.mjs'
import {play} from '../server.mjs'
import {earnedProducts,simulateProduct} from '../shared/store.mjs'

test('Каждую гравировку можно узнать по названию',()=>{
 assert.equal(new Set(temperings.map(t=>t.name)).size,temperings.length)
})

const origin={x:0,z:-16,c:0,n:0,j:0,a:0,v:0,wire:33}
let nonce=0
const command=(type,arg)=>({type,arg,nonce:(++nonce).toString(16).padStart(12,'0')})
function setup(){
 const w=createRealm()
 const go=(id,ms=1,type,arg=0)=>{
   const p=w.players[id],cmd=type?command(type,arg):undefined
   return simulate(w,id,{...origin,x:p?.x??0,z:p?.z??-16,anchor:p?.revive,cmd},null,(w.clock||200000)+ms)
 }
 go('a');go('b')
 return {go,w,a:w.players.a,b:w.players.b,m:w.mobs[297]}
}


test('Версия 3.3 не получает предметы рощи, в 3.4 видны нагината и юми',()=>{
 const {go}=setup()
 go('a',1,'path',56);go('a',1,'saveSet',0)
 go('b',1,'path',57)
 go('a',1,'sail',156)
 const frame=go('a',1,'contract',156),old=beforeHanami(frame)
 assert.equal(old.profile.tide.active,-1)
 assert.deepEqual(old.profile.sets,{})
 assert.ok(old.profile.bag.every(i=>i<178))
 assert.equal(old.others[0].path,0)
 assert.equal(old.mobs.length,288)
 const decoded=unpack(JSON.parse(JSON.stringify(depths(frame,null,'rev'))))
 assert.equal(decoded.others[0].weapon,179)
 assert.equal(decoded.mobs.length,328)
 assert.equal(decoded.profile.sets[0].weapon,178)
})
test('Публичный сервер отклоняет тестовую покупку, в песочнице возврат снимает Цветение сакуры',async()=>{
 const db=localDB(),shop=new Map()
 let seq=0
 async function post(type,arg,sandbox){
   const body={room:'forest',session:'c'.repeat(12),key:'c'.repeat(32),seq:++seq,x:0,z:-16,wire:33,sakura:true,cmd:command(type,arg)}
   const res=await play(new Request('https://game.local/play',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)}),db,200000+seq*240,sandbox)
   assert.equal(res.status,200)
   return res.json()
 }
 const initial=await post('simulateProduct',27)
 assert.equal(initial.sandbox,undefined)
 assert.equal((await post('sakura',0)).profile.sakura||false,false)
 const demo=(await post('simulateProduct',27,shop)).sandbox
 assert.ok(demo.sakura)
 assert.equal(demo.breakStatus,'intro')
 assert.equal(demo.finished,0)
 assert.equal((await post('simulateProduct',0,shop)).sandbox.breakStatus,'off')
 const dressed=await post('sakura',0,shop)
 assert.equal(dressed.profile.sakura,true)
 assert.equal(power(initial.profile),power(dressed.profile))
 const refund=await post('simulateRefund',27,shop)
 assert.equal(refund.profile.sakura||false,false)
 assert.equal(refund.sandbox.noAds,true)
 assert.deepEqual(refund.sandbox.history[0],{index:27,refund:true})
 assert.equal((await post('sakura',0,shop)).profile.sakura||false,false)
})
test('Эффект «Цветение сакуры» выдаётся навсегда за финал и не увеличивает силу',()=>{
 const {go,a,w}=setup()
 finishContract(a.profile,161)
 const strength=power(a.profile)
 go('a',1,'sakura')
 const hero=readRealm(saveRealm(w)).players.a.profile
 assert.equal(gleam(hero),25)
 assert.equal(power(hero),strength)
 assert.ok(earnedProducts(hero).has('cherry_bloom'))
 assert.equal(level(2680799),144)
 assert.equal(level(2680800),145)
})
test('Боевые приёмы PvP не дают серию и возвратную стрелу',()=>{
 for(const path of [56,57]){
   const {go,a,b,w}=setup()
   go('a',1,'path',path)
   b.profile.xp=200000;b.hp=cap(b.profile);a.hp=45;a.battle=w.clock
   go('a',1,'pvpCast','b')
   assert.ok(b.hp<cap(b.profile))
   assert.ok(!a.blossom&&!a.recall)
 }
})
test('Восток и запад полумесяца совпадают с подсказкой. Свет получают все укрывшиеся',()=>{
 for(const dir of [1,-1])for(const together of [true,false]){
   const {go,m,a,b,w}=setup()
   for(const p of [a,b]){p.x=250;p.z=35;p.profile.xp=200000;p.hp=cap(p.profile)}
   m.focus='a';m.next=w.clock;m.cycle=dir===1?0:2
   go('a')
   assert.equal(m.radius,dir===1?42:43)
   assert.equal(m.wind-w.clock,4600)
   assert.ok(threat(m,250,33))
   assert.ok(inSilver(m,250+6*dir,33))
   assert.ok(threat(m,250+6.001*dir,33))
   assert.ok(threat(m,250+2.29*dir,33))
   assert.ok(!threat(m,250+2.31*dir,33))
   assert.ok(!threat(m,250,22))
   a.x=250+4.25*dir;a.z=33;b.x=together?a.x:250;b.z=33
   const hp=a.hp
   while(m.wind>w.clock+200){go('b',99);go('a',100)}
   go('a',201)
   assert.equal(a.hp,hp)
   assert.equal(a.moonray,w.clock+7500)
   assert.equal(!!b.moonray,together)
   assert.equal(b.hp<hp,!together)
   a.x=m.x;a.z=35;a.hp=53
   const first=m.hp
   go('a',1,'attack',m.id)
   const second=m.hp
   assert.equal(a.hp,53+Math.round(.1*cap(a.profile)))
   assert.ok(!a.moonray)
   go('a',980,'attack',m.id)
   assert.ok(first-second>second-m.hp&&second>m.hp)
 }
})
test('Серия нагинаты считает один шаг за взмах и не расходуется при неверном порядке',()=>{
 const {go,m,a,w}=setup()
 go('a',1,'path',56)
 a.x=m.x;a.z=35;m.frozen=w.clock+15000
 const f=go('a',1,'cast',m.id)
 assert.deepEqual(f.blossom,{step:0,until:w.clock+10000})
 a.hp=35
 go('a',1000,'attack',m.id)
 go('a',1000,'attack',m.id)
 assert.equal(a.blossom.step,1)
 go('a',1000,'special',m.id)
 assert.equal(a.blossom.step,2)
 const hp=a.hp
 go('a',1000,'attack',m.id)
 assert.ok(!a.blossom)
 assert.equal(a.hp,hp+Math.round(.18*cap(a.profile)))
})
test('Стрела повторно проверяет дистанцию через две секунды и исчезает за пределами 22 м',()=>{
 const series=[]
 for(const d of [6.99,7,22,22.01]){
   const {go,m,a,w}=setup()
   go('a',1,'path',57)
   a.x=250;a.z=35;m.frozen=w.clock+7000
   const f=go('a',1,'cast',m.id)
   assert.deepEqual(f.recall,{id:m.id,at:w.clock+2000})
   a.z=m.z-d
   const initial=m.hp
   go('a',1999)
   assert.equal(m.hp,initial)
   const mana=a.mana
   go('a',1)
   series.push(initial-m.hp)
   assert.equal(a.mana-mana>14,d<=22)
   assert.ok(!a.recall)
 }
 assert.ok(series[0]>0)
 assert.ok(Math.abs(2*series[0]-series[1])<=1)
 assert.equal(series[1],series[2])
 assert.equal(series[3],0)
})
test('Весенний родник лечит ниже половины здоровья только при заряженном ударе',()=>{
 for(const charged of [true,false]){
   const {go,m,a,w}=setup(),p=a.profile
   a.x=250;a.z=35;m.frozen=w.clock+6000
   a.hp=30;p.tide.mods[p.weapon]=28
   a.chain=charged?strikesNeeded(p):0;a.chainEnd=w.clock+1200
   go('a',1,'special',m.id)
   assert.equal(a.hp,30+(charged?Math.round(.22*cap(p)):0))
 }
})
test('Мастерская не продаёт части повторно. Возврат сохраняет заработанные льготы',()=>{
 const p={tide:{}},a={}
 const buy=(i)=>simulateProduct(a,command('simulateProduct',i),p)
 buy(28);buy(2);buy(3)
 assert.ok(a.workshop&&!a.smith_pass&&!a.forge_pass)
 assert.equal(a.history.length,1)
 for(let i=0;i<12;i++)finishContract(p,i)
 simulateProduct(a,command('simulateRefund',28),p)
 assert.ok(!a.workshop&&earnedProducts(p).has('smith_pass')&&!earnedProducts(p).has('forge_pass'))
 buy(28)
 assert.ok(!a.workshop)
 for(let i=12;i<18;i++)finishContract(p,i)
 assert.ok(earnedProducts(p).has('workshop')&&earnedProducts(p).has('forge_pass'))
 for(const i of [2,3]){
   const account={},newHero={tide:{}}
   simulateProduct(account,command('simulateProduct',i),newHero)
   simulateProduct(account,command('simulateProduct',28),newHero)
   assert.ok(!account.workshop&&account.history.length===1)
 }
})
test('Публичная игра игнорирует мастерскую, песочница включает и отменяет обе льготы',async()=>{
 const db=localDB(),shop=new Map()
 let seq=0
 async function post(type,sandbox){
   const body={room:'temple',session:'d'.repeat(12),key:'d'.repeat(32),seq:++seq,x:0,z:-16,wire:33,cmd:command(type,28)}
   const res=await play(new Request('https://game.local/play',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)}),db,200000+seq*240,sandbox)
   assert.equal(res.status,200)
   return res.json()
 }
 const initial=await post('simulateProduct')
 assert.equal(initial.sandbox,undefined)
 const demo=await post('simulateProduct',shop)
 assert.ok(demo.sandbox.workshop&&demo.sandbox.craft&&demo.sandbox.forge)
 assert.equal(power(demo.profile),power(initial.profile))
 const refund=await post('simulateRefund',shop)
 assert.ok(!refund.sandbox.workshop&&!refund.sandbox.craft&&!refund.sandbox.forge)
})
