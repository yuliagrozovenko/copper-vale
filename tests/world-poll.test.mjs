import test from 'node:test'
import assert from 'node:assert/strict'
import {guestPollTimeout,liveWindow,worldTimeout} from '../src/worldPoll.mjs'

test('A stalled guest snapshot leaves time to retry before losing control',()=>{
 assert.equal(liveWindow,3500)
 assert.equal(worldTimeout,4100)
 for(const age of [25,172,665,800]){
  for(const latency of [60,300,500]){
   const wait=guestPollTimeout(age,latency,0)
   assert(wait>=3*latency)
   assert(age+wait+135+latency<liveWindow)
  }
 }
})

test('A retry has the original full deadline, including after several failures',()=>{
 for(const failures of [1,2,7])assert.equal(guestPollTimeout(100,50,failures),worldTimeout)
 assert.equal(guestPollTimeout(665,50,0),1600)
})

test('Do not short-timeout commands, a cold link, an old frame or sustained high latency',()=>{
 for(const type of ['attack','equip'])assert.equal(guestPollTimeout(660,35,0,{type}),worldTimeout)
 assert.equal(guestPollTimeout(665,0,0),worldTimeout)
 assert.equal(guestPollTimeout(2200,35,0),worldTimeout)
 assert.equal(guestPollTimeout(665,950,0),worldTimeout)
 assert.equal(guestPollTimeout(100,650,0),1950)
})
