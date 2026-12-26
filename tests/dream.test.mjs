import test from 'node:test'
import assert from 'node:assert/strict'
import {createRealm,simulate,saveRealm,readRealm} from '../battle.mjs'
import {classes,cap,power,gleam,level,thresholds,threat,havenDistance,havenX} from '../shared/rules.mjs'
import {finishContract,strikesNeeded} from '../shared/tide.mjs'
import {beforeDream,depths,unpack} from '../shared/wire.mjs'
import {localDB} from '../localdb.mjs'
import {play} from '../server.mjs'
import {earnedProducts,recordFinish,breakStatus} from '../shared/store.mjs'

const origin={x:0,z:-16,c:0,n:0,j:0,a:0,v:0,wire:35}
let nonce=0
const command=(type,arg)=>({type,arg,nonce:(++nonce).toString(16).padStart(12,'0')})
function setup(){
 const w=createRealm()
 const go=(id,ms=1,type,arg=0)=>{
   const p=w.players[id],cmd=type?command(type,arg):undefined
   return simulate(w,id,{...origin,x:p?.x??0,z:p?.z??-16,anchor:p?.revive,cmd},null,(w.clock||200000)+ms)
 }
 go('a');go('b')
 return {go,w,a:w.players.a,b:w.players.b,m:w.mobs[317]}
}


