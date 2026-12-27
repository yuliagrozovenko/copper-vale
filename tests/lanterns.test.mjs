import test from 'node:test'
import assert from 'node:assert/strict'
import {createRealm,simulate} from '../battle.mjs'
import {lanterns,allLights,lanternMask,bridgeLight,lightCount,bridgePrize} from '../shared/lanterns.mjs'
import {play} from '../server.mjs'
import {unpack} from '../shared/wire.mjs'
import {localDB} from '../localdb.mjs'

const pose={x:0,z:-16,j:0,v:0,a:0,c:0,n:0}
const pad=i=>({x:lanterns[i].pad,z:lanterns[i].z})
test('Шесть огней имеют разные места, радиус и биты не пересекаются',()=>{
 assert.equal(lanterns.length,6)
 assert.equal(new Set(lanterns.map(l=>l.name)).size,6)
 for(const value of [-1,64,5.1,'1',NaN,null,undefined])assert.equal(lanternMask({lanterns:value}),0)
 for(let mask=0;mask<=allLights;mask++){
   assert.equal(lightCount(mask),mask.toString(2).split('1').length-1)
   for(const {pad,z,index} of lanterns){
     assert.equal(bridgeLight(pad,z,mask),mask&(1<<index)?-1:index)
     assert.equal(bridgeLight(0,z,mask),-1)
     assert.equal(bridgeLight(pad,z+1.06,mask),-1)
   }
 }
})
test('Нельзя зажечь огонь в прыжке, при коррекции позиции, во время дуэли или чужим событием',()=>{
 const w=createRealm()
 const go=(id,ms,patch={})=>simulate(w,id,{...pose,...patch},undefined,100000+ms)
 go('hero',0)
 go('guest',0)
 const wrong=go('hero',20,{...pad(0),lanterns:63,cmd:{type:'lantern',arg:0,nonce:'112233445566'}})
 assert.equal(wrong.correct,true)
 assert.equal(lanternMask(wrong.profile),0)
 const jump=go('hero',1540,{...pad(0),j:.7})
 assert.equal(jump.correct,false)
 assert.equal(lanternMask(jump.profile),0)
 w.players.hero.duel='guest';w.players.guest.duel='hero'
 w.players.hero.limit=w.players.guest.limit=165000
 assert.equal(lanternMask(go('hero',1600,pad(0)).profile),0)
 w.players.hero.duel=w.players.guest.duel=''
 w.players.hero.profile.forge[0]=4
 const first=go('hero',1650,pad(0))
 assert.equal(lanternMask(first.profile),1)
 const seen=go('guest',1670)
 assert.equal(lanternMask(seen.profile),0)
 const signal=seen.events.find(q=>q.type==='lantern')
 assert.equal(signal.source,'hero');assert.equal(signal.index,0);assert.equal(signal.forge,4)
 assert.equal(signal.points,1)
})
test('Награда один раз за шесть огней в произвольном порядке, сохранение и смена сессии',async()=>{
 const db=localDB(),key='b'.repeat(32)
 let tm=100000,seq=0,session='a'.repeat(12),last
 async function go(patch={},ms=1700){
   const body={...pose,room:'bridge',key,session,seq:++seq,wire:37,after:last?.ordinal||0,revision:last?.revision||0,...patch}
   const r=await play(new Request('https://game.local/play',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)}),db,tm+=ms)
   assert.equal(r.status,200)
   const frame=await r.json()
   if(!patch.leave)last=unpack(frame,last)
   return last
 }
 const start=await go(),order=[1,0,3,2,4,5]
 let mask=0
 for(const i of order){
   const f=await go(pad(i))
   mask|=1<<i
   assert.equal(lanternMask(f.profile),mask)
   const event=f.events.filter(e=>e.type==='lantern')
   assert.equal(event.length,1)
   assert.equal(event[0].points,lightCount(mask))
   const again=await go(pad(i),230)
   assert.ok(!again.events.some(e=>e.type==='lantern'))
   assert.equal(again.profile.coins,start.profile.coins+(mask===63?bridgePrize.coins:0))
   assert.equal(again.profile.ore,start.profile.ore+(mask===63?bridgePrize.ore:0))
 }
 await go({leave:true})
 seq=0;session='c'.repeat(12);last=undefined
 assert.equal(lanternMask((await go()).profile),allLights)
 const replay=await go(pad(1))
 assert.equal(replay.profile.coins,start.profile.coins+30)
 assert.equal(replay.profile.ore,start.profile.ore+2)
 assert.equal(replay.profile.xp,start.profile.xp)
})
