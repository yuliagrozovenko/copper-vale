import {simulateProduct} from '../shared/store.mjs'
import test from 'node:test'
import assert from 'node:assert/strict'
import {createRealm,simulate,saveRealm,readRealm} from '../battle.mjs'
import {foes,cap,level,power,gleam,upgrade} from '../shared/rules.mjs'
import {complete,finishContract,contracts,strikesNeeded} from '../shared/tide.mjs'
import {beforeSelene,depths,unpack} from '../shared/wire.mjs'
import {localDB} from '../localdb.mjs'
import {play} from '../server.mjs'

const origin={x:0,z:-16,c:0,n:0,j:0,a:0,v:0,wire:18}
let nonce=0
const command=(type,arg)=>({type,arg,nonce:(++nonce).toString(16).padStart(12,'0')})
function setup(){
 const w=createRealm()
 const go=(id,ms=1,type,arg=0)=>{
   const p=w.players[id],cmd=type?command(type,arg):undefined
   return simulate(w,id,{...origin,x:p?.x??0,z:p?.z??-16,anchor:p?.revive,cmd},null,(w.clock||200000)+ms)
 }
 go('a');go('b')
 return {go,w,a:w.players.a,b:w.players.b,m:w.mobs[147]}
}


test('Все 72 задания сохраняются независимо. Облик Элиры остаётся после перезахода',()=>{
 const {go,a}=setup(),p=a.profile
 assert.equal(level(520799),69)
 assert.equal(level(520800),70)
 assert.match(go('a',1,'lunar').message,/Элире/)
 for(let i=71;i>=0;i--){
   assert.ok(!complete(p,i))
   finishContract(p,i);finishContract(p,i)
 }
 go('a',1,'ember');go('a',1,'lunar')
 const saved=upgrade(JSON.parse(JSON.stringify(p)))
 assert.equal(saved.tide.medals,2**24-1)
 assert.equal(contracts.length,102)
 assert.ok(contracts.every((_,i)=>complete(saved,i)===(i<72)))
 assert.equal(gleam(saved),11)
 assert.equal(saved.ember,false)
 go('a',1,'prism')
 assert.equal(gleam(p),9)
 assert.equal(p.lunar,false)
})

