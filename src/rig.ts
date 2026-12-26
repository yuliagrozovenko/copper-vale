import {Matrix,Vector3} from '@babylonjs/core/Maths/math.vector'
import {BoundingInfo} from '@babylonjs/core/Culling/boundingInfo'
import type {TransformNode} from '@babylonjs/core/Meshes/transformNode'
import type {Mesh} from '@babylonjs/core/Meshes/mesh'

// The armour is rigid. Each vertex lives in the space of one joint. Keeping
// the palette relative to the torso also works when a hero is inspecting gear.
export function rig(mesh:Mesh,joints:TransformNode[],torso:TransformNode){
 if(joints.length>14)throw Error('Слишком много суставов')
 const data=new Float32Array(14*16),local=Matrix.Identity()
 const pose=joints.map(()=>Matrix.Identity())
 const parents=joints.map((q,i)=>{
   if(q.parent===torso)return -1
   const j=joints.indexOf(q.parent as TransformNode)
   if(j<0||j>=i)throw Error('Неверная иерархия суставов')
   return j
 })
 mesh.setBoundingInfo(new BoundingInfo(new Vector3(-1.6,-1.23,-1.36),new Vector3(1.6,1.56,1.36)))
 mesh.metadata={palette:data}
 function apply(){
   for(let i=0;i<joints.length;i++){
     const n=joints[i],a=n.rotation,b=parents[i],m=pose[i]
     const transform=b<0?m:local
     Matrix.RotationYawPitchRollToRef(a.y,a.x,a.z,transform)
     transform.setTranslation(n.position)
     if(b>=0)local.multiplyToRef(pose[b],m)
     m.copyToArray(data,i*16)
   }
 }
 apply()
 return apply
}
