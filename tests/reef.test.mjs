import test from 'node:test'
import assert from 'node:assert/strict'
import {createRealm,simulate,saveRealm,readRealm} from '../battle.mjs'
import {cap,power,gleam,level,threat,onReefRing} from '../shared/rules.mjs'
import {finishContract,strikesNeeded} from '../shared/tide.mjs'
import {beforeReef,depths,unpack} from '../shared/wire.mjs'
import {localDB} from '../localdb.mjs'
import {play} from '../server.mjs'
import {earnedProducts} from '../shared/store.mjs'

const origin={x:0,z:-16,c:0,n:0,j:0,a:0,v:0,wire:30}
let nonce=0
const command=(type,arg)=>({type,arg,nonce:(++nonce).toString(16).padStart(12,'0')})
function setup(){
 const w=createRealm()
 const go=(id,ms=1,type,arg=0)=>{
   const p=w.players[id],cmd=type?command(type,arg):undefined
   return simulate(w,id,{...origin,x:p?.x??0,z:p?.z??-16,anchor:p?.revive,cmd},null,(w.clock||200000)+ms)
 }
 go('a');go('b')
 return {go,w,a:w.players.a,b:w.players.b,m:w.mobs[267]}
}


test('Версия 3.0 не получает предметы рифа, в 3.1 видны якорь и раковина',()=>{
 const {go}=setup()
 go('a',1,'path',50);go('a',1,'saveSet',0)
 go('b',1,'path',51)
 go('a',1,'sail',138)
 const frame=go('a',1,'contract',138),old=beforeReef(frame)
 assert.equal(old.profile.tide.active,-1)
 assert.deepEqual(old.profile.sets,{})
 assert.ok(old.profile.bag.every(i=>i<160))
 assert.equal(old.others[0].path,0)
 assert.equal(old.mobs.length,258)
 const decoded=unpack(JSON.parse(JSON.stringify(depths(frame,null,'rev'))))
 assert.equal(decoded.others[0].weapon,161)
 assert.equal(decoded.mobs.length,278)
 assert.equal(decoded.profile.sets[0].weapon,160)
})
test('Публичный сервер отклоняет тестовую покупку, в песочнице возврат снимает Свет медуз',async()=>{
 const db=localDB(),shop=new Map()
 let seq=0
 async function post(type,arg,sandbox){
   const body={room:'forest',session:'c'.repeat(12),key:'c'.repeat(32),seq:++seq,x:0,z:-16,wire:30,nacre:true,cmd:command(type,arg)}
   const res=await play(new Request('https://game.local/play',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)}),db,200000+seq*240,sandbox)
   assert.equal(res.status,200)
   return res.json()
 }
 const initial=await post('simulateProduct',23)
 assert.equal(initial.sandbox,undefined)
 assert.equal((await post('nacre',0)).profile.nacre||false,false)
 const demo=(await post('simulateProduct',23,shop)).sandbox
 assert.ok(demo.nacre)
 assert.equal(demo.breakStatus,'intro')
 assert.equal(demo.finished,0)
 assert.equal((await post('simulateProduct',0,shop)).sandbox.breakStatus,'off')
 const dressed=await post('nacre',0,shop)
 assert.equal(dressed.profile.nacre,true)
 assert.equal(power(initial.profile),power(dressed.profile))
 const refund=await post('simulateRefund',23,shop)
 assert.equal(refund.profile.nacre||false,false)
 assert.equal(refund.sandbox.noAds,true)
 assert.deepEqual(refund.sandbox.history[0],{index:23,refund:true})
 assert.equal((await post('nacre',0,shop)).profile.nacre||false,false)
})
test('Эффект «Свет медуз» выдаётся навсегда за финал и не увеличивает силу',()=>{
 const {go,a,w}=setup()
 finishContract(a.profile,143)
 const strength=power(a.profile)
 go('a',1,'nacre')
 const hero=readRealm(saveRealm(w)).players.a.profile
 assert.equal(gleam(hero),22)
 assert.equal(power(hero),strength)
 assert.ok(earnedProducts(hero).has('reef_lights'))
 assert.equal(level(2113799),129)
 assert.equal(level(2113800),130)
})
test('Волна проверяет обе границы кольца и угол между игроками только в момент удара',()=>{
 for(const [x,other,opened] of [[-154,-154,false],[-158,-154,false],[-158,-158,false],[-158,-150,true]]){
   const {go,m,a,b,w}=setup()
   for(const p of [a,b]){p.x=-154;p.z=35;p.profile.xp=200000;p.hp=cap(p.profile)}
   m.focus='a';m.next=w.clock
   go('a')
   assert.equal(m.radius,36)
   assert.equal(m.wind-w.clock,4100)
   assert.equal(threat(m,-154,23),false)
   assert.equal(onReefRing(m,-154,34.8),true)
   assert.equal(threat(m,-154,34.81),true)
   assert.equal(threat(m,-154,31.2),false)
   assert.equal(threat(m,-154,31.19),true)
   const hp=a.hp
   a.x=x;a.z=37;b.x=other;b.z=37
   while(m.wind>w.clock+200){go('b',99);go('a',100)}
   a.mana=15
   go('a',201)
   assert.equal(a.hp===hp,x!==-154)
   assert.equal(b.hp===hp,other!==-154)
   assert.equal(!!m.open,opened)
   if(x!==-154)assert.ok(a.mana>=30)
   if(opened){
     assert.equal(m.open-w.clock,7800)
     assert.equal(m.next,m.open)
     assert.equal(readRealm(saveRealm(w)).mobs[267].open,m.open)
   }
 }
})
test('Один герой может снять защиту двумя волнами, заряд переживает сохранение мира',()=>{
 const {go,m,a,w}=setup()
 a.x=-154;a.z=35;m.focus='a'
 for(const cycle of [0,2]){
   m.next=w.clock;m.cycle=cycle;go('a')
   assert.equal(m.radius,36+cycle/2)
   assert.equal(m.inner,cycle/2)
   a.x=-154;a.z=cycle?29:33
   while(m.wind>w.clock+200)go('a',200)
   go('a',201)
   if(!cycle)assert.equal(readRealm(saveRealm(w)).mobs[267].chime,1)
 }
 assert.equal(m.open,w.clock+7800)
 assert.ok(!m.chime)
})
test('Цепь глубин тратит три заряда и усиливает последний удар',()=>{
 const {go,m,a,w}=setup()
 go('a',1,'path',50)
 a.x=m.x;a.z=m.z-2;m.next=w.clock+6000
 const f=go('a',1,'cast',m.id)
 assert.deepEqual(f.tether,{id:m.id,n:3,until:w.clock+8000})
 const hits=[]
 for(let i=0;i<4;i++){
   const hp=m.hp
   go('a',970,'attack',m.id)
   hits.push(hp-m.hp)
   assert.equal(a.tether?.n||0,Math.max(0,2-i))
 }
 assert.ok(hits[2]>hits[0]&&hits[0]>hits[3]&&hits[3]>0,hits.join(' '))
})
test('Жрица трижды лечит отряд в радиусе 12 м, пропускает посторонних и участников PvP',()=>{
 for(const [party,d,hostile] of [[true,12,false],[true,12.1,false],[false,5,false],[true,5,true]]){
   const {go,m,w,a,b}=setup()
   go('a',1,'path',51)
   a.x=m.x;a.z=m.z-2;m.next=w.clock+10000
   // Keep unrelated sentries from attacking the low-health test patient.
   for(const c of w.mobs)c.frozen=w.clock+10000
   b.x=a.x+d;b.z=a.z
   if(party){a.group=b.group='team';a.leader=b.leader='a'}
   go('a',1,'cast',m.id)
   a.hp=b.hp=30
   if(hostile)b.hostile=w.clock+8000
   for(let i=1;i<=3;i++){
     a.battle=b.battle=w.clock
     go('b',1000);go('a',1000)
     assert.equal(a.hp,30+Math.round(.09*cap(a.profile))*i)
     assert.equal(b.hp,30+(party&&d<=12&&!hostile?Math.round(.09*cap(b.profile))*i:0))
   }
   assert.ok(!a.pearl)
 }
})
test('Морская пена лечит один раз за заряженный удар и истекает через 5 секунд',()=>{
 for(const [charged,wait] of [[false,1000],[true,1000],[true,5001]]){
   const {go,m,w,a}=setup()
   const p=a.profile
   a.x=m.x;a.z=m.z-2;m.next=w.clock+9000
   p.tide.mods[p.weapon]=25
   a.chain=charged?strikesNeeded(p):0;a.chainEnd=w.clock+1000
   go('a',1,'special',m.id)
   assert.equal(!!a.foam,charged)
   a.hp=35
   go('a',wait,'attack',m.id)
   go('a',1000,'attack',m.id)
   assert.equal(a.hp,35+(charged&&wait<5000?Math.round(.08*cap(p)):0))
 }
})
test('В PvP не выдаются три усиленных удара и групповое лечение',()=>{
 for(const path of [50,51]){
   const {go,a,b,w}=setup()
   go('a',1,'path',path)
   b.profile.xp=200000;b.hp=cap(b.profile);a.hp=45;a.battle=w.clock
   go('a',1,'pvpCast','b')
   assert.ok(b.hp<cap(b.profile))
   assert.ok(!a.tether&&!a.pearl)
   assert.equal(a.hp,45+(path===51?Math.round(.1*cap(a.profile)):0))
 }
})
test('В подводном храме нет дождя и снега даже при ручной настройке погоды',async()=>{
 const {weatherAt}=await import('../shared/sky.mjs')
 const water=weatherAt(12345,'night','rain',-154,37)
 assert.match(water.title,/Под водой/)
 assert.equal(water.rain+water.snow,0)
 assert.equal(weatherAt(12345,'night','rain',-106,37).rain,1)
})
