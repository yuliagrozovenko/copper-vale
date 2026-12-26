import test from 'node:test'
import assert from 'node:assert/strict'
import {createRealm,simulate,saveRealm,readRealm} from '../battle.mjs'
import {cap,power,gleam,level,threat,upgrade,recruit,foes} from '../shared/rules.mjs'
import {finishContract,strikesNeeded} from '../shared/tide.mjs'
import {beforeMist,depths,unpack} from '../shared/wire.mjs'
import {localDB} from '../localdb.mjs'
import {play} from '../server.mjs'
import {earnedProducts} from '../shared/store.mjs'

const origin={x:0,z:-16,c:0,n:0,j:0,a:0,v:0,wire:28}
let nonce=0
const command=(type,arg)=>({type,arg,nonce:(++nonce).toString(16).padStart(12,'0')})
function setup(){
 const w=createRealm()
 const go=(id,ms=1,type,arg=0)=>{
   const p=w.players[id],cmd=type?command(type,arg):undefined
   return simulate(w,id,{...origin,x:p?.x??0,z:p?.z??-16,anchor:p?.revive,cmd},null,(w.clock||200000)+ms)
 }
 go('a');go('b')
 return {go,w,a:w.players.a,b:w.players.b,m:w.mobs[247]}
}


test('Версия 2.8 не получает предметы леса, в 2.9 видны кукри и свирель',()=>{
 const {go}=setup()
 go('a',1,'path',46);go('a',1,'saveSet',0)
 go('b',1,'path',47)
 go('a',1,'sail',126)
 const frame=go('a',1,'contract',126),old=beforeMist(frame)
 assert.equal(old.profile.tide.active,-1)
 assert.deepEqual(old.profile.sets,{})
 assert.ok(old.profile.bag.every(i=>i<148))
 assert.equal(old.others[0].path,0)
 assert.equal(old.mobs.length,238)
 const decoded=unpack(JSON.parse(JSON.stringify(depths(frame,null,'rev'))))
 assert.equal(decoded.others[0].weapon,149)
 assert.equal(decoded.mobs.length,268)
 assert.equal(decoded.profile.sets[0].weapon,148)
})
test('Публичный сервер отклоняет тестовую покупку, в песочнице возврат снимает Лесные огни',async()=>{
 const db=localDB(),shop=new Map()
 let seq=0
 async function post(type,arg,sandbox){
   const body={room:'forest',session:'c'.repeat(12),key:'c'.repeat(32),seq:++seq,x:0,z:-16,wire:28,mist:true,cmd:command(type,arg)}
   const res=await play(new Request('https://game.local/play',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)}),db,200000+seq*240,sandbox)
   assert.equal(res.status,200)
   return res.json()
 }
 const initial=await post('simulateProduct',21)
 assert.equal(initial.sandbox,undefined)
 assert.equal((await post('mist',0)).profile.mist||false,false)
 const demo=(await post('simulateProduct',21,shop)).sandbox
 assert.ok(demo.mist)
 assert.equal(demo.breakStatus,'intro')
 assert.equal(demo.finished,0)
 assert.equal((await post('simulateProduct',0,shop)).sandbox.breakStatus,'off')
 const dressed=await post('mist',0,shop)
 assert.equal(dressed.profile.mist,true)
 assert.equal(power(initial.profile),power(dressed.profile))
 const refund=await post('simulateRefund',21,shop)
 assert.equal(refund.profile.mist||false,false)
 assert.equal(refund.sandbox.noAds,true)
 assert.deepEqual(refund.sandbox.history[0],{index:21,refund:true})
 assert.equal((await post('mist',0,shop)).profile.mist||false,false)
})
test('Эффект «Лесные огни» выдаётся навсегда за финал и не увеличивает силу',()=>{
 const {go,a,w}=setup()
 finishContract(a.profile,131)
 const strength=power(a.profile)
 go('a',1,'mist')
 const hero=readRealm(saveRealm(w)).players.a.profile
 assert.equal(gleam(hero),20)
 assert.equal(power(hero),strength)
 assert.ok(earnedProducts(hero).has('forest_lights'))
 assert.equal(level(1773299),119)
 assert.equal(level(1773300),120)
})
test('Свет собирается и доставляется одним героем, отменяет удар и даёт 7 с уязвимости',()=>{
 const {go,w,m,a,b}=setup()
 for(const p of [a,b]){p.x=-106;p.z=35;p.profile.xp=200000;p.hp=cap(p.profile)}
 m.focus='a';m.next=w.clock
 go('a')
 assert.equal(m.radius,32)
 const deadline=m.wind
 a.x=-113;a.z=32;a.mana=15
 const frame=go('a',180)
 assert.equal(frame.lightSeed,deadline)
 assert.equal(unpack(JSON.parse(JSON.stringify(depths(frame,null,'new')))).lightSeed,deadline)
 assert.equal(readRealm(saveRealm(w)).players.a.lightSeed,deadline)
 go('b',200)
 assert.equal(m.wind,deadline)
 a.x=-106;a.z=35
 const before=a.mana
 go('a',250)
 assert.equal(m.wind,0)
 assert.equal(a.lightSeed,undefined)
 assert.ok(a.mana>=before+30)
 assert.equal(m.open,w.clock+7000)
 const peer=unpack(JSON.parse(JSON.stringify(depths(go('b'),null,'new'))))
 assert.equal(peer.mobs[247].open,m.open)
 assert.ok(peer.events.some(e=>e.type==='awaken'))
})
test('Старый свет, неверный цветок и позднее возвращение не прерывают замах',()=>{
 const {go,w,m,a}=setup()
 a.x=-113;a.z=32;a.profile.xp=200000;a.hp=cap(a.profile)
 m.focus='a';m.cycle=2
 go('a');go('a')
 assert.equal(m.radius,33)
 assert.ok(!a.lightSeed)
 a.x=-106;a.z=34;a.lightSeed=m.wind-100
 go('a')
 assert.ok(m.wind)
 a.x=-99;a.z=32;go('a')
 assert.equal(a.lightSeed,m.wind)
 const hp=a.hp
 assert.equal(threat(m,-106,24),false)
 assert.equal(threat(m,-106,24.01),true)
 while(m.wind>w.clock+110)go('a',110)
 a.z=35;a.x=-106
 go('a',150)
 assert.ok(a.hp<hp)
 assert.ok(!m.open)
})
test('Следопыт набирает серию или добивает ослабленную цель',()=>{
 for(const weakened of [false,true]){
   const {go,m,a,w}=setup()
   go('a',1,'path',46)
   a.x=m.x;a.z=m.z-2;m.next=w.clock+6000
   const hp=m.hp=Math.floor(foes[143].hp*(weakened?.35:.36))
   go('a',1,'cast',m.id)
   assert.equal(a.chain||0,weakened?0:2)
   assert.equal(hp-m.hp,Math.round(power(a.profile)*3.12*(weakened?1.6:1)))
 }
})
test('Песнь родника бережёт ману, лечит полного по мане союзника, не действует за пределами группы и радиуса',()=>{
 for(const [party,d,mp] of [[true,12,100],[true,12.1,100],[false,10,100],[true,6,39]]){
   const {go,m,w,a,b}=setup()
   go('a',1,'path',47)
   a.x=m.x;a.z=m.z-2;m.next=w.clock+10000
   b.x=a.x+d;b.z=a.z;b.hp=20;b.mana=mp
   b.battle=w.clock
   if(party){a.group=b.group='team';a.leader=b.leader='a'}
   go('a',1,'cast',m.id)
   assert.equal(a.mana,85)
   assert.equal(b.hp>20,party&&d<=12&&mp===100)
   assert.equal(Math.floor(b.mana),mp<100?mp+15:mp)
 }
})
test('Второе дыхание срабатывает на полностью заряженном ударе',()=>{
 const {go,m,w,a}=setup()
 const p=a.profile
 a.x=m.x;a.z=m.z-2;m.next=w.clock+6000
 p.tide.mods[p.weapon]=23
 a.cd.cast=w.clock+9000;a.chain=strikesNeeded(p);a.chainEnd=w.clock+1000
 go('a',1,'special',m.id)
 assert.equal(a.chain,0)
 assert.equal(a.cd.cast,w.clock+4999)
})
test('Миграция убирает пустые счётчики поздних лагерей и сохраняет победы',()=>{
 const p=recruit()
 p.stats.f30=1;p.stats.f31=7;p.stats.f135=0;p.stats.f137=3
 upgrade(p);upgrade(p)
 assert.equal(p.stats.f31,7)
 assert.equal(p.stats.f137,3)
 assert.ok(p.stats.f30===1&&!('f135' in p.stats))
 const {go,a,w}=setup()
 const enemy=w.mobs[238]
 a.x=enemy.x;a.z=enemy.z-1;enemy.hp=1
 go('a',1,'attack',enemy.id)
 assert.equal(readRealm(saveRealm(w)).players.a.profile.stats.f138,1)
})
test('В открытом PvP добивание Следопыта и личный эффект Чародейки слабее, чем в походе',()=>{
 const damage=[]
 for(const path of [46,46,47]){
   const {go,a,b,w}=setup()
   go('a',1,'path',path)
   b.profile.xp=200000
   b.battle=w.clock
   const hp=b.hp=Math.floor(cap(b.profile)*(damage.length===1?.35:.5))
   go('a',1,'pvpCast','b')
   assert.ok(b.hp<hp)
   assert.equal(a.mana,path===47?80:70)
   assert.equal(a.chain||0,0)
   damage.push(hp-b.hp)
 }
 assert.ok(damage[1]>damage[0]&&damage[1]<damage[0]*1.3)
})
