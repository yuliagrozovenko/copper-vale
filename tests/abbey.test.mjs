import test from 'node:test'
import assert from 'node:assert/strict'
import {advanceFrame,createRealm,simulate,saveRealm,readRealm} from '../battle.mjs'
import {cap,power,gleam,level,threat,aisle} from '../shared/rules.mjs'
import {finishContract,strikesNeeded,temperings} from '../shared/tide.mjs'
import {beforeAbbey,depths,unpack} from '../shared/wire.mjs'
import {localDB} from '../localdb.mjs'
import {play} from '../server.mjs'
import {earnedProducts,simulateProduct} from '../shared/store.mjs'

const origin={x:0,z:-16,c:0,n:0,j:0,a:0,v:0,wire:34}
let nonce=0
const command=(type,arg)=>({type,arg,nonce:(++nonce).toString(16).padStart(12,'0')})
function setup(){
 const w=createRealm()
 const go=(id,ms=1,type,arg=0)=>{
   const p=w.players[id],cmd=type?command(type,arg):undefined
   return simulate(w,id,{...origin,x:p?.x??0,z:p?.z??-16,anchor:p?.revive,cmd},null,(w.clock||200000)+ms)
 }
 go('a');go('b')
 return {go,w,a:w.players.a,b:w.players.b,m:w.mobs[307]}
}


