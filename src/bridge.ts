import {BoundingInfo} from '@babylonjs/core/Culling/boundingInfo'
import {Mesh} from '@babylonjs/core/Meshes/mesh'
import {ShaderMaterial} from '@babylonjs/core/Materials/shaderMaterial'
import {Constants} from '@babylonjs/core/Engines/constants'
import {Vector3} from '@babylonjs/core/Maths/math.vector'
import type {Scene} from '@babylonjs/core/scene'
import {Geo,tau,PI,sin,cos,min,max,vec,clamp,type P} from './geo'
import {ground,bridge} from './land'
import {lanterns,allLights} from '../shared/lanterns.mjs'

// A single additive pass for six different seals, rising sparks and the
// three arches. The contact animation and sound peak together at 140 ms.
export const bridgeVertex=`
precision highp float;
attribute vec3 position,normal;
attribute vec2 uv;
attribute vec4 color;
uniform mat4 worldViewProjection;
uniform vec3 first,last,eye,charges;
uniform float time,quiet,economy,completed;
varying vec4 tint;
varying vec2 coord;
void main(){
 float i=normal.x,kind=normal.y,u=normal.z;
 float age=i<.5?first.x:i<1.5?first.y:i<2.5?first.z:i<3.5?last.x:i<4.5?last.y:last.z;
 float lit=step(0.,age),t=time*(1.-quiet);
 float rank=i<1.5?charges.x:i<3.5?charges.y:charges.z;
 float pop=lit*(1.-quiet)*(1.-smoothstep(0.,.26,abs(age-.14)));
 float wake=lit*(1.-quiet)*(1.-smoothstep(.15,1.52,age));
 float phase=t*(1.46+i*.18)+i*2.39;
 float glow=.84+.16*sin(phase);
 vec3 a=position;
 vec3 c=color.rgb;
 float strength=color.a;
 if(kind<.5){
   // Directional seal on the deck. A lit seal becomes a steady gold inlay.
   c=mix(c,vec3(1.,.72,.27),lit);
   strength*=mix(glow,.43,lit)+pop;
 }else if(kind<1.5){
   // Vertical filaments climb from the seal into the metal lantern.
   float pulse=fract(u*.74-t*.59+i*.27);
   strength*=.14+.62*lit+.35*glow*(1.-smoothstep(0.,.27,abs(pulse-.5)))+pop;
   a.x+=sin(u*9.+phase)*.046*sin(3.141593*u)*(1.-quiet);
 }else if(kind<2.5){
   // Camera-facing glow. A fixed world-space offset is never scaled with FOV.
   vec3 view=normalize(eye-position);
   vec3 side=normalize(vec3(view.z+.00001,0.,-view.x));
   vec3 up=cross(view,side);
   a+=(side*uv.x+up*uv.y)*u*(.65+.32*lit+.45*pop);
   strength*=.17+.42*lit+.56*pop;
 }else if(kind<3.5){
   float flight=fract(t*(.36+.017*i)+u*.618);
   float spin=phase+u*2.4+flight*1.82;
   float r=(.24+.21*flight+.13*sin(u*3.4))*(1.+wake*(1.08+rank));
   a+=vec3(cos(spin)*r,flight*(.96+wake*.65),sin(spin)*r);
   strength*=sin(3.141593*flight)*(.21+.54*lit+pop)*(1.-quiet);
   if(u>3.5)strength*=1.-economy;
 }else if(kind<4.5){
   // Each pair closes an arch only when that pair is complete on this hero.
   float pair=i<1.5?min(first.x,first.y):i<3.5?min(first.z,last.x):min(last.y,last.z);
   float wave=.5+.5*cos(u*18.85-t*3.7);
   strength*=step(0.,pair)*(.38+wave*.21+completed*.41+pop);
   a.y+=.057*(1.-quiet)*sin(phase+u*6.28);
 }else{
   // Enamel petals unfurl along the crown when the lamp is lit.
   float beat=.93+.07*cos(phase)+pop*(.25+.14*rank);
   vec3 axis=vec3(i<.5||(i>1.5&&i<2.5)||(i>3.5&&i<4.5)?-2.35:2.35,0.,i<1.5?-6.5:i<3.5?3.:12.5);
   vec2 d=a.xz-axis.xz;
   float w=t*(.22+.039*i)+wake*.34;
   a.xz=axis.xz+mat2(cos(w),sin(w),-sin(w),cos(w))*d*beat;
   strength*=.31*glow+.6*lit+.8*pop;
 }
 float fade=1.-smoothstep(18.,31.,distance(position,eye));
 tint=vec4(c,strength*fade);
 coord=uv;
 gl_Position=worldViewProjection*vec4(a,1.);
}`
export const bridgeFragment=`
precision mediump float;
varying vec4 tint;
varying vec2 coord;
void main(){
 float soft=max(0.,1.-dot(coord,coord));
 gl_FragColor=vec4(tint.rgb,tint.a*soft*soft);
}`

