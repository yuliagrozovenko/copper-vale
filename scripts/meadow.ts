// Fixed view for relative comparisons, not a GPU or FPS test.
import {NullEngine} from '@babylonjs/core/Engines/nullEngine'
import {Scene} from '@babylonjs/core/scene'
import {FreeCamera} from '@babylonjs/core/Cameras/freeCamera'
import {Vector3} from '@babylonjs/core/Maths/math.vector'
import {world} from '../src/world'
import {effects} from '../src/actors'
import {hero} from '../src/hero'
import {bridgeLights} from '../src/bridge'
import {placeCrystals} from '../src/relics'

const engine=new NullEngine(),scene=new Scene(engine)
// Emulate the WebGL 2 shadow upload in NullEngine. No GPU timings.
Object.defineProperty(engine,'version',{value:2})
let shadowBytes=0
const upload=engine.createRawTexture.bind(engine)
engine.createRawTexture=(data,...args)=>{
 shadowBytes+=data?.byteLength||0
 return upload(data,...args)
}
let draws=0,vertices=0
engine.drawElementsType=engine.drawArraysType=(_mode,_start,n)=>{draws++;vertices+=n}
new FreeCamera('view',new Vector3(0,3,-22),scene)
const start=performance.now()
const {mat,update}=world(scene,process.argv.includes('--low'))
const ms=Math.round(performance.now()-start),rssMiB=Math.round(process.resourceUsage().maxRSS/1024)
const bytes=(m:typeof scene.meshes[number])=>m.getTotalIndices()*2+m.getTotalVertices()*m.getVerticesDataKinds().reduce((n,k)=>n+(m.getVertexBuffer(k)?.byteStride||0),0)
// Optional pass with all five stones still available, as a new player sees them.
// Keep the original camera and no-crystal baseline comparable across releases.
if(process.argv.includes('--crystals')){
 for(const stone of placeCrystals(scene,mat)){
   stone.update(.1,0,-16,process.argv.includes('--low'))
 }
}
// Use the runtime light mesh rather than measuring just the bridge posts.
const low=process.argv.includes('--low')
let lanternBytes=0
if(process.argv.includes('--crystals')){
 const lights=bridgeLights(scene,low,mat)
 lights.update(.1,scene.activeCamera!.position,0,-16,0,false,low)
 lanternBytes=bytes(scene.meshes.at(-1)!)
}
const staticBytes=scene.meshes.reduce((sum,m)=>sum+bytes(m),0)
const before=scene.meshes.length
effects(scene,mat)
const effectMeshes=scene.meshes.length-before
const makeHero=()=>hero(scene,mat,0,0,7,false,-1,0,0,false,0,false,low)
const heroA=makeHero(),heroB=makeHero()
const count=()=>heroB.root.getChildMeshes().filter(m=>m.isEnabled()).reduce((v,m)=>v+m.getTotalVertices(),0)
heroA.pose(0,-16,0,0,0,1,.1)
heroB.pose(1,-16,0,0,0,1,.1)
const nearHero=count()
const heroBytes=heroB.root.getChildMeshes().filter(m=>m.isEnabled()).reduce((sum,m)=>sum+bytes(m),0)
heroB.pose(1,-16,0,0,0,1,.1,true)
const farHero=count()
for(const texture of mat.getActiveTextures()){
 const handle=texture.getInternalTexture()
 if(handle)handle.isReady=true
}
update(.1,0,-16)
for(let i=0;i<5;i++){
 draws=vertices=0
 scene.render()
 await new Promise(resolve=>setTimeout(resolve,20))
}
if(!draws||!vertices||!nearHero||!farHero)throw Error('Empty frame')
console.log(JSON.stringify({ms,rssMiB,shadowBytes,staticBytes,lanternBytes,effectMeshes,heroBytes,nearHero,farHero,draws,vertices}))
engine.dispose()
