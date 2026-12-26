import test from 'node:test'
import assert from 'node:assert/strict'
import {createRealm,simulate} from '../battle.mjs'
import {cap,level,power,gleam,upgrade} from '../shared/rules.mjs'
import {complete,finishContract,contracts,strikesNeeded} from '../shared/tide.mjs'
import {beforePrism,depths,unpack} from '../shared/wire.mjs'
import {localDB} from '../localdb.mjs'
import {play} from '../server.mjs'

const origin={x:0,z:-16,c:0,n:0,j:0,a:0,v:0,wire:16}
let nonce=0
const command=(type,arg)=>({type,arg,nonce:(++nonce).toString(16).padStart(12,'0')})
function setup(){
 const w=createRealm()
 const go=(id,ms=1,type,arg=0)=>{
   const p=w.players[id],cmd=type?command(type,arg):undefined
   return simulate(w,id,{...origin,x:p?.x??0,z:p?.z??-16,anchor:p?.revive,cmd},null,(w.clock||200000)+ms)
 }
 go('a');go('b')
 return {go,w,a:w.players.a,b:w.players.b,m:w.mobs[127]}
}
test('60 заданий остаются независимыми, сияние за Веспера сохраняется без пропуска',()=>{
 const {go,a}=setup(),p=a.profile
 assert.equal(level(360299),59)
 assert.equal(level(360300),60)
 assert.match(go('a',1,'prism').message,/Эйре/)
 for(let i=59;i>=0;i--){
   assert.ok(!complete(p,i))
   finishContract(p,i);finishContract(p,i)
 }
 go('a',1,'prism')
 const saved=upgrade(JSON.parse(JSON.stringify(p)))
 assert.equal(saved.tide.medals,4095)
 assert.equal(saved.tide.done,2**48-1)
 assert.equal(contracts.length,180)
 assert.ok(contracts.every((_,i)=>complete(saved,i)===(i<60)))
 assert.equal(gleam(saved),9)
})
test('Каждый из восьми шагов закалки даёт +4. Сияние меняет цвет, сохраняя урон',()=>{
 const {go,a}=setup(),p=a.profile
 p.xp=291299;p.coins=1220;p.ore=44
 for(let i=0;i<7;i++)go('a',1,'forge',p.weapon)
 assert.match(go('a',1,'forge',p.weapon).message,/55/)
 assert.equal(gleam(p),7)
 p.xp++;const before=power(p)
 go('a',1,'forge',p.weapon)
 assert.deepEqual([p.coins,p.ore,gleam(p),power(p)-before],[0,0,8,4])
 assert.match(go('a',1,'forge',p.weapon).message,/предел/)
 finishContract(p,59)
 go('a',1,'prism')
 assert.equal(gleam(p),9)
 assert.equal(power(p),before+4)
 go('a',1,'prism')
 assert.equal(gleam(p),8)
})
test('Два героя разбивают общий панцирь. Срыв замаха открывает окно урона на 2,8 с',()=>{
 const {w,a,b,m,go}=setup()
 for(const q of [a,b]){q.x=m.x+2;q.z=m.z}
 m.focus='a';m.next=w.clock
 const read=()=>unpack(JSON.parse(JSON.stringify(depths(go('b'),null,'first')))).mobs[127]
 const first=read()
 assert.equal(first.facets,3)
 assert.equal(first.wind-w.clock,3650)
 go('a',10,'attack',m.id)
 go('b',10,'attack',m.id)
 assert.equal(read().facets,1)
 go('a',920,'attack',m.id)
 assert.equal(m.open,w.clock+2800)
 assert.equal(read().open,m.open)
 assert.equal(m.wind,0)
 const hp=m.hp
 go('b',910,'attack',m.id)
 assert.equal(hp-m.hp,Math.round(power(b.profile)*1.35))
 const hurt=m.hp
 go('b',1900,'attack',m.id)
 assert.equal(hurt-m.hp,power(b.profile))
 assert.equal(w.events.filter(e=>e.type==='fracture').length,1)
 assert.equal(m.radius,7.4)
})
test('Эхо клинков даёт две усиленные атаки и снимает две грани за удар',()=>{
 const {m,a,go,w}=setup()
 go('a',1,'path',22)
 a.x=m.x+2;a.z=m.z
 m.focus='a';m.next=w.clock
 const f=go('a',1,'cast',m.id)
 assert.equal(f.echoes,2)
 assert.equal(m.facets,2)
 go('a',860,'attack',m.id)
 assert.equal(m.wind,0)
 assert.equal(a.echoes,1)
 for(const mult of [1.65,1]){
   const hp=m.hp
   go('a',800,'attack',m.id)
   assert.equal(hp-m.hp,Math.round(power(a.profile)*1.35*mult))
 }
 assert.equal(w.events.filter(e=>e.type==='echo').length,2)
})
test('Резонанс расходует руду и разбивает три грани заряженным приёмом',()=>{
 const {m,a,go,w}=setup()
 a.profile.ore=8
 go('a',1,'temper',11)
 assert.equal(a.profile.ore,0)
 a.x=m.x+2;a.z=m.z
 m.focus='a';m.next=w.clock
 a.chain=strikesNeeded(a.profile);a.chainEnd=w.clock+5500
 go('a',10,'special',m.id)
 assert.equal(m.facets,0)
 assert.equal(m.open,w.clock+2800)
 assert.equal(a.chain,0)
})
test('Звёздный свет лечит только группу в радиусе пяти метров, две зоны не складываются',()=>{
 const {a,b,m,go,w}=setup()
 go('a',1,'path',23);go('b',1,'path',23)
 for(const q of [a,b]){q.x=m.x+8;q.z=m.z;q.group=q.leader='a';q.hp=20}
 go('a',1,'cast',m.id)
 const frame=go('b',1,'cast',m.id)
 m.next=w.clock+10000
 assert.equal(frame.pools.length,2)
 go('c',1)
 const c=w.players.c
 c.x=a.x;c.z=a.z;c.hp=20;c.battle=w.clock
 go('b',2000)
 const amount=Math.round(.08*cap(a.profile))
 assert.equal(a.hp,20+amount)
 assert.equal(b.hp,20+amount)
 assert.equal(c.hp,20)
 assert.equal(Math.floor(a.mana),87)
 b.z+=5.1
 go('a',1);go('b',2000)
 assert.equal(b.hp,20+amount)
 assert.equal(a.hp,20+2*amount)
 b.z=a.z;a.battle=b.battle=w.clock
 go('a',1)
 assert.equal(go('b',2000).pools,undefined)
 assert.equal(a.hp,20+amount*3)
 assert.equal(b.hp,20+amount*2)
})
test('В открытом PvP вместо зарядов и зоны действуют лечение и перенос маны',()=>{
 const {go,a,b}=setup()
 go('a',1,'path',22);go('b',1,'path',23)
 a.hp=68
 go('a',1,'pvpCast','b')
 assert.equal(a.hp,68+Math.round(.12*cap(a.profile)))
 go('b',1,'pvpCast','a')
 assert.equal(Math.floor(b.mana),84)
 assert.equal(Math.floor(a.mana),56)
 assert.ok(!b.light&&!a.echoes)
})
test('Версия 1.5 получает только знакомые предметы и лагеря. Новая видит сияние союзника',()=>{
 const {go,b}=setup()
 go('a',1,'path',22);go('a',1,'saveSet',0)
 go('b',1,'path',23);finishContract(b.profile,59);go('b',1,'prism')
 go('a',1,'sail',54)
 const frame=go('a',1,'contract',54),old=beforePrism(frame)
 assert.equal(old.profile.tide.active,-1)
 assert.deepEqual(old.profile.sets,{})
 assert.ok(old.profile.bag.every(i=>i<76))
 assert.equal(old.others[0].glow,undefined)
 assert.equal(old.others[0].path,0)
 assert.equal(old.mobs.length,118)
 const decoded=unpack(JSON.parse(JSON.stringify(depths(frame,null,'rev'))))
 assert.equal(decoded.others[0].glow,9)
 assert.equal(decoded.others[0].weapon,77)
 assert.equal(decoded.mobs.length,328)
 assert.equal(decoded.profile.sets[0].weapon,76)
})
test('Сияние Веспера меняет только облик. Сброс тестовой покупки возвращает базовый облик',async()=>{
 const db=localDB(),shop=new Map()
 let seq=0
 async function post(type,arg,sandbox){
   const body={room:'prisms',session:'c'.repeat(12),key:'c'.repeat(32),seq:++seq,x:0,z:-16,wire:16,prism:true,cmd:command(type,arg)}
   const res=await play(new Request('https://game.local/play',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)}),db,200000+seq*240,sandbox)
   assert.equal(res.status,200)
   return res.json()
 }
 const initial=await post('simulateProduct',10)
 assert.equal(initial.sandbox,undefined)
 assert.equal((await post('prism',0)).profile.prism||false,false)
 const demo=(await post('simulateProduct',10,shop)).sandbox
 assert.ok(demo.prism)
 assert.equal(demo.breakStatus,'intro')
 assert.equal(demo.finished,0)
 assert.equal((await post('simulateProduct',0,shop)).sandbox.breakStatus,'off')
 const dressed=await post('prism',0,shop)
 assert.equal(dressed.profile.prism,true)
 assert.equal(power(initial.profile),power(dressed.profile))
 assert.equal((await post('simulateProduct',-1,shop)).profile.prism||false,false)
})
