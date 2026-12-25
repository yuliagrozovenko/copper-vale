import test from 'node:test'
import assert from 'node:assert/strict'
import {createRealm,simulate} from '../battle.mjs'
import {play} from '../server.mjs'
import {localDB} from '../localdb.mjs'
import {expand,compact} from '../shared/wire.mjs'
import {dawnPoint,dawnSpeaker,dawnLandings,dials,lenses,dawnStart} from '../shared/dawn.mjs'
import {foes,camps,npcs,inside,threat,cap} from '../shared/rules.mjs'

const start={a:0,v:0,j:0,x:0,z:-16,n:0,c:0}
let nonce=0
const command=(type,arg=0)=>({type,arg,nonce:(++nonce).toString(16).padStart(12,'0')})
function setup(){
 const w=createRealm()
 let tm=100000
 const go=(id,ms=0,type,arg=0,extra={})=>{
   const a=w.players[id]
   return simulate(w,id,{...start,x:a?.x??0,z:a?.z??-16,...extra,cmd:type?command(type,arg):undefined},null,tm+=ms)
 }
 go('a')
 const a=w.players.a
 function at(obj){a.x=obj.x;a.z=obj.z}
 return {go,w,a,at}
}
test('Две истории ведутся одновременно. Линзы личные, порядок светил проверяется, награду дают один раз',()=>{
 const {w,a,at,go}=setup()
 const p=a.profile,d=p.dawn
 p.story=3;p.accepted=true;p.count=1
 assert.equal(dawnSpeaker(p),4)
 assert.match(go('a',1,'dawnTake').message,/Подойдите/)
 const arrival=go('a',1,'dawnTravel')
 assert.ok(arrival.correct);assert.equal(a.x,dawnStart.x)
 go('a',1,'dawnTake')
 assert.equal(d.active,true)
 go('a',1,'dawnTravel');assert.equal(a.x,dawnLandings[0].x)
 go('b')
 for(const obj of [lenses[1],lenses[1],lenses[0]]){at(obj);go('a',1)}
 assert.equal(d.count,2);assert.equal(d.mask,3)
 assert.equal(w.players.b.profile.dawn.count,0)
 at(lenses[2]);go('a',1);assert.equal(dawnSpeaker(p),5);assert.equal(dawnPoint(p),dawnLandings[1])
 at(npcs[5]);go('a',1,'dawnFinish');go('a',1,'dawnTake',1)
 assert.equal(d.step,1);assert.equal(d.count,0)
 for(const m of w.mobs.filter(q=>q.kind===9).slice(0,2)){
   at(m);m.hp=1;go('a',650,'attack',m.id)
   assert.equal(m.hp,0)
 }
 assert.equal(d.count,2);assert.equal(p.stats.f9,2)
 at(npcs[5]);go('a',1,'dawnFinish',1);go('a',1,'dawnTake',2)
 assert.match(go('a',1,'dial',0).message,/Подойдите/)
 at(dials[2]);assert.match(go('a',1,'dial',2).message,/Луна/);assert.equal(d.count,0)
 for(const [i,dial] of dials.entries()){
   at({x:dial.x,z:dial.z-1});go('a',1,'dial',i);assert.equal(d.count,i+1)
 }
 assert.equal(dawnPoint(p),dawnLandings[2])
 at(npcs[6]);go('a',1,'dawnFinish',2);go('a',1,'dawnTake',3)
 const phoenix=w.mobs.find(m=>m.kind===11)
 phoenix.hp=1;at(phoenix);go('a',800,'attack',phoenix.id)
 assert.equal(d.count,1);assert.equal(p.stats.f11,1)
 at(npcs[6]);go('a',1,'dawnFinish',3)
 const xp=p.xp
 go('a',1,'dawnFinish',3);assert.equal(p.xp,xp)
 assert.ok(d.plumes);assert.equal(d.step,4)
 assert.equal(go('b').others[0].plumes,true)
 go('a',1,'plumes');assert.equal(d.plumes,false)
 assert.deepEqual([p.story,p.accepted,p.count],[3,true,1])
})
test('Урон в кольце Арктура, безопасный центр и блок. Умения луны не пересекаются с лагерями',()=>{
 const {w,a,at,go}=setup()
 const boss=w.mobs[27]
 at(boss);boss.hp=223;boss.fury=true;boss.focus=a.id;boss.next=w.clock
 const f=go('a',1)
 assert.ok(boss.wind);assert.equal(boss.inner,3.6)
 const frame=expand(compact(f,undefined,'version',true))
 const ring=frame.mobs[27]
 assert.ok(threat(ring,ring.x+5,ring.z));assert.ok(!threat(ring,ring.x,ring.z))
 assert.equal(ring.id,'m30')
 const hp=a.hp
 go('a',2260);assert.equal(a.hp,hp)
 go('a',1800);assert.ok(boss.wind);assert.equal(boss.inner,0)
 go('a',1290);assert.ok(a.hp<hp)
 go('a',1850);assert.equal(boss.inner,3.6)
 at({x:boss.x+5,z:boss.z})
 go('a',1,'parry')
 const wounded=a.hp
 go('a',2300);assert.equal(a.hp,wounded)
 assert.equal(a.parry,'')
 assert.equal(new Set([...w.mobs.map(m=>m.id),'m21','m22','m23']).size,camps.length+3)
})
test('Олень замедляет, мотылёк забирает ману. Перенос в сады не позволяет сбежать из боя',()=>{
 for(const kind of [9,10]){
   const {w,a,go,at}=setup()
   const mob=w.mobs.find(m=>m.kind===kind)
   at(mob);go('a',1);assert.equal(mob.focus,a.id)
   go('a',460);assert.ok(mob.wind)
   go('a',970);assert.ok(a.hp<cap(a.profile))
   if(kind===9)assert.ok(a.slow>w.clock)
   else assert.equal(a.mana,82)
   assert.match(go('a',10,'dawnTravel').message,/боя/)
   assert.match(go('a',1,'plumes').message,/Завершите/)
 }
 const {go}=setup()
 go('b');go('b',1,'pvpAttack','a')
 assert.match(go('a',10,'dawnTravel').message,/боя/)
})
test('Клиенты 0.5 и 0.6 видят один мир. Прогресс похода сохраняется в базе',async()=>{
 const db=localDB(),seq={a:0,b:0},states={}
 let now=100000
 async function post(id,cmd,changes={}){
   const last=states[id]
   const body={...start,x:last?.x??0,z:last?.z??-16,cmd,room:'garden',key:id.repeat(32),session:id.repeat(12),wire:id==='a'?6:5,seq:++seq[id],revision:last?.revision,anchor:last?.anchor,...changes}
   const r=await play(new Request('https://game.local/play',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)}),db,now+=500)
   assert.equal(r.status,200)
   const f=await r.json()
   if(changes.leave)return
   if(id==='b'){assert.equal(f.mobs.length,21);assert.equal(f.sparse,undefined)}
   else {assert.ok(f.sparse);assert.ok(f.mobs.length<28);assert.ok(f.mobs.every(row=>row[0]<28))}
   const frame=expand(f,last)
   states[id]=frame
   return frame
 }
 const a=await post('a',command('dawnTravel'))
 const b=await post('b')
 assert.equal(b.others[0].id,a.id);assert.equal(a.mobs.length,128)
 assert.equal(a.mobs[27].hp,foes[11].hp)
 await post('a',command('dawnTake'))
 const portal=await post('a',command('dawnTravel'))
 assert.equal(portal.x,42)
 const lens=await post('a',null,{...lenses[0]})
 assert.equal(lens.profile.dawn.mask,1)
 await post('a',null,{leave:true})
 const restored=await post('a')
 assert.deepEqual(restored.profile.dawn,lens.profile.dawn)
 for(const q of [...lenses,...dawnLandings,...dials])assert.ok(inside(q.x,q.z))
})
test('Кольцо Арктура поражает обоих героев на краю даже после гибели цели. Центр безопасен',()=>{
 const {w,a,at,go}=setup()
 go('b');go('c')
 const boss=w.mobs[27],b=w.players.b,c=w.players.c
 at({x:boss.x+5,z:boss.z})
 b.x=boss.x-5;b.z=c.z=boss.z;c.x=boss.x
 a.hp=1;boss.hp=200;boss.fury=true;boss.focus=a.id;boss.next=w.clock
 go('a',1)
 assert.equal(boss.inner,3.6)
 const lost=go('a',2260)
 assert.ok(lost.dead);assert.equal(lost.grave.shrine,4)
 assert.ok(b.hp<cap(b.profile));assert.equal(c.hp,cap(c.profile))
 const revived=go('a',2300,'respawn',1)
 assert.equal(revived.x,dawnLandings[1].x);assert.equal(revived.z,dawnLandings[1].z)
 assert.ok(revived.shelter>w.clock)
})
test('Обновление мира 0.5 сохраняет награды, старые лагеря и активных игроков',()=>{
 const {w,a,go}=setup()
 delete a.profile.dawn
 a.profile.coins=777;a.profile.stats.pvp=4
 w.mobs.length=21
 w.mobs[0].hp=0;w.mobs[0].until=w.clock+7000
 const f=go('b',100)
 assert.equal(f.mobs.length,128);assert.equal(f.mobs[0].hp,0)
 assert.equal(f.others[0].id,a.id)
 const save=go('a',100).profile
 assert.equal(save.coins,777);assert.equal(save.stats.pvp,4)
 assert.equal(save.dawn.step,0);assert.equal(save.stats.f11,0)
})
