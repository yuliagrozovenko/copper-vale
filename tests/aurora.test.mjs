import test from 'node:test'
import assert from 'node:assert/strict'
import {createRealm,simulate} from '../battle.mjs'
import {cap,power,nearestShrine,npcs,inside,upgrade} from '../shared/rules.mjs'
import {commission,cityGate,errands,shops} from '../shared/aurora.mjs'
import {weatherAt,dayLength} from '../shared/sky.mjs'
import {depths,unpack} from '../shared/wire.mjs'

const origin={x:0,z:-16,c:0,n:0,j:0,a:0,v:0,wire:16}
let nonce=0
const command=(type,arg)=>({type,arg,nonce:(++nonce).toString(16).padStart(12,'0')})
function setup(){
 const w=createRealm()
 const go=(id,ms=1,type,arg=0)=>{
   const p=w.players[id],cmd=type?command(type,arg):undefined
   return simulate(w,id,{...origin,x:p?.x??0,z:p?.z??-16,anchor:p?.revive,cmd},null,(w.clock||200000)+ms)
 }
 go('a');go('b')
 return {go,w,a:w.players.a,b:w.players.b}
}

test('Караван доступен с первого уровня, во время боя и перезарядки не увозит',()=>{
 const {go,w,a}=setup()
 a.hostile=w.clock+1500
 assert.match(go('a',1,'caravan').message,/бой/)
 assert.equal(a.x,0)
 const f=go('a',1600,'caravan')
 assert.ok(f.correct)
 assert.deepEqual({x:f.x,z:f.z},cityGate)
 assert.ok(f.events.some(e=>e.type==='caravan'))
 assert.match(go('a',10,'caravan').message,/недоступен/)
 assert.equal(nearestShrine(f.x,f.z),25)
 for(let x=78;x<92;x+=.25)assert.ok(inside(x,-51))
 assert.equal(inside(83,-47),false)
})

test('Сервер проверяет порядок и расстояние, герб виден второму игроку и сохраняет боевые свойства',()=>{
 const {go,a}=setup(),p=a.profile
 assert.match(go('a',1,'livery').message,/поручение/)
 assert.match(go('a',1,'courier',0).message,/Подойдите/)
 go('a',1,'caravan')
 assert.match(go('a',1,'courier',4).message,/этап/)
 const {coins,ore,xp}=p
 for(const [i,job] of errands.entries()){
   assert.equal(commission(p),job)
   const {x,z}=npcs[job.id]
   Object.assign(a,{x,z})
   go('a',1,'courier',i)
   assert.equal(p.guild,i+1)
   assert.match(go('a',1,'courier',i).message,/этап/)
 }
 assert.deepEqual([p.xp,p.coins,p.ore],[xp+320,coins+85,ore+3])
 const saved=upgrade(JSON.parse(JSON.stringify(p)))
 assert.equal(saved.guild,5)
 assert.equal(saved.livery,true)
 const view=()=>unpack(JSON.parse(JSON.stringify(depths(go('b'),null,'v')))).others[0]
 assert.equal(view().livery,true)
 go('a',1,'livery')
 assert.equal(view().livery,undefined)
 assert.deepEqual([power(p),cap(p),p.armor],[power(saved),cap(saved),saved.armor])
})
test('Лавки списывают только игровые монеты, трактир не берёт деньги за полное здоровье и ману',()=>{
 const {go,a}=setup(),p=a.profile
 const move=i=>{const {x,z}=npcs[shops[i].id];Object.assign(a,{x,z})}
 const {potions,ore}=p
 p.coins=62
 assert.match(go('a',1,'stall',0).message,/Подойдите/)
 move(0)
 for(const i of [-1,1,.5,90,'0'])go('a',1,'stall',i)
 assert.equal(p.coins,62)
 go('a',1,'stall',0)
 assert.equal(p.ore,ore+3)
 move(1);go('a',1,'stall',1)
 assert.equal(p.potions,potions+3)
 assert.match(go('a',1,'stall',1).message,/Не хватает/)
 move(2)
 assert.match(go('a',1,'stall',2).message,/уже/)
 assert.equal(p.coins,5)
 a.hp=13;a.mana=14
 go('a',1,'stall',2)
 assert.deepEqual([a.hp,a.mana,p.coins],[cap(p),100,0])
})
test('День длится 16 минут, погода плавно меняется, в горах идёт снег, под землёй сухо',()=>{
 assert.equal(dayLength,960000)
 assert.equal(weatherAt(0).night,0)
 assert.equal(weatherAt(dayLength/2).night,1)
 assert.equal(weatherAt(dayLength).hour,12)
 for(const t of ['dawn','sunset'])assert.ok(weatherAt(1,t).amber>.8)
 const storm=155000*3
 assert.equal(weatherAt(storm).rain,0)
 assert.ok(weatherAt(storm+7200).rain>.4&&weatherAt(storm+7200).rain<.6)
 assert.equal(weatherAt(storm+17000).rain,1)
 assert.equal(weatherAt(storm,'auto','rain',42,51).snow,1)
 assert.equal(weatherAt(storm,'auto','rain',-48,-103).rain,0)
 assert.equal(weatherAt(storm,'night','mist',96,-51).title,'00:00 · Туман')
})
