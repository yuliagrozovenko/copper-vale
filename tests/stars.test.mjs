import test from 'node:test'
import assert from 'node:assert/strict'
import {createRealm,simulate} from '../battle.mjs'
import {play} from '../server.mjs'
import {localDB} from '../localdb.mjs'
import {unpack,compact,light,beforeStars} from '../shared/wire.mjs'
import {cap,power,foes,threat,classes} from '../shared/rules.mjs'

const start={a:0,v:0,j:0,x:0,z:-16,n:0,c:0,wire:8}
let nonce=0
const command=(type,arg=0)=>({type,arg,nonce:(++nonce).toString(16).padStart(12,'0')})
function setup(){
 const w=createRealm()
 const go=(id,ms=0,t,arg)=>{
   const p=w.players[id]
   return simulate(w,id,{...start,x:p?.x??0,z:p?.z??-16,anchor:p?.revive,cmd:t?command(t,arg):undefined},null,(w.clock||200000)+ms)
 }
 go('a');go('b')
 return {go,w,a:w.players.a,b:w.players.b}
}
test('Жнец получает бонус за замах и пробивает стойку в PvP',()=>{
 for(const charging of [false,true]){
   const {w,a,go}=setup()
   go('a',1,'path',6)
   const m=w.mobs[42]
   a.x=m.x;a.z=m.z-2;m.focus=a.id;m.next=w.clock+7000
   if(charging)m.wind=w.clock+1200
   const hp=m.hp
   go('a',1,'cast',m.id)
   assert.equal(hp-m.hp,Math.round(power(a.profile)*classes[6].rate*(charging?2:1)))
 }
 const {go,b,w}=setup()
 go('a',1,'path',6);b.guard=w.clock+4000
 go('a',1,'pvpCast','b')
 assert.equal(b.guard,0)
 assert.ok(b.hp<cap(b.profile))
})
test('Созвездие заряжает только союзников поблизости',()=>{
 const {go,a,b,w}=setup()
 go('c');go('d')
 const {c,d}=w.players
 go('a',1,'path',7)
 a.group=b.group=c.group='friends';a.leader=b.leader=c.leader='a'
 b.mana=c.mana=d.mana=15;c.x=10
 const f=go('a',0,'cast',w.mobs[0].id)
 assert.equal(a.mana,85);assert.equal(b.mana,30)
 assert.equal(c.mana,15);assert.equal(d.mana,15)
 assert.deepEqual(f.events.filter(e=>e.type==='starlight').map(e=>e.target),['a','b'])
})
test('Астраэль чередует кольцо, прицельный удар и вспышку вблизи',()=>{
 const {w,a,go}=setup(),m=w.mobs[47]
 a.x=m.x-2;a.z=m.z;m.focus=a.id;m.next=w.clock
 go('a',1)
 assert.equal(m.inner,3.6)
 assert.equal(threat(m,a.x,a.z),false)
 assert.ok(threat(m,a.x-5,a.z))
 go('a',2200);go('a',1500)
 assert.equal(m.ax,a.x);assert.equal(m.inner,0);assert.ok(threat(m,a.x,a.z))
 a.x=m.x+4
 go('a',1460);go('a',1500)
 assert.equal(m.ax,m.x);assert.equal(m.radius,6.2);assert.equal(m.inner,0)
 assert.equal(threat(m,m.x+7,m.z),false)
})
test('Протокол 8 восстанавливает игроков, лагеря, урон и цель удара после пропуска пакета',()=>{
 const {go,w,b}=setup()
 go('b',200,'path',7)
 const m=w.mobs[28]
 m.wind=w.clock+1500;m.hp=24;m.focus='b';m.ax=m.x;m.az=m.z;m.radius=2
 b.x=m.x;b.z=m.z-1
 const f=go('a',150)
 const raw=light(compact(f,undefined,'version',true,true))
 assert.ok(Array.isArray(raw.others[0]))
 assert.ok(raw.mobs.some(row=>row.length===3))
 const q=unpack(JSON.parse(JSON.stringify(raw)))
 assert.deepEqual(q.others,f.others)
 assert.equal(q.mobs[28].hp,24);assert.equal(q.mobs[28].wind,m.wind)
 assert.equal(q.mobs[28].focus,'b')
 for(const [j,mob] of f.mobs.entries()){
   if(Math.hypot(mob.x-f.x,mob.z-f.z)>34)continue
   assert.ok(Math.hypot(q.mobs[j].x-mob.x,q.mobs[j].z-mob.z)<.0072)
 }
 assert.equal(q.mobs[47].hp,foes[23].hp)
 go('a',100);go('a',100)
 const next=unpack(light(compact(go('a',100),'version','version',true,true)),q)
 assert.equal(next.profile,q.profile)
 assert.equal(next.others[0].weapon,27)
 const old=beforeStars(f)
 assert.equal(old.others[0].weapon,0);assert.equal(old.others[0].path,0)
 assert.equal(old.mobs.length,38)
})
test('Бесплатный Барьер и его тестовая версия совпадают. Сервер игнорирует имитацию без песочницы',async()=>{
 const results=[]
 for(const sandbox of [null,new Map()]){
   const db=localDB()
   let seq=0,prev
   const post=async(t,arg=0)=>{
     const body={...start,room:'forge08',seq:++seq,session:'c'.repeat(12),key:'c'.repeat(32),cmd:command(t,arg),craft:true,sandbox:{craft:true},revision:prev?.revision}
     const r=await play(new Request('https://game.local/play',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)}),db,200000+seq*500,sandbox)
     assert.equal(r.status,200)
     return prev=unpack(await r.json(),prev)
   }
   await post('simulateProduct',2)
   const f=await post('temper',3)
   if(sandbox){
     assert.equal(f.sandbox.craft,true)
     assert.equal(f.profile.tide.mods[0],3)
     assert.equal(f.profile.ore,0)
     await post('simulateProduct',-1)
     assert.match((await post('temper',2)).message,/руды/)
   }else{
     assert.equal(f.sandbox,undefined)
     assert.match(f.message,/руды/)
     assert.equal(f.profile.tide.mods[0],undefined)
   }
   const {a,w,go}=setup()
   if(!sandbox){
     a.profile.ore=5
     go('a',1,'temper',3)
   }else a.profile=f.profile
   a.x=-3.5;a.z=-14.4
   const frame=go('a',1,'special',w.mobs[1].id)
   assert.equal(frame.guard,w.clock+1400)
   results.push([frame.guard-frame.now,power(frame.profile),frame.profile.ore])
 }
 assert.deepEqual(results[0],results[1])
})
test('Переход между историями сохраняет следующую звезду, счётчик и оборудование',()=>{
 const {w,a,go}=setup(),p=a.profile
 go('a',1,'sail',0);go('a',1,'contract')
 p.tide.count=1
 go('a',1,'chapter',6)
 assert.equal(p.tide.active,-1)
 assert.match(go('a',1,'contract',0).message,/Возобновите/)
 go('a',2400,'sail',6)
 go('a',1,'contract',6)
 assert.equal(p.tide.active,6)
 p.tide.done=1<<6;p.tide.active=7;p.tide.count=2
 a.x=57;a.z=20
 go('a',1,'device',7)
 assert.equal(p.tide.beacon,1)
 go('a',1,'chapter',0)
 assert.equal(p.tide.count,1);assert.equal(p.tide.active,0)
 const snapshot=JSON.parse(JSON.stringify(w))
 const f=simulate(snapshot,'a',{...start,anchor:a.revive,cmd:command('chapter',6)},null,w.clock+100)
 assert.equal(f.profile.tide.active,7)
 assert.equal(f.profile.tide.count,2);assert.equal(f.profile.tide.beacon,1)
 assert.equal(f.profile.tide.used,false)
 assert.deepEqual(f.profile.bag,p.bag)
})
