import test from 'node:test'
import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {writeFile,mkdir} from 'node:fs/promises'
test('В долине можно пройти от моста до пяти кристаллов, увидеть второго героя и анимировать прыжок',async()=>{
 await mkdir('.dev',{recursive:true})
 await build({stdin:{contents:`
   import {NullEngine} from '@babylonjs/core/Engines/nullEngine'
   import {Scene} from '@babylonjs/core/scene'
   import {FreeCamera} from '@babylonjs/core/Cameras/freeCamera'
   import {Vector3} from '@babylonjs/core/Maths/math.vector'
   import {world} from './src/world'
   import {creature,effects} from './src/actors'
   import {createRealm} from './battle.mjs'
   import {camps,npcs} from './shared/rules.mjs'
   import {hero} from './src/hero'
   import {placeCrystals} from './src/relics'
   export {ground,walkable,crystals} from './src/land'
   const engine=new NullEngine(),s=new Scene(engine)
   new FreeCamera('view',new Vector3(0,4,-21),s)
   const {mat,update}=world(s)
   const first=hero(s,mat,0),second=hero(s,mat,1)
   const gems=placeCrystals(s,mat)
   const {mobs}=createRealm(),fx=effects(s,mat)
   const foes=mobs.map(m=>creature(s,mat,m))
   mobs[8].fury=true;mobs[8].wind=5600;mobs[8].radius=5.1
   const count=s.meshes.length
   for(let i=0;i<20;i++){
    if((i>=7&&i<=11)||i===19)continue
    const model=hero(s,mat,3,i,9)
    model.swing(true)
    model.pose(0,-16,0,0,0,1,.14)
    fx.swing(model.root.position,foes[0].loc,i,true)
    fx.update(.13,1,foes[0].loc,mobs)
    foes.forEach((f,j)=>f.update(mobs[j],1+i,.1,5000,true))
    s.render()
    model.dispose()
   }
   if(s.meshes.length!==count)throw Error('Equipment leaked meshes')
   export {camps,npcs}
   for(let i=0;i<3;i++){
    update(i*.1)
    first.pose(0,-16+i,0,0,4,i*.1,.1)
    second.pose(1,-15,.4,.7,7,i*.1,.1)
    s.render()
   }
   export {gems,first,second,s,engine}
 `,resolveDir:process.cwd()},platform:'node',bundle:true,format:'esm',outfile:'.dev/test-scene.mjs'})
 const {gems,first,second,s,engine,ground,walkable,crystals,camps,npcs}=await import('../.dev/test-scene.mjs')
 assert.equal(gems.length,5)
 assert.equal(first.root.position.z,-14)
 assert.ok(Math.abs(second.root.position.y-ground(1,-15)-.7)<1e-4)
 assert.ok(s.getTotalVertices()>100000)
 const seen=new Set(),queue=[[0,-32]]
 for(let i=0;i<queue.length;i++){
  const [a,b]=queue[i]
  for(let [x,z] of [[a,b+1],[a,b-1],[a+1,b],[a-1,b]]){
   const code=x+'/'+z
   if(!seen.has(code)&&walkable(x/2,z/2)){
    assert.ok(Number.isFinite(ground(x/2,z/2)))
    seen.add(code);queue.push([x,z])
   }
  }
 }
 for(const [x,z] of [...crystals,...npcs.map(q=>[q.x,q.z]),...camps.map(([,x,z])=>[x,z]),[0,27],[0,2]])assert.ok(queue.some(([a,b])=>Math.hypot(x-a/2,z-b/2)<.65),'Inaccessible '+x+', '+z)
 second.dispose();assert.equal(second.root.isDisposed(),true)
 engine.dispose()
})
