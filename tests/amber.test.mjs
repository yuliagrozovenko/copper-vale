import test from 'node:test'
import assert from 'node:assert/strict'
import {createRealm,simulate,saveRealm,readRealm} from '../battle.mjs'
import {foes,cap,power,gleam,threat,monsterSkill,level} from '../shared/rules.mjs'
import {finishContract,strikesNeeded} from '../shared/tide.mjs'
import {beforeAmber,depths,unpack} from '../shared/wire.mjs'
import {localDB} from '../localdb.mjs'
import {play} from '../server.mjs'
import {products,earnedProducts} from '../shared/store.mjs'

const origin={x:0,z:-16,c:0,n:0,j:0,a:0,v:0,wire:22}
let nonce=0
const command=(type,arg)=>({type,arg,nonce:(++nonce).toString(16).padStart(12,'0')})
function setup(){
 const w=createRealm()
 const go=(id,ms=1,type,arg=0)=>{
   const p=w.players[id],cmd=type?command(type,arg):undefined
   return simulate(w,id,{...origin,x:p?.x??0,z:p?.z??-16,anchor:p?.revive,cmd},null,(w.clock||200000)+ms)
 }
 go('a');go('b')
 return {go,w,a:w.players.a,b:w.players.b,m:w.mobs[187]}
}


