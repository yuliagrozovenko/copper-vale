import {safeForBreak} from '../shared/store.mjs'
import test from 'node:test'
import assert from 'node:assert/strict'
import {createRealm,simulate,saveRealm,readRealm} from '../battle.mjs'
import {foes,cap,level,power,gleam,upgrade} from '../shared/rules.mjs'
import {complete,finishContract,contracts,strikesNeeded} from '../shared/tide.mjs'
import {beforePhoenix,depths,unpack} from '../shared/wire.mjs'
import {localDB} from '../localdb.mjs'
import {play} from '../server.mjs'

const origin={x:0,z:-16,c:0,n:0,j:0,a:0,v:0,wire:17}
let nonce=0
const command=(type,arg)=>({type,arg,nonce:(++nonce).toString(16).padStart(12,'0')})
function setup(){
 const w=createRealm()
 const go=(id,ms=1,type,arg=0)=>{
   const p=w.players[id],cmd=type?command(type,arg):undefined
   return simulate(w,id,{...origin,x:p?.x??0,z:p?.z??-16,anchor:p?.revive,cmd},null,(w.clock||200000)+ms)
 }
 go('a');go('b')
 return {go,w,a:w.players.a,b:w.players.b,m:w.mobs[137]}
}

test('Все 66 заданий независимы. Награду храма можно сменить на сияние Веспера',()=>{
 const {go,a}=setup(),p=a.profile
 assert.equal(level(436799),64)
 assert.equal(level(436800),65)
 assert.equal(level(9999999),160)
 assert.match(go('a',1,'ember').message,/Айле/)
 for(let i=65;i>=0;i--){
   assert.ok(!complete(p,i))
   finishContract(p,i);finishContract(p,i)
 }
 go('a',1,'prism');go('a',1,'ember')
 const saved=upgrade(JSON.parse(JSON.stringify(p)))
 assert.equal(saved.tide.medals,2**18-1)
 assert.equal(saved.tide.done,2**48-1)
 assert.equal(contracts.length,180)
 assert.ok(contracts.every((_,i)=>complete(saved,i)===(i<66)))
 assert.equal(gleam(saved),10)
 assert.equal(saved.prism,false)
 go('a',1,'prism')
 assert.equal(gleam(p),9)
 assert.equal(p.ember,false)
})
function cocoon(){
 const ctx=setup(),{w,a,b,m,go}=ctx
 for(const q of [a,b]){q.x=m.x+2;q.z=m.z}
 m.hp=foes[77].hp/2+1
 m.focus='a';m.next=w.clock+5500
 go('a',1,'attack',m.id)
 assert.equal(m.facets,3)
 assert.equal(m.wind-w.clock,3900)
 return ctx
}
test('Два игрока разбивают кокон тремя ударами. Сервер передаёт остаток и окно урона',()=>{
 const {w,m,go}=cocoon()
 const read=()=>unpack(JSON.parse(JSON.stringify(depths(go('b'),null,'first')))).mobs[137]
 assert.equal(read().facets,3)
 go('b',10,'attack',m.id)
 go('a',920,'attack',m.id)
 assert.equal(read().facets,1)
 go('b',20,'attack',m.id)
 assert.equal(m.open,w.clock+2800)
 assert.equal(m.wind,0)
 assert.equal(read().open,m.open)
 go('a',2000);go('a',2000)
 assert.ok(!w.events.some(e=>e.type==='rekindle'))
})
test('Если время вышло, Каэн восстанавливает 22% только один раз',()=>{
 const {w,m,go}=cocoon(),hp=m.hp
 go('a',2200);go('a',1720)
 assert.equal(m.hp-hp,Math.round(foes[77].hp*.22))
 assert.equal(w.events.filter(e=>e.type==='rekindle').length,1)
 m.hp=foes[77].hp/2+1
 go('a',10,'attack',m.id)
 assert.equal(m.facets,0)
})
test('Страж зари лечится только при попадании в замах',()=>{
 const hit=wind=>{
   const {w,m,a,go}=setup()
   go('a',1,'path',24)
   a.x=m.x+1;a.z=m.z;a.hp=40
   m.focus='a';m.next=w.clock+3000
   if(wind)m.wind=w.clock+2000
   const hp=m.hp
   go('a',1,'cast',m.id)
   assert.equal(a.hp,40+(wind?Math.round(.12*cap(a.profile)):0))
   return hp-m.hp
 }
 const normal=hit(false),boost=hit(true)
 assert.ok(normal>0&&Math.abs(boost-1.5*normal)<=1)
})
test('Огонь идёт только по двум ближайшим целям. В PvP цепь не задевает монстров',()=>{
 const {w,m,a,go}=setup()
 go('a',1,'path',25)
 a.x=m.x+1;a.z=m.z
 const other=w.mobs.slice(133,137)
 ;[8,1,2,10].forEach((dx,i)=>Object.assign(other[i],{x:m.x+dx,z:m.z,frozen:w.clock+4000}))
 go('a',1,'cast',m.id)
 assert.deepEqual(w.events.filter(e=>e.type==='wildfire').map(e=>e.target),[other[1].id,other[2].id])
 assert.equal(Math.floor(a.mana),82)
 const pair=setup()
 pair.go('a',1,'path',25);pair.go('b',1,'path',24)
 pair.go('a',1,'pvpCast','b')
 assert.equal(Math.floor(pair.a.mana),82)
 pair.go('b',1,'pvpCast','a')
 assert.equal(pair.a.slow,pair.w.clock+4000)
 assert.ok(!pair.w.events.some(e=>e.type==='wildfire'))
})
test('Жар покупается за девять руды. Бонус действует только ниже половины здоровья',()=>{
 function strike(hp){
   const {m,a,go,w}=setup()
   a.profile.ore=9
   go('a',1,'temper',12)
   assert.equal(a.profile.ore,0)
   a.x=m.x+2;a.z=m.z
   m.focus='a';m.next=w.clock+1000;m.hp=hp;m.fury=true
   a.chain=strikesNeeded(a.profile);a.chainEnd=w.clock+5500
   go('a',10,'special',m.id)
   assert.equal(a.chain,0)
   return hp-m.hp
 }
 const half=foes[77].hp/2,normal=strike(half),boost=strike(half-1)
 assert.ok(normal>0&&Math.abs(boost-normal*1.3)<=1)
})
test('Пауза закрывается при приближении живого агрессивного моба',()=>{
 const {go}=setup(),f=go('a')
 f.others=[];f.mobs=[{kind:72,x:f.x+5,z:f.z,hp:100}]
 assert.equal(safeForBreak(f),false)
 f.mobs[0].kind=6;f.mobs[0].x=f.x+9
 assert.equal(safeForBreak(f),false)
 f.mobs[0].hp=0
 assert.equal(safeForBreak(f),true)
})
test('Версия 1.7 получает только знакомые предметы и лагеря. Новая видит сияние союзника',()=>{
 const {go,b}=setup()
 go('a',1,'path',24);go('a',1,'saveSet',0)
 go('b',1,'path',25);finishContract(b.profile,65);go('b',1,'ember')
 go('a',1,'sail',60)
 const frame=go('a',1,'contract',60),old=beforePhoenix(frame)
 assert.equal(old.profile.tide.active,-1)
 assert.deepEqual(old.profile.sets,{})
 assert.ok(old.profile.bag.every(i=>i<82))
 assert.equal(old.others[0].glow,0)
 assert.equal(old.others[0].path,0)
 assert.equal(old.mobs.length,128)
 const decoded=unpack(JSON.parse(JSON.stringify(depths(frame,null,'rev'))))
 assert.equal(decoded.others[0].glow,10)
 assert.equal(decoded.others[0].weapon,83)
 assert.equal(decoded.mobs.length,328)
 assert.equal(decoded.profile.sets[0].weapon,82)
})
test('Пламя Каэна меняет только облик. Сброс тестовой покупки возвращает базовый облик',async()=>{
 const db=localDB(),shop=new Map()
 let seq=0
 async function post(type,arg,sandbox){
   const body={room:'embers',session:'c'.repeat(12),key:'c'.repeat(32),seq:++seq,x:0,z:-16,wire:17,ember:true,cmd:command(type,arg)}
   const res=await play(new Request('https://game.local/play',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)}),db,200000+seq*240,sandbox)
   assert.equal(res.status,200)
   return res.json()
 }
 const initial=await post('simulateProduct',11)
 assert.equal(initial.sandbox,undefined)
 assert.equal((await post('ember',0)).profile.ember||false,false)
 const demo=(await post('simulateProduct',11,shop)).sandbox
 assert.ok(demo.ember)
 assert.equal(demo.breakStatus,'intro')
 assert.equal(demo.finished,0)
 assert.equal((await post('simulateProduct',0,shop)).sandbox.breakStatus,'off')
 const dressed=await post('ember',0,shop)
 assert.equal(dressed.profile.ember,true)
 assert.equal(power(initial.profile),power(dressed.profile))
 assert.equal((await post('simulateProduct',-1,shop)).profile.ember||false,false)
})

test('Загрузка мира 1.7 дополняет лагеря без потери профиля или прогресса боя',()=>{
 const {w,a}=setup()
 w.mobs.length=128
 w.mobs[127].hp=3210;w.mobs[127].heal=w.clock
 a.profile.ranks.length=24
 a.profile.ranks[22]=2
 finishContract(a.profile,59)
 const upgraded=readRealm(saveRealm(w))
 const f=simulate(upgraded,'a',origin,null,w.clock+100)
 assert.equal(f.mobs.length,328)
 assert.equal(f.mobs[127].hp,3210)
 assert.equal(f.mobs[137].hp,foes[77].hp)
 assert.equal(f.profile.ranks[22],2)
 assert.equal(f.profile.ranks[25],0)
 assert.ok(complete(f.profile,59)&&!complete(f.profile,60))
})
