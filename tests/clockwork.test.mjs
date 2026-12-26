import test from 'node:test'
import assert from 'node:assert/strict'
import {createRealm,simulate,saveRealm,readRealm} from '../battle.mjs'
import {cap,level,power,nearestShrine,foes,npcs,items,upgrade,thresholds} from '../shared/rules.mjs'
import {complete,extraSet,trackedJob} from '../shared/tide.mjs'
import {beforeClock,depths,unpack} from '../shared/wire.mjs'
import {localDB} from '../localdb.mjs'
import {play} from '../server.mjs'

const origin={x:0,z:-16,c:0,n:0,j:0,a:0,v:0,wire:14}
let nonce=0
const command=(type,arg)=>({type,arg,nonce:(++nonce).toString(16).padStart(12,'0')})
function setup(plans=false){
 const w=createRealm()
 const go=(id,ms=1,type,arg=0)=>{
   const p=w.players[id],cmd=type?command(type,arg):undefined
   return simulate(w,id,{...origin,x:p?.x??0,z:p?.z??-16,anchor:p?.revive,cmd},null,(w.clock||200000)+ms,false,false,false,false,false,false,false,false,plans)
 }
 go('a');go('b')
 return {go,w,a:w.players.a,b:w.players.b,m:w.mobs[107]}
}
test('Два алтаря, 50 уровней и подсказка о следующем задании без автоматического принятия',()=>{
 assert.equal(level(229799),49)
 assert.equal(level(229800),50)
 assert.equal(nearestShrine(78,58),19)
 assert.equal(nearestShrine(116,64),20)
 const {go,a}=setup()
 const f=go('a',1,'sail',42)
 assert.equal(trackedJob(f),42)
 assert.equal(f.profile.tide.active,-1)
 go('a',1,'contract',42)
 a.profile.tide.count=2
 const next=go('a',1,'deliver',42)
 assert.equal(trackedJob(next),43)
 assert.equal(next.profile.tide.active,-1)
 assert.equal(trackedJob({...next,x:0,z:-16}),-1)
 go('a',1,'contract',43)
 assert.equal(trackedJob({...next,x:0,z:-16,profile:a.profile}),43)
})
test('Кандалы защищают второго героя от одной цели и перестают действовать через пять секунд',()=>{
 const {w,a,b,go,m}=setup()
 go('a',1,'path',18)
 a.x=m.x-2;a.z=m.z
 b.x=m.x-2;b.z=m.z+1;b.profile.xp=thresholds[24];b.hp=cap(b.profile)
 go('a',1,'cast',m.id)
 assert.equal(m.bound,w.clock+5000)
 for(const [ms,ratio] of [[100,.65],[2550,1]]){
   if(ratio===1){m.next=w.clock+6000;go('b',2450)}
   m.focus='b';m.ax=b.x;m.az=b.z;m.inner=0;m.radius=2;m.wind=w.clock+ms
   go('b',ms)
   const hit=w.events.filter(e=>e.source===m.id&&e.target==='b'&&e.type==='hit').at(-1)
   assert.equal(hit.t,w.clock)
   assert.equal(hit.points,Math.round(foes[59].hit*ratio-items[b.profile.armor].def))
 }
})
test('Заём времени ускоряет обычный удар, Анкер сокращает ожидание приёма только при попадании',()=>{
 const {w,a,go,m}=setup()
 go('a',1,'path',19);a.profile.ore=6
 go('a',1,'temper',9)
 assert.equal(a.profile.ore,0)
 a.x=m.x-9;a.z=m.z
 const f=go('a',1,'cast',m.id)
 assert.equal(f.haste,w.clock+4000)
 m.next=w.clock+9000
 go('a',601,'special',m.id)
 assert.equal(a.cd.attack-w.clock,730)
 const until=a.cd.special
 go('a',731,'attack','missing')
 assert.equal(a.cd.special,until)
 go('a',1,'attack',m.id)
 assert.equal(a.cd.special,until-400)
 assert.equal(a.cd.attack-w.clock,402)
 const last=go('a',2750,'attack',m.id)
 assert.equal(last.haste,undefined)
 assert.equal(a.cd.attack-w.clock,730)
})
test('В открытом PvP вместо эффектов PvE работают замедление и возврат маны',()=>{
 for(const path of [18,19]){
   const {w,a,b,go}=setup()
   go('a',1,'path',path)
   const f=go('a',1,'pvpCast','b')
   assert.equal(f.haste,undefined)
   assert.ok(!b.bound)
   if(path===18)assert.equal(b.slow,w.clock+2400)
   else assert.equal(a.mana,90)
 }
})
test('Добыча шестерёнок выдаётся один раз каждому участнику рядом, в том числе в группе',()=>{
 for(const [index,count] of [[98,1],[102,3],[107,5]]){
   const {go,a,b,w}=setup(),target=w.mobs[index]
   go('a',1,'party','b');go('b',1,'join','a')
   assert.ok(a.group&&a.group===b.group)
   a.x=target.x-1;a.z=target.z;b.x=target.x-3;b.z=target.z
   target.hp=1;target.heal=w.clock
   go('a',1,'attack',target.id)
   go('b',1,'attack',target.id)
   assert.equal(a.profile.cogs,count)
   assert.equal(b.profile.cogs,count)
   assert.equal(w.events.filter(e=>e.type==='cogs').length,2)
 }
})
test('Архонт без паузы меняет кольцо на удар по центру, затем дважды целится заново',()=>{
 const {go,w,a,m}=setup()
 a.x=m.x-2;a.z=m.z;a.profile.xp=229800;a.hp=cap(a.profile)
 m.focus='a';m.next=w.clock
 go('a')
 assert.equal(m.inner,3.7)
 assert.equal(m.radius,14)
 const impact=()=>go('a',m.wind-w.clock+1)
 impact()
 assert.equal(m.next,w.clock)
 go('a',1)
 assert.equal(m.radius,6.95)
 assert.equal(m.wind-w.clock,2070)
 a.x=m.x-8;impact()
 go('a',1600)
 assert.equal(m.radius,4.51)
 a.z+=5;impact()
 assert.equal(m.az,a.z)
 assert.ok(m.echo)
 a.z-=5;impact()
 assert.ok(!m.echo)
 assert.equal(a.hp,cap(a.profile))
})
test('Все 48 отметок сохраняются. Оба чертежа требуют уровня и победы, скидка не меняет силу',()=>{
 const strength=[]
 // A hero who finished 48 different jobs already earned precise assembly.
 // Check ordinary price and the sandbox purchase on the clock chapter alone.
 for(const [plans,first,cost] of [[false,0,6],[false,42,12],[true,42,6]]){
   const {go,a}=setup(plans),p=a.profile
   p.tide.done=2**47-2**first
   p.cogs=2*cost
   assert.match(go('a',1,'assemble',68).message,/Сердце времени/)
   a.x=npcs[30].x;a.z=npcs[30].z
   go('a',1,'contract',47);p.tide.count=1
   go('a',1,'deliver',47)
   const saved=upgrade(JSON.parse(JSON.stringify(p)))
   assert.equal(saved.tide.done,2**48-2**first)
   assert.ok(extraSet(saved))
   for(let i=0;i<48;i++)assert.equal(complete(saved,i),i>=first)
   assert.match(go('a',1,'assemble',68).message,/уровень 20/)
   p.xp=thresholds[19]
   assert.match(go('a',1,'assemble',67).message,/чертежа/)
   a.battle=go('a').now
   assert.match(go('a',1,'assemble',68).message,/бой/)
   assert.equal(p.cogs,2*cost)
   go('a',5300,'assemble',68)
   assert.equal(p.cogs,cost)
   assert.match(go('a',1,'assemble',68).message,/уже/)
   p.cogs--
   assert.match(go('a',1,'assemble',69).message,/шестерёнок/)
   p.cogs++
   go('a',1,'assemble',69)
   assert.equal(p.cogs,0)
   assert.deepEqual(p.bag.filter(i=>i>=68),[68,69])
   strength.push([68,69].map(weapon=>power({...p,weapon})))
 }
 assert.deepEqual(strength[0],strength[1])
 assert.deepEqual(strength[1],strength[2])
})
test('Формат 14 передаёт новый комплект. Старый клиент получает только знакомые вещи и 98 лагерей',()=>{
 const {go}=setup()
 go('a',1,'path',18);go('a',1,'saveSet',0)
 go('b',1,'path',19);go('b',1,'look',7)
 go('a',1,'sail',42)
 const frame=go('a',1,'contract',42),old=beforeClock(frame)
 assert.equal(old.profile.tide.active,-1)
 assert.deepEqual(old.profile.sets,{})
 assert.ok(old.profile.bag.every(i=>i<62))
 assert.equal(old.others[0].look,0)
 assert.equal(old.others[0].path,0)
 assert.equal(old.mobs.length,98)
 const decoded=unpack(JSON.parse(JSON.stringify(depths(frame,null,'rev'))))
 assert.equal(decoded.others[0].look,7)
 assert.equal(decoded.others[0].weapon,63)
 assert.equal(decoded.mobs.length,188)
 assert.equal(decoded.profile.sets[0].weapon,62)
})
test('Сжатие покоя сохраняет позиции, вклад, метки и новые поля. Старые полные записи тоже читаются',()=>{
 const {go,w,a,m}=setup()
 go('a',1,'path',18);a.x=m.x-2;a.z=m.z
 go('a',1,'cast',m.id)
 go('a',600)
 w.mobs[6].extension=9
 const full=JSON.stringify(w),small=saveRealm(w)
 assert.ok(small.length<full.length*.6)
 const old=readRealm(full),restored=readRealm(small)
 assert.deepEqual(restored.mobs[107],old.mobs[107])
 assert.equal(restored.mobs[6].extension,9)
 for(const world of [old,restored])simulate(world,'a',{...origin,x:a.x,z:a.z},null,w.clock+330)
 assert.deepEqual(restored,old)
})
test('Скидка доступна только через локальную имитацию и сбрасывается без изменения профиля',async()=>{
 const db=localDB(),shop=new Map()
 let seq=0
 async function post(arg,sandbox){
   const body={room:'clock',session:'c'.repeat(12),key:'c'.repeat(32),seq:++seq,x:0,z:-16,wire:14,plans:true,cmd:command('simulateProduct',arg)}
   const res=await play(new Request('https://game.local/play',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)}),db,200000+seq*240,sandbox)
   assert.equal(res.status,200)
   return res.json()
 }
 assert.equal((await post(8)).sandbox,undefined)
 const active=await post(8,shop)
 assert.ok(active.sandbox.plans)
 assert.equal(active.profile.cogs,0)
 assert.equal(active.profile.tide.done,0)
 assert.equal((await post(-1,shop)).sandbox.plans,false)
})
