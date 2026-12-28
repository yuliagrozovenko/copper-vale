import {Constants} from '@babylonjs/core/Engines/constants'
import {ShaderMaterial} from '@babylonjs/core/Materials/shaderMaterial'
import type {Scene} from '@babylonjs/core/scene'
import {Geo,cos,sin,PI,tau,type P} from './geo'

// Six spectra shared by all 66 paths. Use the same mesh for simultaneous
// casts of different schools, including mirrored spirals.
const spectra=[0xffbf42,0x33aaff,0x9061ff,0x38f9ad,0xff478d,0xff6027]
const school=[
 0,1,1,4,1,0,1,2,1,0,4,3,0,2,0,5,4,1,2,3,0,3,
 2,1,5,1,0,4,5,1,5,2,0,1,3,0,1,0,5,5,1,4,3,2,
 0,4,3,1,0,1,1,2,5,1,0,2,4,1,0,3,3,2,5,4,0,1
]
export function spectrum(path:number){return spectra[school[path]]}

// RGB stores intensity, white core and local delay. The envelope is
// interpolated from the edges, so a streak needs no texture or bloom pass.
const vertexSource=`
precision highp float;
attribute vec3 position;
attribute vec4 color;
uniform mat4 worldViewProjection;
uniform vec4 spell;
varying vec3 light;
void main(){
 float age=spell.w;
 float u=age*1.28-color.b*.28;
 float alpha=smoothstep(.0,.24,u)*(1.-smoothstep(.43,1.,u));
 vec3 p=position;
 if(p.y>.015){
   p.y+=age*age*(.48+color.b*.63);
   p.xz*=1.13-.47*age;
 }
 light=alpha*color.r*mix(spell.rgb,vec3(1.),color.g*.85);
 gl_Position=worldViewProjection*vec4(p,1.);
}`
const fragmentSource=`
precision highp float;
varying vec3 light;
void main(){gl_FragColor=vec4(light,1.);}`

export function radiance(s:Scene){
 const mat=new ShaderMaterial('Спектр',s,{vertexSource,fragmentSource},{
   attributes:['position','color'],uniforms:['worldViewProjection','spell'],needAlphaBlending:true
 })
 mat.backFaceCulling=false
 mat.disableDepthWrite=true
 mat.alphaMode=Constants.ALPHA_ADD
 mat.onBindObservable.add(mesh=>{
   if(!mesh)return
   const {hue,age}=mesh.metadata
   mesh.subMeshes[0].effect?.setFloat4('spell',(hue>>16)/255,(hue>>8&255)/255,(hue&255)/255,age)
 })
 const g=new Geo()
 const point=(a:number,r:number,y=0):P=>[r*cos(a),y,r*sin(a)]
 function stroke(a:P,b:P,c:P,d:P,from:number,to:number){
   // Fade across the width of the band, retaining the time at either end.
   g.tri(a,b,c,from,to,to&255)
   g.tri(c,d,a,to&255,from&255,from)
 }
 for(let arm=0;arm<6;arm++){
   const a=arm*tau/6
   // Leave the central target and segments of each danger marker visible.
   for(let i=0;i<10;i++){
     const x=a+i*.085,y=x+.085
     const core=(j:number)=>(Math.round(227*sin(PI*j/10))<<16)|0x4830
     for(const edge of [1.035,1.26])
       stroke(point(x,1.16),point(y,1.16),point(y,edge),point(x,edge),core(i),core(i+1))
   }
   const tip=point(a-.1,1.42),root=point(a-.1,.94)
   for(const d of [-1,1]){
     g.tri(root,point(a-.1+d*.07,1.15),tip,0x6a0022,0xfaac22,0x320022)
     g.tri(root,point(a-.1+d*.15,1.15),tip,0x3f0022,0x000022,0x3f0022)
   }
   // Helical ribbons skim the ground, then curl inwards above the glyph.
   if(arm%2===0){
     const ribbon=(t:number,d:number)=>point(a+2.32*t,1.27-.32*t*t,.06+1.74*t*t+d*sin(PI*t))
     const value=(t:number)=>(Math.round(236*sin(PI*t))<<16)|0x4900|Math.round(255*t)
     for(let i=0;i<16;i++){
       const t=i/16,u=t+1/16
       for(const d of [-.22,.082])
         stroke(ribbon(t,0),ribbon(u,0),ribbon(u,d),ribbon(t,d),value(t),value(u))
     }
   }
   for(let i=0;i<4;i++){
     const t=a+1.81*i+.34,r=.61+(arm*7+i*3)%11*.078,h=.12+(arm*4+i*7)%17*.086
     const seed=(arm*71+i*107)%256,length=i?.11:.26
     for(const d of [-1,1]){
       const star:P=[r*cos(t)-d*.056*sin(t),h,r*sin(t)+d*.056*cos(t)]
       for(const e of [-1,1])
         g.tri(point(t,r,h),star,point(t,r,h+e*length),0xffbd00|seed,seed,seed)
     }
   }
 }
 const mesh=g.make('Сияние заклинания',s,mat)
 mesh.setEnabled(false)
 return mesh
}
