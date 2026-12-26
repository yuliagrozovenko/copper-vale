import test from 'node:test'
import assert from 'node:assert/strict'
import {createRealm,simulate} from '../battle.mjs'
import {play} from '../server.mjs'
import {localDB} from '../localdb.mjs'
import {beforeOasis,compact,light,unpack} from '../shared/wire.mjs'
import {classes,foes,level,nearestShrine,power,regionAt,threat,upgrade,recruit} from '../shared/rules.mjs'
import {pendingDevice} from '../shared/tide.mjs'
const start={a:0,v:0,j:0,x:0,z:-16,n:0,c:0,wire:9}
let n=0
const command=(type,arg=0)=>({type,arg,nonce:(++n).toString(16).padStart(12,'0')})
function setup(){
 const w=createRealm()
 const go=(id,ms=0,type,arg,forge=false)=>{
   const p=w.players[id]
   return simulate(w,id,{...start,x:p?.x??0,z:p?.z??-16,anchor:p?.revive,cmd:type?command(type,arg):undefined},null,(w.clock||200000)+ms,false,false,false,forge)
 }
 go('a');go('b')
 return {go,w,a:w.players.a,b:w.players.b}
}
test('Переход с 0.8 сохраняет обе отложенные истории при выборе третьей',()=>{
 const {go,a}=setup(),p=a.profile
 delete p.tide.stories
 p.tide.paused={active:7,beacon:2,count:2,used:false}
 p.tide.active=1;p.tide.count=1
 go('a',1,'chapter',12)
 go('a',1,'sail',12);go('a',1,'contract',12)
 assert.equal(p.tide.active,12)
 assert.equal(p.tide.stories[0].count,1)
 assert.equal(p.tide.stories[6].beacon,2)
 go('a',1,'chapter',6)
 assert.equal(pendingDevice(p).name,'Дракон')
 go('a',1,'chapter',0)
 assert.equal(p.tide.active,1)
 assert.equal(p.tide.count,1)
 go('a',1,'chapter',12)
 assert.equal(p.tide.active,12)
 assert.equal(p.tide.count,0)
 assert.equal(p.tide.stories[12],undefined)
 assert.equal(level(18300),20)
 assert.equal(level(34800),25)
 assert.equal(nearestShrine(1,-64),10)
 assert.equal(nearestShrine(4,-42),9)
 assert.equal(regionAt(7,-35),'Караванный путь')
})
test('Дервиш возвращает приём только при успешном попадании в PvE и PvP',()=>{
 for(const duel of [true,false]){
   const {w,a,go}=setup()
   go('a',1,'path',8)
   const m=w.mobs[57]
   if(!duel){a.x=m.x;a.z=m.z+2}
   const target=duel?'b':m.id
   go('a',1,duel?'pvpSpecial':'special',target)
   const before=a.cd.special
   assert.ok(before>w.clock)
   go('a',600,duel?'pvpCast':'cast','missing')
   assert.equal(a.cd.special,before)
   go('a',1,duel?'pvpCast':'cast',target)
   assert.equal(a.cd.special,w.clock)
   assert.equal(a.cd.cast,w.clock+classes[8].cd)
   assert.match(go('a',1,'look',2).message,/бой/)
 }
})
test('Соколятник получает бонус от восьми метров, узор сокращает откат один раз',()=>{
 for(const distance of [7.99,8]){
   const {w,a,go}=setup()
   go('a',1,'path',9)
   const m=w.mobs[57],p=a.profile
   a.x=m.x;a.z=m.z+distance
   p.ore=6
   go('a',1,'temper',4)
   assert.equal(p.ore,0)
   go('a',1,'cast',m.id)
   const cast=a.cd.cast
   assert.equal(foes[29].hp-m.hp,Math.round(power(p)*classes[9].rate*(distance>=8?1.65:1)))
   go('a',590,'special',m.id)
   assert.equal(a.cd.cast,cast-1500)
   go('a',1000,'special',m.id)
   assert.equal(a.cd.cast,cast-1500)
 }
})
test('Азхар запирает героя в безопасном центре, переносит удар и меняет тактику',()=>{
 const {w,go,a}=setup(),m=w.mobs[57]
 a.x=m.x;a.z=m.z+4
 a.profile.xp=34800;a.hp=420
 go('a',1) // Acquire the target before the first telegraph.
 const impacts=[]
 for(let j=0;j<4;j++){
   go('a',1600)
   assert.ok(m.wind>w.clock)
   impacts.push([m.az,m.inner,m.radius])
   if(!j){
     assert.ok(!threat(m,a.x,a.z))
     assert.ok(threat(m,a.x+3,a.z))
   }
   go('a',m.wind-w.clock)
 }
 assert.deepEqual(impacts,[[-62,2.45,10],[-62,0,4.35],[-66,3.6,10],[-66,0,5.7]])
})
test('Протокол 9 сохраняет облик, смещения лагерей и заряженную атаку. 0.8 видит старые предметы',()=>{
 const {w,go,a,b}=setup()
 go('b',1,'look',1);go('b',1,'look',4.5)
 assert.equal(b.profile.look,1)
 go('b',1,'path',9)
 a.x=7;a.z=-42
 const m=w.mobs[48]
 m.hp=52;m.wind=w.clock+3300;m.ax=a.x;m.az=a.z;m.focus=a.id;m.radius=2
 const f=go('a',400)
 const legacy=beforeOasis(f)
 assert.equal(legacy.mobs.length,48)
 assert.equal(legacy.others[0].path,0)
 assert.equal(legacy.others[0].weapon,0)
 const raw=light(compact(f,undefined,'version',true,true),true)
 assert.ok(raw.mobs.some(Number.isInteger))
 const q=unpack(JSON.parse(JSON.stringify(raw)))
 assert.deepEqual(q.others,f.others)
 assert.equal(q.mobs[48].wind,m.wind)
 assert.equal(q.mobs[48].hp,52)
 for(const [j,mob] of f.mobs.entries()){
   if(Math.hypot(mob.x-a.x,mob.z-a.z)>34)continue
   assert.ok(Math.hypot(q.mobs[j].x-mob.x,q.mobs[j].z-mob.z)<.0072)
 }
})
test('Закалка даёт одинаковую силу и предел с абонементом и за руду',()=>{
 for(const forge of [false,true]){
   const {a,go}=setup(),p=a.profile
   go('a',1,'path',8)
   p.coins=250;p.ore=forge?0:9
   const base=power(p)
   for(let j=0;j<3;j++)go('a',40,'forge',32,forge)
   assert.equal(p.forge[32],3)
   assert.equal(power(p),base+12)
   assert.equal(p.ore,0)
   assert.equal(p.coins,55)
   assert.match(go('a',1,'forge',32,forge).message,/предел/)
 }
 const legacy=upgrade(recruit())
 assert.equal(legacy.ranks.length,34)
 assert.equal(legacy.stats.f29,0)
})
test('Только локальный режим даёт доступ к кузнице и Азхару. Повтор старой команды после сброса безопасен',async()=>{
 for(const sandbox of [null,new Map()]){
   const db=localDB(),buy=command('simulateProduct',3)
   let seq=0,prev
   const post=async cmd=>{
     const body={...start,room:'forge09',seq:++seq,session:'c'.repeat(12),key:'c'.repeat(32),cmd,forge:true,sandbox:{forge:true,pass:true},revision:prev?.revision,anchor:prev?.anchor,x:prev?.x??0,z:prev?.z??-16}
     const r=await play(new Request('https://game.local/play',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)}),db,200000+seq*500,sandbox)
     assert.equal(r.status,200)
     return prev=unpack(await r.json(),prev)
   }
   const f=await post(buy)
   assert.equal(f.sandbox?.forge,sandbox?true:undefined)
   await post(command('simulateProduct',1))
   const g=await post(command('sail',17))
   assert.equal(g.z,sandbox?-57:-16)
   assert.equal(g.profile.tide.done,0)
   assert.equal(g.profile.xp,0)
   await post(command('simulateProduct',-1))
   const retry=await post(buy)
   assert.equal(retry.sandbox?.forge,sandbox?false:undefined)
 }
})
test('Дальний выстрел из арбалета привлекает внимание стража даже с края дальности',()=>{
 const {go,w,a}=setup()
 go('a',1,'path',9)
 const m=w.mobs[57]
 a.x=m.x;a.z=m.z+16
 go('a',1,'attack',m.id)
 go('a',500)
 assert.equal(m.focus,a.id)
 assert.ok(m.z>-66)
})
