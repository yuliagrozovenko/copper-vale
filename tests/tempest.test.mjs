import test from 'node:test'
import assert from 'node:assert/strict'
import {createRealm,simulate} from '../battle.mjs'
import {cap,level,nearestShrine,power,isBoss,items,foes,npcs,upgrade} from '../shared/rules.mjs'
import {complete,extraSet,strikesNeeded,perfectWindow} from '../shared/tide.mjs'
import {beforeTempest,breeze,unpack} from '../shared/wire.mjs'
import {localDB} from '../localdb.mjs'
import {play} from '../server.mjs'

const origin={x:0,z:-16,c:0,n:0,j:0,a:0,v:0,wire:12}
let nonce=0
const command=(type,arg)=>({type,arg,nonce:(++nonce).toString(16).padStart(12,'0')})
function setup(){
 const w=createRealm()
 const go=(id,ms=1,type,arg=0)=>{
   const p=w.players[id],cmd=type?command(type,arg):undefined
   return simulate(w,id,{...origin,x:p?.x??0,z:p?.z??-16,anchor:p?.revive,cmd},null,(w.clock||200000)+ms)
 }
 go('a');go('b')
 return {go,w,a:w.players.a,b:w.players.b,m:w.mobs[87]}
}

test('Верфь добавляет пять уровней, двух боссов и два алтаря',()=>{
 assert.equal(level(97500),36)
 assert.equal(level(129299),39)
 assert.equal(level(129300),40)
 assert.deepEqual(foes.slice(0,48).map((_,i)=>i).filter(isBoss).slice(-2),[44,47])
 assert.equal(nearestShrine(35,-51),15)
 assert.equal(nearestShrine(74,-51),16)
})
test('Прогресс после 32-й отметки не открывает чужие задания и сохраняется в JSON',()=>{
 const {go,a}=setup(),p=a.profile
 p.tide.done=2**31+2**32+2**34
 const saved=upgrade(JSON.parse(JSON.stringify(p)))
 for(let i=0;i<36;i++)assert.equal(complete(saved,i),[31,32,34].includes(i))
 assert.ok(!extraSet(p))
 p.tide.done=2**35-1
 a.x=npcs[24].x;a.z=npcs[24].z
 assert.match(go('a',1,'stormWings').message,/Илвары/)
 for(let i=0;i<2;i++){
   go('a',1,'contract',35)
   p.tide.count=1
   go('a',1,'deliver',35)
   assert.equal(p.tide.done,2**36-1)
   assert.equal(p.bag.filter(j=>j===55).length,1)
 }
 assert.ok(extraSet(p))
 p.dawn.plumes=true
 const stats=power(p)
 go('a',1,'stormWings')
 assert.equal(p.stormWings,true)
 assert.equal(p.dawn.plumes,false)
 assert.equal(power(p),stats)
})
test('Успех точного блока определяется моментом нажатия и свойством текущего оружия',()=>{
 for(const engraved of [false,true])for(const extra of [0,1]){
   const {w,a,m,go}=setup()
   if(engraved){
     a.profile.ore=5
     go('a',1,'temper',7)
     assert.equal(a.profile.ore,0)
   }
   const delay=perfectWindow(a.profile)+extra
   assert.equal(delay,(engraved?1050:650)+extra)
   a.x=m.x-2;a.z=m.z
   a.cd.special=w.clock+6000
   const hp=a.hp
   Object.assign(m,{wind:w.clock+delay+1,ax:a.x,az:a.z,radius:3,focus:a.id})
   go('a',1,'parry')
   const result=go('a',delay+60)
   assert.equal(a.hp,hp)
   assert.equal(result.events.find(e=>e.type==='parry')?.perfect,extra===0)
   assert.equal(result.chain,extra?undefined:strikesNeeded(a.profile))
   assert.equal(a.cd.special<=w.clock,extra===0)
 }
})
test('Копейщик восстанавливает блок только при попадании, в PvP получает защиту',()=>{
 const {w,a,m,go}=setup()
 go('a',1,'path',14)
 a.cd.parry=w.clock+8400
 go('a',1,'cast',m.id)
 assert.ok(a.cd.parry>w.clock)
 a.x=m.x-2;a.z=m.z
 go('a',1,'cast',m.id)
 assert.equal(a.cd.parry,w.clock)
 const duel=setup()
 duel.go('a',1,'path',14)
 const f=duel.go('a',1,'pvpCast','b')
 assert.equal(f.guard,f.now+2500)
})
test('Два усиленных выстрела расходуются обычной атакой, урон и срок заряда ограничены',()=>{
 for(const expire of [false,true]){
   const {go,w,a,m}=setup()
   go('a',1,'path',15)
   a.x=m.x-7;a.z=m.z
   const f=go('a',1,'cast',m.id)
   assert.equal(f.shells,2)
   assert.equal(a.shellEnd,w.clock+6000)
   assert.equal(go('a',1000,'special',m.id).shells,2)
   if(expire)assert.equal(go('a',5000).shells,undefined)
   for(let j=0;j<3;j++){
     const hp=m.hp
     go('a',930,'attack',m.id)
     assert.equal(hp-m.hp,Math.round(power(a.profile)*(!expire&&j<2?1.6:1)))
   }
 }
 const {go,b}=setup()
 go('a',1,'path',15)
 assert.equal(go('a',1,'pvpCast','b').shells,undefined)
 assert.equal(b.mana,85)
})
test('Эйрон чередует кольцо, две отдельные метки и взмах',()=>{
 const {go,w,a,m}=setup()
 a.x=m.x-2;a.z=m.z;a.profile.xp=129300;a.hp=cap(a.profile)
 m.focus='a';m.next=w.clock
 go('a')
 assert.equal(m.inner,3.9)
 assert.equal(m.radius,13)
 const next=()=>go('a',m.wind-w.clock+1)
 next()
 assert.equal(a.hp,cap(a.profile))
 go('a',1600)
 assert.equal(m.radius,4.23)
 const first=m.az
 a.z+=1
 next()
 assert.ok(m.echo)
 assert.equal(m.az,first+1)
 next()
 assert.ok(!m.echo)
 go('a',1600)
 assert.equal(m.radius,6.6)
 assert.equal(m.inner,0)
})
test('Формат 12 передаёт крылья, а 1.1 видит только знакомые предметы и лагеря',()=>{
 const {go,a,b}=setup()
 go('a',1,'path',14);go('a',1,'saveSet',0)
 go('b',1,'path',15);go('b',1,'look',5)
 b.profile.tide.done=2**35
 go('b',1,'stormWings')
 go('a',1,'sail',30)
 const f=go('a',1,'contract',30)
 const old=beforeTempest(f)
 assert.equal(old.profile.tide.active,-1)
 assert.deepEqual(old.profile.sets,{})
 assert.ok(old.profile.bag.every(i=>i<50))
 assert.equal(old.others[0].look,0)
 assert.equal(old.others[0].path,0)
 assert.equal(old.others[0].plumes,false)
 assert.equal(old.mobs.length,78)
 const first=unpack(breeze(f,null,'rev'))
 const next=breeze(go('a'),'rev','rev')
 assert.equal(next.revision,1)
 assert.ok(!next.profile)
 assert.throws(()=>unpack(structuredClone(next)),/revision/)
 const second=unpack(next,first)
 assert.equal(second.profile.weapon,50)
 assert.equal(second.others[0].plumes,2)
 assert.equal(second.others[0].weapon,51)
 assert.equal(second.revision,'rev')
 assert.equal(second.mobs.length,278)
 assert.equal(a.profile.tide.active,30)
})
test('Тестовые крылья сбрасываются без награды, публичная сборка игнорирует имитацию',async()=>{
 const db=localDB(),shop=new Map()
 let seq=0
 async function post(type,arg,sandbox){
   const body={room:'storm',session:'d'.repeat(12),key:'d'.repeat(32),seq:++seq,x:0,z:-16,wire:12,cmd:command(type,arg)}
   const res=await play(new Request('https://game.local/play',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)}),db,200000+seq*240,sandbox)
   assert.equal(res.status,200)
   return res.json()
 }
 assert.equal((await post('simulateProduct',6)).sandbox,undefined)
 assert.match((await post('stormWings',0)).message,/Илвары/)
 assert.ok((await post('simulateProduct',6,shop)).sandbox.storm)
 const paid=await post('stormWings',0,shop)
 assert.equal(paid.profile.stormWings,true)
 assert.equal(paid.profile.tide.done,0)
 assert.equal(paid.profile.xp,0)
 assert.equal(items[paid.profile.weapon].kind,'sword')
 assert.equal((await post('simulateProduct',-1,shop)).profile.stormWings,false)
})
