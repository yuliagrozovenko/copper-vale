// Rebuild the NPC sheets offline with Node, ffmpeg and the EGL renderer
// in portraits.py. Nothing from this script is bundled into the game.
import {build} from 'esbuild'
import {mkdtempSync,writeFileSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {execFileSync} from 'node:child_process'
import {npcs} from '../shared/rules.mjs'

const dir=mkdtempSync(join(tmpdir(),'vale-studio-'))
try{
 const outfile=join(dir,'models.mjs')
 await build({stdin:{contents:`
   export {hero,npcArmor} from './src/hero'
   export {fragmentFor,vertexSource} from './src/paint'
   export {NullEngine} from '@babylonjs/core/Engines/nullEngine'
   export {Scene} from '@babylonjs/core/scene'
   export {FreeCamera} from '@babylonjs/core/Cameras/freeCamera'
   export {Vector3} from '@babylonjs/core/Maths/math.vector'
 `,resolveDir:process.cwd()},bundle:true,format:'esm',platform:'node',outfile})
 const {hero,npcArmor,fragmentFor,vertexSource,NullEngine,Scene,FreeCamera,Vector3}=await import(pathToFileURL(outfile))
 const engine=new NullEngine({renderWidth:320,renderHeight:320,textureSize:512,deterministicLockstep:false,lockstepMaxSteps:1})
 const s=new Scene(engine),cam=new FreeCamera('Студия',Vector3.Zero(),s)
 cam.inputs.clear();cam.minZ=.04;cam.maxZ=10;cam.fov=.71
 writeFileSync(join(dir,'vertex'),vertexSource)
 writeFileSync(join(dir,'fragment'),fragmentFor('vale'))
 const views=[]
 for(const [i,npc] of npcs.entries()){
   const actor=hero(s,{},npc.color,npc.wp,npcArmor(i),false,i)
   actor.pose(0,-16,0,0,0,1.52,.04)
   const m=actor.figure,world=m.computeWorldMatrix(true)
   const head=actor.joints[9].computeWorldMatrix(true)
   const target=Vector3.TransformCoordinates(new Vector3(0,.085,0),head)
   const a=(i%2?-1:1)*(.18+.05*(i%4)),distance=.817
   cam.position.set(target.x+Math.sin(a)*distance,target.y+.017,target.z+Math.cos(a)*distance)
   cam.setTarget(target)
   s.updateTransformMatrix(true)
   const values=m.getVerticesData('position'),normal=m.getVerticesData('normal'),color=m.getVerticesData('color')
   const indices=m.isUnIndexed?null:m.getIndices()
   const count=indices?.length||values.length/3,out=new Float32Array(count*9)
   for(let j=0;j<count;j++){
     const v=indices?indices[j]:j
     for(let c=0;c<3;c++)out[j*9+c]=values[v*3+c]
     for(let c=0;c<2;c++)out[j*9+3+c]=normal[v*2+c]
     for(let c=0;c<4;c++)out[j*9+5+c]=color[v*4+c]
   }
   writeFileSync(join(dir,i+'.bin'),out)
   views.push({world:world.asArray(),wvp:world.multiply(s.getTransformMatrix()).asArray(),eye:cam.position.asArray(),palette:Array.from(m.metadata.palette)})
   actor.dispose()
 }
 writeFileSync(join(dir,'views.json'),JSON.stringify(views,(_,value)=>ArrayBuffer.isView(value)?Array.from(value):value))
 engine.dispose()
 execFileSync('python3',['scripts/portraits.py',dir],{stdio:'inherit'})
}finally{rmSync(dir,{recursive:true,force:true})}
