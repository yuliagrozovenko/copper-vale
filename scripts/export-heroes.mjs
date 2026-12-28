// Offline conversion of our rigid GPU rig to editable glTF 2.0 skins.
// Keep the game free of exporter code and independently downloaded models.
import {writeFile} from 'node:fs/promises'
import {NullEngine} from '@babylonjs/core/Engines/nullEngine'
import {StandardMaterial} from '@babylonjs/core/Materials/standardMaterial'
import {Scene} from '@babylonjs/core/scene'
import {Matrix,Quaternion,Vector3} from '@babylonjs/core/Maths/math.vector'
import {hero} from '../src/hero'
import {classes} from '../shared/rules.mjs'

const engine=new NullEngine(),scene=new Scene(engine)
const material=new StandardMaterial('export',scene)
const fmt={SCALAR:1,VEC3:3,VEC4:4,MAT4:16}
const flip=v=>[v.x,v.y,-v.z]
const joints=p=>[p.figure.parent,...p.joints,p.held]
const axis=new Vector3(1,1,-1)
function pose(n){
 const {x,y,z}=n.rotation
 return {translation:flip(n.position),rotation:Quaternion.RotationYawPitchRoll(-y,-x,z).asArray()}
}
function aligned(buf,pad=0){return Buffer.concat([buf,Buffer.alloc((4-buf.length%4)%4,pad)])}
function header(...values){
 const buf=Buffer.alloc(4*values.length)
 values.forEach((v,i)=>buf.writeUInt32LE(v,i*4))
 return buf
}