// Decorative post caps are static geometry, baked into the same scenery
// batch as the railings. The animated layer is built lazily below.
export function filigree(g:Geo,x:number,y:number,z:number){
 g.mode=12
 for(const sign of [-1,1]){
   const f=z+sign*.407
   g.rod([x-.25,y+.53,f],[x,y+.91,f],.027,.023,0xd19340)
   g.rod([x+.25,y+.53,f],[x,y+.91,f],.027,.023,0xd19340)
   g.rod([x-.25,y+.53,f],[x,y+.16,f],.027,.023,0xd19340)
   g.rod([x+.25,y+.53,f],[x,y+.16,f],.027,.023,0xd19340)
   g.ball(x,y+.53,f,.136,.204,.046,0x297487,8,4)
 }
 for(const h of [1.4,2.01])g.band(x,y+h,z,.32,.322,.042,0xffcb76,6)
 g.mode=0
}
function forgeLights(s:Scene,lean:boolean){
 const m=new Mesh('Шесть огней',s)
 const positions:number[]=[],colors:number[]=[],nodes:number[]=[],coords:number[]=[],indices:number[]=[]
 let id=0
 function vertex(a:P,kind:number,u:number,c:number,alpha:number,v:number,w=0){
   positions.push(...a);nodes.push(id,kind,u);coords.push(v,w)
   colors.push((c>>16)/255,(c>>8&255)/255,(c&255)/255,alpha)
 }
 function face(start:number){indices.push(start,start+1,start+2,start+2,start+1,start+3)}
 function quad(a:P,kind:number,u:number,c:number,scale:number,alpha:number){
   const start=positions.length/3
   for(const v of [-1,1])for(const w of [-1,1]){
     const p=kind===2?a:vec(a[0]+v*scale,a[1]+w*scale*1.64,a[2]+v*scale*.43)
     vertex(p,kind,u,c,alpha,v,w)
   }
   face(start)
 }
 // Each cross section uses two triangles. The fragment program feathers
 // the edges without a texture and without sorting the overlapping threads.
 function ribbon(n:number,kind:number,c:number,alpha:number,point:(u:number,side:number)=>P){
   const start=positions.length/3
   for(let j=0;j<=n;j++){
     const u=j/n
     for(const side of [-1,1])vertex(point(u,side),kind,u,c,alpha,side)
     if(j<n)face(start+j*2)
   }
 }
 for(const lamp of lanterns){
   const {x,z,color,edge,pad}=lamp,base=bridge(z),side=Math.sign(x)
   id=lamp.index
   const center=clamp(z,-5.95,11.95),petals=id+3
   for(let ring=0;ring<2;ring++){
     ribbon(ring?petals*6:32,0,ring?edge:color,1.23,(u,d)=>{
       const a=u*tau,r=(ring?.24+.104*cos(a*petals):.51)+d*(ring?.047:.079)
       const xx=pad+cos(a)*r,zz=center+sin(a)*r
       return vec(xx,ground(xx,zz)+.032,zz)
     })
   }
   for(let j=0;j<(lean?1:2);j++){
     ribbon(18,1,j?edge:color,.9,(u,d)=>{
       const r=sin(PI*u),w=j?1:-1
       return vec(pad+(x-pad)*u-side*(.25*r+.19*sin(u*tau)*w)+d*.047,base+.14+u*1.65,
         z+(center-z)*(1-u)+r*(.53*w+.18*sin(u*tau*2)))
     })
   }
   const y=base+1.79
   quad([x,y,z],2,1.39,color,.92,lean?.54:.73)
   quad([x,y,z],2,.65,edge,.49,.96)
   for(let j=0;j<(lean?4:11);j++)quad([x,y+.08,z],3,j,j%2?edge:color,j%3?.054:.085,1.67)
   for(let j=0;j<petals;j++){
     const a=tau*j/petals
     ribbon(lean?4:8,5,j%2?edge:color,1.18,(u,d)=>{
       const h=sin(u*PI),w=a+u*.44+.091*d*h
       const r=.27+.38*h+.046*d
       return vec(x+cos(w)*r,y-.33+.98*u+.027*d,z+sin(w)*r)
     })
   }
   if(id%2===0)for(let band=0;band<(lean?1:3);band++){
     ribbon(32,4,band?color:edge,band?.63:1.04,(u,d)=>{
       const h=sin(PI*u),r=h*sin(tau*2*u+band*2.09)
       return vec(x*(1-2*u),y+.24+h*1.57+r*.182+d*(band?.036:.069),z+.12*h+.18*r)
     })
   }
 }
 m.setVerticesData('position',positions,false,3)
 m.setVerticesData('normal',nodes,false,3)
 m.setVerticesData('color',colors,false,4)
 m.setVerticesData('uv',coords,false,2);m.setIndices(indices)
 // Include the largest camera-facing halo and the crest of the moving arch.
 const box=m.getBoundingInfo().boundingBox,margin=new Vector3(2.85,2.85,2.85)
 m.setBoundingInfo(new BoundingInfo(box.minimum.subtract(margin),box.maximum.add(margin)))
 m.isPickable=false
 const material=new ShaderMaterial('Огни Медного моста',s,{vertexSource:bridgeVertex,fragmentSource:bridgeFragment},{
   attributes:['position','normal','color','uv'],uniforms:['worldViewProjection','eye','time','quiet','economy','first','last','charges','completed'],needAlphaBlending:true
 })
 material.alphaMode=Constants.ALPHA_ADD
 material.backFaceCulling=false;material.disableDepthWrite=true
 m.material=material;m.freezeWorldMatrix()
 return {m,material}
}

