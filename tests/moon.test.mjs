import test from 'node:test'
import assert from 'node:assert/strict'
import {createRealm,simulate} from '../battle.mjs'
import {play} from '../server.mjs'
import {localDB} from '../localdb.mjs'
import {cap,power,recruit,threat,trials} from '../shared/rules.mjs'

const start={a:0,v:0,j:0,x:0,z:-16,n:0,c:0}
let serial=0
const command=(type,arg=0)=>({type,arg,nonce:(++serial).toString(16).padStart(12,'0')})
function setup(){
 const w=createRealm()
 let time=100000
 function go(id,ms=0,type,arg=0,pos={}){
   const q=w.players[id]
   return simulate(w,id,{...start,x:q?.x??0,z:q?.z??-16,...pos,cmd:type?command(type,arg):undefined},null,time+=ms)
 }
 return {go,w}
}

test('Два героя проходят разлом через /play, вклад по печатям засчитывается, зритель не получает награду',async()=>{
 const db=localDB(),poses={}
 let now=100000
 async function post(id,cmd,extra={}){
   const body=JSON.stringify({...start,...poses[id],cmd,room:'party',key:id.repeat(32),...extra})
   const response=await play(new Request('https://game/play',{method:'POST',headers:{'content-type':'application/json'},body}),db,now)
   assert.equal(response.status,200)
   const f=await response.json()
   if(!extra.leave)poses[id]={x:f.x,z:f.z}
   return f
 }
 const a=await post('a',command('moon',0))
 const b=await post('b',command('moon',1))
 assert.equal(b.moon.mode,0)
 assert.equal(b.moon.ends,a.moon.ends)
 assert.equal(b.others[0].x,62)
 assert.notEqual(a.z,b.z)
 await post('c',command('moon',0))
 await post('a',command('equip',1));await post('b',command('equip',1))
 let frame=b,lastHit
 const stages=new Set()
 for(let step=0;step<98&&frame.moon.phase;step++){
   now+=830
   const {phase,actors}=frame.moon
   stages.add(phase)
   const striker=phase===2?'b':'a',other=striker==='a'?'b':'a'
   const target=phase===2?actors.find(m=>m.kind===8&&m.hp):actors[0]
   lastHit=command(step%7?'attack':'special',target.id)
   frame=await post(striker,lastHit)
   assert.equal(frame.message,'')
   const ready=frame.moon.actors[0]
   const helper=await post(other)
   for(const [id,player] of [[striker,frame],[other,helper]]){
     if(ready&&threat(ready,player.x,player.z)&&!(player.cd.parry>now))await post(id,command('parry'))
     if(player.hp<69&&player.hp&&player.profile.potions&&player.cd.heal<=now)await post(id,command('heal'))
   }
   await post('c')
 }
 assert.deepEqual([...stages],[1,2,3])
 assert.equal(frame.moon.phase,0)
 assert.equal(frame.profile.stats.moon,1)
 assert.deepEqual(frame.moon.report.rows.map(r=>r.points),[740,148])
 assert.equal(frame.moon.report.time,frame.profile.stats.moonBest)
 assert.equal((await post('c')).moon.report,undefined)
 assert.equal((await post('a',lastHit)).profile.moonDust,1)
 assert.equal((await post('b')).profile.moonDust,1)
 assert.equal((await post('c')).profile.moonDust,0)
 assert.match((await post('a',command('moon'))).message,/восстанавливается/)
 now+=5600
 const open=command('rune',0)
 assert.equal((await post('a',open)).profile.rune,0)
 const repeat=await post('a',open)
 assert.equal(repeat.profile.moonDust,0)
 assert.deepEqual(repeat.profile.runes,[1,0,0])
 await post('a',undefined,{leave:true})
 const rejoined=await post('a')
 assert.equal(rejoined.profile.rune,0)
 assert.equal(rejoined.profile.stats.moon,1)
 assert.equal(rejoined.profile.stats.moonBest,frame.moon.report.time)
 assert.equal(rejoined.profile.xp,trials[0].xp)
 assert.equal(rejoined.x,0)
})

test('Один герой первого уровня может победить без особых предметов',()=>{
 const {go}=setup()
 let f=go('a',0,'moon')
 go('a',20,'equip',1)
 for(let i=0;i<95&&f.moon.phase;i++){
   const target=f.moon.actors.find(m=>m.hp&&!m.shield)
   f=go('a',860,i%7?'attack':'special',target.id)
   const boss=f.moon.actors[0]
   if(boss&&threat(boss,f.x,f.z)&&!(f.cd.parry>f.now))go('a',0,'parry')
   if(f.hp<70&&f.cd.heal<=f.now)go('a',0,'heal')
 }
 assert.equal(f.profile.stats.moon,1)
 assert.equal(f.profile.moonDust,1)
 assert.ok(f.hp>0)
})