test('Укрытие Нимеи даёт уязвимость на три секунды. Взрыв остаётся на месте, следующая сторона меняется',()=>{
 for(const safe of [true,false]){
   const {w,a,b,m,go}=setup()
   a.profile.xp=520800;a.hp=cap(a.profile);a.x=m.x+2;a.z=m.z
   m.focus='a';m.next=w.clock
   go('a',1)
   const {ax,az}=m
   assert.equal(ax,4.8)
   assert.equal(m.inner,2.65)
   if(safe){b.x=ax;b.z=az}
   go('b',2000)
   const frame=go('a',830)
   assert.equal(!!m.open,safe)
   if(safe){
     assert.equal(unpack(JSON.parse(JSON.stringify(depths(frame,null,'rev')))).mobs[147].open,w.clock+3000)
     assert.equal(b.hp,cap(b.profile))
     assert.ok(w.events.some(e=>e.type==='eclipse'&&e.source==='b'))
   }
   go('a',630)
   assert.deepEqual([m.ax,m.az,m.inner,m.radius],[ax,az,0,5.1])
   b.x=0;b.z=-16
   go('a',1810);go('a',1780)
   assert.equal(m.radius,4.2)
   go('a',1660);go('a',1780)
   assert.equal(m.ax,-4.8)
 }
})
test('Оракул даёт три лечения атакующему союзнику. Четвёртый удар не лечит',()=>{
 const {go,a,b,w,m}=setup()
 go('a',1,'path',27)
 for(const q of [a,b]){q.x=m.x+1;q.z=m.z}
 m.focus='a';m.next=w.clock+8000
 go('a',1,'cast',m.id)
 assert.equal(m.petals,3)
 for(let i=0;i<4;i++){
   b.hp=40
   go('b',910,'attack',m.id)
   assert.equal(b.hp,40+(i<3?Math.round(.06*cap(b.profile)):0))
 }
 assert.equal(m.petals,0)
})
test('Валькирия заряжает секиру, а Перелив после точного блока возвращает четыре секунды ожидания',()=>{
 const {go,a,w,m}=setup()
 go('a',1,'path',26)
 a.profile.ore=9
 go('a',1,'temper',13)
 assert.equal(a.profile.ore,0)
 a.x=m.x+1;a.z=m.z
 Object.assign(m,{focus:'a',wind:w.clock+400,ax:a.x,az:a.z,radius:4.2})
 go('a',1,'cast',m.id)
 assert.equal(a.guard,w.clock+2500)
 assert.equal(a.chain,strikesNeeded(a.profile))
 const before=a.cd.cast
 go('a',200,'parry')
 go('a',210)
 assert.equal(a.cd.cast,before-4000)
})
test('Повторная доставка тестового чека после возврата не открывает доступ',()=>{
 const account={},purchase=command('simulateProduct',12)
 simulateProduct(account,purchase);simulateProduct(account,command('simulateRefund',12))
 simulateProduct(account,purchase)
 assert.equal(account.lunar_bloom,false)
 assert.deepEqual(account.history,[{index:12,refund:true},{index:12,refund:false}])
 for(let i=0;i<9;i++)simulateProduct(account,command('simulateProduct',i))
 assert.equal(account.history.length,6)
})
test('Версия 1.8 получает только знакомые предметы и лагеря. Новая видит сияние союзника',()=>{
 const {go,b}=setup()
 go('a',1,'path',26);go('a',1,'saveSet',0)
 go('b',1,'path',27);finishContract(b.profile,71);go('b',1,'lunar')
 go('a',1,'sail',66)
 const frame=go('a',1,'contract',66),old=beforeSelene(frame)
 assert.equal(old.profile.tide.active,-1)
 assert.deepEqual(old.profile.sets,{})
 assert.ok(old.profile.bag.every(i=>i<88))
 assert.equal(old.others[0].glow,0)
 assert.equal(old.others[0].path,0)
 assert.equal(old.mobs.length,138)
 const decoded=unpack(JSON.parse(JSON.stringify(depths(frame,null,'rev'))))
 assert.equal(decoded.others[0].glow,11)
 assert.equal(decoded.others[0].weapon,89)
 assert.equal(decoded.mobs.length,198)
 assert.equal(decoded.profile.sets[0].weapon,88)
})
test('Лунный сад меняет только облик. Возврат тестовой покупки возвращает базовый облик',async()=>{
 const db=localDB(),shop=new Map()
 let seq=0
 async function post(type,arg,sandbox){
   const body={room:'lunars',session:'c'.repeat(12),key:'c'.repeat(32),seq:++seq,x:0,z:-16,wire:18,lunar:true,cmd:command(type,arg)}
   const res=await play(new Request('https://game.local/play',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)}),db,200000+seq*240,sandbox)
   assert.equal(res.status,200)
   return res.json()
 }
 const initial=await post('simulateProduct',12)
 assert.equal(initial.sandbox,undefined)
 assert.equal((await post('lunar',0)).profile.lunar||false,false)
 const demo=(await post('simulateProduct',12,shop)).sandbox
 assert.ok(demo.lunar)
 assert.equal(demo.breakStatus,'intro')
 assert.equal(demo.finished,0)
 assert.equal((await post('simulateProduct',0,shop)).sandbox.breakStatus,'off')
 const dressed=await post('lunar',0,shop)
 assert.equal(dressed.profile.lunar,true)
 assert.equal(power(initial.profile),power(dressed.profile))
 const refund=await post('simulateRefund',12,shop)
 assert.equal(refund.profile.lunar||false,false)
 assert.equal(refund.sandbox.noAds,true)
 assert.deepEqual(refund.sandbox.history[0],{index:12,refund:true})
 assert.equal((await post('lunar',0,shop)).profile.lunar||false,false)
})

test('Загрузка мира 1.8 дополняет лагеря без потери профиля или прогресса боя',()=>{
 const {w,a}=setup()
 w.mobs.length=138
 w.mobs[137].hp=3210;w.mobs[137].heal=w.clock
 a.profile.ranks.length=26
 a.profile.ranks[24]=2
 finishContract(a.profile,65)
 const upgraded=readRealm(saveRealm(w))
 const f=simulate(upgraded,'a',origin,null,w.clock+100)
 assert.equal(f.mobs.length,198)
 assert.equal(f.mobs[137].hp,3210)
 assert.equal(f.mobs[147].hp,foes[83].hp)
 assert.equal(f.profile.ranks[24],2)
 assert.equal(f.profile.ranks[27],0)
 assert.ok(complete(f.profile,65)&&!complete(f.profile,66))
})
