import test from 'node:test'
import assert from 'node:assert/strict'
import {createRealm,simulate} from '../battle.mjs'
import {cap,foes,level,nearestShrine,power,items,moves,thresholds,isBoss} from '../shared/rules.mjs'
import {extraSet,strikesNeeded} from '../shared/tide.mjs'
import {packed,compact,unpack,beforeGrove} from '../shared/wire.mjs'
import {localDB} from '../localdb.mjs'
import {play} from '../server.mjs'

const start={a:0,v:0,j:0,x:0,z:-16,n:0,c:0,wire:11}
let n=0
const command=(type,arg)=>({type,arg,nonce:(++n).toString(16).padStart(12,'0')})
function setup(){
 const w=createRealm()
 const go=(id,ms=0,type,arg,wardrobe=false)=>{
   const p=w.players[id],cmd=type?command(type,arg):undefined
   return simulate(w,id,{...start,x:p?.x??0,z:p?.z??-16,anchor:p?.revive,cmd},null,(w.clock||200000)+ms,false,false,false,false,false,wardrobe)
 }
 go('a');go('b')
 return {go,w,a:w.players.a,b:w.players.b,m:w.mobs[77]}
}
test('Пять новых уровней, два босса и два места возрождения в роще',()=>{
 assert.equal(level(90300),35)
 assert.equal(level(90299),34)
 assert.equal(level(9999999),110)
 assert.ok(thresholds.every((t,i)=>!i||t>thresholds[i-1]))
 assert.deepEqual(foes.slice(36,42).map((_,i)=>36+i).filter(isBoss),[38,41])
 assert.equal(nearestShrine(-47,58),13)
 assert.equal(nearestShrine(-41,78),14)
})
test('Щит зари прикрывает союзников в пределах восьми метров на три секунды',()=>{
 for(const mode of ['рядом','далеко','чужой','дуэль','пал']){
   const {go,a,b,m,w}=setup()
   go('a',1,'path',12)
   a.x=b.x=m.x;a.z=m.z-2;b.z=a.z-(mode==='далеко'?8.1:8)
   if(mode!=='чужой'){a.group=b.group='party';a.leader=b.leader='a'}
   if(mode==='дуэль'){
     go('c',1)
     const c=w.players.c
     b.duel='c';c.duel='b';b.limit=c.limit=w.clock+60000
   }
   if(mode==='пал'){b.hp=0;b.dead=w.clock+6000}
   const f=go('a',1,'cast',m.id)
   assert.equal(f.guard,w.clock+3000)
   assert.equal(b.guard||0,mode==='рядом'?w.clock+3000:0,mode)
   const hp=a.hp
   m.wind=w.clock+100;m.radius=3;m.ax=a.x;m.az=a.z;m.focus='a'
   go('a',101)
   assert.equal(hp-a.hp,Math.round((foes[m.kind].hit-items[a.profile.armor].def)*.35))
 }
})
test('Серия усиливает один приём, сбивает текущий замах Ортана и истекает через 5,5 секунды',()=>{
 for(const engraving of [false,true]){
   const {go,w,a,m}=setup()
   go('a',1,'path',12)
   if(engraving){
     a.profile.ore=6;go('a',1,'temper',6)
     assert.equal(a.profile.ore,0)
   }
   const needed=engraving?2:3
   assert.equal(strikesNeeded(a.profile),needed)
   assert.equal(go('a',1,'attack',m.id).chain,undefined)
   a.x=m.x;a.z=m.z-2
   for(let j=1;j<=needed;j++)assert.equal(go('a',850,'attack',m.id).chain,j)
   m.wind=w.clock+1480;m.inner=3.7;m.radius=13;m.focus='a'
   const hp=m.hp,f=go('a',840,'special',m.id)
   assert.equal(m.wind,0)
   assert.equal(m.inner,0)
   assert.equal(hp-m.hp,Math.round(power(a.profile)*moves.hammer.rate*1.35))
   assert.equal(f.chain,undefined)
   assert.ok(f.events.some(e=>e.type==='interrupt'&&e.target===m.id))
   assert.ok(f.events.some(e=>e.type==='swing'&&e.charged))
   const hit=go('a',850,'attack',m.id)
   assert.equal(hit.chain,1)
   assert.equal(hit.chainEnd,hit.now+5500)
   assert.equal(go('a',5500).chain,undefined)
 }
})
test('Песнь сирены заряжает серию в PvE и замедляет героя в PvP',()=>{
 const {go,w,a,b,m}=setup()
 go('a',1,'path',13)
 a.x=m.x;a.z=m.z-10
 const cast=go('a',1,'cast',m.id)
 assert.equal(cast.chain,3)
 assert.equal(cast.profile.weapon,45)
 const {go:duet,a:hero,b:other,w:room}=setup()
 duet('a',1,'path',13)
 const field=duet('a',1,'pvpCast','b')
 assert.equal(other.slow,room.clock+2000)
 assert.equal(field.chain,undefined)
 assert.equal(hero.mana,70)
 assert.ok(!b.slow)
 assert.equal(cast.chainEnd,w.clock+5500)
})
test('Серия не усиливает удары по игрокам и сбрасывается при входе в дуэль',()=>{
 const attack=charged=>{
   const {a,b,w,go}=setup()
   if(charged){a.chain=3;a.chainEnd=w.clock+5300}
   const frame=go('a',90,'pvpSpecial','b')
   assert.ok(!frame.events.some(e=>e.charged))
   assert.ok(b.hp<cap(b.profile))
   return b.hp
 }
 assert.equal(attack(true),attack(false))
 const {go,a,w}=setup()
 a.chain=3;a.chainEnd=w.clock+5300
 go('a',1,'invite','b');go('b',1,'accept','a')
 assert.equal(a.chain,0)
 assert.equal(a.duel,'b')
 assert.equal(go('a',2700,'attack','b').chain,undefined)
})
test('Комплект сохраняет только снаряжение и класс, проверяет владение и бой',()=>{
 const {go,a,w}=setup(),p=a.profile
 go('a',1,'path',12)
 go('a',1,'saveSet',0)
 assert.deepEqual(p.sets[0],{weapon:44,armor:7,ring:-1,path:12})
 go('a',1,'path',13)
 go('a',1,'saveSet',1)
 assert.equal(p.weapon,45)
 a.battle=w.clock
 assert.match(go('a',1,'wearSet',0).message,/бой/)
 go('a',5400,'wearSet',0)
 assert.equal(p.weapon,44);assert.equal(p.path,12)
 p.bag=p.bag.filter(i=>i!==45)
 assert.match(go('a',1,'wearSet',1).message,/недоступно/)
 assert.equal(p.weapon,44)
 assert.match(go('a',1,'saveSet',3).message,/Неизвестный/)
})
test('Полный маршрут открывает третью ячейку даже после сброса тестовой покупки',()=>{
 for(const first of [0,6,12,18,24]){
   const {go,a}=setup(),p=a.profile
   p.tide.done=31<<first
   assert.ok(!extraSet(p))
   assert.match(go('a',1,'saveSet',2).message,/маршрут/)
   go('a',1,'saveSet',2,true)
   assert.match(go('a',1,'wearSet',2).message,/маршрут/)
   p.tide.done|=1<<(first+5)
   assert.ok(extraSet(p))
   assert.match(go('a',1,'wearSet',2).message,/Надет/)
 }
})
test('Формат 11 передаёт новую главу, клиенты 1.0 получают знакомые им предметы',()=>{
 const {go}=setup()
 go('b',1,'look',4);go('b',1,'path',13);go('a',1,'path',12)
 go('a',1,'sail',24);const frame=go('a',1,'contract',24)
 const old=beforeGrove(frame)
 assert.equal(old.profile.weapon,0);assert.equal(old.profile.tide.active,-1)
 assert.equal(old.others[0].look,0);assert.equal(old.others[0].path,0)
 assert.equal(old.mobs.length,68)
 const restored=unpack(packed(compact(frame,null,'v11',true,true)))
 assert.equal(restored.mobs.length,228)
 assert.equal(restored.profile.weapon,44)
 assert.equal(restored.others[0].path,13)
 assert.equal(restored.others[0].look,4)
 assert.equal(restored.profile.tide.active,24)
})
test('Публичный сервер не открывает третий комплект по тестовой команде',async()=>{
 const db=localDB(),shop=new Map()
 let seq=0
 async function post(type,arg,sandbox){
   const body={...start,room:'grove',session:'c'.repeat(12),key:'c'.repeat(32),seq:++seq,cmd:command(type,arg)}
   const res=await play(new Request('https://game.local/play',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)}),db,200000+seq*240,sandbox)
   assert.equal(res.status,200)
   return res.json()
 }
 assert.equal((await post('simulateProduct',5,null)).sandbox,undefined)
 assert.match((await post('saveSet',2,null)).message,/маршрут/)
 assert.ok((await post('simulateProduct',5,shop)).sandbox.wardrobe)
 assert.ok((await post('saveSet',2,shop)).profile.sets[2])
 assert.equal((await post('simulateProduct',-1,shop)).sandbox.wardrobe,false)
 assert.match((await post('wearSet',2,shop)).message,/маршрут/)
})