async function exportHero(filename,path,shade,wp,look,armor=170){
 const name=classes[path].name
 const create=()=>hero(scene,material,shade,wp,armor,false,-1,look)
 const base=create()
 base.pose(0,0,0,0,0,0,0)
 const rig=joints(base),nodes=rig.map(n=>({name:n.name,...pose(n)}))
 const accessors=[],bufferViews=[],blocks=[],animations=[]
 let offset=0
 function attr(data,type,range=false,normalized=false){
   const size=fmt[type],count=data.length/size
   if(!Number.isInteger(count)||!count||!data.every(Number.isFinite))throw Error('Invalid accessor '+type)
   const part=aligned(Buffer.from(data.buffer,data.byteOffset,data.byteLength))
   const bufferView=bufferViews.push({buffer:0,byteOffset:offset,byteLength:data.byteLength})-1
   blocks.push(part);offset+=part.length
   const componentType=data instanceof Float32Array?5126:data instanceof Uint16Array?5123:5121
   const acc={bufferView,componentType,type,count}
   if(normalized)acc.normalized=true
   if(range){
     acc.min=Array(size).fill(Infinity);acc.max=Array(size).fill(-Infinity)
     data.forEach((v,i)=>{
       const j=i%size
       acc.min[j]=Math.min(v,acc.min[j]);acc.max[j]=Math.max(v,acc.max[j])
     })
   }
   return accessors.push(acc)-1
 }
 // Neutral bind pose has identity rotations, so the two cape joints share
 // the exact same rest space. Local offsets are pre-applied to the mesh.
 const bind=[]
 for(const [i,n] of rig.entries()){
   const pos=n.position.multiply(axis)
   if(i){
     const parent=rig.indexOf(n.parent)
     if(parent<0||parent>=i)throw Error('Invalid joint '+i)
     ;(nodes[parent].children??=[]).push(i)
     pos.addInPlace(bind[parent])
   }
   bind.push(pos)
 }
 const materials=[
   ['Кожа и дерево',.04,.72],['Полированная сталь',.69,.32],
   ['Шёлк',.03,.86],['Самоцвет',.23,.21],['Лицо',0,.66]
 ].map(([name,metallicFactor,roughnessFactor])=>({name,doubleSided:true,pbrMetallicRoughness:{metallicFactor,roughnessFactor}}))
 function geometry(m){
   const pos=m.getVerticesData('position'),oct=m.getVerticesData('normal'),col=m.getVerticesData('color')
   const count=pos.length/3,skin=m===base.figure
   const xyz=[],rgb=[],normals=[],weights=[],bones=[],part=[],tri=materials.map(()=>[])
   const cape=rig.findIndex(n=>n.name==='Плащ')
   for(let i=0;i<count;i++){
     const tag=Math.round(col[i*4+3]*255)
     const bone=skin?1+Math.floor((tag-96)/10):rig.length-1
     const code=skin?(tag-96)%10:tag
     const mode=skin?(code===0?0:code===1?4:code+10):code
     part.push(mode===12?1:mode===13||mode===15?2:mode===4?3:mode===18||mode===14?4:0)
     const a=Vector3.FromArray(pos,i*3).scale(skin?32767/16384:1)
     if(!bind[bone])throw Error('Invalid skin joint '+bone)
     xyz.push(...a.multiply(axis).add(bind[bone]).asArray())
     const u=oct[i*2],v=oct[i*2+1],w=1-Math.abs(u)-Math.abs(v),t=Math.max(0,-w)
     const normal=new Vector3(u-Math.sign(u)*t,v-Math.sign(v)*t,w)
     if(mode===18){
       const x=Math.abs(a.x)-.062,y=a.y-.106
       const f=Math.min(1,Math.max(0,(Math.hypot(x,y)-.006)/.048)),k=1-f*f*(3-2*f)
       normal.set(1.07*a.x+Math.sign(a.x)*x*.67*k,.81*(a.y-.152)+y*k,a.z-.013)
     }
     normals.push(...flip(normal.normalize()))
     for(let j=0;j<3;j++)rgb.push(Math.round(255*col[i*4+j]**2.2))
     rgb.push(255)
     const h=Math.max(0,Math.min(1,(a.y+.52)/.88))
     const tail=bone===cape?Math.round(255*(1-h*h*(3-2*h))):0
     bones.push(tail===255?0:bone,tail?cape+1:0,0,0);weights.push(255-tail,tail,0,0)
   }
   const attributes={
     POSITION:attr(new Float32Array(xyz),'VEC3',true),
     NORMAL:attr(new Float32Array(normals),'VEC3'),
     COLOR_0:attr(new Uint8Array(rgb),'VEC4',false,true),
     JOINTS_0:attr(new Uint8Array(bones),'VEC4'),
     WEIGHTS_0:attr(new Uint8Array(weights),'VEC4',false,true)
   }
   if(count>65535)throw Error('Use 32-bit indices for '+m.name)
   const ids=m.isUnIndexed?null:m.getIndices()
   // Reflecting Z reverses triangle order.
   for(let i=0;i<(ids?.length??count);i+=3){
     const a=ids?.[i]??i
     tri[part[a]].push(a,ids?.[i+2]??i+2,ids?.[i+1]??i+1)
   }
   return tri.flatMap((list,material)=>list.length?[{attributes,material,indices:attr(new Uint16Array(list),'SCALAR')}]:[])
 }
 const primitives=[...geometry(base.figure),...geometry(base.held)]
 const mesh=nodes.push({mesh:0,skin:0,name})-1
 const inverseBindMatrices=attr(new Float32Array(bind.flatMap(v=>Array.from(Matrix.Translation(-v.x,-v.y,-v.z).m))),'MAT4')
 const skins=[{joints:rig.map((_,i)=>i),skeleton:0,inverseBindMatrices}]
 for(const [name,duration,loop] of [['Idle',4,true],['Run',4*Math.PI/(6.4+4.4*1.19),true],['Attack',.8],['Special',.8],['Fall',1.25]]){
   const p=create(),bones=joints(p),frames=Math.round(duration*30),step=duration/frames,v=name==='Run'?4.4:0
   const times=[],samples=[],channels=[],samplers=[]
   for(let i=-30;i<0;i++)p.pose(0,0,0,0,v,i*step,step)
   if(name==='Attack'||name==='Special')p.swing(name==='Special')
   if(name==='Fall')p.down(true)
   for(let i=0;i<=frames;i++){
     const t=i*step
     p.pose(0,0,0,0,v,t,i?step:0)
     samples.push(bones.map(pose));times.push(t)
   }
   p.dispose()
   const input=attr(new Float32Array(times),'SCALAR',true)
   for(const node of skins[0].joints)for(const path of ['translation','rotation']){
     const data=samples.map(q=>q[node][path]),rotation=path==='rotation'
     if(data.every(v=>v.every((x,j)=>Math.abs(x-nodes[node][path][j])<1e-7)))continue
     for(let i=1;i<=frames;i++){
       let v=data[i]
       if(loop&&i>frames-6){
         const t=(i-frames+6)/6
         const first=data[0]
         v=rotation?Quaternion.Slerp(Quaternion.FromArray(v),Quaternion.FromArray(first),t).asArray():v.map((x,j)=>x+(first[j]-x)*t)
       }
       if(rotation&&v.reduce((sum,x,j)=>sum+x*data[i-1][j],0)<0)v=v.map(x=>-x)
       data[i]=v
     }
     const output=attr(new Float32Array(data.flat()),rotation?'VEC4':'VEC3')
     channels.push({target:{node,path},sampler:samplers.push({input,output})-1})
   }
   animations.push({name,channels,samplers})
 }
 base.dispose()
 const gltf={asset:{version:'2.0',generator:'Copper Vale'},scene:0,scenes:[{nodes:[0,mesh]}],
   meshes:[{name,primitives}],materials,nodes,skins,animations,accessors,bufferViews,buffers:[{byteLength:offset}]}
 const json=aligned(Buffer.from(JSON.stringify(gltf)),32)
 const result=Buffer.concat([header(0x46546c67,2,28+json.length+offset),header(json.length,0x4e4f534a),json,header(offset,0x004e4942),...blocks])
 await writeFile('models/'+filename+'.glb',result)
 console.log(name,rig.length,'joints',animations.length,'animations',result.length,'bytes')
}
await exportHero('dragoon',52,0,171,1)
await exportHero('kestrel',53,1,169,6)
await exportHero('herald',54,0,177,1,176)
await exportHero('warlock',55,1,175,6,176)
await exportHero('spring',56,0,183,1,182)
await exportHero('miko',57,1,181,6,182)
await exportHero('inquisitor',58,0,189,1,188)
await exportHero('cantor',59,1,187,6,188)
await exportHero('moonhunter',60,0,195,6,194)
await exportHero('dreamer',61,1,193,1,194)
await exportHero('vanguard',62,0,201,6,200)
await exportHero('maestro',63,1,199,8,200)
await exportHero('aeronaut',64,0,207,5,206)
await exportHero('fulgur',65,1,205,8,206)
engine.dispose()
