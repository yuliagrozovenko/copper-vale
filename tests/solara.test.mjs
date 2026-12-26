import test from 'node:test'
import assert from 'node:assert/strict'
import {createRealm,simulate,saveRealm,readRealm} from '../battle.mjs'
import {cap,power,gleam,level,threat,standingOn,sealGuide} from '../shared/rules.mjs'
import {finishContract,strikesNeeded} from '../shared/tide.mjs'
import {beforeSolara,depths,unpack} from '../shared/wire.mjs'
import {localDB} from '../localdb.mjs'
import {play} from '../server.mjs'
import {earnedProducts} from '../shared/store.mjs'

const origin={x:0,z:-16,c:0,n:0,j:0,a:0,v:0,wire:29}
let nonce=0
const command=(type,arg)=>({type,arg,nonce:(++nonce).toString(16).padStart(12,'0')})
function setup(){
 const w=createRealm()
 const go=(id,ms=1,type,arg=0)=>{
   const p=w.players[id],cmd=type?command(type,arg):undefined
   return simulate(w,id,{...origin,x:p?.x??0,z:p?.z??-16,anchor:p?.revive,cmd},null,(w.clock||200000)+ms)
 }
 go('a');go('b')
 return {go,w,a:w.players.a,b:w.players.b,m:w.mobs[257]}
}


