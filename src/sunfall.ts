import type {ShaderMaterial} from '@babylonjs/core/Materials/shaderMaterial'
import type {hero} from './hero'
import type {creature} from './actors'
import {Vector3} from '@babylonjs/core/Maths/math.vector'

type Actor=ReturnType<typeof hero>
type Beast=ReturnType<typeof creature>
const bones=[8,9,9,1,5,3,7]
// Project the existing pose, without skinning the character a second time.
// Coordinates relative to the avatar remain precise even at the world edges.
export function sunfall(mat:ShaderMaterial){
 const data=Array<number>(32).fill(0),v=new Vector3()
 const nearest:Array<Beast|undefined>=[undefined,undefined]
 let d0=0,d1=0,lx=0,lz=0
 mat.setArray4('castPose',data)
 function begin(lean:boolean){
   nearest[0]=nearest[1]=undefined
   d0=d1=lean?0:144
 }
 function consider(m:Beast,d:number){
   if(d>=d1||!m.root.isEnabled())return
   if(d<d0){
     nearest[1]=nearest[0];d1=d0;d0=d;nearest[0]=m
   }else{nearest[1]=m;d1=d}
 }
 function point(i:number,o:Vector3){
   data[i]=v.x-o.x+(v.y-o.y)*lx
   data[i+1]=v.z-o.z+(v.y-o.y)*lz
 }
 function update(player:Actor,sun:{x:number,y:number,z:number},lean:boolean){
   if(lean)return
   const sx=-.73+.99*sun.x,sz=-.43+.88*sun.z,sy=.27+.85*Math.abs(sun.y)
   const denom=Math.max(.49*Math.sqrt(sx*sx+sy*sy+sz*sz),sy)
   lx=-sx/denom;lz=-sz/denom
   const o=player.root.position
   data.fill(0)
   if(player.root.isEnabled()){
     const world=player.figure.computeWorldMatrix(true),p=player.figure.metadata.palette
     for(let i=0;i<7;i++){
       // Hip, shoulder line, head, both boots and both wrists.
       const k=bones[i]*16
       const y=i===0?0:i===1?-.118:i===2?.165:i<5?-.469:-.308
       Vector3.TransformCoordinatesFromFloatsToRef(p[k+12]+y*p[k+4],p[k+13]+y*p[k+5],p[k+14]+y*p[k+6],world,v)
       point(i*2,o)
     }
     if(player.held.isEnabled()&&'getBoundingInfo' in player.held){
       const end=Math.min(1.95,player.held.getBoundingInfo().boundingBox.maximum.y)
       Vector3.TransformCoordinatesFromFloatsToRef(0,end,0,player.held.computeWorldMatrix(true),v)
       point(14,o)
     }else{data[14]=data[12];data[15]=data[13]}
   }
   for(let j=0;j<2;j++){
     const m=nearest[j]
     if(!m)continue
     const k=16+j*8,root=m.root,s=root.scaling.x
     const h=Math.min(m.height*.81,3.8)*s/m.size
     const elevation=root.position.y-m.loc.y
     const base=m.kind===1?elevation:Math.max(0,elevation*.52)
     const top=m.kind===1?base+.135:h+elevation
     const dx=Math.sin(root.rotation.y),dz=Math.cos(root.rotation.y)
     const reach=m.kind===4?.93*s:0
     data[k]=m.loc.x+lx*(base+(reach?.84*s:.11))-dx*reach*.68
     data[k+1]=m.loc.z+lz*(base+(reach?.84*s:.11))-dz*reach*.68
     data[k+2]=m.loc.x+lx*top+dx*reach
     data[k+3]=m.loc.z+lz*top+dz*reach
     data[k+4]=m.loc.y
     data[k+5]=(m.kind===1?.44:m.kind===0?.285:.37)*s
     data[k+6]=Math.min(1,(144-(j?d1:d0))/44)
     data[k+7]=m.kind===1?.37*s:0
   }
 }
 return {begin,consider,update,data}
}
