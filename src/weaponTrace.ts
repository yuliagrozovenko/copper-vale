import {Mesh} from '@babylonjs/core/Meshes/mesh'
import type {Vector3} from '@babylonjs/core/Maths/math.vector'
import type {Scene} from '@babylonjs/core/scene'
import type {ShaderMaterial} from '@babylonjs/core/Materials/shaderMaterial'
import {PI,atan2,blend,clamp,cos,hypot,max,min,sin,smooth} from './geo'
import {swingPhase,temperRank,weaponProfile} from './kinetics'
import {items} from '../shared/rules.mjs'

// Two edges of light and up to eight detached flecks in one submission.
// Each live trace owns its mutable arrays. Only positions change per frame.
const steps=14,strip=(steps+1)*2,stars=strip*2,count=stars+8*4
const indices:number[]=[]
for(let j=0;j<2;j++)for(let i=0;i<steps;i++){
 const a=j*strip+2*i
 indices.push(a,a+1,a+2,a+2,a+1,a+3)
}
for(let j=0;j<8;j++){
 const i=stars+4*j
 indices.push(i,i+1,i+2,i,i+2,i+3)
}

export function createTrace(s:Scene,mat:ShaderMaterial){
 const mesh=new Mesh('След оружия',s),pos=new Float32Array(count*3),colors=new Float32Array(count*4)
 mesh.setVerticesData('position',pos,true,3)
 mesh.setVerticesData('normal',new Float32Array(count*2),false,2)
 mesh.setVerticesData('color',colors,true,4)
 mesh.setIndices(indices)
 mesh.material=mat;mesh.isPickable=false
 mesh.metadata={fxInstance:true,weaponTrace:true}
 mesh.setEnabled(false)
 function point(i:number,x:number,y:number,z:number){
   pos[i*3]=x;pos[i*3+1]=y;pos[i*3+2]=z
 }
 function paint(i:number,c:number){
   colors[i*4]=(c>>16)/255;colors[i*4+1]=(c>>8&255)/255;colors[i*4+2]=(c&255)/255
   colors[i*4+3]=4/255 // emissive tag in the shared shader
 }
 function prepare(src:Vector3,dst:Vector3,id:number,forge:number,power:number,side:number,special:boolean){
   const profile=weaponProfile(id),{family,level,contact,release,impact,flight}=profile
   const rank=temperRank(forge),bits=rank*8
   const dx=dst.x-src.x,dz=dst.z-src.z,distance=hypot(dx,dz),rise=dst.y-src.y
   const delay=flight?release:contact*.39
   const duration=flight?impact-delay:(contact-delay)*2
   const trail=.089+.068*rank+.033*level+(special?.033:0)
   const span=duration+trail,reach=family==='thrust'?min(distance,5.6):min(max(distance,1.31),1.71+.45*power+(special?.44:0))
   const width=(flight?.068:.102)+.104*rank+.064*level+(special?.05:0)
   const edge=blend(items[id].color,0xffd57b,.64*rank),tip=blend(edge,0xffffff,.86)
   mesh.position.copyFrom(src);mesh.rotation.set(0,atan2(dx,dz),0)
   mesh.name=family==='blade'||family==='dual'?'Взмах':'След оружия'
   for(let j=0;j<=steps;j++){
     const fade=j/steps
     paint(2*j,edge);paint(2*j+1,blend(tip,edge,fade))
     paint(strip+2*j,0xffebbc);paint(strip+2*j+1,edge)
   }
   for(let i=stars;i<count;i++)paint(i,i%2?edge:0xfff8d5)
   mesh.updateVerticesData('color',colors)
   pos.fill(0,stars*3)
   // Sample the motion analytically. A skipped frame cannot leave a
   // detached segment, and a replay at 30 Hz matches the same time at 60 Hz.
   function draw(_mesh:Mesh,k:number){
     const age=k*span
     const envelope=smooth(0,.066,age)*(1-smooth(duration,span,age))
     for(let j=0;j<=steps;j++){
       const q=j/steps,u=clamp((age-q*trail)/duration),bend=sin(PI*u)
       const w=width*envelope*(1-q)*(.57+.43*bend)
       let x=0,y=1.13,z=0,nx=0,ny=1,nz=0
       if(flight){
         z=distance*u;y+=rise*u
         if(profile.bolt){
           y=1.24+rise*u+.32*bend;nx=.53*side
         }else if(family==='music'){
           x=.32*sin(PI*3*u)*bend;y+=.23*bend
           nx=sin(PI*3*u);ny=cos(PI*3*u)
         }else if(family==='focus'){
           x=.29*sin(PI*2*u)*bend;y+=.65*bend
           nx=.74*cos(PI*2*u)
         }else{y+=.32*bend;nx=.53*side}
       }else if(family==='thrust'){
         z=reach*(.32+.68*bend);x=.13*side*cos(PI*u);y+=.094*bend
         nx=side*cos(PI*2*u)
       }else{
         const f=swingPhase(profile,delay+duration*u,power)
         const arc=(1-2*f)*1.62
         const lateral=sin(arc),forward=cos(arc)
         if(family==='heavy'){
           x=.41*side*lateral;y=max(.16,1.02+1.17*lateral);z=reach*forward
           ny=lateral;nz=forward
         }else{
           x=side*reach*lateral;z=reach*forward
           y+=(family==='dual'?-.47:.39)*lateral
           nx=side*lateral;ny=.21;nz=forward
         }
       }
       point(2*j,x,y,z)
       point(2*j+1,x-nx*w,y-ny*w,z-nz*w)
       const gap=w*(1.39+.74*rank)
       const split=family==='dual'?.26*bend*envelope:0
       point(strip+2*j,x-nx*gap,y-ny*gap+split,z-nz*gap)
       point(strip+2*j+1,x-nx*(gap+w*.24),y-ny*(gap+w*.24)+split,z-nz*(gap+w*.24))
       if(j>=2&&j<2+bits){
         const idx=stars+(j-2)*4,r=(.049+.034*level)*envelope
         const px=x+side*.13*sin(j*4.9)*envelope,py=y+(.17+.16*sin(j*3.67))*envelope
         point(idx,px,py+r,z);point(idx+1,px+r*.51,py,z+r*.56)
         point(idx+2,px,py-r,z);point(idx+3,px-r*.51,py,z-r*.56)
       }
     }
     mesh.updateVerticesData('position',pos,true)
   }
   return {span,elapsed:-delay,draw}
 }
 return {mesh,prepare}
}
