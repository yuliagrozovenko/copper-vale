import test from 'node:test'
import assert from 'node:assert/strict'
import {createRealm,simulate,saveRealm,readRealm} from '../battle.mjs'
import {cap,level,power,nearestShrine,foes,npcs,items,upgrade} from '../shared/rules.mjs'
import {complete,extraSet,trackedJob,finishContract,contracts,strikesNeeded} from '../shared/tide.mjs'
import {beforeLion,depths,unpack} from '../shared/wire.mjs'
import {localDB} from '../localdb.mjs'
import {play} from '../server.mjs'

const origin={x:0,z:-16,c:0,n:0,j:0,a:0,v:0,wire:15}
let nonce=0
const command=(type,arg)=>({type,arg,nonce:(++nonce).toString(16).padStart(12,'0')})
function setup(){
 const w=createRealm()
 const go=(id,ms=1,type,arg=0)=>{
   const p=w.players[id],cmd=type?command(type,arg):undefined
   return simulate(w,id,{...origin,x:p?.x??0,z:p?.z??-16,anchor:p?.revive,cmd},null,(w.clock||200000)+ms)
 }
 go('a');go('b')
 return {go,w,a:w.players.a,b:w.players.b,m:w.mobs[117]}
}
test('Все 54 отметки независимы, повторный зачёт и смена устройства не снимают награды',()=>{
 const {go,a}=setup(),p=a.profile
 assert.equal(level(291299),54)
 assert.equal(level(291300),55)
 assert.equal(nearestShrine(-78,63),21)
 assert.equal(nearestShrine(-118,64),22)
 assert.equal(contracts.length,162)
 assert.equal(trackedJob(go('a',1,'sail',48)),48)
 assert.match(go('a',1,'look',9).message,/Ильве/)
 for(let i=53;i>=48;i--){
   assert.ok(!extraSet(p))
   finishContract(p,i)
   finishContract(p,i)
   assert.ok(complete(p,i))
 }
 assert.ok(extraSet(p))
 assert.equal(p.tide.done,0)
 for(let i=47;i>=0;i--)finishContract(p,i)
 const restored=upgrade(JSON.parse(JSON.stringify(p)))
 assert.equal(restored.tide.done,2**48-1)
 assert.equal(restored.tide.medals,63)
 assert.ok(contracts.every((_,i)=>complete(restored,i)===(i<54)))
 assert.equal(go('a',1,'look',9).profile.look,9)
})
test('Обед доступен рядом с Адель только вне боя и восстанавливает силы раз в минуту',()=>{
 const {go,a,w}=setup()
 a.hp=70
 assert.match(go('a',1,'rest').message,/Адель/)
 go('a',1,'sail',48)
 a.battle=w.clock
 assert.match(go('a',1,'rest').message,/бой/)
 a.burn=w.clock+5500
 assert.match(go('a',5301,'rest').message,/бой/)
 a.mana=15
 assert.match(go('a',201,'rest').message,/бой/)
 const lunch=go('a',5100,'rest')
 assert.equal(lunch.hp,cap(a.profile))
 assert.equal(lunch.mana,100)
 a.mana=10
 assert.match(go('a',1,'rest').message,/60 с/)
 assert.equal(readRealm(saveRealm(w)).players.a.profile.restUntil,w.clock+59999)
 a.profile.restUntil=w.clock+1
 assert.match(go('a',1,'rest').message,/восстановила/)
})
test('Живая сталь даёт ману и ослабляет два удара из трёх',()=>{
 const {w,a,go,m}=setup()
 go('a',1,'path',20)
 a.profile.xp=291300;a.hp=cap(a.profile);a.x=m.x+2;a.z=m.z
 const f=go('a',1,'cast',m.id)
 assert.equal(f.bulwark,w.clock+7000)
 assert.equal(f.blocks,2)
 const mana=a.mana
 for(let i=0;i<3;i++){
   const prev=a.hp
   m.focus='a';m.ax=a.x;m.az=a.z;m.inner=0;m.radius=2;m.wind=w.clock+100;m.cycle=1
   const frame=go('a',100)
   assert.equal(prev-a.hp,Math.round(foes[65].hit*(i<2?.4:1)-items[a.profile.armor].def))
   assert.equal(frame.blocks,i===0?1:undefined)
 }
 assert.ok(a.mana>=mana+20)
 assert.equal(w.events.filter(e=>e.type==='absorb').length,2)
})
test('Метка стаи усиливает ровно три удара союзника, после истечения срока бонус пропадает',()=>{
 const {w,a,b,go,m}=setup()
 go('a',1,'path',21);go('b',1,'path',20)
 a.x=m.x+9;a.z=m.z;b.x=m.x+2;b.z=m.z
 go('a',1,'cast',m.id)
 m.next=w.clock+10000
 const decoded=unpack(JSON.parse(JSON.stringify(depths(go('b'),null,'first'))))
 assert.equal(decoded.mobs[117].marks,3)
 assert.equal(decoded.mobs[117].markEnd,m.markEnd)
 assert.equal(m.markEnd,w.clock+7999)
 for(let i=0;i<5;i++){
   go('a')
   if(i===4){m.marks=3;m.markEnd=w.clock+500}
   const hp=m.hp
   go('b',820,'attack',m.id)
   assert.equal(hp-m.hp,Math.round(power(b.profile)*(i<3?1.4:1)))
 }
 assert.equal(w.events.filter(e=>e.type==='marked'&&e.source==='b').length,3)
})
test('Защита рыцаря и снятие стойки егерем в открытом PvP',()=>{
 const {go,a,b,w}=setup()
 go('a',1,'path',20);go('b',1,'path',21)
 go('a',1,'pvpCast','b')
 assert.equal(a.guard,w.clock+3000)
 assert.ok(!a.blocks)
 go('b',1,'pvpCast','a')
 assert.equal(a.guard,0)
 assert.equal(a.slow,w.clock+1600)
 assert.ok(!a.marks&&!b.marks)
})
test('Второе дыхание сокращает ожидание зелья при заряженном попадании',()=>{
 const {go,a,m,w}=setup()
 go('a',1,'path',20)
 a.profile.ore=7
 go('a',1,'temper',10)
 assert.equal(a.profile.ore,0)
 a.x=m.x+2;a.z=m.z
 a.cd.heal=w.clock+9000
 a.chain=strikesNeeded(a.profile);a.chainEnd=w.clock+5000
 const cd=a.cd.heal
 go('a',1,'special','missing')
 assert.equal(a.cd.heal,cd)
 go('a',1,'special',m.id)
 assert.equal(a.cd.heal,cd-5000)
 assert.equal(a.chain,0)
})
test('Король меняет сторону знамени, затем бьёт по центру и дважды целится заново',()=>{
 const {go,w,a,m}=setup()
 a.x=m.x+2;a.z=m.z;a.profile.xp=291300;a.hp=cap(a.profile)
 m.focus='a';m.next=w.clock
 const wind=()=>go('a',Math.max(1,m.next-w.clock+1))
 const impact=()=>go('a',m.wind-w.clock+1)
 wind()
 assert.equal(m.inner,3.08)
 assert.equal(m.radius,21)
 const first=m.az
 a.z=first;impact()
 wind()
 assert.equal(m.radius,7.3)
 a.x=m.x+8;impact()
 wind()
 assert.equal(m.radius,4.48)
 a.z-=5;impact()
 assert.equal(m.az,a.z)
 assert.ok(m.echo)
 a.z+=5;impact()
 assert.ok(!m.echo)
 assert.equal(a.hp,cap(a.profile))
 wind()
 assert.ok(first>m.z&&m.az<m.z)
})
test('Версия 1.4 получает прежние 108 лагерей и понятную ей экипировку',()=>{
 const {go}=setup()
 go('a',1,'path',20);go('a',1,'saveSet',0)
 go('b',1,'path',21);go('b',1,'look',8)
 go('a',1,'sail',48)
 const frame=go('a',1,'contract',48),old=beforeLion(frame)
 assert.equal(old.profile.tide.active,-1)
 assert.deepEqual(old.profile.sets,{})
 assert.ok(old.profile.bag.every(i=>i<70))
 assert.equal(old.others[0].look,0)
 assert.equal(old.others[0].path,0)
 assert.equal(old.mobs.length,108)
 const decoded=unpack(JSON.parse(JSON.stringify(depths(frame,null,'rev'))))
 assert.equal(decoded.others[0].look,8)
 assert.equal(decoded.others[0].weapon,71)
 assert.equal(decoded.mobs.length,298)
 assert.equal(decoded.profile.sets[0].weapon,70)
})
test('Белый лев меняет только облик. Сброс тестовой покупки возвращает базовый облик',async()=>{
 const db=localDB(),shop=new Map()
 let seq=0
 async function post(type,arg,sandbox){
   const body={room:'lions',session:'c'.repeat(12),key:'c'.repeat(32),seq:++seq,x:0,z:-16,wire:15,helm:true,cmd:command(type,arg)}
   const res=await play(new Request('https://game.local/play',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)}),db,200000+seq*240,sandbox)
   assert.equal(res.status,200)
   return res.json()
 }
 const initial=await post('simulateProduct',9)
 assert.equal(initial.sandbox,undefined)
 assert.equal((await post('look',9)).profile.look,0)
 assert.ok((await post('simulateProduct',9,shop)).sandbox.helm)
 const dressed=await post('look',9,shop)
 assert.equal(dressed.profile.look,9)
 assert.equal(power(initial.profile),power(dressed.profile))
 assert.equal((await post('simulateProduct',-1,shop)).profile.look,0)
})
test('При гибели от горения герой видит гончую и воскресает у ближайшего алтаря',()=>{
 const {go,w,a}=setup(),hound=w.mobs[114]
 a.x=hound.x+1;a.z=hound.z
 a.hp=foes[63].hit-items[a.profile.armor].def+1
 hound.focus='a';hound.ax=a.x;hound.az=a.z;hound.radius=3.68;hound.wind=w.clock+50
 go('a',50)
 assert.ok(a.hp>0&&a.burn>w.clock)
 go('a',120)
 assert.equal(a.hp,0)
 assert.equal(a.grave.kind,63)
 assert.equal(a.grave.shrine,22)
 const revived=go('a',2201,'respawn',1)
 assert.deepEqual([revived.x,revived.z,revived.hp],[-102,56,cap(a.profile)])
})