test('Версия 3.5 не получает предметы озера, в 3.6 видны серп и сфера',()=>{
 const {go}=setup()
 go('a',1,'path',60);go('a',1,'saveSet',0)
 go('b',1,'path',61)
 go('a',1,'sail',168)
 const frame=go('a',1,'contract',168),old=beforeDream(frame)
 assert.equal(old.profile.tide.active,-1)
 assert.deepEqual(old.profile.sets,{})
 assert.ok(old.profile.bag.every(i=>i<190))
 assert.equal(old.others[0].path,0)
 assert.equal(old.mobs.length,308)
 const decoded=unpack(JSON.parse(JSON.stringify(depths(frame,null,'rev'))))
 assert.equal(decoded.others[0].weapon,191)
 assert.equal(decoded.mobs.length,318)
 assert.equal(decoded.profile.sets[0].weapon,190)
})
test('Публичный сервер отклоняет тестовую покупку, в песочнице возврат снимает свечение',async()=>{
 const db=localDB(),shop=new Map()
 let seq=0
 async function post(type,arg,sandbox){
   const body={room:'forest',session:'c'.repeat(12),key:'c'.repeat(32),seq:++seq,x:0,z:-16,wire:35,fireflies:true,cmd:command(type,arg)}
   const res=await play(new Request('https://game.local/play',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)}),db,200000+seq*240,sandbox)
   assert.equal(res.status,200)
   return res.json()
 }
 const initial=await post('simulateProduct',31)
 assert.equal(initial.sandbox,undefined)
 assert.equal((await post('fireflies',0)).profile.fireflies||false,false)
 const demo=(await post('simulateProduct',31,shop)).sandbox
 assert.ok(demo.fireflies)
 assert.equal(demo.breakStatus,'intro')
 assert.equal(demo.finished,0)
 assert.equal((await post('simulateProduct',0,shop)).sandbox.breakStatus,'off')
 const dressed=await post('fireflies',0,shop)
 assert.equal(dressed.profile.fireflies,true)
 assert.equal(power(initial.profile),power(dressed.profile))
 const refund=await post('simulateRefund',31,shop)
 assert.equal(refund.profile.fireflies||false,false)
 assert.equal(refund.sandbox.noAds,true)
 assert.deepEqual(refund.sandbox.history[0],{index:31,refund:true})
 assert.equal((await post('fireflies',0,shop)).profile.fireflies||false,false)
})
test('Эффект «Светляки Альвара» выдаётся навсегда за финал и не увеличивает силу',()=>{
 const {go,a,w}=setup()
 finishContract(a.profile,173)
 const strength=power(a.profile)
 go('a',1,'fireflies')
 const hero=readRealm(saveRealm(w)).players.a.profile
 assert.equal(gleam(hero),27)
 assert.equal(power(hero),strength)
 assert.ok(earnedProducts(hero).has('white_stag'))
 assert.equal(level(3096299),154)
 assert.equal(level(3096300),155)
})
test('Боевые приёмы PvP не дают охотничьих меток или отражения',()=>{
 for(const path of [60,61]){
   const {go,a,b,w}=setup()
   go('a',1,'path',path)
   b.profile.xp=200000;b.hp=cap(b.profile);a.hp=45;a.battle=w.clock
   go('a',1,'pvpCast','b')
   assert.ok(b.hp<cap(b.profile))
   assert.ok(!a.trail&&!a.mirror)
 }
})
test('След Альвара двигается между залпами. В центре два заряда, у края один, за краем урон',()=>{
 for(const cycle of [0,2])for(const offset of [0,1.27,1.29,3.149,3.151]){
   const {go,m,a,b,w}=setup()
   for(const p of [a,b]){p.x=298;p.z=35;p.profile.xp=200000;p.hp=cap(p.profile)}
   m.focus='a';m.next=w.clock;m.cycle=cycle
   go('a')
   assert.equal(m.radius,cycle?47:46)
   assert.equal(m.wind-w.clock,4500)
   assert.equal(havenX(m),cycle?302.6:293.4)
   a.x=havenX(m)+offset;a.z=33;b.z=33
   assert.ok(Math.abs(havenDistance(m,a.x,a.z)-offset)<1e-5)
   assert.equal(threat(m,a.x,a.z),offset>3.15)
   assert.ok(!threat(m,298,22))
   const hp=a.hp
   while(m.wind>w.clock+200){go('b',99);go('a',100)}
   go('a',201)
   assert.equal(a.hp<hp,offset>3.15)
   assert.ok(b.hp<hp)
   const n=offset<=1.28?2:offset<=3.15?1:0
   assert.equal(a.dream?.n||0,n)
   a.x=m.x;a.z=35
   const first=m.hp
   go('a',1,'attack',m.id)
   assert.ok(m.hp<first)
   assert.equal(a.dream?.n||0,Math.max(0,n-1))
 }
})
test('Следопытка должна ударить одну цель на двух разных дистанциях в правильном порядке',()=>{
 const {go,m,a,w}=setup()
 go('a',1,'path',60)
 a.x=m.x;a.z=35;m.frozen=w.clock+15000
 assert.equal(go('a',1,'cast',m.id).trail.id,m.id)
 a.hp=35
 const base=m.hp
 go('a',1000,'attack',m.id)
 const normal=base-m.hp
 assert.equal(a.trail.far,false)
 a.z=32.8
 go('a',1000,'attack',m.id)
 assert.equal(a.trail.far,true)
 const hp=a.hp,old=m.hp
 a.z=35
 go('a',1000,'attack',m.id)
 assert.ok(!a.trail)
 assert.ok(old-m.hp>=normal*2)
 assert.equal(a.hp,hp+Math.round(.12*cap(a.profile)))
})
test('Сновидец ловит один удар, отвечает с усилением и теряет ответ через семь секунд',()=>{
 const run=(cast,wait)=>{
   const {go,m,a,w}=setup()
   go('a',1,'path',61)
   a.profile.xp=200000;a.hp=cap(a.profile);a.x=m.x;a.z=35
   m.focus='a';m.wind=w.clock+500;m.radius=5;m.ax=a.x;m.az=a.z
   if(cast)assert.equal(go('a',1,'cast',m.id).mirror.armed,false)
   go('a',501)
   const cost=cap(a.profile)-a.hp
   if(cast)assert.equal(a.mirror.armed,true)
   const hp=m.hp
   m.frozen=w.clock+15000
   go('a',wait,'attack',m.id)
   return {cost,bonus:hp-m.hp,active:go('a').mirror}
 }
 const base=run(false,900),charged=run(true,900),expired=run(true,7100)
 assert.ok(base.cost>charged.cost)
 assert.ok(charged.bonus>base.bonus*1.7)
 assert.equal(expired.bonus,base.bonus)
 assert.equal(charged.active,undefined)
 assert.equal(expired.active,undefined)
})
test('Очищение убирает замедление и ожог, не даёт одновременно лечение и ману',()=>{
 let dryMana
 for(const burn of [false,true]){
   const {go,m,a,w}=setup()
   a.profile.tide.mods[a.profile.weapon]=30
   a.x=m.x;a.z=35;m.frozen=w.clock+15000;a.hp=31
   a.chain=strikesNeeded(a.profile);a.chainEnd=w.clock+7000;a.mana=30
   if(burn){a.slow=a.burn=w.clock+2000;a.burnTick=a.burn}
   go('a',1,'special',m.id)
   assert.ok(!(a.slow>w.clock||a.burn>w.clock))
   assert.equal(a.hp,31+(burn?Math.round(.18*cap(a.profile)):0))
   if(!burn)dryMana=a.mana
   else assert.ok(Math.abs(dryMana-a.mana-14)<.001)
 }
})
test('Три тестовые паузы за скользящие сутки. Отказы не расходуют лимит и нет показа в бою',()=>{
 const {go,a,w}=setup()
 delete w.players.b
 const f=go('a',11000),account={finished:1,nextAd:0}
 const start=f.now
 assert.equal(recordFinish(f,a,account),true)
 assert.equal(recordFinish(f,a,account),false)
 f.now+=600000
 assert.equal(recordFinish({...f,group:'test'},a,account),false)
 assert.equal(recordFinish(f,a,account),true)
 f.now+=600000
 assert.equal(recordFinish(f,a,account),true)
 f.now=start+86400000-1
 assert.equal(breakStatus(f,a,account),'daily')
 assert.equal(recordFinish(f,a,account),false)
 f.now++
 assert.equal(recordFinish(f,a,account),true)
 assert.equal(account.breaks.length,3)
})
test('Каждый из 155 уровней начинается с точного порога опыта',()=>{
 assert.equal(thresholds.length,155)
 for(let i=1;i<thresholds.length;i++){
   assert.equal(level(thresholds[i]-1),i)
   assert.equal(level(thresholds[i]),i+1)
 }
})

test('У каждого класса своё название и отличимое умение',()=>{
 for(const key of ['name','skill'])assert.equal(new Set(classes.map(c=>c[key])).size,classes.length)
})
