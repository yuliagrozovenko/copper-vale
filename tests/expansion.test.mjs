import test from 'node:test'
import assert from 'node:assert/strict'
import {play} from '../server.mjs'
import {localDB} from '../localdb.mjs'
import {simulate,createRealm} from '../battle.mjs'
import {npcs,classes} from '../shared/rules.mjs'
const packet={x:0,z:-16,c:1,n:1,a:0,v:0,j:0}
function setup(){
 const db=localDB()
 let nonce=0
 return async(key,member,type,arg=0,extra={})=>{
   const headers={'content-type':'application/json'}
   if(member)headers['oai-authenticated-user-id']=member
   const cmd=type?{type,arg,nonce:(++nonce).toString().padStart(10,'0')}:undefined
   return (await play(new Request('https://game/play',{method:'POST',headers,body:JSON.stringify({...packet,key:key.repeat(32),room:'start',cmd,...extra})}),db)).json()
 }
}
test('Профиль переносится только при первом входе. Устройство не может прервать чужую сессию',async()=>{
 const call=setup()
 await call('a','','buy',-1)
 const first=await call('a','martin')
 assert.equal(first.profile.coins,8)
 assert.equal(first.member,true)
 assert.equal((await call('b','martin')).busy,true)
 await call('a','martin',null,0,{leave:true})
 const second=await call('b','martin')
 assert.equal(first.id,second.id)
 assert.equal(second.profile.potions,4)
 assert.equal((await call('a','')).profile.potions,3)
 assert.equal((await call('c','mira')).profile.potions,3)
})
test('Группа, групповой чат, конкурентная продажа и согласование цен',async()=>{
 const call=setup()
 const a=await call('a'),b=await call('b');await call('c')
 await call('a','','party',b.id)
 assert.ok((await call('b','','join',a.id)).group)
 await call('b','','groupchat','Встречаемся на мосту')
 assert.equal((await call('a')).chat[0].text,'Встречаемся на мосту')
 assert.deepEqual((await call('c')).chat,[])
 const sale=await call('a','','offer',1)
 const offer=a.id+':'+sale.sale.at
 const replies=await Promise.all(['b','c'].map(k=>call(k,'','trade',offer)))
 assert.equal(replies[0].profile.potions+replies[1].profile.potions,7)
 assert.equal((await call('a')).profile.coins,28)
 assert.equal((await call('a')).profile.potions,2)
})
test('Поручение у NPC, мирный выбор профессии, классовое умение и расход маны',()=>{
 const w=createRealm()
 let tm=40000
 const go=(type,arg,pos={})=>simulate(w,'a',{...packet,...pos,cmd:{type,arg,nonce:String(tm+=700)}},null,tm)
 assert.equal(go('take',0).profile.accepted,true)
 for(let i=0;i<4;i++)assert.equal(go('path',i).profile.weapon,classes[i].weapon)
 go('path',2)
 const f=go('cast','m0')
 assert.equal(f.mana,70)
 assert.ok(f.mobs[0].frozen)
 assert.ok(go('cast','m0').message)
 assert.equal(go('turnin',0).profile.story,0)
})
test('Шесть заданий выдаются и сдаются нужным персонажам, перенос в следующую главу',()=>{
 const w=createRealm()
 let tm=40000,serial=0
 const go=(type,arg,pos={},ms=950)=>simulate(w,'hero',{...packet,...pos,cmd:type?{type,arg,nonce:String(++serial)}:undefined},null,tm+=ms)
 go('path',1)
 const hero=w.players.hero
 const stay=(type,arg,ms)=>go(type,arg,{x:hero.x,z:hero.z},ms)
 function travel(x,z){
   while(Math.hypot(x-hero.x,z-hero.z)>.01){
    const t=Math.min(1,9/Math.hypot(x-hero.x,z-hero.z))
    const result=go('','',{x:hero.x+(x-hero.x)*t,z:hero.z+(z-hero.z)*t},2300)
    assert.equal(result.correct,false)
    assert.ok(hero.hp>0)
   }
 }
 const visit=i=>travel(npcs[i].x,npcs[i].z)
 function kill(index){
   const mob=w.mobs[index]
   travel(mob.x+1,mob.z)
   for(let j=0;j<20&&mob.hp>0;j++){
     stay(j%6?'attack':'special',mob.id,880)
     if(hero.hp<95)stay('heal',0,30)
   }
   assert.equal(mob.hp,0)
 }
 visit(0);stay('take',0);kill(0);kill(1);visit(0)
 for(let i=0;i<6;i++){
   if(i)assert.equal(stay('take',i).profile.accepted,true)
   if(i===1){assert.equal(stay('turnin',i).profile.story,1);visit(1)}
   if(i===2){travel(0,-19);visit(2)}
   if(i===3){kill(9);kill(10);kill(11);visit(2)}
   if(i===4){kill(13);kill(14);visit(3)}
   if(i===5){
     stay('buy',5);stay('buy',9);stay('buy',11)
     travel(-60,-19);kill(16);kill(17);kill(18)
     travel(-60,-19);visit(3)
   }
   const done=stay('turnin',i);assert.equal(done.profile.story,i+1,done.message)
 }
 assert.ok(hero.profile.bag.some(i=>i===18||i===19))
})
test('Мир версии 0.2 сохраняет инвентарь, расширяет карту и выдаёт новые навыки',()=>{
 const w=createRealm()
 const first=simulate(w,'guest',packet,null,50000)
 const p=first.profile
 p.xp=1090;p.quest=4;p.bag.push(2,5);p.weapon=5;p.gems.push(0,2,4)
 for(const key of ['path','story','count','accepted','ranks','loot'])delete p[key]
 w.mobs=w.mobs.slice(0,9);delete w.chat
 const old=JSON.parse(JSON.stringify(w))
 const migrated=simulate(old,'guest',packet,null,51000)
 assert.equal(migrated.mobs.length,118)
 assert.equal(migrated.profile.xp,1090)
 assert.equal(migrated.profile.story,0)
 assert.equal(migrated.profile.weapon,5)
 assert.deepEqual(migrated.profile.gems,[0,2,4])
 assert.equal(migrated.profile.quest,4)
})
test('Волк преследует героя, даже если герой не атаковал первым',()=>{
 const world=createRealm()
 simulate(world,'guest',packet,null,60000)
 const q={...packet,x:-30.3,z:-18}
 simulate(world,'guest',q,null,64000)
 const trace=simulate(world,'guest',q,null,64400)
 assert.equal(trace.mobs[9].focus,'guest')
 for(let i=1;i<=7;i++)simulate(world,'guest',q,null,64400+i*500)
 assert.ok(world.players.guest.hp<105)
})
