import test from 'node:test'
import assert from 'node:assert/strict'
import {createRealm,simulate} from '../battle.mjs'
import {cap,foes,level,nearestShrine,power,classes,threat} from '../shared/rules.mjs'
import {foxColor,resolveHit} from '../shared/tide.mjs'
import {packed,compact,unpack,beforeDragon} from '../shared/wire.mjs'
import {localDB} from '../localdb.mjs'
import {play} from '../server.mjs'

const start={a:0,v:0,j:0,x:0,z:-16,n:0,c:0,wire:10}
let n=0
const command=(type,arg)=>({type,arg,nonce:(++n).toString(16).padStart(12,'0')})
function setup(){
 const w=createRealm()
 const go=(id,ms=0,type,arg,gold=false)=>{
   const p=w.players[id]
   return simulate(w,id,{...start,x:p?.x??0,z:p?.z??-16,anchor:p?.revive,cmd:type?command(type,arg):undefined},null,(w.clock||200000)+ms,false,false,false,false,gold)
 }
 go('a');go('b')
 return {go,w,a:w.players.a,b:w.players.b,m:w.mobs[67]}
}
test('Блок ронина даёт ровно один двойной ответ на четыре секунды',()=>{
 const {go,a,m,w}=setup()
 go('a',1,'path',10)
 a.x=m.x;a.z=m.z-2
 m.focus='a';m.wind=w.clock+600;m.ax=a.x;m.az=a.z;m.radius=3
 a.cd.cast=w.clock+6600
 go('a',1,'parry')
 const f=go('a',600)
 assert.equal(a.hp,cap(a.profile));assert.equal(f.counter,w.clock+4000)
 assert.equal(a.cd.cast,w.clock)
 const hp=m.hp
 go('a',1,'cast',m.id)
 assert.equal(a.counter,0)
 assert.equal(hp-m.hp,Math.round(power(a.profile)*classes[10].rate*2))
})
test('Хранительница исцеляет только живых членов группы в пределах девяти метров',()=>{
 for(const flag of ['рядом','далеко','чужой','дуэль','пал']){
   const {go,a,b,m,w}=setup()
   go('a',1,'path',11)
   a.x=b.x=m.x;a.z=m.z-4;b.z=a.z-(flag==='далеко'?9.1:9)
   a.hp=b.hp=19
   if(flag==='пал'){b.hp=0;b.dead=w.clock+1300}
   if(flag==='дуэль'){
     go('c',1)
     const c=w.players.c
     b.duel='c';c.duel='b';b.limit=c.limit=w.clock+60000
   }
   if(flag!=='чужой'){a.group=b.group='unit';a.leader=b.leader='a'}
   go('a',1,'cast',m.id)
   assert.equal(a.hp,19+Math.ceil(cap(a.profile)*.13))
   assert.equal(b.hp,flag==='рядом'?19+Math.ceil(cap(b.profile)*.13):flag==='пал'?0:19,flag)
 }
})
test('Дыхание Рэйна, две метки и взмах крыльев оставляют окно для уклонения',()=>{
 const {go,a,m,w}=setup()
 a.x=m.x;a.z=m.z-2;m.focus='a';m.next=w.clock
 go('a',1)
 assert.equal(m.inner,3.9);assert.equal(threat(m,a.x,a.z),false)
 const finish=()=>go('a',m.wind-w.clock+1)
 const next=()=>go('a',m.next-w.clock+1)
 finish();next()
 assert.equal(m.radius,4.27);assert.equal(threat(m,a.x,a.z),true)
 a.x+=5;finish()
 assert.equal(m.ax,a.x);assert.equal(m.radius,2.76)
 assert.ok(m.wind-w.clock>950)
 a.x-=5;finish();next()
 assert.equal(m.radius,6)
 a.z=m.z-7;finish()
 assert.equal(m.wind,0);assert.equal(a.hp,cap(a.profile))
 assert.equal(level(58800),30);assert.equal(nearestShrine(42,78),12)
})
test('Лисёнок лечит один раз за 14 секунд и не помогает в открытом PvP',()=>{
 for(const skin of [0,1,2])for(const hostile of [true,false]){
   const {go,w,a,m}=setup()
   const p=a.profile
   p.tide.done=(1<<18)|(1<<23)
   go('a',10,'fox',skin)
   assert.equal(foxColor(p),skin)
   a.hp=27;a.x=m.x;a.z=m.z-2
   if(hostile)a.hostile=w.clock+9000
   go('a',1,'attack',m.id)
   const heal=skin&&!hostile?Math.ceil(cap(p)*.1):0
   if(heal)assert.equal(a.foxHeal,w.clock+14000)
   go('a',770,'attack',m.id)
   assert.equal(a.hp,27+heal)
   assert.match(go('a',1,'fox',1).message,/бой/)
 }
})
test('Золотой окрас требует спасения лисёнка и открывается бесплатно в финале',()=>{
 const {go,a}=setup(),p=a.profile
 go('a',1,'fox',2,true)
 assert.equal(foxColor(p),0)
 p.tide.done|=1<<18
 go('a',1,'fox',2)
 assert.equal(foxColor(p),1)
 go('a',1,'fox',2,true)
 assert.equal(foxColor(p),2)
 go('a',1)
 assert.equal(foxColor(p),1)
 p.tide.done|=1<<23
 go('a',1,'fox',2)
 assert.equal(foxColor(p),2)
})
test('Решимость требует семь руды и срабатывает строго ниже половины здоровья',()=>{
 const {go,a}=setup(),p=a.profile
 p.ore=6
 assert.match(go('a',1,'temper',5).message,/руды/)
 p.ore=7
 go('a',1,'temper',5)
 assert.equal(p.ore,0)
 a.hp=cap(p)/2
 assert.equal(resolveHit(a,cap),1)
 a.hp--
 assert.equal(resolveHit(a,cap),1.3)
})
test('Формат 10 восстанавливает мир после пропуска кадров, формат 9 видит знакомые облики и предметы',()=>{
 const {go,b,w,m}=setup()
 go('b',1,'look',3);go('b',1,'path',10)
 b.profile.tide.done=1<<18
 const frame=go('a',400)
 const legacy=beforeDragon(frame)
 assert.equal(legacy.others[0].look,0);assert.equal(legacy.others[0].weapon,0);assert.equal(legacy.mobs.length,58)
 const packet=packed(compact(frame,null,'v1',true,true))
 assert.equal(typeof packet.mobs.at(-1),'string')
 const first=unpack(packet)
 assert.equal(first.others[0].fox,1);assert.equal(first.others[0].look,3)
 go('a',401);m.hp-=171;m.heal=w.clock
 const later=unpack(packed(compact(go('a',400),'v1','v1',true,true)),first)
 assert.equal(later.profile,first.profile)
 assert.equal(later.mobs.length,228)
 assert.equal(later.mobs[67].hp,foes[35].hp-171)
 for(const i of [0,1,2,3])assert.ok(Math.abs(later.mobs[i].x-w.mobs[i].x)<.006)
})
test('Продукт fox_gold доступен только в локальном режиме и поддерживает сброс',async()=>{
 const db=localDB(),shop=new Map()
 let seq=0
 async function post(arg,sandbox,type='simulateProduct'){
   const body={...start,room:'snowfall',session:'c'.repeat(12),key:'c'.repeat(32),seq:++seq,cmd:command(type,arg)}
   const res=await play(new Request('https://game.local/play',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)}),db,200000+seq*240,sandbox)
   assert.equal(res.status,200)
   return await res.json()
 }
 assert.equal((await post(4,null)).sandbox,undefined)
 for(const earned of [false,true]){
   const state=JSON.parse(db.prepare('SELECT state FROM realms WHERE room=?').bind('snowfall').first().state)
   const actor=Object.values(state.players)[0]
   actor.profile.tide.done=(1<<18)|(earned?1<<23:0)
   db.prepare('UPDATE realms SET state=? WHERE room=?').bind(JSON.stringify(state),'snowfall').run()
   assert.equal((await post(4,shop)).sandbox.gold,!earned)
   assert.equal((await post(2,shop,'fox')).profile.fox,2)
   const reset=await post(-1,shop)
   assert.equal(reset.sandbox.gold,false)
   assert.equal(reset.profile.fox,earned?2:1)
 }
})
