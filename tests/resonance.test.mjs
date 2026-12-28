import test from 'node:test'
import assert from 'node:assert/strict'
import {createRealm,simulate} from '../battle.mjs'
import {cap} from '../shared/rules.mjs'

test('Эффект берёт оружие и закалку из экипировки для каждого удара PvE и PvP',()=>{
 for(const duel of [true,false])for(const action of ['cast','special','attack'])for(const forge of [0,4,8]){
   const w=createRealm()
   const origin={x:0,z:-16,c:0,n:0,j:0,a:0,v:0,wire:37}
   for(const id of ['a','b'])simulate(w,id,origin,null,200000)
   const {a,b}=w.players,m=w.mobs[337]
   a.profile.path=64
   a.profile.comet=true
   if(forge)a.profile.forge[0]=forge
   if(duel){b.profile.xp=200000;b.hp=cap(b.profile)}
   else {a.x=m.x;a.z=35;m.frozen=215000}
   const type=duel?'pvp'+action[0].toUpperCase()+action.slice(1):action
   const cmd={type,arg:duel?'b':m.id,nonce:'000000000001',forge:90,weapon:207}
   const frame=simulate(w,'a',{...origin,x:a.x,z:a.z,anchor:a.revive,cmd},null,200001)
   const strike=frame.events.find(e=>e.type===(action==='cast'?'cast':'swing'))
   assert.ok(strike,type)
   assert.equal(strike.forge,forge)
   assert.equal(strike.weapon,0)
   if(action==='cast')assert.equal(strike.path,64)
   else assert.equal(strike.special,action==='special')
 }
})
