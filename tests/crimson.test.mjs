import test from 'node:test'
import assert from 'node:assert/strict'
import {createRealm,simulate,saveRealm,readRealm} from '../battle.mjs'
import {foes,cap,power,gleam,threat,monsterSkill,level} from '../shared/rules.mjs'
import {finishContract,strikesNeeded} from '../shared/tide.mjs'
import {beforeCrimson,depths,unpack} from '../shared/wire.mjs'
import {localDB} from '../localdb.mjs'
import {play} from '../server.mjs'
import {products,earnedProducts,simulateProduct} from '../shared/store.mjs'

const origin={x:0,z:-16,c:0,n:0,j:0,a:0,v:0,wire:20}
let nonce=0
const command=(type,arg)=>({type,arg,nonce:(++nonce).toString(16).padStart(12,'0')})
function setup(){
 const w=createRealm()
 const go=(id,ms=1,type,arg=0)=>{
   const p=w.players[id],cmd=type?command(type,arg):undefined
   return simulate(w,id,{...origin,x:p?.x??0,z:p?.z??-16,anchor:p?.revive,cmd},null,(w.clock||200000)+ms)
 }
 go('a');go('b')
 return {go,w,a:w.players.a,b:w.players.b,m:w.mobs[167]}
}


test('Версия 2.0 не получает предметы собора, а в 2.1 видны когти и скрипка',()=>{
 const {go}=setup()
 go('a',1,'path',30);go('a',1,'saveSet',0)
 go('b',1,'path',31)
 go('a',1,'sail',78)
 const frame=go('a',1,'contract',78),old=beforeCrimson(frame)
 assert.equal(old.profile.tide.active,-1)
 assert.deepEqual(old.profile.sets,{})
 assert.ok(old.profile.bag.every(i=>i<100))
 assert.equal(old.others[0].path,0)
 assert.equal(old.mobs.length,158)
 const decoded=unpack(JSON.parse(JSON.stringify(depths(frame,null,'rev'))))
 assert.equal(decoded.others[0].weapon,101)
 assert.equal(decoded.mobs.length,238)
 assert.equal(decoded.profile.sets[0].weapon,100)
})
test('Рой ночи меняет только облик. Возврат тестовой покупки возвращает базовый облик',async()=>{
 const db=localDB(),shop=new Map()
 let seq=0
 async function post(type,arg,sandbox){
   const body={room:'crimsons',session:'c'.repeat(12),key:'c'.repeat(32),seq:++seq,x:0,z:-16,wire:20,crimson:true,cmd:command(type,arg)}
   const res=await play(new Request('https://game.local/play',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)}),db,200000+seq*240,sandbox)
   assert.equal(res.status,200)
   return res.json()
 }
 const initial=await post('simulateProduct',13)
 assert.equal(initial.sandbox,undefined)
 assert.equal((await post('crimson',0)).profile.crimson||false,false)
 const demo=(await post('simulateProduct',13,shop)).sandbox
 assert.ok(demo.crimson)
 assert.equal(demo.breakStatus,'intro')
 assert.equal(demo.finished,0)
 assert.equal((await post('simulateProduct',0,shop)).sandbox.breakStatus,'off')
 const dressed=await post('crimson',0,shop)
 assert.equal(dressed.profile.crimson,true)
 assert.equal(power(initial.profile),power(dressed.profile))
 const refund=await post('simulateRefund',13,shop)
 assert.equal(refund.profile.crimson||false,false)
 assert.equal(refund.sandbox.noAds,true)
 assert.deepEqual(refund.sandbox.history[0],{index:13,refund:true})
 assert.equal((await post('crimson',0,shop)).profile.crimson||false,false)
})
test('В свете Реквиема один игрок открывает окно урона для всей группы',()=>{
 const {go,w,m,a,b}=setup()
 assert.equal(monsterSkill.length,foes.length)
 for(const q of [a,b]){
   q.profile.xp=200000;q.hp=cap(q.profile);q.mana=15
   q.group='choir';q.leader='a';q.x=m.x;q.z=m.z+2
 }
 m.focus='a';m.next=w.clock
 go('a',1)
 assert.equal(m.radius,22)
 b.x=m.ax
 assert.equal(threat(m,a.x,a.z),true)
 assert.equal(threat(m,b.x,b.z),false)
 const mid=readRealm(saveRealm(w)).mobs[167]
 assert.equal(mid.ax,m.ax)
 assert.equal(mid.wind,m.wind)
 go('a',1900);go('b',1900);go('a',110)
 assert.ok(a.hp<cap(a.profile))
 assert.equal(b.hp,cap(b.profile))
 assert.ok(b.mana-a.mana>19)
 assert.equal(m.open,w.clock+3500)
 const hp=m.hp
 go('a',10,'attack',m.id)
 const strong=hp-m.hp
 assert.ok(strong>0)
 go('a',2000);go('a',1500)
 const left=m.hp
 go('a',100,'attack',m.id)
 assert.ok(left>m.hp&&left-m.hp<strong)
})
test('Если все вне полосы, Изольда не получает уязвимость. Полоса меняет сторону',()=>{
 const {go,w,m,a}=setup()
 a.profile.xp=200000;a.hp=cap(a.profile);a.x=m.x;a.z=m.z+2
 m.focus='a';m.next=w.clock
 go('a',1)
 const first=m.ax
 go('a',2000);go('a',1901)
 assert.ok(!m.open)
 m.cycle=0;m.next=w.clock
 go('a',1)
 assert.equal(m.ax,2*m.x-first)
})
test('Кровавый пир удваивает лечение при атаке раненого монстра',()=>{
 for(const wounded of [true,false]){
   const {go,w,m,a}=setup()
   go('a',1,'path',30)
   a.hp=10;a.x=m.x;a.z=m.z+2;a.battle=w.clock
   if(wounded)m.hp=2000
   go('a',1,'cast',m.id)
   assert.ok(Math.abs(a.hp-10-cap(a.profile)*(wounded?.24:.12))<1)
 }
})
test('Созвучие струн помогает только союзникам в радиусе 12 метров',()=>{
 for(const valid of [true,false]){
   const {go,w,m,a,b}=setup()
   go('a',1,'path',31)
   a.x=m.x;a.z=m.z+2;b.x=a.x+(valid?1:13);b.z=a.z
   a.group=b.group='duet';a.leader=b.leader='a'
   const until=w.clock+5000
   a.cd.special=b.cd.special=until;b.mana=30
   go('a',1,'cast',m.id)
   assert.equal(a.cd.special,until-2000)
   assert.equal(b.cd.special,until-(valid?2000:0))
   assert.equal(Math.floor(b.mana),valid?48:30)
 }
})
test('Перезвон срабатывает на полностью заряженном приёме',()=>{
 for(const charged of [true,false]){
   const {go,w,m,a}=setup()
   a.profile.ore=10
   go('a',1,'temper',15)
   assert.equal(a.profile.ore,0)
   a.x=m.x;a.z=m.z+2;a.mana=15
   a.chainEnd=w.clock+4000;a.chain=strikesNeeded(a.profile)-(charged?0:1)
   const until=a.cd.cast=w.clock+6000
   go('a',1,'special',m.id)
   assert.equal(Math.floor(a.mana),charged?30:15)
   assert.equal(a.cd.cast,until-(charged?2000:0))
 }
})
test('Награда за финал доступна без магазина и сохраняется при входе',()=>{
 const {go,a,w}=setup()
 finishContract(a.profile,83)
 go('a',1,'crimson')
 assert.equal(gleam(readRealm(saveRealm(w)).players.a.profile),12)
})
test('За игру можно открыть весь каталог. Магазин не продаёт уже полученную награду',()=>{
 const {a}=setup(),p=a.profile,account={}
 assert.equal(earnedProducts(p).size,0)
 simulateProduct(account,command('simulateProduct',13),p)
 assert.ok(account.night_swarm)
 for(let i=0;i<126;i++)finishContract(p,i)
 assert.deepEqual(earnedProducts(p),new Set(products.map(q=>q.id)))
 simulateProduct(account,command('simulateRefund',13),p)
 assert.equal(account.night_swarm,false)
 assert.ok(earnedProducts(p).has('night_swarm'))
 for(const [i,q] of products.entries()){
   simulateProduct(account,command('simulateProduct',i),p)
   assert.ok(!account[q.id])
 }
 assert.equal(account.history.length,2)
})
test('Уровни собора заканчиваются на 80',()=>{
 assert.equal(level(711299),79)
 assert.equal(level(711300),80)
 assert.equal(level(731999),80)
})
test('В открытом PvP Вампир лечит себя на 10%, Скрипачка замедляет врага на три секунды',()=>{
 const {go,w,a,b}=setup()
 go('a',1,'path',30);go('b',1,'path',31)
 a.hp=68
 go('a',1,'pvpCast','b')
 assert.equal(a.hp,68+Math.round(.1*cap(a.profile)))
 go('b',1,'pvpCast','a')
 assert.equal(a.slow,w.clock+3000)
 assert.equal(Math.floor(b.mana),70)
})
test('Переход с 2.0 сохраняет здоровье Ворна, уровень класса и награды порта',()=>{
 const {w,a}=setup()
 w.mobs.length=158
 w.mobs[157].hp=3120;w.mobs[157].heal=w.clock
 a.profile.ranks.length=30;a.profile.ranks[29]=3
 finishContract(a.profile,77)
 const upgraded=readRealm(saveRealm(w))
 const f=simulate(upgraded,'a',origin,null,w.clock+100)
 assert.equal(f.mobs.length,238)
 assert.equal(f.mobs[157].hp,3120)
 assert.equal(f.mobs[167].hp,foes[95].hp)
 assert.deepEqual(f.profile.ranks.slice(29),[3,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0])
 assert.equal(f.profile.tide.medals,2**29)
})
