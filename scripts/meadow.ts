// Fixed view for relative comparisons, not a GPU or FPS test.
import {NullEngine} from '@babylonjs/core/Engines/nullEngine'
import {Scene} from '@babylonjs/core/scene'
import {FreeCamera} from '@babylonjs/core/Cameras/freeCamera'
import {Vector3} from '@babylonjs/core/Maths/math.vector'
import {world} from '../src/world'
import {creature,effects} from '../src/actors'
import {foes} from '../shared/rules.mjs'
import {atmosphere} from '../src/sky'
import {sunfall} from '../src/sunfall'
import {Vector4} from '@babylonjs/core/Maths/math.vector'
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
// A repeatable combat load, independent of server spawn positions. Keep
// the baseline measurements above unchanged when this flag is omitted.
if(process.argv.includes('--hunt')){
 const sun=new Vector4(),project=sunfall(mat)
 atmosphere(scene,mat,low,sun)(1,0,-16,'day','rain',low)
 project.begin(low)
 for(const [kind,x,z] of [[0,-1,-13],[1,1,-11],[2,2,-13],[3,0,-9],[4,-2,-12]]){
   const q={id:'m'+kind,kind,x,z,hp:foes[kind].hp,focus:'hero',wind:1470,ax:0,az:-16,radius:3,until:0}
   const enemy=creature(scene,mat,q,low)
   enemy.update(q,1,.04,1100,true)
   enemy.root.rotation.y=Math.atan2(-x,-16-z)
   project.consider(enemy,x*x+(z+16)**2)
 }
 project.update(heroA,sun,low)
}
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
