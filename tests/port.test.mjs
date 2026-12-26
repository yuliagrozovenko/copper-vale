import test from 'node:test'
import assert from 'node:assert/strict'
import {createRealm,simulate,saveRealm,readRealm} from '../battle.mjs'
import {foes,level,upgrade,skills} from '../shared/rules.mjs'
import {complete,finishContract,contracts,strikesNeeded,merit} from '../shared/tide.mjs'
import {beforePort,depths,unpack} from '../shared/wire.mjs'
import {breakStatus} from '../shared/store.mjs'

const origin={x:0,z:-16,c:0,n:0,j:0,a:0,v:0,wire:19}
let nonce=0
const command=(type,arg)=>({type,arg,nonce:(++nonce).toString(16).padStart(12,'0')})
function setup(){
 const w=createRealm()
 const go=(id,ms=1,type,arg=0)=>{
   const p=w.players[id],cmd=type?command(type,arg):undefined
   return simulate(w,id,{...origin,x:p?.x??0,z:p?.z??-16,anchor:p?.revive,cmd},null,(w.clock||200000)+ms)
 }
 go('a');go('b')
 return {go,w,a:w.players.a,b:w.players.b,m:w.mobs[157]}
}


test('Версия 1.9 не получает предметы порта, а в 2.0 видны гарпун и пистоль',()=>{
 const {go}=setup()
 go('a',1,'path',28);go('a',1,'saveSet',0)
 go('b',1,'path',29)
 go('a',1,'sail',72)
 const frame=go('a',1,'contract',72),old=beforePort(frame)
 assert.equal(old.profile.tide.active,-1)
 assert.deepEqual(old.profile.sets,{})
 assert.ok(old.profile.bag.every(i=>i<94))
 assert.equal(old.others[0].path,0)
 assert.equal(old.mobs.length,148)
 const decoded=unpack(JSON.parse(JSON.stringify(depths(frame,null,'rev'))))
 assert.equal(decoded.others[0].weapon,95)
 assert.equal(decoded.mobs.length,318)
 assert.equal(decoded.profile.sets[0].weapon,94)
})
test('Вспышка маяка действует на всю группу один раз, сохраняется после перезагрузки и истекает',()=>{
 const {go,a,b,w,m}=setup()
 a.x=m.x+2;a.z=m.z;b.x=m.x+6;b.z=m.z
 m.focus='a';m.next=w.clock
 go('a',1)
 assert.equal(m.radius,21)
 const deadline=m.wind
 assert.match(go('b',50,'beacon').message,/сигнала/)
 assert.equal(m.wind,deadline)
 assert.match(go('b',2000,'beacon').message,/зажжён/)
 assert.equal(m.open,w.clock+3500)
 assert.equal(m.wind,0)
 const open=m.open
 assert.match(go('a',20,'beacon').message,/недоступен/)
 assert.equal(m.open,open)
 const saved=readRealm(saveRealm(w))
 assert.equal(saved.mobs[157].open,open)
 const hp=m.hp
 go('a',10,'attack',m.id)
 const strong=hp-m.hp
 assert.ok(strong>0)
 go('a',2000);go('a',1500)
 assert.ok(m.open<=w.clock)
 const left=m.hp
 go('a',100,'attack',m.id)
 assert.ok(left>m.hp&&left-m.hp<strong)
})
test('Вспышка не срабатывает на расстоянии, после смерти или при обычной атаке',()=>{
 const {go,a,b,w,m}=setup()
 a.x=m.x+1;a.z=m.z
 Object.assign(m,{focus:'a',ax:m.x,az:m.z,wind:w.clock+1100,radius:21})
 go('b',20,'beacon')
 assert.ok(m.wind)
 b.x=m.x+2;b.z=m.z;b.hp=0;b.dead=w.clock+6000
 go('b',20,'beacon')
 assert.ok(m.wind)
 m.radius=9
 go('a',20,'beacon')
 assert.ok(m.wind)
})
test('Залп в упор даёт дополнительный выстрел только с близкого расстояния',()=>{
 function shot(distance){
   const {go,a,m,w}=setup()
   go('a',1,'path',28)
   a.x=m.x+distance;a.z=m.z
   const hp=m.hp
   go('a',1,'cast',m.id)
   return {damage:hp-m.hp,ready:a.cd.attack<=w.clock}
 }
 const near=shot(4),far=shot(6)
 assert.equal(near.ready,true)
 assert.equal(far.ready,false)
 assert.ok(far.damage>0&&Math.abs(near.damage/far.damage-1.55)<.04)
})
test('Натяжение возвращает ману один раз, Форсаж сокращает только заряженный приём',()=>{
 const {go,a,w,m}=setup()
 go('a',1,'path',29)
 a.profile.ore=10
 go('a',1,'temper',14)
 assert.equal(a.profile.ore,0)
 a.x=m.x+1;a.z=m.z
 go('a',1,'cast',m.id)
 assert.deepEqual(a.line,{id:m.id,until:w.clock+7000})
 a.mana=15;a.chain=strikesNeeded(a.profile);a.chainEnd=w.clock+5000
 go('a',540,'special',m.id)
 assert.equal(a.cd.special-w.clock,skills.special-2000)
 assert.equal(a.line,undefined)
 assert.equal(Math.floor(a.mana),37)
 go('a',2700,'special',m.id)
 assert.equal(a.cd.special-w.clock,skills.special)
})
test('Первое прохождение открывает четыре права навсегда. Повтор не считается, монеты и уровень нужны',()=>{
 const {go,a}=setup(),p=a.profile
 const earn=n=>{for(let i=0;i<n;i++)finishContract(p,i)}
 p.coins=250;p.ore=0
 earn(6);earn(6)
 assert.equal(merit(p).count,6)
 assert.equal(breakStatus(go('a',2),a,{finished:6}),'off')
 assert.match(go('a',1,'temper',14).message,/руды/)
 earn(12)
 go('a',1,'temper',14)
 assert.equal(p.tide.mods[p.weapon],14)
 go('a',1,'forge',p.weapon)
 assert.ok(!p.forge[p.weapon])
 earn(18)
 go('a',1,'forge',p.weapon)
 assert.equal(p.forge[p.weapon],1)
 assert.equal(p.ore,0)
 assert.ok(p.coins<250)
 assert.match(go('a',1,'sail',77).message,/предыдущее/)
 earn(24)
 go('a',1,'sail',77);go('a',1,'contract',77)
 assert.equal(p.tide.active,77)
 assert.equal(p.xp,0)
 assert.ok(!complete(p,77))
 for(let i=24;i<78;i++)finishContract(p,i)
 const restored=upgrade(JSON.parse(JSON.stringify(p)))
 assert.equal(merit(restored).count,78)
 assert.equal(contracts.length,174)
 assert.equal(level(612299),74)
 assert.equal(level(612300),75)
 assert.equal(foes[contracts[77].kind].name,'Кракен Ворн')
})
test('За 18 разных заданий точная сборка стоит 6 шестерёнок и по-прежнему требует чертёж',()=>{
 const {go,a}=setup(),p=a.profile
 p.xp=50000;p.cogs=6
 for(let i=0;i<18;i++)finishContract(p,i)
 go('a',1,'assemble',68)
 assert.equal(p.cogs,6)
 assert.ok(!p.bag.includes(68))
 finishContract(p,47)
 const result=go('a',1,'assemble',68)
 assert.ok(p.bag.includes(68),result.message)
 assert.equal(p.cogs,0)
})
