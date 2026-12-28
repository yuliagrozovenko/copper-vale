// Print the peak idle vertex height for foe labels and camera framing.
// The five GPU-skinned creatures need their joint palette and are excluded.
import {build} from 'esbuild'
import {foes} from '../shared/rules.mjs'
const {outputFiles}=await build({stdin:{contents:`
 export {creature} from './src/actors'
 export {NullEngine} from '@babylonjs/core/Engines/nullEngine'
 export {Scene} from '@babylonjs/core/scene'
`,resolveDir:process.cwd()},bundle:true,format:'esm',platform:'node',write:false})
const {NullEngine,Scene,creature}=await import('data:text/javascript;base64,'+Buffer.from(outputFiles[0].contents).toString('base64'))
const engine=new NullEngine(),s=new Scene(engine)
for(let kind=5;kind<foes.length;kind++){
 const alive={kind,x:0,z:-16,hp:foes[kind].hp,id:'m'+kind,focus:'',wind:0}
 const model=creature(s,{},alive)
 let top=0
 for(let j=0;j<40;j++){
   model.update(alive,1.4+j*.17,.17,1400+j*170,true)
   model.root.computeWorldMatrix(true)
   for(const mesh of model.root.getChildMeshes()){
     if(!mesh.isEnabled())continue
     const a=mesh.getVerticesData('position'),w=mesh.computeWorldMatrix(true).m
     for(let i=0;i<a.length;i+=3)top=Math.max(top,w[1]*a[i]+w[5]*a[i+1]+w[9]*a[i+2]+w[13]-model.loc.y)
   }
 }
 console.log(kind,foes[kind].name,model.height,top.toFixed(2))
 if(process.argv.includes('--check')&&model.height!==Number(top.toFixed(2)))process.exitCode=1
 model.dispose()
}
engine.dispose()