export function bridgeLights(s:Scene,lean=false,world?:ShaderMaterial){
 let layer:ReturnType<typeof forgeLights>|undefined
 const at=new Float64Array(6).fill(-100),ranks=new Float32Array(3)
 const first=new Vector3(),last=new Vector3(),charges=new Vector3()
 const ages=new Float32Array(6),energy=new Float32Array(6)
 const west=new Vector3(),east=new Vector3()
 function illuminate(){
   world?.setVector3('westLamps',west.set(energy[0],energy[2],energy[4]))
   world?.setVector3('eastLamps',east.set(energy[1],energy[3],energy[5]))
 }
 let visible=false
 return {
   trigger(index:number,time:number,rank:number){
     if(!lanterns[index])return
     at[index]=time;ranks[index>>1]=clamp(rank,0,8)/8
   },
   update(t:number,eye:Vector3,x:number,z:number,mask:number,reduced:boolean,economy:boolean){
     const near=Math.abs(x)<30&&z> -35&&z<41
     if(!near){
       if(visible){layer?.m.setEnabled(false);visible=false;energy.fill(0);illuminate()}
       return
     }
     if(!layer)layer=forgeLights(s,lean)
     if(!visible){layer.m.setEnabled(true);visible=true}
     const mat=layer.material
     for(let i=0;i<6;i++){
       const age=max(0,t-at[i])
       // Remote flashes expire. Only the local hero keeps an illuminated seal.
       ages[i]=mask&(1<<i)?min(4,age):age<1.4?age:-1
       const pulse=reduced?0:max(0,1-Math.abs(age-.14)/.26)
       energy[i]=(ages[i]<0?.11:.55)+.65*pulse*pulse
     }
     illuminate()
     mat.setVector3('eye',eye)
     mat.setVector3('first',first.set(ages[0],ages[1],ages[2]))
     mat.setVector3('last',last.set(ages[3],ages[4],ages[5]))
     mat.setVector3('charges',charges.set(ranks[0],ranks[1],ranks[2]))
     mat.setFloat('time',t);mat.setFloat('quiet',+reduced)
     mat.setFloat('economy',+economy);mat.setFloat('completed',+(mask===allLights))
   }
 }
}