test('Версия 3.4 не получает предметы аббатства, в 3.5 видны полэкс и лира',()=>{
 const {go}=setup()
 go('a',1,'path',58);go('a',1,'saveSet',0)
 go('b',1,'path',59)
 go('a',1,'sail',162)
 const frame=go('a',1,'contract',162),old=beforeAbbey(frame)
 assert.equal(old.profile.tide.active,-1)
 assert.deepEqual(old.profile.sets,{})
 assert.ok(old.profile.bag.every(i=>i<184))
 assert.equal(old.others[0].path,0)
 assert.equal(old.mobs.length,298)
 const decoded=unpack(JSON.parse(JSON.stringify(depths(frame,null,'rev'))))
 assert.equal(decoded.others[0].weapon,185)
 assert.equal(decoded.mobs.length,308)
 assert.equal(decoded.profile.sets[0].weapon,184)
})
test('Публичный сервер отклоняет тестовую покупку, в песочнице возврат снимает Небесный хор',async()=>{
 const db=localDB(),shop=new Map()
 let seq=0
 async function post(type,arg,sandbox){
   const body={room:'forest',session:'c'.repeat(12),key:'c'.repeat(32),seq:++seq,x:0,z:-16,wire:34,choral:true,cmd:command(type,arg)}
   const res=await play(new Request('https://game.local/play',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)}),db,200000+seq*240,sandbox)
   assert.equal(res.status,200)
   assert.equal(res.status,200);return res.json()
 }
 const initial=await post('simulateProduct',29)
 assert.equal(initial.sandbox,undefined)
 assert.equal((await post('choral',0)).profile.choral||false,false)
 const demo=(await post('simulateProduct',29,shop)).sandbox
 assert.ok(demo.choral)
 assert.equal(demo.breakStatus,'intro')
 assert.equal(demo.finished,0)
 assert.equal((await post('simulateProduct',0,shop)).sandbox.breakStatus,'off')
 const dressed=await post('choral',0,shop)
 assert.equal(dressed.profile.choral,true)
 assert.equal(power(initial.profile),power(dressed.profile))
 const refund=await post('simulateRefund',29,shop)
 assert.equal(refund.profile.choral||false,false)
 assert.equal(refund.sandbox.noAds,true)
 assert.deepEqual(refund.sandbox.history[0],{index:29,refund:true})
 assert.equal((await post('choral',0,shop)).profile.choral||false,false)
})
test('Эффект «Небесный хор» выдаётся навсегда за финал и не увеличивает силу',()=>{
 const {go,a,w}=setup()
 finishContract(a.profile,167)
 const strength=power(a.profile)
 go('a',1,'choral')
 const hero=readRealm(saveRealm(w)).players.a.profile
 assert.equal(gleam(hero),26)
 assert.equal(power(hero),strength)
 assert.ok(earnedProducts(hero).has('heavenly_choir'))
 assert.equal(level(2884799),149)
 assert.equal(level(2884800),150)
})
test('Боевые приёмы PvP не дают бонус «Маятника» и лечение',()=>{
 for(const path of [58,59]){
   const {go,a,b,w}=setup()
   go('a',1,'path',path)
   b.profile.xp=200000;b.hp=cap(b.profile);a.hp=45;a.battle=w.clock
   go('a',1,'pvpCast','b')
   assert.ok(b.hp<cap(b.profile))
   assert.ok(!a.pendulum&&!a.hymn)
 }
})
test('Две дорожки органа меняют наклон. В одиночку можно сменить сторону, вдвоём сыграть дуэт',()=>{
 for(const sign of [1,-1])for(const mode of ['solo','swap','duet','same']){
   const {go,m,a,b,w}=setup()
   for(const p of [a,b]){p.x=-250;p.z=35;p.profile.xp=200000;p.hp=cap(p.profile)}
   m.focus='a';m.next=w.clock;m.cycle=sign===1?0:2
   go('a')
   assert.equal(m.radius,sign===1?44:45)
   assert.equal(m.wind-w.clock,4350)
   assert.ok(threat(m,-250,33))
   assert.equal(aisle(m,-245+sign*3,38),1)
   assert.equal(aisle(m,-255-sign*3,28),-1)
   assert.ok(threat(m,-243,33))
   assert.ok(!threat(m,-243.04,33))
   assert.ok(!threat(m,-250,22))
   a.x=-245;a.z=33;b.x=mode==='duet'?-255:mode==='same'?-245:-250;b.z=33
   if(mode==='swap')a.voice={n:0,side:-1,until:w.clock+8000}
   const hp=a.hp
   while(m.wind>w.clock+200){go('b',99);go('a',100)}
   go('a',201)
   const n=['duet','swap'].includes(mode)?3:1
   assert.equal(a.hp,hp)
   assert.equal(a.voice.n,n)
   assert.equal(b.hp<hp,['solo','swap'].includes(mode))
   if(mode==='duet')assert.equal(b.voice.n,3)
   a.x=m.x;a.z=35
   const first=m.hp
   go('a',1,'attack',m.id)
   assert.ok(m.hp<first)
   assert.equal(a.voice.n,n-1)
 }
})
test('Маятник требует пересечь исходную линию и расходуется только один раз',()=>{
 const {go,m,a,w}=setup()
 go('a',1,'path',58)
 a.x=m.x;a.z=35;m.frozen=w.clock+15000
 const f=go('a',1,'cast',m.id)
 assert.equal(f.pendulum.id,m.id)
 a.hp=35
 const base=m.hp
 go('a',1000,'attack',m.id)
 const normal=base-m.hp
 assert.ok(a.pendulum)
 const hp=a.hp,old=m.hp
 a.z=39
 go('a',1000,'attack',m.id)
 assert.ok(!a.pendulum)
 assert.ok(old-m.hp>=normal*2)
 assert.equal(a.hp,hp+Math.round(.15*cap(a.profile)))
})
test('Антифон проверяет состав группы и расстояние до точки пения при срабатывании',()=>{
 for(const mode of ['together','stranger','far','duel']){
   const {go,m,a,b,w}=setup()
   go('a',1,'path',59)
   a.x=m.x;a.z=35;m.frozen=w.clock+9000
   b.x=m.x+(mode==='far'?5.01:5);b.z=35
   a.leader=b.leader='a';a.group='party';b.group=mode==='stranger'?'other':'party'
   const r=go('a',1,'cast',m.id)
   assert.equal(r.hymn.at,w.clock+2600)
   a.x+=6
   if(mode==='duel')b.hostile=w.clock+10000
   b.hp=25;b.battle=w.clock;b.mana=15
   go('b',1100);go('a',1499)
   assert.equal(b.hp,25)
   go('a',1)
   assert.equal(b.hp,mode==='together'?25+Math.round(.2*cap(b.profile)):25)
   assert.ok(!a.hymn)
 }
})
test('Камертон сокращает ожидание заряженного приёма на три секунды',()=>{
 const run=mod=>{
   const {go,m,a,w}=setup()
   a.profile.tide.mods[a.profile.weapon]=mod
   a.x=m.x;a.z=35;m.frozen=w.clock+15000
   a.chain=strikesNeeded(a.profile);a.chainEnd=w.clock+7000;a.mana=30
   go('a',1,'special',m.id)
   return [a.cd.special-w.clock,a.mana]
 }
 const [old,mp]=run(1),[now,mana]=run(29)
 assert.equal(old-now,3000)
 assert.equal(mana,mp+9)
})
test('Четвёртый комплект хранится при возврате. Девять разных заданий открывают его бесплатно',async()=>{
 const db=localDB(),shop=new Map()
 let seq=0
 async function post(type,arg){
   const body={room:'abbey',session:'e'.repeat(12),key:'e'.repeat(32),seq:++seq,x:0,z:-16,wire:34,cmd:command(type,arg)}
   const res=await play(new Request('https://game.local/play',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)}),db,200000+seq*300,shop)
   assert.equal(res.status,200);return res.json()
 }
 assert.match((await post('saveSet',3)).message,/9 разных/)
 assert.equal((await post('simulateProduct',30)).sandbox.arsenal,true)
 assert.match((await post('saveSet',3)).message,/сохранён/)
 assert.equal((await post('simulateRefund',30)).sandbox.arsenal,false)
 const after=await post('wearSet',3)
 assert.match(after.message,/9 разных/)
 assert.ok(after.profile.sets[3])
 const {a,go}=setup()
 for(let i=0;i<8;i++){finishContract(a.profile,i);finishContract(a.profile,i)}
 assert.match(go('a',1,'saveSet',3).message,/9 разных/)
 finishContract(a.profile,162)
 assert.ok(earnedProducts(a.profile).has('field_armory'))
 assert.match(go('a',1,'saveSet',3).message,/сохранён/)
 assert.match(go('a',1,'wearSet',3).message,/Надет/)
})
test('Прямая упаковка сохраняет предупреждение для цели и не раскрывает историю ударов',()=>{
 const w=createRealm()
 for(const id of ['a','b'])simulate(w,id,origin,null,200000)
 for(const i of [0,5,303,307]){
   const m=w.mobs[i]
   Object.assign(m,{wind:212000,frozen:201000,focus:'a',next:210000,hits:{a:11234,privatePlayer:91},heal:213321,radius:i===307?44:4})
 }
 w.mobs[300].hp--
 for(const id of ['a','b']){
   const other=readRealm(saveRealm(w))
   const full=simulate(other,id,origin,null,200001)
   const frame=advanceFrame(w,id,origin,null,200001)
   assert.ok(!('mobs' in frame))
   const result=depths(frame,null,'rev',w.mobs)
   assert.deepEqual(result,depths(full,null,'rev'))
   assert.ok(!JSON.stringify(result).includes('privatePlayer'))
   const restored=unpack(JSON.parse(JSON.stringify(result)))
   assert.equal(restored.mobs[0].threatens,id==='a')
   assert.equal(restored.mobs[300].hp,w.mobs[300].hp)
   assert.equal(restored.mobs[307].radius,44)
 }
})
