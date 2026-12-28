import test from 'node:test'
import assert from 'node:assert/strict'
import {createRealm,simulate,saveRealm,readRealm} from '../battle.mjs'
import {cap,power,gleam,level,threat,sheltered} from '../shared/rules.mjs'
import {finishContract,strikesNeeded,merit,complete,contracts} from '../shared/tide.mjs'
import {beforeWyvern,depths,unpack} from '../shared/wire.mjs'
import {localDB} from '../localdb.mjs'
import {play} from '../server.mjs'
import {earnedProducts,simulateProduct} from '../shared/store.mjs'

const origin={x:0,z:-16,c:0,n:0,j:0,a:0,v:0,wire:31}
let nonce=0
const command=(type,arg)=>({type,arg,nonce:(++nonce).toString(16).padStart(12,'0')})
function setup(){
 const w=createRealm()
 const go=(id,ms=1,type,arg=0)=>{
   const p=w.players[id],cmd=type?command(type,arg):undefined
   return simulate(w,id,{...origin,x:p?.x??0,z:p?.z??-16,anchor:p?.revive,cmd},null,(w.clock||200000)+ms)
 }
 go('a');go('b')
 return {go,w,a:w.players.a,b:w.players.b,m:w.mobs[277]}
}


test('Версия 3.1 не получает предметы долины, в 3.2 видны лук и копьё',()=>{
 const {go}=setup()
 go('a',1,'path',52);go('a',1,'saveSet',0)
 go('b',1,'path',53)
 go('a',1,'sail',144)
 const frame=go('a',1,'contract',144),old=beforeWyvern(frame)
 assert.equal(old.profile.tide.active,-1)
 assert.deepEqual(old.profile.sets,{})
 assert.ok(old.profile.bag.every(i=>i<166))
 assert.equal(old.others[0].path,0)
 assert.equal(old.mobs.length,268)
 const decoded=unpack(JSON.parse(JSON.stringify(depths(frame,null,'rev'))))
 assert.equal(decoded.others[0].weapon,167)
 assert.equal(decoded.mobs.length,338)
 assert.equal(decoded.profile.sets[0].weapon,166)
})
test('Публичный сервер отклоняет тестовую покупку, в песочнице возврат снимает Огненные перья',async()=>{
 const db=localDB(),shop=new Map()
 let seq=0
 async function post(type,arg,sandbox){
   const body={room:'forest',session:'c'.repeat(12),key:'c'.repeat(32),seq:++seq,x:0,z:-16,wire:31,cinder:true,cmd:command(type,arg)}
   const res=await play(new Request('https://game.local/play',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)}),db,200000+seq*240,sandbox)
   assert.equal(res.status,200)
   return res.json()
 }
 const initial=await post('simulateProduct',24)
 assert.equal(initial.sandbox,undefined)
 assert.equal((await post('cinder',0)).profile.cinder||false,false)
 const demo=(await post('simulateProduct',24,shop)).sandbox
 assert.ok(demo.cinder)
 assert.equal(demo.breakStatus,'intro')
 assert.equal(demo.finished,0)
 assert.equal((await post('simulateProduct',0,shop)).sandbox.breakStatus,'off')
 const dressed=await post('cinder',0,shop)
 assert.equal(dressed.profile.cinder,true)
 assert.equal(power(initial.profile),power(dressed.profile))
 const refund=await post('simulateRefund',24,shop)
 assert.equal(refund.profile.cinder||false,false)
 assert.equal(refund.sandbox.noAds,true)
 assert.deepEqual(refund.sandbox.history[0],{index:24,refund:true})
 assert.equal((await post('cinder',0,shop)).profile.cinder||false,false)
})
test('Эффект «Огненные перья» выдаётся навсегда за финал и не увеличивает силу',()=>{
 const {go,a,w}=setup()
 finishContract(a.profile,149)
 const strength=power(a.profile)
 go('a',1,'cinder')
 const hero=readRealm(saveRealm(w)).players.a.profile
 assert.equal(gleam(hero),23)
 assert.equal(power(hero),strength)
 assert.ok(earnedProducts(hero).has('wyvern_plume'))
 assert.equal(level(2295299),134)
 assert.equal(level(2295300),135)
})
test('Дыхание меняет сторону и выдаёт одну искру в безопасном секторе в момент удара',()=>{
 for(const dir of [1,-1]){
   const {go,m,a,b,w}=setup()
   for(const p of [a,b]){p.x=202;p.z=35;p.profile.xp=200000;p.hp=cap(p.profile)}
   m.focus='a';m.next=w.clock;m.cycle=dir===1?0:2
   go('a')
   assert.equal(m.radius,dir===1?38:39)
   assert.equal(m.wind-w.clock,4100)
   assert.equal(threat(m,202,23),false)
   assert.equal(sheltered(m,202+14*dir,37),false)
   assert.equal(sheltered(m,202+1.2*dir,37),true)
   assert.equal(threat(m,202+1.19*dir,37),true)
   assert.equal(threat(m,202+1.21*dir,36),true)
   const hp=a.hp
   a.x=202+dir*2;a.z=37;b.x=202-dir*2;b.z=37
   while(m.wind>w.clock+200){go('b',99);go('a',100)}
   go('a',201)
   assert.equal(a.hp,hp)
   assert.ok(b.hp<hp&&!b.flare)
   assert.equal(a.flare,w.clock+7000)
   const first=m.hp
   go('a',1,'attack',m.id)
   const second=m.hp
   assert.ok(!a.flare)
   go('a',970,'attack',m.id)
   assert.ok(first-second>second-m.hp&&second>m.hp)
 }
})
test('Разбег срабатывает на дистанции от трёх метров и только один раз',()=>{
 const {go,m,a,w}=setup()
 go('a',1,'path',52)
 a.x=m.x;a.z=m.z-2;m.next=w.clock+6000
 const f=go('a',1,'cast',m.id)
 assert.deepEqual(f.sprintStart,{x:a.x,z:a.z,until:w.clock+7000})
 a.hp=35
 for(const d of [2.99,3,3.8]){
   a.x=m.x+d
   const hp=a.hp
   go('a',970,'attack',m.id)
   assert.equal(a.hp-hp,d===3?Math.round(.12*cap(a.profile)):0)
   assert.equal(!!a.sprintStart,d<3)
 }
})
test('Огненный дождь даёт четыре залпа и не следует за ушедшей целью',()=>{
 for(const leave of [true,false]){
   const {go,m,a,w}=setup()
   go('a',1,'path',53)
   a.x=m.x;a.z=m.z-2;m.next=w.clock+6000;m.frozen=w.clock+6000
   const f=go('a',1,'cast',m.id)
   assert.deepEqual(f.volley,{x:m.x,z:m.z,n:4})
   if(leave)m.x+=5
   for(let i=0;i<5;i++){
     const hp=m.hp
     go('a',1000)
     assert.equal(hp>m.hp,!leave&&i<4)
     assert.equal(a.volley?.n||0,Math.max(3-i,0))
   }
 }
})
test('Перо феникса снимает горение и замедление только за заряженную атаку',()=>{
 for(const charged of [true,false]){
   const {go,m,w,a}=setup()
   const p=a.profile
   a.x=m.x;a.z=m.z-2;m.next=w.clock+9000
   p.tide.mods[p.weapon]=26
   a.chain=charged?strikesNeeded(p):0;a.chainEnd=w.clock+1000
   a.hp=35;a.slow=a.burn=w.clock+2000;a.burnTick=w.clock+1000
   go('a',1,'special',m.id)
   assert.equal(!a.burn&&!a.slow,charged)
   assert.equal(a.hp,35+(charged?Math.round(.18*cap(p)):0))
 }
})
test('Боевые приёмы PvP не дают Разбег и залпы по монстрам',()=>{
 for(const path of [52,53]){
   const {go,a,b,w}=setup()
   go('a',1,'path',path)
   b.profile.xp=200000;b.hp=cap(b.profile);a.hp=45;a.battle=w.clock
   go('a',1,'pvpCast','b')
   assert.ok(b.hp<cap(b.profile))
   assert.ok(!a.sprintStart&&!a.volley)
 }
})
test('Счётчик учитывает старшие разряды страниц, первые 144 задания и повторные сдачи',()=>{
 const p={tide:{}}
 for(let i=0;i<contracts.length;i++){
   assert.equal(merit(p).count,i)
   finishContract(p,i);finishContract(p,i)
   assert.ok(complete(p,i))
 }
 assert.equal(p.tide.wings,4398046511103)
 p.tide.wings+=2**47
 assert.equal(merit(p).count,contracts.length)
})
test('Вольный странник исключает повторную продажу, а возврат сохраняет заработанный доступ',()=>{
 const buy=(a,p,i)=>simulateProduct(a,command('simulateProduct',i),p)
 for(const i of [0,1]){
   const a={},p={tide:{}}
   buy(a,p,i);buy(a,p,25)
   assert.equal(a.history.length,1)
   assert.ok(!a.voyager)
 }
 const a={},p={tide:{}}
 buy(a,p,25);buy(a,p,1);buy(a,p,0)
 assert.ok(a.voyager)
 assert.equal(a.history.length,1)
 for(let i=0;i<6;i++)finishContract(p,i)
 simulateProduct(a,command('simulateRefund',25),p)
 assert.ok(!a.voyager)
 assert.ok(earnedProducts(p).has('no_ads'))
 buy(a,p,25)
 assert.ok(!a.voyager)
 for(let i=6;i<24;i++)finishContract(p,i)
 assert.ok(earnedProducts(p).has('voyager')&&earnedProducts(p).has('tide_pass'))
})
test('Пропуск в песочнице открывает выбор финала, но не выдаёт уровни и награды',async()=>{
 const db=localDB(),shop=new Map()
 let seq=0
 async function post(type,arg){
   const body={room:'castle',session:'b'.repeat(12),key:'b'.repeat(32),seq:++seq,x:0,z:-16,wire:31,cmd:command(type,arg)}
   const res=await play(new Request('https://game.local/play',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)}),db,200000+seq*240,shop)
   assert.equal(res.status,200)
   return res.json()
 }
 const f=await post('simulateProduct',25)
 assert.ok(f.sandbox.voyager&&f.sandbox.noAds&&f.sandbox.pass)
 assert.equal(f.sandbox.breakStatus,'off')
 assert.equal(f.profile.xp,0)
 assert.ok(!f.profile.bag.includes(171))
 const result=await post('sail',149)
 assert.equal(result.z,28)
 const refund=await post('simulateRefund',25)
 assert.ok(!refund.sandbox.voyager&&!refund.sandbox.noAds&&!refund.sandbox.pass)
 assert.equal(refund.profile.xp,0)
 assert.equal(merit(refund.profile).count,0)
})
test('Свечение оружия меняется между главами и снимается повторным нажатием',()=>{
 const {go,a}=setup()
 const p=a.profile
 finishContract(p,143);finishContract(p,149)
 go('a',1,'cinder')
 assert.equal(gleam(p),23)
 go('a',1,'nacre')
 assert.equal(gleam(p),22)
 assert.equal(p.cinder,false)
 go('a',1,'cinder')
 assert.equal(p.nacre,false)
 go('a',1,'cinder')
 assert.equal(gleam(p),0)
})
