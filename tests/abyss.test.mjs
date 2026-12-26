import test from 'node:test'
import assert from 'node:assert/strict'
import {createRealm,simulate} from '../battle.mjs'
import {cap,level,nearestShrine,power,isBoss,foes,npcs,upgrade,thresholds} from '../shared/rules.mjs'
import {complete,extraSet,strikesNeeded} from '../shared/tide.mjs'
import {beforeAbyss,depths,unpack} from '../shared/wire.mjs'
import {localDB} from '../localdb.mjs'
import {play} from '../server.mjs'

const origin={x:0,z:-16,c:0,n:0,j:0,a:0,v:0,wire:13}
let nonce=0
const command=(type,arg)=>({type,arg,nonce:(++nonce).toString(16).padStart(12,'0')})
function setup(){
 const w=createRealm()
 const go=(id,ms=1,type,arg=0)=>{
   const p=w.players[id],cmd=type?command(type,arg):undefined
   return simulate(w,id,{...origin,x:p?.x??0,z:p?.z??-16,anchor:p?.revive,cmd},null,(w.clock||200000)+ms)
 }
 go('a');go('b')
 return {go,w,a:w.players.a,b:w.players.b,m:w.mobs[97]}
}
test('Вход из оазиса, два алтаря и 45 уровней',()=>{
 assert.equal(level(175799),44)
 assert.equal(level(175800),45)
 assert.deepEqual(foes.slice(0,54).map((_,i)=>i).filter(isBoss).slice(-2),[50,53])
 assert.equal(nearestShrine(-36,-48),17)
 assert.equal(nearestShrine(-74,-51),18)
 const {go}=setup()
 const f=go('a',1,'sail',36)
 assert.equal(f.x,-36)
 assert.equal(go('a',1,'contract',36).profile.tide.active,36)
})
test('Дух наносит три отдельных удара, пока заклинательница уходит от цели',()=>{
 const {go,w,a,m}=setup()
 go('a',1,'path',17)
 a.x=m.x+9;a.z=m.z
 assert.equal(go('a',1,'cast',m.id).summon,3)
 m.next=w.clock+6000
 const first=m.hp
 go('a',959)
 assert.equal(m.hp,first)
 for(let i=0;i<3;i++){
   a.x+=1
   const frame=go('a',i?960:1)
   assert.equal(frame.summon,i===2?undefined:2-i)
   assert.equal(m.hp,first-(i+1)*Math.round(power(a.profile)*.54))
 }
 go('a',1)
 assert.equal(w.events.filter(e=>e.type==='spirit').length,3)
})
test('Дух исчезает вне радиуса, после гибели цели, при PvP и разрыве связи',()=>{
 for(const mode of ['distance','dead','pvp','idle']){
   const {go,w,a,m}=setup()
   go('a',1,'path',17);a.x=m.x+8;a.z=m.z
   go('a',1,'cast',m.id)
   if(mode==='distance')a.x=m.x+19
   if(mode==='dead')m.hp=0
   if(mode==='pvp')a.hostile=w.clock+1500
   go('b',mode==='idle'?3501:960)
   assert.ok(!a.spirit)
   assert.ok(!w.events.some(e=>e.type==='spirit'))
 }
})
test('Роза лечит только первыми двумя обычными ударами за пять секунд',()=>{
 for(const delay of [600,5001]){
   const {go,w,a,m}=setup()
   go('a',1,'path',16);a.x=m.x+2;a.z=m.z;a.hp=40
   const cast=go('a',1,'cast',m.id)
   assert.equal(cast.roses,2)
   m.next=w.clock+10000
   assert.equal(go('a',600,'special',m.id).roses,2)
   for(let j=0;j<3;j++){
     go('a',j?600:delay,'attack',m.id)
     assert.equal(a.hp,40+(delay>5000?0:Math.min(2,j+1)*Math.round(.08*cap(a.profile))))
   }
 }
})
test('В открытом бою заклинательница снимает защиту, а фехтовальщик лечится сразу',()=>{
 for(const path of [16,17]){
   const {go,a,b,w}=setup()
   go('a',1,'path',path)
   b.guard=w.clock+3000;a.hp=30
   const frame=go('a',1,'pvpCast','b')
   assert.ok(!frame.roses&&!frame.summon)
   if(path===16)assert.equal(a.hp,30+Math.round(.10*cap(a.profile)))
   else{
     assert.equal(b.guard,0)
     assert.equal(b.slow,frame.now+1450)
   }
 }
})
test('Платная и обычная закалка требуют один уровень и монеты и дают равную силу',()=>{
 for(const pass of [false,true]){
   const {a,w}=setup(),p=a.profile
   p.coins=500;p.ore=11;p.forge[0]=3
   const upgradeAt=xp=>{
     p.xp=xp
     return simulate(w,'a',{...origin,cmd:command('forge',0)},null,w.clock+1,false,false,false,pass)
   }
   for(const [rank,lv] of [[3,25],[4,35]]){
     upgradeAt(thresholds[lv-1]-1)
     assert.equal(p.forge[0],rank)
     p.xp=thresholds[lv-1]
     const before=power(p)
     upgradeAt(p.xp)
     assert.equal(p.forge[0],rank+1)
     assert.equal(power(p),before+4)
   }
   assert.match(upgradeAt(p.xp).message,/предел/)
   assert.equal(p.ore,pass?11:0)
   assert.equal(p.coins,195)
 }
})
test('Перламутр требует серию и расходует её ровно один раз',()=>{
 const {go,a,m}=setup(),p=a.profile
 p.ore=6;go('a',1,'temper',8)
 assert.equal(p.ore,0)
 a.hp=35;a.mana=15;a.x=m.x+2;a.z=m.z
 a.chain=strikesNeeded(p);a.chainEnd=Infinity
 const f=go('a',1,'special',m.id)
 assert.equal(f.hp,35+Math.round(.06*cap(p)))
 assert.equal(f.mana,27)
 assert.equal(a.chain,0)
})
test('Левиафан поднимает кольцо, бьёт рядом с собой, затем дважды по позиции игрока',()=>{
 const {go,w,a,m}=setup()
 a.x=m.x+2;a.z=m.z;a.profile.xp=175800;a.hp=cap(a.profile)
 m.focus='a';m.next=w.clock
 go('a')
 assert.equal(m.inner,3.55)
 assert.equal(m.radius,14)
 const impact=()=>go('a',m.wind-w.clock+1)
 impact()
 assert.equal(a.hp,cap(a.profile))
 go('a',1600)
 assert.equal(m.radius,6.75)
 a.x=m.x+8;impact()
 assert.equal(a.hp,cap(a.profile))
 go('a',1600)
 assert.equal(m.radius,4.27)
 a.z+=5;impact()
 assert.equal(m.az,a.z)
 assert.ok(m.echo)
 a.z-=5;impact()
 assert.ok(!m.echo)
 assert.equal(a.hp,cap(a.profile))
})
test('Последняя награда сохраняет все 42 отметки и открывает косметический венец',()=>{
 const {go,a}=setup(),p=a.profile
 assert.match(go('a',1,'crown').message,/Севере/)
 p.tide.done=2**41-1
 a.x=npcs[27].x;a.z=npcs[27].z
 for(let j=0;j<2;j++){
   go('a',1,'contract',41);p.tide.count=1
   go('a',1,'deliver',41)
   assert.equal(p.bag.filter(i=>i===61).length,1)
   assert.equal(p.tide.done,2**42-1)
 }
 const before=power(p)
 go('a',1,'crown')
 const hero=upgrade(JSON.parse(JSON.stringify(p)))
 assert.ok(hero.crown&&extraSet(hero))
 for(let i=0;i<42;i++)assert.ok(complete(hero,i))
 assert.equal(power(hero),before)
})
test('Формат 13 передаёт венец и округляет только соседей, версия 1.2 видит знакомые вещи',()=>{
 const {go,b}=setup()
 go('a',1,'path',16);go('a',1,'saveSet',0)
 go('b',1,'path',17);go('b',1,'look',6)
 b.profile.tide.done=2**41
 go('b',1,'crown')
 b.x=1.55673
 go('a',1,'sail',36)
 const frame=go('a',1,'contract',36)
 const old=beforeAbyss(frame)
 assert.equal(old.profile.tide.active,-1)
 assert.deepEqual(old.profile.sets,{})
 assert.ok(old.profile.bag.every(i=>i<56))
 assert.equal(old.others[0].look,0)
 assert.equal(old.others[0].path,0)
 assert.equal(old.mobs.length,88)
 const decoded=unpack(JSON.parse(JSON.stringify(depths(frame,null,'rev'))))
 assert.equal(decoded.x,frame.x)
 assert.equal(decoded.others[0].crown,true)
 assert.equal(decoded.others[0].x,1.557)
 assert.equal(decoded.others[0].weapon,57)
 assert.equal(decoded.mobs.length,208)
 assert.equal(b.x,1.55673)
})
test('Тестовый венец снимается без награды, публичная сборка игнорирует имитацию',async()=>{
 const db=localDB(),shop=new Map()
 let seq=0
 async function post(type,arg,sandbox){
   const body={room:'storm',session:'d'.repeat(12),key:'d'.repeat(32),seq:++seq,x:0,z:-16,wire:13,cmd:command(type,arg)}
   const res=await play(new Request('https://game.local/play',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)}),db,200000+seq*240,sandbox)
   assert.equal(res.status,200)
   return res.json()
 }
 assert.equal((await post('simulateProduct',7)).sandbox,undefined)
 assert.match((await post('crown',0)).message,/Севере/)
 assert.ok((await post('simulateProduct',7,shop)).sandbox.pearl)
 const paid=await post('crown',0,shop)
 assert.equal(paid.profile.crown,true)
 assert.equal(paid.profile.tide.done,0)
 assert.equal(paid.profile.xp,0)
 assert.equal(paid.profile.weapon,0)
 assert.equal((await post('simulateProduct',-1,shop)).profile.crown,false)
})
