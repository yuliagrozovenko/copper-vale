import test from 'node:test'
import assert from 'node:assert/strict'
import {createRealm,simulate} from '../battle.mjs'
import {play} from '../server.mjs'
import {localDB} from '../localdb.mjs'
import {cap,grace,respawnDelay,standDelay,shrines} from '../shared/rules.mjs'
import {expand} from '../shared/wire.mjs'

const start={a:0,v:0,j:0,x:0,z:-16,n:0,c:0}
let serial=0
const command=(type,arg)=>({type,arg,nonce:(++serial).toString(16).padStart(12,'0')})
function setup(x=0,z=-16){
 const w=createRealm()
 let time=100000
 function go(id,ms=0,type,arg=0,extra={}){
   const q=w.players[id]
   return simulate(w,id,{...start,x:q?.x??0,z:q?.z??-16,...extra,cmd:type?command(type,arg):undefined},null,time+=ms)
 }
 go('a');go('b')
 const {a,b}=w.players
 a.x=x;b.x=x+1.55;a.z=b.z=z
 return {w,a,b,go}
}
test('Открытая атака доступна на лугу, мосту, в Ровене, в склепе и у Аэлис. Автоцель PvE не задевает игроков',()=>{
 for(const [x,z] of [[0,-16],[0,2],[36,-19],[-68,-19],[62,-19]]){
   const {w,a,b,go}=setup(x,z),hp=b.hp
   go('a',1,'attack','b')
   assert.equal(hp,b.hp)
   const f=go('a',1,'pvpAttack','b')
   assert.ok(b.hp<hp && a.hp===hp)
   assert.equal(b.attacker,a.id)
   assert.ok(f.hostile>w.clock)
   assert.match(go('a',1,'pvpAttack','b').message,/восстанавливается/)
   assert.match(go('b',1,'home').message,/боя/)
   assert.match(go('a',1,'moon').message,/боя/)
   assert.match(go('b',1,'join','a').message,/боя/)
 }
})
test('Защита союзников и дуэлянтов, радиус и лимит урона по новичку',()=>{
 const {a,b,go}=setup(),hp=b.hp
 a.group=b.group='crew';a.leader=b.leader='a'
 assert.match(go('a',0,'pvpSpecial','b').message,/союзник/)
 b.group=''
 go('a',0,'invite','b');go('b',0,'accept','a')
 go('c')
 assert.match(go('c',0,'pvpAttack','b').message,/дуэль/)
 go('a',0,'surrender')
 b.x=12
 assert.match(go('a',3000,'pvpAttack','b').message,/ближе/)
 assert.equal(b.hp,hp)
 a.profile.weapon=5;a.profile.xp=50000;a.profile.forge[5]=20
 b.x=1
 go('a',0,'pvpSpecial','b')
 assert.equal(hp-b.hp,Math.round(hp*.36))
})
test('Классовая атака расходует ману, даёт эффект класса и не задевает третьего игрока',()=>{
 for(const path of [0,1,2,3,26,27]){
   const {w,a,b,go}=setup(),hp=b.hp
   go('c');a.profile.path=path;a.mana=15
   if(path===27)a.hp=40
   assert.match(go('a',0,'pvpCast','b').message,/маны/)
   a.mana=100
   go('a',0,'pvpCast','b')
   assert.equal(a.mana,70)
   assert.equal(w.players.c.hp,hp)
   assert.ok(b.hp<hp)
   if(path===0)assert.ok(a.guard>w.clock)
   if(path===26)assert.equal(a.guard,w.clock+2000)
   if(path===27)assert.equal(a.hp,40+Math.round(.1*cap(a.profile)))
   if(path===2)assert.ok(b.slow>w.clock)
   assert.match(go('a',700,'pvpCast','b').message,/восстанавливается/)
 }
})
test('Падение, выбор алтаря, защита до первой атаки и коррекция запоздалой позиции',()=>{
 const {w,a,b,go}=setup(35,-19),bag=structuredClone(b.profile.bag),xp=b.profile.xp
 b.hp=1;b.battle=w.clock
 go('a',0,'pvpAttack','b')
 assert.equal(b.hp,0);assert.equal(b.dead,w.clock+respawnDelay)
 assert.equal(b.grave.who,'a');assert.equal(b.grave.shrine,1)
 assert.equal(b.profile.stats.deaths,1);assert.equal(a.profile.stats.pvp,1);assert.equal(a.profile.stats.wins,0)
 assert.match(go('b',0,'pvpAttack','a').message,/возрождения/)
 go('b',0,null,0,{leave:true,transfer:true})
 assert.equal(w.players.b,b)
 assert.match(go('b',standDelay-1,'respawn',1).message,/Подождите/)
 const back=go('b',1,'respawn',1)
 assert.equal(back.x,shrines[1].x);assert.equal(back.z,shrines[1].z)
 assert.equal(back.hp,cap(b.profile));assert.equal(back.mana,100)
 assert.equal(back.shelter,w.clock+grace)
 assert.equal(back.profile.xp,xp);assert.deepEqual(back.profile.bag,bag)
 const late=go('b',1500,null,0,{x:38,wire:5,anchor:0})
 assert.ok(late.correct);assert.equal(late.x,back.x)
 assert.match(go('a',0,'pvpAttack','b').message,/защитой/)
 go('b',0,'pvpAttack','a')
 assert.equal(b.shelter,0)
 go('a',0,'pvpAttack','b')
 assert.ok(b.hp<back.hp)
})
test('Если ничего не выбрано, через десять секунд герой возвращается на луг',()=>{
 const {w,b,go}=setup(35,-19)
 b.hp=1;b.battle=w.clock
 go('a',0,'pvpAttack','b')
 assert.equal(go('b',respawnDelay-1).hp,0)
 const f=go('b',1)
 assert.equal(f.grave,null);assert.equal(f.dead,0);assert.ok(f.correct)
 assert.equal(f.hp,cap(b.profile));assert.equal(f.x,0);assert.equal(f.z,-16)
 assert.ok(f.shelter>w.clock)
})
function server(){
 const db=localDB()
 return async(id,seq,extra={},ms=0)=>{
   const body={...start,x:id==='a'?0:1.55,room:'party',key:id.repeat(32),session:id.repeat(12),wire:5,seq,...extra}
   const r=await play(new Request('https://game.local/play',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)}),db,100000+ms)
   return {status:r.status,...await r.json()}
 }
}
test('Сетевые повторы не дублируют удар. Старая вкладка не вытесняет новую и не сбрасывает здоровье',async()=>{
 const post=server()
 const [a,b]=await Promise.all([post('a',1),post('b',1)])
 assert.equal(a.status,200);assert.equal(b.status,200)
 const cmd=command('pvpAttack',b.id)
 const f=await post('a',2,{cmd,revision:a.revision},30)
 assert.ok(!f.profile)
 const rebuilt=expand(f,a)
 assert.equal(rebuilt.profile,a.profile);assert.equal(rebuilt.mobs.length,21)
 assert.equal(rebuilt.mobs[5].id,'m5')
 const hp=f.others[0].hp
 assert.ok(hp<b.hp)
 assert.equal((await post('a',1,{cmd},100)).status,409)
 assert.equal((await post('a',3,{cmd},750)).others[0].hp,hp)
 await post('b',2,{leave:true,transfer:true},800)
 const session='f'.repeat(12)
 const next=await post('b',1,{session,x:3},850)
 assert.equal(next.hp,hp);assert.equal(next.x,b.x);assert.ok(next.correct)
 const old=await post('b',3,{},950)
 assert.equal(old.status,409);assert.ok(old.retired)
 await post('b',4,{leave:true},1050)
 assert.equal((await post('b',2,{session},1100)).hp,hp)
})
test('Изменения профиля жертвы доходят по ревизии без потери статистики при переподключении',async()=>{
 const post=server()
 let a=await post('a',1),b=await post('b',1)
 const stats=b.profile.stats
 let ms=0,seq=1
 while(b.hp>0&&seq<16){
   ms+=650;seq++
   a=expand(await post('a',seq,{cmd:command('pvpAttack',b.id),revision:a.revision},ms),a)
   b=expand(await post('b',seq,{revision:b.revision},ms),b)
 }
 assert.equal(b.hp,0);assert.equal(b.profile.stats.deaths,1)
 assert.notEqual(b.profile.stats,stats);assert.equal(a.profile.stats.pvp,1)
 const legacy=await post('a',++seq,{wire:4},ms+50)
 assert.ok(legacy.profile);assert.equal(legacy.mobs[2].id,'m2')
 const saved=await post('b',++seq,{},ms+15000)
 assert.equal(saved.profile.stats.deaths,1);assert.ok(saved.hp)
})
