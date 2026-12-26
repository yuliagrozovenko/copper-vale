import test from 'node:test'
import assert from 'node:assert/strict'
import {createRealm,simulate,saveRealm,readRealm} from '../battle.mjs'
import {cap,power,gleam,level,threat,irisGap,irisRadius} from '../shared/rules.mjs'
import {finishContract,strikesNeeded} from '../shared/tide.mjs'
import {beforeIris,depths,unpack} from '../shared/wire.mjs'
import {localDB} from '../localdb.mjs'
import {play} from '../server.mjs'
import {earnedProducts,recordFinish,breakWindow,breakStatus} from '../shared/store.mjs'

const origin={x:0,z:-16,c:0,n:0,j:0,a:0,v:0,wire:36}
let nonce=0
const command=(type,arg)=>({type,arg,nonce:(++nonce).toString(16).padStart(12,'0')})
function setup(){
 const w=createRealm()
 const go=(id,ms=1,type,arg=0)=>{
   const p=w.players[id],cmd=type?command(type,arg):undefined
   return simulate(w,id,{...origin,x:p?.x??0,z:p?.z??-16,anchor:p?.revive,cmd},null,(w.clock||200000)+ms)
 }
 go('a');go('b')
 return {go,w,a:w.players.a,b:w.players.b,m:w.mobs[327]}
}


