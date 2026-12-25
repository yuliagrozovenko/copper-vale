import test from 'node:test'
import assert from 'node:assert/strict'
import {createRealm,simulate} from '../battle.mjs'
import {cap,camps,gems,level,power,tasks} from '../shared/rules.mjs'
import {play} from '../server.mjs'
import {localDB} from '../localdb.mjs'

const start={a:0,v:0,j:0,x:0,z:-16,n:0,c:0}
let serial=0
const command=(type,arg=0)=>({type,arg,nonce:(++serial).toString(16).padStart(12,'0')})
function session(){
 const world=createRealm()
 let time=1000000
 function tick(id,ms=0,cmd,position={}){
   const q=world.players[id]
   return simulate(world,id,{...start,x:q?.x??0,z:q?.z??-16,...position,cmd},null,time+=ms)
 }
 return {world,tick}
}
test('Путь от первого боя до Стража, закалка оружия и повторный контракт',()=>{
 const {tick,world}=session()
 const step=(ms,type,arg,pos)=>tick('a',ms,type?command(type,arg):undefined,pos)
 const p=step(0).profile
 const to=(x,z)=>{const a=world.players.a
   const goal=step(Math.ceil(Math.hypot(a.x-x,a.z-z)*180)+280,null,0,{x,z})
   assert.equal(goal.correct,false)
 }
 const equip=i=>{const f=step(0,'equip',i);assert.ok([p.weapon,p.armor,p.ring].includes(i),f.message)}
 const kill=i=>{
   const [,x,z]=camps[i]
   to(x,z-1)
   const prev=p.stats.kills
   for(let j=0;j<20&&p.stats.kills===prev;j++){
     let f=step(920,j%6?'attack':'special','m'+i)
     assert.ok(f.hp>0)
   }
   assert.equal(p.stats.kills,prev+1,'mob '+i)
 }
 const claim=i=>{
   const prev=p.xp,f=step(0,'claim',i)
   assert.equal(p.xp,prev+tasks[i].xp,f.message)
   assert.equal(p.quest,Math.min(i+1,6))
 }
 step(0,'claim',0);assert.equal(p.quest,0)
 kill(0);kill(1);claim(0)
 assert.equal(level(p.xp),2)
 to(...gems[0]);to(...gems[2]);to(...gems[4]);claim(1)
 equip(2);const base=power(p)
 step(0,'forge',2);assert.equal(power(p),base+4)
 to(0,-7);kill(3);kill(4);claim(2)
 equip(8);kill(6);kill(7);claim(3)
 to(...gems[1]);to(...gems[3]);claim(4)
 equip(5);kill(8);claim(5);equip(11)
 assert.equal(p.stats.f3,1)
 assert.equal(level(p.xp),7)
 assert.equal(p.stats.hunt,0)
 to(0,9);to(0,-6)
 for(let i of [0,1,2,5,3])kill(i)
 claim(6);assert.equal(p.stats.hunt,0)
 const xp=p.xp
 step(0,'claim',6);assert.equal(p.xp,xp)
 assert.equal(level(8280),15)
 assert.equal(level(9999),16)
 assert.equal(level(18300),20)
 assert.equal(level(99999),35)
})
test('Союзники делят добычу, дистанция и время восстановления учитываются',()=>{
 const {tick,world}=session()
 const a=tick('a'),b=tick('b')
 assert.notEqual(a.x,b.x);assert.equal(b.correct,true)
 tick('a',0,command('attack','m0'))
 assert.equal(world.mobs[0].hp,53)
 for(const id of ['a','b'])tick(id,10,command('equip',1))
 tick('a',0,command('attack','m0'))
 tick('a',0,command('attack','m0'))
 assert.equal(world.mobs[0].hp,40)
 tick('b',0,command('special','m0'))
 tick('a',800,command('attack','m0'))
 for(const id of ['a','b']){
  assert.equal(world.players[id].profile.stats.kills,1)
  assert.equal(world.players[id].profile.xp,27)
 }
 assert.equal(world.mobs[0].hp,0)
 tick('a',14600)
 assert.equal(world.mobs[0].hp,53)
})
test('Дуэль требует согласия, защищает от PvE и заканчивается восстановлением обоих игроков',()=>{
 const {tick,world}=session()
 tick('a');tick('b')
 tick('a',0,command('attack','b'))
 assert.equal(world.players.b.hp,105)
 assert.equal(tick('b',0,command('accept','a')).duel,'')
 tick('a',10,command('invite','b'))
 assert.equal(tick('b',20,command('accept','a')).duel,'a')
 tick('a',0,command('attack','b'))
 assert.equal(world.players.b.hp,105)
 tick('a',2700,command('attack','m0'));assert.equal(world.mobs[0].hp,53)
 for(let i=0;i<7;i++)tick('a',650,command('attack','b'))
 assert.equal(world.players.a.profile.stats.wins,1)
 for(let q of Object.values(world.players)){
   assert.equal(q.hp,cap(q.profile))
   assert.equal(q.duel,'')
 }
})
test('Телеграф удара, уклонение, зелье, гибель и автоматическое возрождение',()=>{
 const {tick,world}=session()
 tick('a')
 tick('a',1100,command('attack','m0'),{x:1,z:-11})
 const a=world.players.a
 assert.ok(tick('a',480).mobs[0].wind)
 tick('a',550,undefined,{x:1,z:-14});tick('a',420)
 assert.equal(a.hp,105)
 tick('a',2100,undefined,{x:1,z:-11});tick('a',480);tick('a',990)
 assert.equal(a.hp,95)
 tick('a',1,command('heal'))
 assert.equal(a.hp,105);assert.equal(a.profile.potions,2)
 for(let i=0;i<60&&a.hp;i++)tick('a',1000)
 assert.equal(a.hp,0);assert.ok(a.dead)
 assert.equal(tick('a',3600).hp,0)
 const f=tick('a',6500)
 assert.equal(f.hp,105);assert.equal(f.z,-16);assert.equal(f.correct,true)
})
test('Два HTTPS-клиента, одновременные изменения, повтор запроса, возврат в свой мир',async()=>{
 const db=localDB()
 const post=async(key,extra={},code=200)=>{
   const response=await play(new Request('https://game/play',{method:'POST',headers:{'content-type':'application/json'},
    body:JSON.stringify({...start,room:'party',key:key.repeat(32),...extra})}),db,100000)
   assert.equal(response.status,code)
   return response.json()
 }
 await post('a',{cmd:{type:'buy',arg:-1}},400)
 await post('a',{x:140},400)
 const spend=command('buy',-1)
 const [a,b]=await Promise.all([post('a',{cmd:spend}),post('b',{cmd:command('equip',1)})])
 const f=await post('a',{cmd:spend})
 assert.equal(f.profile.potions,4)
 assert.equal(f.profile.coins,8)
 assert.equal(f.others[0].weapon,1)
 assert.equal(f.others[0].id,b.id)
 assert.equal(f.others[0].profile,undefined)
 assert.equal(JSON.stringify(f).includes('a'.repeat(32)),false)
 assert.equal((await post('a',{leave:true})).ok,true)
 assert.equal((await post('b')).others.length,0)
 const back=await post('a')
 assert.equal(back.id,a.id)
 assert.equal(back.profile.coins,8)
 assert.equal((await post('a',{room:'other'})).profile.coins,20)
})
test('Вторая фаза Стража оставляет время на отход от обеих атак',()=>{
 const {tick,world}=session()
 tick('a')
 tick('a',3500,undefined,{x:0,z:5})
 tick('a',3200,undefined,{x:0,z:22})
 const boss=world.mobs[8]
 boss.hp=311
 const f=tick('a',100,command('attack','m8'))
 assert.ok(f.events.some(e=>e.type==='fury'))
 tick('a',440)
 assert.equal(boss.radius,3.7)
 tick('a',850,undefined,{x:0,z:17.5})
 tick('a',520)
 assert.equal(boss.radius,5.1)
 assert.equal(boss.az,boss.z)
 assert.ok(boss.wind>world.clock)
 const after=tick('a',1590)
 assert.equal(after.hp,105)
 assert.equal(after.events.filter(e=>e.type==='slam').length,2)
})
