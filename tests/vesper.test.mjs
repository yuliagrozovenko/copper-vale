import test from 'node:test'
import assert from 'node:assert/strict'
import {createRealm,simulate,saveRealm,readRealm} from '../battle.mjs'
import {cap,power,gleam,level,threat} from '../shared/rules.mjs'
import {finishContract,strikesNeeded} from '../shared/tide.mjs'
import {beforeVesper,depths,unpack} from '../shared/wire.mjs'
import {localDB} from '../localdb.mjs'
import {play} from '../server.mjs'
import {earnedProducts} from '../shared/store.mjs'

const origin={x:0,z:-16,c:0,n:0,j:0,a:0,v:0,wire:27}
let nonce=0
const command=(type,arg)=>({type,arg,nonce:(++nonce).toString(16).padStart(12,'0')})
function setup(){
 const w=createRealm()
 const go=(id,ms=1,type,arg=0)=>{
   const p=w.players[id],cmd=type?command(type,arg):undefined
   return simulate(w,id,{...origin,x:p?.x??0,z:p?.z??-16,anchor:p?.revive,cmd},null,(w.clock||200000)+ms)
 }
 go('a');go('b')
 return {go,w,a:w.players.a,b:w.players.b,m:w.mobs[237]}
}


test('Версия 2.7 не получает предметы дворца, в 2.8 видны алебарда и колода',()=>{
 const {go}=setup()
 go('a',1,'path',44);go('a',1,'saveSet',0)
 go('b',1,'path',45)
 go('a',1,'sail',120)
 const frame=go('a',1,'contract',120),old=beforeVesper(frame)
 assert.equal(old.profile.tide.active,-1)
 assert.deepEqual(old.profile.sets,{})
 assert.ok(old.profile.bag.every(i=>i<142))
 assert.equal(old.others[0].path,0)
 assert.equal(old.mobs.length,228)
 const decoded=unpack(JSON.parse(JSON.stringify(depths(frame,null,'rev'))))
 assert.equal(decoded.others[0].weapon,143)
 assert.equal(decoded.mobs.length,258)
 assert.equal(decoded.profile.sets[0].weapon,142)
})
test('Публичный сервер отклоняет тестовую покупку, в песочнице возврат снимает Королевский флёр',async()=>{
 const db=localDB(),shop=new Map()
 let seq=0
 async function post(type,arg,sandbox){
   const body={room:'forest',session:'c'.repeat(12),key:'c'.repeat(32),seq:++seq,x:0,z:-16,wire:27,dusk:true,cmd:command(type,arg)}
   const res=await play(new Request('https://game.local/play',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)}),db,200000+seq*240,sandbox)
   assert.equal(res.status,200)
   return res.json()
 }
 const initial=await post('simulateProduct',20)
 assert.equal(initial.sandbox,undefined)
 assert.equal((await post('dusk',0)).profile.dusk||false,false)
 const demo=(await post('simulateProduct',20,shop)).sandbox
 assert.ok(demo.dusk)
 assert.equal(demo.breakStatus,'intro')
 assert.equal(demo.finished,0)
 assert.equal((await post('simulateProduct',0,shop)).sandbox.breakStatus,'off')
 const dressed=await post('dusk',0,shop)
 assert.equal(dressed.profile.dusk,true)
 assert.equal(power(initial.profile),power(dressed.profile))
 const refund=await post('simulateRefund',20,shop)
 assert.equal(refund.profile.dusk||false,false)
 assert.equal(refund.sandbox.noAds,true)
 assert.deepEqual(refund.sandbox.history[0],{index:20,refund:true})
 assert.equal((await post('dusk',0,shop)).profile.dusk||false,false)
})
test('Эффект «Королевский флёр» выдаётся навсегда за финал и не увеличивает силу',()=>{
 const {go,a,w}=setup()
 finishContract(a.profile,125)
 const strength=power(a.profile)
 go('a',1,'dusk')
 const hero=readRealm(saveRealm(w)).players.a.profile
 assert.equal(gleam(hero),19)
 assert.equal(power(hero),strength)
 assert.ok(earnedProducts(hero).has('royal_dusk'))
 assert.equal(level(1614299),114)
 assert.equal(level(1614300),115)
})
test('Клетки с кругом меняются при втором ходе. За пределами доски удар не действует',()=>{
 const first={kind:137,radius:30,wind:100},second={...first,radius:31}
 for(let z=24;z<41;z++)for(let x=102;x<126;x++){
   assert.notEqual(threat(first,x,z),threat(second,x,z))
   assert.equal(threat(first,x,z),threat(second,x+(x<114?4:-4),z))
 }
 assert.ok(!threat(first,102,23.99)&&!threat(second,102,23.99))
 assert.ok(!threat({...first,wind:0},111,32))
})
test('Гамбит требует два верных хода одного участника. Переход открывает босса всей группе',()=>{
 for(const success of [true,false]){
   const {go,a,b,w,m}=setup()
   for(const p of [a,b]){
     p.x=114;p.z=34;p.profile.xp=200000;p.hp=cap(p.profile);p.group='party';p.leader='a'
   }
   b.x=118
   m.focus=a.id;m.next=w.clock
   go('a',1)
   assert.equal(m.radius,30)
   const health=a.hp
   while(m.wind>w.clock){go('b',190);go('a',1)}
   assert.equal(a.hp,health);assert.ok(b.hp<health)
   if(success)a.x=118
   go('a',350)
   assert.equal(m.radius,31)
   while(m.wind>w.clock){go('b',190);go('a',1)}
   assert.equal(m.open>w.clock,success)
   if(success){
     assert.ok(m.open-w.clock>=5999)
     assert.equal(unpack(JSON.parse(JSON.stringify(depths(go('b'),null,'new')))).mobs[237].open,m.open)
   }
 }
})
test('Гвардеец перехватывает один удар по товарищу в радиусе десяти метров',()=>{
 for(const distance of [10,10.01]){
   const {go,a,b,w,m}=setup()
   go('a',1,'path',44)
   a.x=110;a.z=35;b.x=a.x+distance;b.z=35
   a.group=b.group='party';a.leader=b.leader='a'
   b.profile.xp=200000;b.hp=cap(b.profile)
   m.next=w.clock+6000
   go('a',1,'cast',m.id)
   const hp=b.hp,mp=a.mana
   const impact=()=>{
     Object.assign(m,{focus:b.id,wind:w.clock+1,ax:b.x,az:b.z,radius:2})
     go('b',1)
   }
   impact()
   assert.equal(b.hp===hp,distance===10)
   assert.equal(Math.floor(a.mana),mp+(distance===10?20:0))
   const h=b.hp
   impact()
   assert.ok(b.hp<h)
 }
})
test('Картомантка лечится при низком здоровье. Вторая судьба усиливает атаку',()=>{
 const damages=[]
 for(const hurt of [true,false]){
   const {go,a,m,w}=setup()
   go('a',1,'path',45)
   a.x=m.x;a.z=m.z-2;m.next=w.clock+22000
   const hp=a.hp=hurt?31:cap(a.profile),life=m.hp
   go('a',1,'cast',m.id)
   assert.equal(a.hp>hp,hurt)
   damages.push(life-m.hp)
 }
 assert.ok(damages[1]>damages[0]*1.4)
})
test('Туз червей восстанавливает здоровье или ману только за заряженный приём',()=>{
 for(const hurt of [true,false]){
   const {go,w,m,a}=setup()
   a.profile.ore=10
   go('a',1,'temper',22)
   a.x=m.x;a.z=m.z-2
   a.chainEnd=w.clock+4000;a.chain=strikesNeeded(a.profile)
   const hp=a.hp=hurt?30:cap(a.profile)
   a.mana=14
   go('a',1,'special',m.id)
   assert.equal(a.hp>hp,hurt)
   assert.equal(Math.floor(a.mana),hurt?14:39)
 }
})
test('Снимки дальних лагерей переиспользуются без связи с изменяемыми данными боя',()=>{
 const {go,w}=setup()
 const a=go('a'),b=go('b'),index=232
 assert.ok(Object.isFrozen(a.mobs[index]))
 assert.equal(a.mobs[index],b.mobs[index])
 w.mobs[index].hp-=50
 const c=go('a')
 assert.notEqual(c.mobs[index],b.mobs[index])
 assert.ok(!('hits' in c.mobs[index])&&!('next' in c.mobs[index]))
})
