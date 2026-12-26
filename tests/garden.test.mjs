import test from 'node:test'
import assert from 'node:assert/strict'
import {createRealm,simulate,saveRealm,readRealm} from '../battle.mjs'
import {cap,power,gleam,level} from '../shared/rules.mjs'
import {finishContract,strikesNeeded} from '../shared/tide.mjs'
import {beforeGarden,depths,unpack} from '../shared/wire.mjs'
import {localDB} from '../localdb.mjs'
import {play} from '../server.mjs'
import {earnedProducts} from '../shared/store.mjs'

const origin={x:0,z:-16,c:0,n:0,j:0,a:0,v:0,wire:25}
let nonce=0
const command=(type,arg)=>({type,arg,nonce:(++nonce).toString(16).padStart(12,'0')})
function setup(){
 const w=createRealm()
 const go=(id,ms=1,type,arg=0)=>{
   const p=w.players[id],cmd=type?command(type,arg):undefined
   return simulate(w,id,{...origin,x:p?.x??0,z:p?.z??-16,anchor:p?.revive,cmd},null,(w.clock||200000)+ms)
 }
 go('a');go('b')
 return {go,w,a:w.players.a,b:w.players.b,m:w.mobs[217]}
}


test('Версия 2.5 не получает предметы сада, в 2.6 видны клинки и челнок',()=>{
 const {go}=setup()
 go('a',1,'path',40);go('a',1,'saveSet',0)
 go('b',1,'path',41)
 go('a',1,'sail',108)
 const frame=go('a',1,'contract',108),old=beforeGarden(frame)
 assert.equal(old.profile.tide.active,-1)
 assert.deepEqual(old.profile.sets,{})
 assert.ok(old.profile.bag.every(i=>i<130))
 assert.equal(old.others[0].path,0)
 assert.equal(old.mobs.length,208)
 const decoded=unpack(JSON.parse(JSON.stringify(depths(frame,null,'rev'))))
 assert.equal(decoded.others[0].weapon,131)
 assert.equal(decoded.mobs.length,288)
 assert.equal(decoded.profile.sets[0].weapon,130)
})
test('Публичный сервер отклоняет тестовую покупку, в песочнице возврат снимает Перо Арвена',async()=>{
 const db=localDB(),shop=new Map()
 let seq=0
 async function post(type,arg,sandbox){
   const body={room:'forest',session:'c'.repeat(12),key:'c'.repeat(32),seq:++seq,x:0,z:-16,wire:25,plume:true,cmd:command(type,arg)}
   const res=await play(new Request('https://game.local/play',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)}),db,200000+seq*240,sandbox)
   assert.equal(res.status,200)
   return res.json()
 }
 const initial=await post('simulateProduct',18)
 assert.equal(initial.sandbox,undefined)
 assert.equal((await post('plume',0)).profile.plume||false,false)
 const demo=(await post('simulateProduct',18,shop)).sandbox
 assert.ok(demo.plume)
 assert.equal(demo.breakStatus,'intro')
 assert.equal(demo.finished,0)
 assert.equal((await post('simulateProduct',0,shop)).sandbox.breakStatus,'off')
 const dressed=await post('plume',0,shop)
 assert.equal(dressed.profile.plume,true)
 assert.equal(power(initial.profile),power(dressed.profile))
 const refund=await post('simulateRefund',18,shop)
 assert.equal(refund.profile.plume||false,false)
 assert.equal(refund.sandbox.noAds,true)
 assert.deepEqual(refund.sandbox.history[0],{index:18,refund:true})
 assert.equal((await post('plume',0,shop)).profile.plume||false,false)
})
test('Эффект «Перо Арвена» выдаётся навсегда за финал и не увеличивает силу',()=>{
 const {go,a,w}=setup()
 finishContract(a.profile,113)
 const strength=power(a.profile)
 go('a',1,'plume')
 const hero=readRealm(saveRealm(w)).players.a.profile
 assert.equal(gleam(hero),17)
 assert.equal(power(hero),strength)
 assert.ok(earnedProducts(hero).has('royal_plume'))
 assert.equal(level(1318799),104)
 assert.equal(level(1318800),105)
})
test('Арвен раскрывается для всей группы, только если один герой успел в оба укрытия',()=>{
 for(const same of [true,false]){
   const {go,w,m,a,b}=setup()
   for(const q of [a,b]){
     q.profile.xp=200000;q.hp=cap(q.profile);q.group='party';q.leader='a'
     q.x=42;q.z=115
   }
   m.focus=a.id;m.next=w.clock
   go('a',1)
   for(let i=0;i<2;i++){
     assert.equal(m.radius,27+i)
     const runner=i&&!same?b:a
     runner.x=m.ax;runner.z=m.az;runner.mana=15
     for(let k=0;k<20;k++){go('a',195);go('b',1)}
     assert.ok(runner.mana>=27)
     assert.ok(w.events.some(e=>e.type==='eyeShelter'&&e.target===runner.id&&e.points===i+1))
     if(!i)go('a',400)
   }
   assert.equal(m.open>w.clock,same)
   if(same)assert.ok(m.open-w.clock>=3700)
 }
})
test('Живая нить выбирает раненого союзника и расходуется только за два обычных удара',()=>{
 const {go,w,a,b,m}=setup()
 go('a',1,'path',41)
 for(const q of [a,b]){
   q.x=m.x;q.z=m.z-2;q.group='party';q.leader='a'
 }
 b.hp=15;m.next=w.clock+15000
 assert.equal(go('a',1,'cast',m.id).thread.n,2)
 go('a',980,'special',m.id)
 assert.equal(a.thread.n,2)
 for(let i=0;i<2;i++){
   go('b',1)
   const hp=b.hp
   go('a',1100,'attack',m.id)
   assert.ok(b.hp-hp>=Math.floor(cap(b.profile)*.08))
 }
 assert.equal(a.thread,undefined)
})
test('Встречный вихрь восстанавливает приём только во время замаха',()=>{
 for(const active of [false,true]){
   const {go,w,a,m}=setup()
   go('a',1,'path',40)
   a.x=m.x;a.z=m.z-2
   m.next=w.clock+10000
   a.cd.special=w.clock+5000
   if(active)m.wind=w.clock+2000
   go('a',1,'cast',m.id)
   assert.equal(a.cd.special===w.clock,active)
 }
})
test('Ткачиха в открытом PvP получает защиту вместо лечения',()=>{
 const {go,w,a,b}=setup()
 go('a',1,'path',41)
 go('a',1,'pvpCast',b.id)
 assert.equal(a.thread,undefined)
 assert.equal(a.guard,w.clock+2000)
})
test('Поступь ветра снимает замедление и возвращает ману за заряженный приём',()=>{
 const {go,w,m,a}=setup()
 a.profile.ore=10
 go('a',1,'temper',20)
 a.x=m.x;a.z=m.z-2
 a.chainEnd=w.clock+4000;a.chain=strikesNeeded(a.profile)
 a.slow=w.clock+4000;a.mana=50
 go('a',1,'special',m.id)
 assert.ok(a.slow<=w.clock)
 assert.ok(a.mana>=50)
})
