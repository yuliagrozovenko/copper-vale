import test from 'node:test'
import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {gems} from '../shared/rules.mjs'
import {createRealm,simulate} from '../battle.mjs'

const {outputFiles}=await build({stdin:{contents:`
 export {NullEngine} from '@babylonjs/core/Engines/nullEngine'
 export {Scene} from '@babylonjs/core/scene'
 export * from './src/relics'
`,resolveDir:process.cwd()},format:'esm',platform:'node',bundle:true,write:false})
const {stones,nearestStone,waypoint,NullEngine,Scene,placeCrystals,trailMarker}=await import('data:text/javascript;base64,'+Buffer.from(outputFiles[0].contents).toString('base64'))
test('Пять алтарей различимы по форме, цвету и движению',()=>{
 for(const key of ['name','cut','color','speed'])assert.equal(new Set(stones.map(s=>s[key])).size,gems.length)
 const engine=new NullEngine(),scene=new Scene(engine),all=placeCrystals(scene,null),marker=trailMarker(scene,null)
 const total=scene.meshes.length
 for(const [i,g] of all.entries()){
   assert.equal(nearestStone(g.xx,g.zz,[]),i)
   g.update(1,g.xx,g.zz)
   const phase=g.gem.rotation.y
   g.update(2,g.xx,g.zz)
   assert.notEqual(g.gem.rotation.y,phase)
   assert.ok(g.halo.isEnabled())
   g.update(3,g.xx,g.zz,false,true)
   const still=g.gem.rotation.y
   g.update(4,g.xx,g.zz,false,true)
   assert.equal(g.gem.rotation.y,still)
   g.setFound(true,5,true)
   g.update(5.2,g.xx+.5,g.zz)
   assert.ok(g.gem.scaling.x>0&&g.gem.scaling.x<1)
   g.update(5.6,g.xx+.5,g.zz)
   assert.ok(!g.gem.isEnabled()&&!g.halo.isEnabled()&&g.base.isEnabled())
   g.setFound(false,6,false)
   g.update(6.1,g.xx,g.zz)
   assert.equal(g.gem.scaling.x,1)
   assert.ok(g.gem.isEnabled())
   g.setFound(true,7,false);assert.ok(!g.gem.isEnabled())
   g.update(8,346,15);assert.ok(!g.base.isEnabled())
   marker(i,0,-12,i,false)
 }
 marker(9,0,-12,-1,true)
 assert.equal(scene.meshes.length,total)
 assert.equal(nearestStone(0,0,[0,1,2,3,4]),-1)
 engine.dispose()
})
test('Маршрут между берегами проходит по мосту в обе стороны',()=>{
 assert.deepEqual(waypoint(-7,-16,1),{x:0,z:-7.65})
 assert.deepEqual(waypoint(0,-6,1),{x:0,z:13.65})
 assert.deepEqual(waypoint(0,13.65,1),{x:6.4,z:14.4})
 assert.deepEqual(waypoint(10,14,0),{x:0,z:13.65})
 assert.deepEqual(waypoint(0,9,0),{x:0,z:-7.65})
 assert.deepEqual(waypoint(0,-7.65,0),{x:-4.7,z:-8})
})
test('Сбор подтверждает сервер, повторный кадр не выдаёт награду дважды',()=>{
 const w=createRealm()
 const go=(x,z)=>simulate(w,'a',{x,z,v:0,j:0,a:0,c:1,n:0,wire:37},null,(w.clock||200000)+180)
 go(0,-16)
 const a=w.players.a
 for(const [i,[x,z]] of gems.entries()){
   a.x=x;a.z=z
   go(x,z)
   const coins=a.profile.coins
   go(x,z)
   assert.equal(a.profile.coins,coins)
   assert.equal(w.events.filter(q=>q.type==='gem'&&q.index===i).length,1)
 }
 assert.deepEqual(a.profile.gems,[0,1,2,3,4])
})