test('Версия 2.2 не получает предметы дубравы, в 2.3 видны ветвь и бумеранг',()=>{
 const {go}=setup()
 go('a',1,'path',34);go('a',1,'saveSet',0)
 go('b',1,'path',35)
 go('a',1,'sail',90)
 const frame=go('a',1,'contract',90),old=beforeAmber(frame)
 assert.equal(old.profile.tide.active,-1)
 assert.deepEqual(old.profile.sets,{})
 assert.ok(old.profile.bag.every(i=>i<112))
 assert.equal(old.others[0].path,0)
 assert.equal(old.mobs.length,178)
 const decoded=unpack(JSON.parse(JSON.stringify(depths(frame,null,'rev'))))
 assert.equal(decoded.others[0].weapon,113)
 assert.equal(decoded.mobs.length,338)
 assert.equal(decoded.profile.sets[0].weapon,112)
})
test('Листопад меняет только облик. Возврат тестовой покупки возвращает базовый облик',async()=>{
 const db=localDB(),shop=new Map()
 let seq=0
 async function post(type,arg,sandbox){
   const body={room:'forest',session:'c'.repeat(12),key:'c'.repeat(32),seq:++seq,x:0,z:-16,wire:22,amber:true,cmd:command(type,arg)}
   const res=await play(new Request('https://game.local/play',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)}),db,200000+seq*240,sandbox)
   assert.equal(res.status,200)
   return res.json()
 }
 const initial=await post('simulateProduct',15)
 assert.equal(initial.sandbox,undefined)
 assert.equal((await post('amber',0)).profile.amber||false,false)
 const demo=(await post('simulateProduct',15,shop)).sandbox
 assert.ok(demo.amber)
 assert.equal(demo.breakStatus,'intro')
 assert.equal(demo.finished,0)
 assert.equal((await post('simulateProduct',0,shop)).sandbox.breakStatus,'off')
 const dressed=await post('amber',0,shop)
 assert.equal(dressed.profile.amber,true)
 assert.equal(power(initial.profile),power(dressed.profile))
 const refund=await post('simulateRefund',15,shop)
 assert.equal(refund.profile.amber||false,false)
 assert.equal(refund.sandbox.noAds,true)
 assert.deepEqual(refund.sandbox.history[0],{index:15,refund:true})
 assert.equal((await post('amber',0,shop)).profile.amber||false,false)
})
test('Листопад выдаётся навсегда за финал и не увеличивает силу',()=>{
 const {go,a,w}=setup()
 finishContract(a.profile,95)
 const strength=power(a.profile)
 go('a',1,'amber')
 const hero=readRealm(saveRealm(w)).players.a.profile
 assert.equal(gleam(hero),14)
 assert.equal(power(hero),strength)
 assert.ok(earnedProducts(hero).has('leaf_fall'))
 assert.equal(level(931799),89)
 assert.equal(level(931800),90)
})
test('Гул корней, только своевременный прыжок спасает от удара',()=>{
 const {go,w,m,a,b}=setup()
 assert.equal(monsterSkill.length,foes.length)
 for(const q of [a,b]){
   q.profile.xp=200000;q.hp=cap(q.profile);q.mana=15
   q.group='party';q.leader='a';q.x=m.x;q.z=m.z-2
 }
 b.x+=2
 m.focus='a';m.next=w.clock
 go('a',1)
 assert.equal(m.radius,24)
 assert.ok(threat(m,a.x,a.z)&&threat(m,b.x,b.z))
 go('a',1800,'leap',m.wind)
 assert.ok(!a.leapAt)
 go('a',690,'leap',m.wind+1)
 assert.ok(!a.leapAt)
 go('b',10,'leap',m.wind)
 assert.equal(readRealm(saveRealm(w)).players.b.leapAt,m.wind)
 go('a',670)
 assert.ok(a.hp<cap(a.profile))
 assert.equal(b.hp,cap(b.profile))
 assert.ok(b.mana-a.mana>19)
 assert.equal(m.open,w.clock+4000)
})
test('Зов весны исцеляет раненого союзника поблизости, без него лечит самого героя',()=>{
 for(const inside of [true,false]){
   const {go,m,a,b}=setup()
   go('a',1,'path',34)
   a.x=m.x;a.z=m.z-2;b.x=a.x+(inside?1:13);b.z=a.z
   a.group=b.group='duet';a.leader=b.leader='a'
   a.hp=70;b.hp=20
   go('a',1,'cast',m.id)
   assert.equal(a.hp>70,!inside)
   assert.equal(b.hp>20,inside)
 }
})
test('Золотая дуга увеличивает урон и сокращает перезарядку только на 6–12 метрах',()=>{
 for(const pvp of [false,true]){
   const hit=d=>{
     const {go,w,m,a,b}=setup()
     go('a',1,'path',35)
     if(pvp){b.profile.xp=200000;b.hp=cap(b.profile)}
     const q=pvp?b:m
     a.x=q.x;a.z=q.z-d
     const hp=q.hp
     go('a',1,pvp?'pvpCast':'cast',q.id)
     return [hp-q.hp,a.cd.cast-w.clock]
   }
   const [base,cd]=hit(5)
   assert.ok(base>0)
   for(const d of [6,12]){
     const [damage,next]=hit(d)
     assert.ok(damage>base)
     assert.equal(next,cd-3000)
   }
   assert.equal(hit(13)[1],cd)
 }
})
test('Живица лечит и снимает замедление и ожог только при полном заряде',()=>{
 for(const charged of [true,false]){
   const {go,w,m,a}=setup()
   a.profile.ore=10
   go('a',1,'temper',17)
   assert.equal(a.profile.ore,0)
   a.x=m.x;a.z=m.z-2;a.hp=53;a.burnTick=w.clock+600;a.slow=a.burn=w.clock+1200
   a.chainEnd=w.clock+4000;a.chain=strikesNeeded(a.profile)-(charged?0:1)
   go('a',1,'special',m.id)
   assert.equal(a.hp>53,charged)
   assert.equal(!!(a.slow||a.burn),!charged)
 }
})
test('Жатва задевает врагов по пути и оставляет в стороне цель вне полосы',()=>{
 const {go,m,a,w}=setup()
 go('a',1,'path',35)
 a.x=m.x;a.z=m.z-10
 const targets=[m,w.mobs[185],w.mobs[186]]
 for(const [j,t] of targets.entries()){
   if(!j)continue
   t.x=t.homeX=m.x+(j===1?2:3);t.z=t.homeZ=m.z-5
 }
 go('a',1,'special',m.id)
 assert.deepEqual(targets.map(t=>t.hp<foes[t.kind].hp),[true,true,false])
})
test('Все 186 отметок помещаются в сохранение и открывают весь каталог без покупок',()=>{
 const {w,a}=setup()
 for(let i=0;i<186;i++)finishContract(a.profile,i)
 const hero=readRealm(saveRealm(w)).players.a.profile
 assert.equal(hero.tide.done,2**48-1)
 assert.equal(hero.tide.medals,2**48-1)
 assert.equal(hero.tide.seals,2**48-1)
 assert.equal(hero.tide.wings,4398046511103)
 assert.deepEqual(earnedProducts(hero),new Set(products.map(q=>q.id)))
})