test('Версия 2.9 не получает предметы Солары, в 3.0 видны булава и астролябия',()=>{
 const {go}=setup()
 go('a',1,'path',48);go('a',1,'saveSet',0)
 go('b',1,'path',49)
 go('a',1,'sail',132)
 const frame=go('a',1,'contract',132),old=beforeSolara(frame)
 assert.equal(old.profile.tide.active,-1)
 assert.deepEqual(old.profile.sets,{})
 assert.ok(old.profile.bag.every(i=>i<154))
 assert.equal(old.others[0].path,0)
 assert.equal(old.mobs.length,248)
 const decoded=unpack(JSON.parse(JSON.stringify(depths(frame,null,'rev'))))
 assert.equal(decoded.others[0].weapon,155)
 assert.equal(decoded.mobs.length,258)
 assert.equal(decoded.profile.sets[0].weapon,154)
})
test('Публичный сервер отклоняет тестовую покупку, в песочнице возврат снимает Кольца зенита',async()=>{
 const db=localDB(),shop=new Map()
 let seq=0
 async function post(type,arg,sandbox){
   const body={room:'forest',session:'c'.repeat(12),key:'c'.repeat(32),seq:++seq,x:0,z:-16,wire:29,zenith:true,cmd:command(type,arg)}
   const res=await play(new Request('https://game.local/play',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)}),db,200000+seq*240,sandbox)
   assert.equal(res.status,200)
   return res.json()
 }
 const initial=await post('simulateProduct',22)
 assert.equal(initial.sandbox,undefined)
 assert.equal((await post('zenith',0)).profile.zenith||false,false)
 const demo=(await post('simulateProduct',22,shop)).sandbox
 assert.ok(demo.zenith)
 assert.equal(demo.breakStatus,'intro')
 assert.equal(demo.finished,0)
 assert.equal((await post('simulateProduct',0,shop)).sandbox.breakStatus,'off')
 const dressed=await post('zenith',0,shop)
 assert.equal(dressed.profile.zenith,true)
 assert.equal(power(initial.profile),power(dressed.profile))
 const refund=await post('simulateRefund',22,shop)
 assert.equal(refund.profile.zenith||false,false)
 assert.equal(refund.sandbox.noAds,true)
 assert.deepEqual(refund.sandbox.history[0],{index:22,refund:true})
 assert.equal((await post('zenith',0,shop)).profile.zenith||false,false)
})
test('Эффект «Кольца зенита» выдаётся навсегда за финал и не увеличивает силу',()=>{
 const {go,a,w}=setup()
 finishContract(a.profile,137)
 const strength=power(a.profile)
 go('a',1,'zenith')
 const hero=readRealm(saveRealm(w)).players.a.profile
 assert.equal(gleam(hero),21)
 assert.equal(power(hero),strength)
 assert.ok(earnedProducts(hero).has('solar_rings'))
 assert.equal(level(1939799),124)
 assert.equal(level(1939800),125)
})
test('Затмение учитывает занятые печати, одиночный игрок защищён, два игрока на одной печати не удваивают время',()=>{
 for(const [x,other,window] of [[154,154,0],[149,154,5],[149,149,5],[149,159,9]]){
   const {go,m,a,b,w}=setup()
   for(const p of [a,b]){p.x=154;p.z=35;p.profile.xp=200000;p.hp=cap(p.profile)}
   m.focus='a';m.next=w.clock
   go('a')
   assert.equal(m.radius,34)
   assert.equal(m.wind-w.clock,4200)
   assert.equal(threat(m,154,23),false)
   assert.equal(threat(m,151.3,34),false)
   assert.equal(threat(m,151.31,34),true)
   const hp=a.hp
   a.x=x;a.z=34;b.x=other;b.z=34
   while(m.wind>w.clock+200){go('b',99);go('a',100)}
   a.mana=15
   go('a',201)
   assert.equal(a.hp===hp,!!window)
   assert.equal(b.hp===hp,other!==154)
   assert.equal(!!m.open,!!window)
   if(window){
     assert.ok(a.mana>=35)
     assert.equal(m.open-w.clock,window*1000)
     assert.equal(m.next,m.open)
     assert.equal(readRealm(saveRealm(w)).mobs[257].open,m.open)
   }
 }
})
test('Второе затмение смещает безопасные места с востока и запада на север и юг',()=>{
 const {go,m,a,w}=setup()
 a.x=154;a.z=35;m.cycle=2;m.focus='a';m.next=w.clock;go('a')
 assert.equal(m.radius,35)
 assert.equal(standingOn(m,154,29.5),0)
 assert.equal(standingOn(m,154,39),1)
 assert.equal(threat(m,149,34),true)
})
test('Обет блокирует один удар чудовища и полностью заряжает булаву',()=>{
 const {go,m,a,w}=setup()
 go('a',1,'path',48)
 a.x=m.x;a.z=m.z-2;m.next=w.clock+6000
 a.cd.special=w.clock+9000
 const frame=go('a',1,'cast',m.id),hp=a.hp
 assert.equal(frame.vow,w.clock+6000)
 for(let i=0;i<2;i++){
   m.focus='a';m.ax=a.x;m.az=a.z;m.wind=w.clock+100;m.radius=4
   go('a',121)
   assert.equal(a.hp===hp,i===0)
   if(!i){assert.equal(a.chain,strikesNeeded(a.profile));assert.equal(a.cd.special,w.clock)}
   assert.ok(!a.vow)
 }
})
test('Парад планет даёт союзникам в пределах 13 м ускорение или ману',()=>{
 for(const [party,d,cd] of [[true,13,8000],[true,12,0],[true,13.1,8000],[false,8,8000]]){
   const {go,m,w,a,b}=setup()
   go('a',1,'path',49)
   a.x=m.x;a.z=m.z-2;m.next=w.clock+10000
   b.x=a.x+d;b.z=a.z;b.battle=w.clock;b.mana=40
   const until=b.cd.special=w.clock+cd
   if(party){a.group=b.group='team';a.leader=b.leader='a'}
   go('a',1,'cast',m.id)
   const bonus=party&&d<=13
   assert.equal(b.cd.special,until-(cd&&bonus?5000:0))
   assert.equal(Math.floor(b.mana),bonus&&!cd?60:40)
 }
})
test('Золотой час требует заряженный удар и восстанавливает зелье и ману',()=>{
 for(const charged of [true,false]){
   const {go,m,w,a}=setup()
   const p=a.profile
   a.x=m.x;a.z=m.z-2;m.next=w.clock+6000
   p.tide.mods[p.weapon]=24
   const until=a.cd.heal=w.clock+9000
   a.mana=40;a.chain=charged?strikesNeeded(p):0;a.chainEnd=w.clock+1000
   go('a',1,'special',m.id)
   assert.equal(a.cd.heal,until-(charged?5000:0))
   assert.equal(Math.floor(a.mana),charged?52:40)
 }
})
test('Базар проверяет продавца, баланс, дистанцию и время боя',()=>{
 const {a,w,go}=setup()
 const p=a.profile,{potions,ore}=p
 p.coins=58
 go('a',1,'bazaar',0);assert.equal(p.coins,58)
 a.x=154;a.z=11
 go('a',1,'bazaar',1);assert.equal(p.coins,58)
 go('a',1,'bazaar',0);assert.equal(p.potions,potions+2)
 a.x=144.55;a.z=22.64;a.battle=w.clock
 go('a',1,'bazaar',1);assert.equal(p.coins,42)
 a.battle=0
 go('a',1,'bazaar',1);assert.equal(p.ore,ore+4)
 go('a',1,'bazaar',1);assert.equal(p.ore,ore+4)
 assert.equal(p.coins,0)
})
test('В PvP обет даёт только защиту, а навигация ускоряет только своё оружие',()=>{
 for(const path of [48,49]){
   const {go,a,b,w}=setup()
   go('a',1,'path',path)
   b.profile.xp=200000;b.hp=cap(b.profile)
   const until=a.cd.special=b.cd.special=w.clock+8000
   go('a',1,'pvpCast','b')
   assert.ok(b.hp<cap(b.profile))
   assert.ok(!a.vow)
   if(path===48)assert.equal(a.guard,w.clock+2000)
   assert.equal(a.cd.special,until-(path===49?2000:0))
   assert.equal(b.cd.special,until)
 }
})
test('Разреженная запись лагерей восстанавливает и старый массив, и новые события на краю карты',()=>{
 const w=createRealm()
 const legacy=JSON.stringify({...w,mobs:w.mobs.map(()=>null)})
 assert.deepEqual(readRealm(legacy),w)
 w.mobs[253].x+=.14
 w.mobs[257].hits.a=425
 w.mobs[257].open=63200
 const data=saveRealm(w),stored=JSON.parse(data)
 assert.ok(!Array.isArray(stored.mobs))
 assert.equal(stored.mobs.length,258)
 assert.ok(data.length<legacy.length*.45)
 assert.deepEqual(readRealm(data),w)
 for(const m of w.mobs)m.hp--
 assert.deepEqual(readRealm(saveRealm(w)),w)
})
test('Переход через индекс 255 не обрывает связь после переноса на базар',()=>{
 const {go}=setup()
 const first=go('a',1,'sail',132)
 const last=unpack(JSON.parse(JSON.stringify(depths(first,null,'r'))))
 const step=go('a',180,'contract',132)
 const packed=JSON.parse(JSON.stringify(depths(step,null,'s')))
 assert.ok(packed.mobs.some(row=>Array.isArray(row)&&row[0]===256&&row.length===3))
 const next=unpack(packed,last)
 assert.equal(next.profile.tide.active,132)
 for(const i of [0,255,256,257]){
   const m=step.mobs[i],q=next.mobs[i]
   assert.equal(q.id,m.id)
   if(i)assert.ok(Math.hypot(m.x-q.x,m.z-q.z)<.008)
 }
})
test('Подсказка ведёт на свободную печать, если есть время, и не уводит из укрытия',()=>{
 const m={kind:149,radius:34,wind:3400},peer={x:149,z:34,hp:1,shelter:0,age:30}
 const pick=(x,t=1000,p=peer,slow=false)=>sealGuide(m,x,34,[p],t,100,slow)
 assert.equal(pick(153),1)
 assert.equal(pick(153,2600),0)
 assert.equal(pick(153,1000,peer,true),1)
 assert.equal(pick(152.8,1000,peer,true),0)
 for(const mod of [{age:3200},{hp:0},{duel:'x'},{shelter:5000}])assert.equal(pick(153,1000,{...peer,...mod}),0)
 assert.equal(pick(149),'safe')
 assert.equal(pick(159),'pair')
})
