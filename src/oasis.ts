import type {Scene} from '@babylonjs/core/scene'
import type {ShaderMaterial} from '@babylonjs/core/Materials/shaderMaterial'
import {devices,pendingDevice} from '../shared/tide.mjs'
import {ground,block} from './land'
import {Geo,bake,abs,cos,sin,PI,tau,blend,vec,tone,type P} from './geo'

const blue=0x0b677b,lapis=0x10385d,aqua=0x49fcf3,cream=0xffdb9c,ivory=0xffefb5,gold=0xffae3e,
 terracotta=0x99402a,red=0xc83623,dark=0x361b2c,wood=0x753120
const palms=[[-20,-41],[-10,-46],[-6,-48],[1,-41],[4,-42],[10,-46],[13,-41],[19,-48],[16,-50],[-19,-51],[-7,-55],[9,-57],[-20,-66],[20,-66],[4.4,-35],[9.6,-38]]
const pillars=[-20,-12,-4,4,12,20]
const mirrors=devices.filter(q=>q.quest>=12&&q.quest<18)
export function oasisBounds(){
 for(const [x,z] of palms)block(x,z,.49)
 for(const x of pillars)block(x,-55,.64)
 for(const d of mirrors)block(d.x,d.z,.7)
 for(const d of [-1,1])for(const z of [-59,-63,-67])block(d*20.8,z,.61)
 block(6.6,-49.7,1.63)
}
export function oasisScene(s:Scene,mat:ShaderMaterial,lowDetail=false){
 const g=new Geo(24000)
 // A sand ramp rises from the meadow onto the gardens. A single surface
 // carries the sand, tessellated ceramic and combat warnings.
 g.mode=21
 for(let x=-22;x<22;x+=1)for(let z=-81;z< -30;z++){
   if(z>=-40&&(x<4||x>=10)||z< -70&&x>=-3&&x<3)continue
   const pt=(a:number,b:number)=>vec(a,ground(a,b)+.012,b)
   g.quad(pt(x,z),pt(x+1,z),pt(x+1,z+1),pt(x,z+1),cream)
 }
 g.mode=0
 for(const d of [-1,1]){
   for(let j=0;j<14;j++){
     const x=d*(28+5*cos(17*j)),z=-40-j*3.2
     if(d>0&&z> -62||d<0&&z> -61)continue
     const w=4.4+sin(7*j)*1.3,h=4+3.1*cos(j*1.41)
     g.ball(x,8.38,z,w*1.38,h,6.6,terracotta,9,4,0,cream)
     if(j%3)g.ball(x+d*5,9,z,w*2,h+6.6,6,0xb14e36,8,4,0,0xffcb70)
   }
   for(let x=0;x<28;x+=4)if(x<3||x>10||d<0)g.ball(x*d,6,-38,5.1,4.2,2.2,terracotta,10,5,0,cream)
 }
 // Fluted onion domes with alternating ceramic ribs and a gilded finial.
 function dome(x:number,y:number,z:number,r:number,n=20){
   const profile=[[.84,0],[1,.21],[1.04,.45],[.94,.76],[.69,1.02],[.29,1.257],[.044,1.51]]
   let prev:P[]=[]
   g.mode=12
   for(const [w,h] of profile){
     const layer=g.ring(x,y+r*h,z,r*w,r*w,n)
     if(prev.length)for(let j=0;j<n;j++){
       const k=(j+1)%n
       g.quad(prev[j],prev[k],layer[k],layer[j],j%2?blue:lapis,j%2?0x159fa3:blue)
       if(j%2===0)g.rod(prev[j],layer[j],r*.014,r*.009,gold,4)
     }
     prev=layer
   }
   g.tube(x,y,z,r*.941,r*.967,.146*r,gold,n)
   g.rod([x,y+1.4*r,z],[x,y+2.013*r,z],r*.058,0,gold)
   g.ball(x,y+1.677*r,z,.102*r,.116*r,.102*r,ivory,8,4)
   g.mode=0
 }
 function pillar(x:number,y:number,z:number,h:number,w:number){
   g.tube(x,y,z,w,w*.72,h,terracotta,10,1,0,cream)
   for(const v of [0,.16,.79,.91]){
     g.tube(x,y+h*v,z,w*1.15,w*1.23,h*.076,v>.2?blue:lapis,10)
     g.mode=12;g.tube(x,y+h*(v+.07),z,w*1.27,w*1.35,.094,gold,10);g.mode=0
   }
 }
 function arch(x:number,y:number,z:number,r:number,h:number,side=false){
   const pt=(a:number,b:number,d:number)=>side?vec(x+d,y+b,z+a):vec(x+a,y+b,z+d)
   for(const d of [-1,1]){
     const span=(i:number,b:number,l:number)=>{
       const u=i/9
       return pt(d*r*(1-u**1.49+b*.133),h-r*1.24+r*(1.24*u**.86+b*.138),l)
     }
     for(let j=0;j<9;j++){
       const a=span(j,0,.26),b=span(j+1,0,.26)
       g.quad(a,b,span(j+1,0,-.26),span(j,0,-.26),lapis)
       for(const f of [-1,1]){
         const u=f*.26,c=span(j,1,u),e=span(j+1,1,u)
         g.quad(span(j,0,u),span(j+1,0,u),e,c,j%2?blue:lapis)
         g.quad(c,e,pt(e[side?2:0]-(side?z:x),h+.61,u),pt(c[side?2:0]-(side?z:x),h+.61,u),0xc47a40,cream)
         g.rod(c,e,.071,.071,gold,4)
       }
     }
   }
   g.mode=4;g.ball(x,y+h-.344,z,.135,.34,.135,aqua,6,4);g.mode=0
 }
 function tower(x:number,z:number,h:number,r:number){
   const y=ground(x,z)-.1
   g.tube(x,y,z,r,r*.75,h,0xb1532f,14,1,0,cream)
   for(const u of [.55,.8,.93]){
     g.tube(x,y+h*u,z,r*.9,r*1.22,.44,lapis,14)
     g.tube(x,y+h*u+.42,z,r*1.27,r*1.21,.178,gold,14)
   }
   for(let j=0;j<10;j++){
     const a=j*tau/10
     g.box(x+.788*r*sin(a),y+h*.711,z+.788*r*cos(a),r*.299,h*.11,.066,blue,a)
   }
   dome(x,y+h,z,r)
 }
 for(const x of pillars){
   pillar(x,10.43,-55,5.41,.481)
   if(x<20)arch(x+4,10.43,-55,4,5.77)
   if(abs(x)===4||abs(x)===20)tower(x,-55,abs(x)===4?10:13,.824)
 }
 g.box(0,16.96,-55,41,.42,.76,lapis)
 g.box(0,17.21,-55,41,.105,.87,gold)
 for(const d of [-1,1]){
   for(let j=0;j<4;j++){
     const z=-55-j*4
     if(j)pillar(20.8*d,11,z,5.25,.408)
     arch(20.8*d,11,z-2,2,4.69,true)
   }
   for(let j=0;j<3;j++){
     const x=d*(8+j*4.86)
     g.box(x,15,-74,5.3,9.3,7,0xcc7741)
     arch(x,11.09,-70.31,2.28,7.44)
     g.box(x,14,-70.455,3.8,5.68,.17,lapis)
     dome(x,19.5,-74,2.2)
   }
   tower(d*5.7,-71.66,15.77,1.44);tower(d*21.35,-72,17.48,1.61)
   for(let j=0;j<6;j++){
     const x=d*(2.5+j*3.4)
     g.box(x,17,-73,1.87,8.05,1,cream)
   }
 }
 for(const d of [-1,1]){
   g.box(4.57*d,16.7,-76,3.26,11.2,9.4,cream)
   g.box(3.76*d,16,-71.16,1.55,10.1,.42,lapis)
 }
 g.box(0,20.36,-76,6.21,3.9,9.4,cream)
 g.box(0,19.65,-71.16,6.2,2.9,.42,lapis)
 g.box(0,21.7,-75.5,12.8,.47,10,blue)
 arch(0,11,-70.71,4.66,9.9)
 dome(0,22,-76,6.51,36)
 for(let i=0;i<32;i++){
   const pt=(a:number,r:number)=>vec(r*cos(a*tau/32),19.14+.41*r*sin(a*tau/32),-70.75)
   g.mode=12;g.quad(pt(i,2.98),pt(i+1,2.98),pt(i+1,3.29),pt(i,3.29),gold,ivory)
   g.mode=4;g.tri(pt(i-.5,2.87),pt(i+.5,2.87),pt(i,i%2?2.54:1.757),blue,aqua,ivory)
 }
 g.mode=0
 // Date palms, individual folded leaflets, dates and ground cover.
 for(const [x,z] of palms){
   const y=ground(x,z),h=4.19+sin(x*15.3)
   const trunk=(i:number)=>vec(x+.61*sin(i*.112),y+h*i/10,z+.32*sin(i*.32))
   for(let j=0;j<10;j++)g.rod(trunk(j),trunk(j+1),.228-.008*j,.147-.004*j,j%2?wood:0xa36129,7)
   const [u,v,w]=trunk(10)
   g.mode=11
   for(let j=0;j<11;j++){
     const a=j*2.399+x,span=1.84+.54*sin(j*6.92),top=j%3*.56
     const pt=(t:number,d=0)=>vec(u+cos(a)*(span*t+d*d*.244)-sin(a)*d*.411,v+top*t+2.384*t-3.231*t*t-.32*d*d,w+sin(a)*(span*t+d*d*.244)+cos(a)*d*.411)
     for(let k=0;k<8;k++){
       const t=k/8,c=blend(0x134537,0xa0ae38,t)
       for(const d of [-1,1])g.tri(pt(t),pt(t+.164),pt(t+.04,d*sin(.26+t*2.99)),c,tone(c,1.25),0x6dad47)
     }
   }
   g.mode=0
   for(let j=0;j<7;j++)g.ball(u+.23*sin(j*4),v-.2,w+.23*cos(j*4),.093,.165,.093,j%2?gold:terracotta,5,3)
   for(let j=0;j<32;j++){
     const a=j*2.4,r=.65+.5*sin(j*5.17)
     g.tri([x-.21,y,z],[x+.21,y,z+.2],[x+r*cos(a),y+r*.6,z+sin(a)*r],0x104141,0x537336,0xbcc53b)
   }
 }
 // Canopies echo the three colours of the caravan.
 for(const [x,z,c] of [[11,-42,red],[-17,-49,blue],[-2,-42,0x963056]]){
   const y=ground(x,z)
   for(const d of [-1,1])for(const k of [-1,1])g.rod([x+2*d,y,z+k*1.28],[x+2*d,y+3.13,z+k*1.28],.059,.052,wood)
   for(let j=-5;j<5;j++){
     const pt=(u:number,v:number)=>vec(x+.41*u,y+3.06-.472*cos(.314*u)+.13*v,z+1.44*v)
     const color=j%2?c:ivory
     g.quad(pt(j,-1),pt(j+1,-1),pt(j+1,1),pt(j,1),color)
     for(const d of [-1,1])g.tri(pt(j,d),pt(j+1,d),[x+.41*(j+.5),y+2.23-.43*cos(.314*j),z+1.55*d],color,color,gold)
   }
 }
 function fountain(x:number,z:number,r:number){
   const y=ground(x,z)
   g.tube(x,y,z,r,r,.26,blue,16);g.tube(x,y+.26,z,r,r,.079,gold,16)
   g.mode=1;g.tube(x,y+.34,z,r*.93,r*.93,.01,0x1ba8af,16);g.mode=0
   g.tube(x,y+.358,z,.3,.15,1.42,lapis,9)
   g.tube(x,y+1.71,z,.14,r*.422,.22,gold,12)
   for(let i=0;i<12;i++){
     const pt=(u:number)=>vec(x+r*(.389+.396*u)*cos(i*tau/12),y+1.937+.23*u-1.771*u*u,z+r*(.389+.396*u)*sin(i*tau/12))
     g.mode=2;for(let j=0;j<7;j++)g.rod(pt(j/7),pt((j+1)/7),.018,.021,0x73ecf5,4)
   }
   g.mode=0
 }
 fountain(6.6,-49.7,1.54)
 for(const q of mirrors){
   const y=ground(q.x,q.z)
   if(q.quest===13)fountain(q.x,q.z,.691)
   else{
     g.tube(q.x,y,q.z,.65,.26,.88,lapis,8)
     g.mode=12;g.ball(q.x,y+1.51,q.z,.726,.726,.182,gold,14,6)
     g.mode=4;g.ball(q.x,y+1.51,q.z,.619,.619,.192,aqua,14,6);g.mode=0
   }
 }
 // The desert sits beyond the meadow's original sun map.
 mat.setTexture('oasisDepth',bake(g,s,lowDetail?512:768,74,-7,51))
 const chunks=g.tiles('Шафран',s,mat,13,0)
 g.mode=4
 for(let j=0;j<310;j++){
   const x=22*sin(j*5.46),z=-55+14*cos(j*3.19),y=ground(x,z)+3+2.94*sin(27.3*j)
   g.tri([x,y,z],[x+.084,y+.022,z],[x+.05,y+.051,z],gold,ivory,0xffffff)
 }
 const dust=g.make('Солнечная пыль',s,mat)
 for(let j=0;j<16;j++){
   const pt=(t:number,r:number)=>vec(r*cos(t*tau/16),r*sin(t*tau/16),0)
   g.tri(pt(j-.58,.569),pt(j+.58,.569),pt(j,j%2?.34:.95),aqua,ivory,gold)
 }
 const guide=g.make('Луч',s,mat)
 let last=-1,ox=0,oz=0
 return (t:number,x:number,z:number,low:boolean,tide?:{active:number,count:number,used:boolean})=>{
   const near=z< -23&&z> -92&&abs(x)<36
   if(t>last||abs(x-ox)+abs(z-oz)>4){
     for(const m of chunks){
       const {center:b,radius}=m.getBoundingInfo().boundingSphere
       const visible=near&&(x-b.x)**2+(z-b.z)**2<(radius+(low?27:39))**2
       if(visible!==m.isEnabled())m.setEnabled(visible)
     }
     last=t+.23;ox=x;oz=z
   }
   if(dust.isEnabled()!==near)dust.setEnabled(near)
   if(near)dust.position.set(1.43*sin(t*.4),.366*cos(t),sin(t*.53))
   const d=near&&tide&&tide.active>=12&&tide.active<18&&pendingDevice({tide})
   if(guide.isEnabled()!==!!d)guide.setEnabled(!!d)
   if(d){guide.position.set(d.x,ground(d.x,d.z)+2.936+.14*sin(t*3),d.z);guide.rotation.z=t;guide.rotation.y=t*.62}
 }
}