test('Лунные удары, блок и безопасный центр совпадают с подсказками',()=>{
 const {go,w}=setup()
 go('a',0,'moon')
 assert.match(go('a',0,'parry').message,/Нет входящего/)
 go('b',0,'moon')
 const warning=go('a',3200).moon.actors[0]
 assert.equal(warning.radius,2.95)
 w.players.a.mana=15
 const parry=go('a',100,'parry')
 assert.equal(parry.message,'')
 assert.match(go('a',100,'parry').message,/восстанавливается/)
 go('b')
 const blocked=go('a',1420)
 assert.equal(blocked.hp,105)
 assert.ok(blocked.mana>=38)
 assert.equal(blocked.events.at(-2).type,'parry')
 assert.equal(w.players.b.hp,83)
 go('a',1860,null,0,{x:69,z:-19})
 const b=go('b')
 const circle=b.moon.actors[0]
 assert.ok(circle.inner>0)
 assert.equal(threat(circle,69,-19),false)
 assert.equal(threat(circle,62,-19),true)
 go('a',2570)
 assert.equal(w.players.a.hp,105)
 assert.equal(w.players.b.hp,61)
})

test('Страж не теряет щит от большого урона или заморозки, после поражения разлом открывается заново',()=>{
 const {go,w}=setup()
 assert.match(go('a',0,'moon',1).message,/уровень/)
 const p=w.players.a.profile
 p.xp=2700;p.weapon=18;p.path=2;p.ranks[2]=4
 const f=go('a',0,'moon',1)
 assert.equal(f.moon.actors[0].max,3400)
 go('a',10,'cast','m21')
 const boss=w.moon.actors[0]
 assert.ok(!boss.frozen)
 go('a',1200,null,0,{x:69,z:-19})
 for(let i=0;i<17&&!boss.shield;i++)go('a',690,'attack','m21')
 assert.equal(boss.hp,1700)
 assert.ok(boss.shield)
 assert.ok(go('a',800,'special','m21').message)
 assert.equal(boss.hp,1700)
 const end=go('a',100000)
 assert.equal(end.moon.phase,0)
 assert.equal(end.profile.moonDust,0)
 assert.ok(end.events.some(e=>e.type==='moonLost'))
 assert.equal(go('a',8001,'moon').moon.actors[0].hp,740)
})

test('Старое сохранение, стоимость рун, переключение бонусов и лимит здоровья',()=>{
 const w=createRealm(),p=recruit()
 const tick=(type,arg,t=100000)=>simulate(w,'a',{...start,cmd:command(type,arg)},p,t)
 assert.ok(tick('rune',1).message)
 assert.equal(p.rune,-1)
 assert.deepEqual(p.runes,[0,0,0])
 p.moonDust=12
 for(let i=0;i<4;i++)tick('rune',1)
 assert.equal(p.runes[1],3)
 assert.equal(p.moonDust,6)
 assert.equal(cap(p),153)
 w.players.a.hp=153
 tick('rune',0)
 assert.equal(w.players.a.hp,105)
 assert.equal(power(p),20)
 tick('rune',2)
 assert.equal(power(p),16)
 w.players.a.mana=0
 assert.equal(tick('attune',1,101000).mana,7)
 assert.equal(cap(p),153)
 assert.equal(p.moonDust,4)
 assert.ok(tick('attune',-1).message)
})

test('Во время дуэли нельзя запустить разлом, блок или сменить руну',()=>{
 const {go}=setup()
 go('a');go('b',0,'invite','a')
 go('a',10,'accept','b')
 for(const t of ['moon','parry','rune','attune'])assert.match(go('a',10,t).message,/дуэл/)
})

test('Затмение завершено на высоком уровне, награда и рекорд отделены от Сумерек',()=>{
 const {go,w}=setup()
 const p=go('a').profile
 Object.assign(p,{xp:2700,weapon:4,armor:9,ring:19,path:1,forge:{4:3},ranks:[0,4,0,0]})
 w.players.a.hp=cap(p)
 let f=go('a',1000,'moon',1)
 for(let i=0;i<100&&f.moon.phase;i++){
   const target=f.moon.actors.find(m=>m.hp&&!m.shield)
   f=go('a',885,i%10===0?'cast':i%6===0?'special':'attack',target.id)
   const boss=f.moon.actors[0]
   if(boss&&threat(boss,f.x,f.z)&&!(f.cd.parry>f.now))go('a',0,'parry')
   if(f.hp<180&&f.cd.heal<=f.now)go('a',0,'heal')
 }
 assert.equal(p.moonDust,3)
 assert.equal(p.stats.moon,1)
 assert.equal(p.stats.eclipse,1)
 assert.equal(p.stats.eclipseBest,f.moon.report.time)
 assert.ok(!p.stats.moonBest)
 assert.equal(go('a',0,'rune',0).profile.rune,0)
})

test('Успешный блок обычного монстра не накладывает замедление и не защищает от следующей атаки',()=>{
 const {go,w}=setup()
 go('a')
 const q=w.players.a
 q.x=-46;q.z=-26
 const m=w.mobs[13]
 assert.equal(m.kind,5)
 Object.assign(m,{focus:q.id,wind:w.clock+700,radius:2.9,ax:q.x,az:q.z})
 const first=go('a',100,'parry')
 assert.equal(first.message,'')
 assert.equal(go('a',610).hp,105)
 assert.ok(!q.slow)
 go('a',2000)
 assert.ok(m.wind)
 assert.match(go('a',100,'parry').message,/восстанавливается/)
 const second=go('a',820)
 assert.ok(second.hp<105)
 assert.ok(second.slow>second.now)
})
