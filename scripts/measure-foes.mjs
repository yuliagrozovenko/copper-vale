// Print the peak idle vertex height for foe labels and camera framing.
// Reproduce the packed joint indices and local coordinates in the vertex shader.
// No GPU readback is needed to include skinned models.
import {build} from 'esbuild'
import {foes} from '../shared/rules.mjs'
const {outputFiles}=await build({stdin:{contents:`
 export {creature} from './src/actors'
 export {NullEngine} from '@babylonjs/core/Engines/nullEngine'
 export {Scene} from '@babylonjs/core/scene'
`,resolveDir:process.cwd()},bundle:true,format:'esm',platform:'node',write:false})
const {NullEngine,Scene,creature}=await import('data:text/javascript;base64,'+Buffer.from(outputFiles[0].contents).toString('base64'))
const engine=new NullEngine(),s=new Scene(engine)
for(let kind=0;kind<foes.length;kind++){
 const alive={kind,x:0,z:-16,hp:foes[kind].hp,id:'m'+kind,focus:'',wind:0}
 const model=creature(s,{},alive)
 let top=0
 for(let j=0;j<40;j++){
   model.update(alive,1.4+j*.17,.17,1400+j*170,true)
   model.root.computeWorldMatrix(true)
   for(const mesh of model.root.getChildMeshes()){
     if(!mesh.isEnabled())continue
     const a=mesh.getVerticesData('position'),w=mesh.computeWorldMatrix(true).m
     const pose=mesh.metadata?.palette,c=pose&&mesh.getVerticesData('color')
     for(let i=0;i<a.length;i+=3){
       let x=a[i],y=a[i+1],z=a[i+2]
       if(pose){
         const tag=Math.round(255*c[i/3*4+3])
         const offset=Math.floor(tag>=236?(tag-236)/2:(tag-96)/10)*16
         const scale=32767/16384
         const axis=r=>pose[offset+r+12]+scale*(pose[offset+r]*x+pose[offset+r+4]*y+pose[offset+r+8]*z)
         ;[x,y,z]=[axis(0),axis(1),axis(2)]
       }
       top=Math.max(top,w[1]*x+w[5]*y+w[9]*z+w[13]-model.loc.y)
     }
   }
 }
 console.log(kind,foes[kind].name,model.height,top.toFixed(2))
 if(process.argv.includes('--check')&&model.height!==Number(top.toFixed(2)))process.exitCode=1
 model.dispose()
}
engine.dispose()
