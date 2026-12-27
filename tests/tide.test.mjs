import test from 'node:test'
import assert from 'node:assert/strict'
import {createRealm,simulate} from '../battle.mjs'
import {play} from '../server.mjs'
import {localDB} from '../localdb.mjs'
import {adInterval,recordFinish} from '../shared/store.mjs'
import {contracts,complete,stops,pendingDevice} from '../shared/tide.mjs'
import {npcs,foes,cap,level,power,threat,inside,classes} from '../shared/rules.mjs'
import {unpack} from '../shared/wire.mjs'

const start={a:0,v:0,j:0,x:0,z:-16,n:0,c:0}
let nonce=0
const command=(type,arg=0)=>({type,arg,nonce:(++nonce).toString(16).padStart(12,'0')})
function session(pass=false){
 const w=createRealm()
 let tm=200000
 const go=(ms=0,type,arg=0,pos={})=>{
   const a=w.players.h
   return simulate(w,'h',{...start,wire:37,anchor:a?.revive,x:a?.x??0,z:a?.z??-16,...pos,cmd:type?command(type,arg):undefined},null,tm+=ms,false,pass)
 }
 go()
 const a=w.players.h,p=a.profile
 const move=(x,z)=>{
   const n=Math.max(1,Math.ceil(Math.hypot(x-a.x,z-a.z)/2.5))
   for(let j=n;j>0;j--){
     const f=go(460,null,0,{x:a.x+(x-a.x)/j,z:a.z+(z-a.z)/j})
     assert.ok(!f.correct,'Не прошла проверка перемещения')
   }
 }
 return {go,w,a,p,move}
}
test('Побережье открывается с первого уровня. Защита от ложных наград и пропуска заданий',()=>{
 const {go,p}=session()
 assert.match(go(1,'contract').message,/Подойдите/)
 assert.match(go(1,'sail',5).message,/предыдущее/)
 assert.match(go(1,'sail',5,{pass:true,sandbox:{pass:true}}).message,/предыдущее/)
 go(1,'sail');go(1,'contract')
 assert.equal(p.tide.active,0)
 assert.match(go(1,'deliver').message,/Сначала/)
 assert.equal(p.tide.done,0)
 for(const loc of stops)assert.ok(inside(loc.x,loc.z))
 const skip=session(true)
 skip.go(1,'sail',5);skip.go(1,'contract',5)
 assert.equal(skip.p.tide.active,5)
 assert.equal(skip.p.tide.done,0);assert.equal(skip.p.xp,0)
 assert.equal(power(p),power(skip.p))
 assert.equal(cap(p),cap(skip.p))
})
// No changes to hero stats, enemy health, timers or resources. All actions
// below, including walking to a target, go through the normal simulation.
function run(pass,path,start){
 const {w,a,p,go,move}=session(pass),steps=[]
 go(50,'path',path)
 for(const [i,q] of contracts.entries()){
   if(i<start||i>=start+6)continue
   const n=npcs[q.npc]
   if(i>start){
     go(5900)
     for(const gear of contracts.slice(start,start+5).map(q=>q.item))if(p.bag.includes(gear))go(60,'equip',gear)
     if(p.tide.mods[p.weapon]===undefined&&p.ore>=2)go(60,'temper',0)
     go(60,'rank')
   }
   const sailing=go(1,'sail',i)
   assert.ok(Math.hypot(a.x-n.x,a.z-n.z)<4.4,'Переход '+i+' '+sailing.message)
   go(40,'contract',i)
   assert.equal(p.tide.active,i)
   let attacks=0
   for(const mob of w.mobs.filter(m=>m.kind===q.kind)){
     if(p.tide.count>=q.need)break
     move(mob.x,mob.z-2.28)
     for(let round=0;round<240&&mob.hp;round++){
       const t=w.clock
       const danger=w.mobs.find(o=>o.wind>t+170&&threat(o,a.x,a.z))
       if(danger&&!(a.cd.parry>t)&&!a.parry)go(160,'parry')
       else if(a.hp<cap(p)*.49&&!(a.cd.heal>t)&&p.potions)go(160,'heal')
       else if(a.cd.attack>t)go(160)
       else{
          const attack=a.mana>=30&&!(a.cd.cast>t)?'cast':a.cd.special>t?'attack':'special'
          go(160,attack,mob.id);attacks++
       }
       assert.ok(a.hp,'Поражение на этапе '+(i+1))
     }
     assert.equal(mob.hp,0,'Недостаточно урона на этапе '+(i+1))
   }
   assert.equal(p.tide.count,q.need,'Цели этапа '+(i+1))
   while(pendingDevice(p)){
     const device=pendingDevice(p)
     // A chain kill can finish the objective beside the first mechanism.
     if(Math.hypot(device.x-a.x,device.z-a.z)>2.65)assert.match(go(1,'device',i).message,/Сначала/)
     move(device.x,device.z-1)
     go(1,'device',i)
     assert.notEqual(pendingDevice(p),device)
   }
   const dest=stops[q.npc-7]
   move(dest.x,dest.z)
   const result=go(1,'deliver',i)
   assert.ok(complete(p,i),result.message)
   assert.ok(p.bag.includes(q.item))
   const xp=p.xp
   go(1,'deliver',i);assert.equal(p.xp,xp)
   steps.push([i,level(p.xp),p.xp,attacks])
 }
 if(start===42){
   // A first clear from level one earns enough for either recipe, with
   // neither a purchase nor a repeated objective.
   assert.ok(level(p.xp)>=20)
   assert.ok(p.cogs>=12)
   const recipe=68+path%2,prior=p.cogs
   go(5400,'assemble',recipe)
   assert.ok(p.bag.includes(recipe))
   assert.equal(p.cogs,prior-12)
   go(10,'equip',recipe)
   assert.equal(p.weapon,recipe)
 }
 if(start===48){
   assert.equal(p.tide.medals,63)
   assert.ok(level(p.xp)>=20)
   go(5400,'equip',75);assert.equal(p.weapon,75)
   go(1,'look',9);assert.equal(p.look,9)
 }else if(start===54){
   assert.equal(p.tide.medals,63*64)
   assert.ok(level(p.xp)>=21)
   go(5400,'equip',81);assert.equal(p.weapon,81)
   go(1,'prism');assert.equal(p.prism,true)
 }else if(start===60){
   assert.equal(p.tide.medals,63*4096)
   assert.ok(level(p.xp)>=21)
   go(5400,'equip',87);assert.equal(p.weapon,87)
   go(1,'ember');assert.equal(p.ember,true)
 }else if(start===66){
   assert.equal(p.tide.medals,63*262144)
   assert.ok(level(p.xp)>=21)
   go(5400,'equip',93);assert.equal(p.weapon,93)
   go(1,'lunar');assert.equal(p.lunar,true)
 }else if(start===72){
   assert.equal(p.tide.medals,63*16777216)
   assert.ok(level(p.xp)>=22)
   go(5400,'equip',99);assert.equal(p.weapon,99)
 }else if(start===78){
   assert.equal(p.tide.medals,63*2**30)
   assert.ok(level(p.xp)>=23)
   go(5400,'equip',105);assert.equal(p.weapon,105)
   go(1,'crimson');assert.equal(p.crimson,true)
 }else if(start===84){
   assert.equal(p.tide.medals,63*2**36)
   assert.ok(level(p.xp)>=24)
   go(5400,'equip',111);assert.equal(p.weapon,111)
   go(1,'sky');assert.equal(p.sky,true)
 }else if(start===90){
   assert.equal(p.tide.medals,63*2**42)
   assert.ok(level(p.xp)>=24)
   go(5400,'equip',117);assert.equal(p.weapon,117)
   go(1,'amber');assert.equal(p.amber,true)
 }else if(start===96){
   assert.equal(p.tide.seals,63)
   assert.ok(level(p.xp)>=24)
   go(5400,'equip',123);assert.equal(p.weapon,123)
   go(1,'lotus');assert.equal(p.lotus,true)
 }else if(start===102){
   assert.equal(p.tide.seals,63*64)
   assert.ok(level(p.xp)>=24)
   go(5400,'equip',129);assert.equal(p.weapon,129)
   go(1,'sunforge');assert.equal(p.sunforge,true)
 }else if(start===108){
   assert.equal(p.tide.seals,63*4096)
   assert.ok(level(p.xp)>=24)
   go(5400,'equip',135);assert.equal(p.weapon,135)
   go(1,'plume');assert.equal(p.plume,true)
 }else if(start===114){
   assert.equal(p.tide.seals,63*262144)
   assert.ok(level(p.xp)>=25)
   go(5400,'equip',141);assert.equal(p.weapon,141)
   go(1,'polar');assert.equal(p.polar,true)
 }else if(start===120){
   assert.equal(p.tide.seals,63*16777216)
   assert.ok(level(p.xp)>=26)
   go(5400,'equip',147);assert.equal(p.weapon,147)
   go(1,'dusk');assert.equal(p.dusk,true)
 }else if(start===126){
   assert.equal(p.tide.seals,63*2**30)
   assert.ok(level(p.xp)>=27)
   go(5400,'equip',153);assert.equal(p.weapon,153)
   go(1,'mist');assert.equal(p.mist,true)
 }else if(start===132){
   assert.equal(p.tide.seals,63*2**36)
   assert.ok(level(p.xp)>=28)
   go(5400,'equip',159);assert.equal(p.weapon,159)
   go(1,'zenith');assert.equal(p.zenith,true)
 }else if(start===138){
   assert.equal(p.tide.seals,63*2**42)
   assert.ok(level(p.xp)>=29)
   go(5400,'equip',165);assert.equal(p.weapon,165)
   go(1,'nacre');assert.equal(p.nacre,true)
 }else if(start===144){
   assert.equal(p.tide.wings,63)
   assert.ok(level(p.xp)>=30)
   go(5400,'equip',171);assert.equal(p.weapon,171)
   go(1,'cinder');assert.equal(p.cinder,true)
 }else if(start===150){
   assert.equal(p.tide.wings,63*64)
   assert.ok(level(p.xp)>=31)
   go(5400,'equip',177);assert.equal(p.weapon,177)
   go(1,'raven');assert.equal(p.raven,true)
 }else if(start===156){
   assert.equal(p.tide.wings,63*4096)
   assert.ok(level(p.xp)>=31)
   go(5400,'equip',183);assert.equal(p.weapon,183)
   go(1,'sakura');assert.equal(p.sakura,true)
 }else if(start===162){
   assert.equal(p.tide.wings,63*262144)
   assert.ok(level(p.xp)>=31)
   go(5400,'equip',189);assert.equal(p.weapon,189)
   go(1,'choral');assert.equal(p.choral,true)
 }else if(start===168){
   assert.equal(p.tide.wings,63*16777216)
   assert.ok(level(p.xp)>=31)
   go(5400,'equip',195);assert.equal(p.weapon,195)
   go(1,'fireflies');assert.equal(p.fireflies,true)
 }else if(start===174){
   assert.equal(p.tide.wings,63*2**30)
   assert.ok(level(p.xp)>=32)
   go(5400,'equip',201);assert.equal(p.weapon,201)
   go(1,'peacock');assert.equal(p.peacock,true)
 }else if(start===180){
   assert.equal(p.tide.wings,63*2**36)
   assert.ok(level(p.xp)>=32)
   go(5400,'equip',207);assert.equal(p.weapon,207)
   go(1,'comet');assert.equal(p.comet,true)
 }else assert.equal(p.tide.done,63*2**start)
 assert.equal(p.story,0);assert.equal(p.dawn.step,0)
 return steps
}
for(const start of [0,6,12,18,24,30,36,42,48,54,60,66,72,78,84,90,96,102,108,114,120,126,132,138,144,150,156,162,168,174,180])for(const [path,hero] of classes.entries())test((start===180?'Караван. ':start===174?'Витра. ':start===168?'Озеро. ':start===162?'Аббатство. ':start===156?'Сакура. ':start===150?'Осада. ':start===144?'Клятва. ':start===138?'Риф. ':start===132?'Солара. ':start===126?'Тёрн. ':start===120?'Аурекс. ':start===114?'Иргард. ':start===108?'Арвен. ':start===102?'Громар. ':start===96?'Сэйрин. ':start===90?'Эрдан. ':start===84?'Орион. ':start===78?'Собор. ':start===72?'Порт. ':start===66?'Селена. ':start===60?'Феникс. ':start===54?'Разлом. ':start===48?'Вальгард. ':start===42?'Башня. ':start===36?'Грот. ':start===30?'Верфь. ':start===24?'Роща. ':start===18?'Дракон. ':start===12?'Оазис. ':start?'Предел. ':'Берег. ')+hero.name+' проходит все шесть заданий с пропуском и без него',()=>{
 const free=run(false,path,start),withPass=run(true,path,start)
 assert.deepEqual(free.map(q=>q.slice(0,3)),withPass.map(q=>q.slice(0,3)))
})
test('Суммарное здоровье целей растёт от задания к заданию',()=>{
 for(let i=1;i<contracts.length;i++){
   if(i%6===0)continue
   const health=j=>foes[contracts[j].kind].hp*contracts[j].need
   assert.ok(health(i)>health(i-1))
 }
})
test('Каждое оружие хранит свою гравировку. Срабатывание одно за приём',()=>{
 const {w,go,p,a}=session()
 go(1,'path',5)
 assert.equal(p.weapon,21);assert.equal(p.ranks.length,66)
 const base=power(p)
 assert.match(go(1,'temper',0).message,/руды/)
 p.ore=12
 go(1,'temper',0);assert.equal(power(p),Math.round(base*1.12));assert.equal(p.ore,10)
 go(1,'temper',0);assert.equal(p.ore,10)
 go(1,'path',4);go(1,'temper',1)
 assert.equal(p.tide.mods[20],1);assert.equal(p.tide.mods[21],0)
 a.hp=35;a.regen=w.clock
 go(1,'special',w.mobs[1].id)
 assert.equal(a.hp,35+Math.ceil(cap(p)*.12))
 assert.match(go(20,'temper',2).message,/боя/)
 go(6000,'temper',2);a.mana=15
 go(1,'special',w.mobs[0].id);assert.equal(Math.floor(a.mana),35)
})
test('Тестовый магазин восстанавливает права локально. Обычный сервер их не выдаёт',async()=>{
 const db=localDB(),shop=new Map()
 let seq=0,last
 async function post(t,i=0,demo=shop,key='a'){
   const body={...start,x:last?.x??0,z:last?.z??-16,wire:7,session:'a'.repeat(12),seq:++seq,room:'ships',key:key.repeat(32),revision:last?.revision,anchor:last?.anchor,cmd:t?command(t,i):undefined,leave:t==='leave'}
   const result=await play(new Request('https://game.local/play',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)}),db,200000+seq*500,demo)
   assert.equal(result.status,200)
   if(body.leave){last=null;return}
   last=unpack(await result.json(),last)
   return last
 }
 assert.equal((await post('simulateProduct',1,null)).sandbox,undefined)
 assert.match((await post('sail',5,null)).message,/предыдущее/)
 await post('simulateProduct',1);await post('simulateProduct',0)
 assert.deepEqual(last.sandbox,{pass:true,noAds:true})
 assert.equal(last.mobs.length,338);assert.equal(last.moon.phase,0)
 assert.equal((await post('sail',5)).x,stops[2].x)
 await post('leave')
 assert.equal((await post(null)).sandbox.pass,true)
 await post('leave')
 assert.equal((await post(null,0,shop,'b')).sandbox.pass,false)
})
test('Рекламная пауза разрешена только после второго задания, вне боя и без других игроков',()=>{
 const {go,a}=session(),account={finished:0,nextAd:0}
 const f=go(10)
 assert.equal(recordFinish(f,a,account),false)
 assert.equal(recordFinish(f,a,account),true)
 assert.equal(recordFinish({...f,now:f.now+adInterval-1},a,account),false)
 f.now+=adInterval
 for(const extra of [{group:'party'},{duel:'a'},{invite:'b'},{ask:'c'},{moon:{phase:1}},{burn:f.now+50},{mobs:[{wind:f.now+30,ax:f.x+3,az:f.z,radius:2}]},{hp:0},{others:[{}]},{mobs:[{focus:f.id}]},{hostile:f.now+5}])
   assert.equal(recordFinish({...f,...extra},a,account),false)
 assert.equal(recordFinish(f,a,{...account,no_ads:true}),false)
 assert.equal(recordFinish(f,a,account),true)
})
test('Пауза приходит только один раз при сдаче второго контракта, покупка отключает показ',async()=>{
 for(const noAds of [false,true]){
   const db=localDB(),shop=new Map()
   let seq=0,now=200000,last
   const post=async(ms,type,arg=0)=>{
     const body={...start,x:last?.x??0,z:last?.z??-16,wire:7,session:'b'.repeat(12),seq:++seq,room:'pirates',key:'b'.repeat(32),revision:last?.revision,anchor:last?.anchor,after:last?.ordinal,cmd:type?command(type,arg):undefined}
     const result=await play(new Request('https://game.local/play',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)}),db,now+=ms,shop)
     assert.equal(result.status,200)
     last=unpack(await result.json(),last)
     return last
   }
   await post(1,'path',5)
   if(noAds)await post(1,'simulateProduct',0)
   await post(1,'sail')
   for(let round=0;round<2;round++){
     await post(6000,'contract')
     for(const i of [28,29]){
       for(let turn=0;turn<6&&last.mobs[i].hp;turn++)await post(880,'attack',last.mobs[i].id)
     }
     assert.equal(last.profile.tide.count,2)
     const f=await post(10400,'deliver')
     assert.equal(!!f.intermission,round===1&&!noAds)
     assert.equal((await post(1,'deliver')).intermission,undefined)
   }
   assert.equal(shop.get(last.id).finished,2)
 }
})
