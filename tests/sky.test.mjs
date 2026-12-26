import test from 'node:test'
import assert from 'node:assert/strict'
import {createRealm,simulate,saveRealm,readRealm} from '../battle.mjs'
import {foes,cap,power,gleam,threat,monsterSkill,level} from '../shared/rules.mjs'
import {finishContract,strikesNeeded} from '../shared/tide.mjs'
import {beforeSky,depths,unpack} from '../shared/wire.mjs'
import {localDB} from '../localdb.mjs'
import {play} from '../server.mjs'
import {earnedProducts} from '../shared/store.mjs'

const origin={x:0,z:-16,c:0,n:0,j:0,a:0,v:0,wire:21}
let nonce=0
const command=(type,arg)=>({type,arg,nonce:(++nonce).toString(16).padStart(12,'0')})
function setup(){
 const w=createRealm()
 const go=(id,ms=1,type,arg=0)=>{
   const p=w.players[id],cmd=type?command(type,arg):undefined
   return simulate(w,id,{...origin,x:p?.x??0,z:p?.z??-16,anchor:p?.revive,cmd},null,(w.clock||200000)+ms)
 }
 go('a');go('b')
 return {go,w,a:w.players.a,b:w.players.b,m:w.mobs[177]}
}


test('Версия 2.1 не получает предметы Пристани, а в 2.2 видны щит и зонт',()=>{
 const {go}=setup()
 go('a',1,'path',32);go('a',1,'saveSet',0)
 go('b',1,'path',33)
 go('a',1,'sail',84)
 const frame=go('a',1,'contract',84),old=beforeSky(frame)
 assert.equal(old.profile.tide.active,-1)
 assert.deepEqual(old.profile.sets,{})
 assert.ok(old.profile.bag.every(i=>i<106))
 assert.equal(old.others[0].path,0)
 assert.equal(old.mobs.length,168)
 const decoded=unpack(JSON.parse(JSON.stringify(depths(frame,null,'rev'))))
 assert.equal(decoded.others[0].weapon,107)
 assert.equal(decoded.mobs.length,278)
 assert.equal(decoded.profile.sets[0].weapon,106)
})
test('Небесная стая меняет только облик. Возврат тестовой покупки возвращает базовый облик',async()=>{
 const db=localDB(),shop=new Map()
 let seq=0
 async function post(type,arg,sandbox){
   const body={room:'skywhale',session:'c'.repeat(12),key:'c'.repeat(32),seq:++seq,x:0,z:-16,wire:21,sky:true,cmd:command(type,arg)}
   const res=await play(new Request('https://game.local/play',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)}),db,200000+seq*240,sandbox)
   assert.equal(res.status,200)
   return res.json()
 }
 const initial=await post('simulateProduct',14)
 assert.equal(initial.sandbox,undefined)
 assert.equal((await post('sky',0)).profile.sky||false,false)
 const demo=(await post('simulateProduct',14,shop)).sandbox
 assert.ok(demo.sky)
 assert.equal(demo.breakStatus,'intro')
 assert.equal(demo.finished,0)
 assert.equal((await post('simulateProduct',0,shop)).sandbox.breakStatus,'off')
 const dressed=await post('sky',0,shop)
 assert.equal(dressed.profile.sky,true)
 assert.equal(power(initial.profile),power(dressed.profile))
 const refund=await post('simulateRefund',14,shop)
 assert.equal(refund.profile.sky||false,false)
 assert.equal(refund.sandbox.noAds,true)
 assert.deepEqual(refund.sandbox.history[0],{index:14,refund:true})
 assert.equal((await post('sky',0,shop)).profile.sky||false,false)
})
for(const pads of [0,1,2])test('Шквал Ориона, занято вихрей — '+pads,()=>{
 const {go,w,m,a,b}=setup()
 assert.equal(monsterSkill.length,foes.length)
 for(const q of [a,b]){
   q.profile.xp=200000;q.hp=cap(q.profile);q.mana=15
   q.group='sky';q.leader='a';q.x=m.x;q.z=m.z+2
 }
 m.focus='a';m.next=w.clock
 go('a',1)
 assert.equal(m.radius,23)
 if(pads){b.x=m.ax+5;b.z=m.az+4}
 if(pads===2){a.x=m.ax-5;a.z=m.az+4}
 assert.equal(threat(m,a.x,a.z),pads!==2)
 assert.equal(threat(m,b.x,b.z),pads===0)
 assert.equal(readRealm(saveRealm(w)).mobs[177].wind,m.wind)
 go('a',2000);go('b',2000);go('a',210)
 assert.equal(a.hp<cap(a.profile),pads!==2)
 assert.equal(b.hp<cap(b.profile),pads===0)
 if(pads===1)assert.ok(b.mana-a.mana>24)
 if(pads)assert.equal(m.open,w.clock+(pads===2?6000:3500))
 else assert.ok(!m.open)
})
test('Крылатый заслон поглощает единственный удар и действует на группу до 10 м',()=>{
 for(const inside of [true,false]){
   const {go,w,m,a,b}=setup()
   go('a',1,'path',32)
   a.x=m.x;a.z=m.z+2;b.x=a.x+(inside?1:13);b.z=a.z
   a.group=b.group='duet';a.leader=b.leader='a'
   m.next=w.clock;m.focus=a.id
   go('a',1,'cast',m.id)
   assert.equal(a.aegisEnd,w.clock+6000)
   assert.equal(!!b.aegisEnd,inside)
   const hp=a.hp,mana=a.mana
   go('a',2000);go('b',2000);go('a',205)
   assert.ok(a.hp<hp&&a.hp>hp-foes[101].hit*.42)
   assert.ok(a.mana>=mana+12)
   assert.ok(!a.aegisEnd)
 }
})
test('Громоотвод требует полного заряда и не расходует ману при срабатывании',()=>{
 for(const charged of [true,false]){
   const {go,w,m,a}=setup()
   a.profile.ore=10
   go('a',1,'temper',16)
   assert.equal(a.profile.ore,0)
   a.x=m.x;a.z=m.z+2;a.mana=15
   a.chainEnd=w.clock+4000;a.chain=strikesNeeded(a.profile)-(charged?0:1)
   go('a',1,'special',m.id)
   assert.equal(Math.floor(a.mana),15)
   assert.equal(a.aegisEnd||0,charged?w.clock+4000:0)
 }
})
test('Цепная молния доходит до третьей цели за пределами дальности первого удара',()=>{
 const {go,w,m,a}=setup()
 go('a',1,'path',33)
 a.x=m.x;a.z=m.z+2
 const targets=[m,...w.mobs.slice(169,172)]
 for(const [i,t] of targets.entries()){
   t.x=t.homeX=m.x+6*i;t.z=t.homeZ=m.z
 }
 const result=go('a',1,'cast',m.id)
 assert.deepEqual(result.events.filter(e=>e.type==='arc').map(e=>[e.source,e.target]),[[m.id,targets[1].id],[targets[1].id,targets[2].id]])
 assert.deepEqual(targets.map(t=>t.hp<foes[t.kind].hp),[true,true,true,false])
})
test('Открытое PvP, Буревестница снимает защиту Стража и 12 маны',()=>{
 const {go,w,a}=setup()
 go('a',1,'path',32);go('b',1,'path',33)
 go('a',1,'pvpCast','b')
 assert.equal(a.guard,w.clock+3000)
 const mana=Math.floor(a.mana)
 go('b',1,'pvpCast','a')
 assert.equal(a.guard,0)
 assert.equal(Math.floor(a.mana),mana-12)
})
test('Небесная стая выдаётся навсегда за финал и не увеличивает силу',()=>{
 const {go,a,w}=setup()
 finishContract(a.profile,89)
 const strength=power(a.profile)
 go('a',1,'sky')
 const hero=readRealm(saveRealm(w)).players.a.profile
 assert.equal(gleam(hero),13)
 assert.equal(power(hero),strength)
 assert.ok(earnedProducts(hero).has('sky_flock'))
 assert.equal(level(817799),84)
 assert.equal(level(817800),85)
})