test('Версия 3.6 не получает предметы Витры, в 3.7 видны эсток и лютня',()=>{
 const {go}=setup()
 go('a',1,'path',62);go('a',1,'saveSet',0)
 go('b',1,'path',63)
 go('a',1,'sail',174)
 const frame=go('a',1,'contract',174),old=beforeIris(frame)
 assert.equal(old.profile.tide.active,-1)
 assert.deepEqual(old.profile.sets,{})
 assert.ok(old.profile.bag.every(i=>i<196))
 assert.equal(old.others[0].path,0)
 assert.equal(old.mobs.length,318)
 const decoded=unpack(JSON.parse(JSON.stringify(depths(frame,null,'rev'))))
 assert.equal(decoded.others[0].weapon,197)
 assert.equal(decoded.mobs.length,328)
 assert.equal(decoded.profile.sets[0].weapon,196)
})
test('Публичный сервер отклоняет тестовую покупку, в песочнице возврат снимает свечение',async()=>{
 const db=localDB(),shop=new Map()
 let seq=0
 async function post(type,arg,sandbox){
   const body={room:'forest',session:'c'.repeat(12),key:'c'.repeat(32),seq:++seq,x:0,z:-16,wire:36,peacock:true,cmd:command(type,arg)}
   const res=await play(new Request('https://game.local/play',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)}),db,200000+seq*240,sandbox)
   assert.equal(res.status,200)
   return res.json()
 }
 const initial=await post('simulateProduct',32)
 assert.equal(initial.sandbox,undefined)
 assert.equal((await post('peacock',0)).profile.peacock||false,false)
 const demo=(await post('simulateProduct',32,shop)).sandbox
 assert.ok(demo.peacock)
 assert.equal(demo.breakStatus,'intro')
 assert.equal(demo.finished,0)
 assert.equal((await post('simulateProduct',0,shop)).sandbox.breakStatus,'off')
 const dressed=await post('peacock',0,shop)
 assert.equal(dressed.profile.peacock,true)
 assert.equal(power(initial.profile),power(dressed.profile))
 const refund=await post('simulateRefund',32,shop)
 assert.equal(unpack(refund).message,'')
 assert.equal(refund.profile.peacock||false,false)
 assert.equal(refund.sandbox.noAds,true)
 assert.deepEqual(refund.sandbox.history[0],{index:32,refund:true})
 assert.equal((await post('peacock',0,shop)).profile.peacock||false,false)
})
test('Тестовый возврат не попадает в бой, повтор не меняет историю и новая покупка доступна',async()=>{
 const db=localDB(),shop=new Map()
 let seq=0
 async function post(cmd){
   const body={room:'forest',session:'d'.repeat(12),key:'d'.repeat(32),seq:++seq,...origin,cmd}
   const res=await play(new Request('https://game.local/play',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)}),db,200000+seq*240,shop)
   assert.equal(res.status,200)
   return unpack(await res.json())
 }
 const buy=()=>command('simulateProduct',0)
 const bought=await post(buy())
 assert.equal(bought.message,'')
 assert.equal(bought.sandbox.noAds,true)
 const refund=command('simulateRefund',0)
 for(let attempt=0;attempt<2;attempt++){
   const frame=await post(refund)
   assert.equal(frame.message,'')
   assert.equal(frame.sandbox.noAds,false)
   assert.deepEqual(frame.sandbox.history,[{index:0,refund:true},{index:0,refund:false}])
 }
 const again=await post(buy())
 assert.equal(again.message,'')
 assert.equal(again.sandbox.noAds,true)
 assert.deepEqual(again.sandbox.history.map(e=>e.refund),[false,true,false])
 assert.equal((await post(command('unknownAction',0))).message,'Недоступное действие')
})
test('Эффект «Перо Вейра» выдаётся навсегда за финал и не увеличивает силу',()=>{
 const {go,a,w}=setup()
 finishContract(a.profile,179)
 const strength=power(a.profile)
 go('a',1,'peacock')
 const hero=readRealm(saveRealm(w)).players.a.profile
 assert.equal(gleam(hero),28)
 assert.equal(power(hero),strength)
 assert.ok(earnedProducts(hero).has('aria'))
 assert.equal(level(3315299),159)
 assert.equal(level(3315300),160)
})
test('Боевые приёмы PvP не дают смену стойки или лечение',()=>{
 for(const path of [62,63]){
   const {go,a,b,w}=setup()
   go('a',1,'path',path)
   b.profile.xp=200000;b.hp=cap(b.profile);a.hp=45;a.battle=w.clock
   go('a',1,'pvpCast','b')
   assert.ok(b.hp<cap(b.profile))
   assert.ok(!a.stance&&!a.tempo)
 }
})
test('Вейр чередует кольца, обе границы безопасны, проверка идёт в момент удара',()=>{
 for(const cycle of [0,2])for(const offset of [-1.51,-1.5,0,1.5,1.51]){
   const {go,m,a,b,w}=setup()
   for(const p of [a,b]){p.x=-298;p.z=35;p.profile.xp=200000;p.hp=cap(p.profile)}
   m.focus='a';m.next=w.clock;m.cycle=cycle
   go('a')
   assert.equal(m.radius,cycle?49:48)
   assert.equal(m.facets,2)
   assert.equal(m.wind-w.clock,4690)
   assert.ok(!threat(m,-298,22))
   a.z=37-irisRadius(m)-offset
   assert.ok(Math.abs(irisGap(m,a.x,a.z)-offset)<1e-5)
   assert.equal(threat(m,a.x,a.z),Math.abs(offset)>1.5)
   const hp=a.hp
   while(m.wind>w.clock+200){go('b',99);go('a',100)}
   go('a',201)
   assert.equal(a.hp<hp,Math.abs(offset)>1.5)
   assert.ok(b.hp<hp)
 }
})
test('Связка работает в одиночку и в паре. Два обычных удара не заменяют умение',()=>{
 for(const other of ['a','b'])for(const finish of ['special','cast']){
   const {go,m,a,b,w}=setup()
   for(const p of [a,b]){p.x=-298;p.z=35}
   m.focus='a';m.next=w.clock
   go('a')
   go('a',1,'attack',m.id)
   assert.equal(m.facets,1)
   const snap=go('b',1,'attack',m.id)
   assert.equal(m.facets,1)
   assert.equal(unpack(JSON.parse(JSON.stringify(depths(snap,null,'duet')))).mobs[327].facets,1)
   go(other,1100,finish,m.id)
   assert.equal(m.wind,0)
   assert.equal(m.open,w.clock+3300)
   assert.equal(m.next,m.open)
 }
})
test('Дуэлянтка чередует удары по одной цели. Первый приём не завершает связку',()=>{
 for(const reverse of [true,false]){
   const {go,m,a,w}=setup()
   go('a',1,'path',62)
   a.x=m.x;a.z=35;m.frozen=w.clock+15000
   go('a',1,'cast',m.id)
   go('a',1000,reverse?'special':'attack',m.id)
   assert.equal(a.stance.first,reverse)
   a.mana=14
   go('a',1000,reverse?'attack':'special',m.id)
   assert.ok(!a.stance)
   assert.ok(a.mana>=30)
   assert.equal(w.events.filter(e=>e.type==='lunge').length,1)
 }
})
test('Крещендо засчитывает обычные попадания и лечит только ближний отряд',()=>{
 for(const ally of ['solo','party','far','hostile']){
   const {go,m,a,b,w}=setup()
   go('a',1,'path',63)
   for(const p of [a,b]){
     p.hp=35;p.x=m.x;p.z=35;p.battle=w.clock
     if(ally!=='solo'){p.group='music';p.leader=a.id;p.shelter=0}
   }
   if(ally==='far')b.x+=8.05
   if(ally==='hostile')b.hostile=w.clock+11000
   m.frozen=w.clock+15000
   go('a',1,'cast',m.id)
   go('a',1000,'special',m.id)
   assert.equal(a.tempo.n,3)
   for(let j=0;j<3;j++){go('b',1);go('a',1000,'attack',m.id)}
   assert.ok(!a.tempo)
   assert.equal(a.hp,35+Math.round(.14*cap(a.profile)))
   assert.equal(b.hp,35+(ally==='party'?Math.round(.14*cap(b.profile)):0))
 }
})
test('Синкопа сокращает только более долгое ожидание между зельем и блоком',()=>{
 for(const key of ['heal','parry']){
   const {go,m,a,w}=setup()
   a.profile.tide.mods[a.profile.weapon]=31
   a.x=m.x;a.z=35;m.frozen=w.clock+15000
   a.chain=strikesNeeded(a.profile);a.chainEnd=w.clock+7000
   const other=key==='heal'?'parry':'heal',now=w.clock
   a.cd[key]=now+9000;a.cd[other]=now+5000
   go('a',1,'special',m.id)
   assert.equal(a.cd[key],now+3000)
   assert.equal(a.cd[other],now+5000)
 }
})
test('Скрытая пауза не расходует суточный лимит и не переносится на следующий сеанс',()=>{
 const {go,a,w}=setup()
 delete w.players.b
 const f=go('a',11000),account={finished:1,nextAd:0}
 const start=f.now
 assert.equal(recordFinish(f,a,account,true),false)
 assert.equal(account.finished,2)
 assert.equal(breakStatus(f,a,account),'ready')
 assert.equal(breakWindow(start,account).breakCount,0)
 for(let i=0;i<3;i++){assert.equal(recordFinish(f,a,account),true);f.now+=600000}
 assert.deepEqual(breakWindow(f.now,account),{breakCount:3,nextAd:start+86400000})
 f.now=start+86400000
 assert.equal(breakStatus(f,a,account),'ready')
 assert.equal(breakWindow(f.now,account).breakCount,2)
})
