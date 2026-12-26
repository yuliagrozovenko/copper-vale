import type {Scene} from '@babylonjs/core/scene'
import type {ShaderMaterial} from '@babylonjs/core/Materials/shaderMaterial'
import {Geo,bake,tau,PI,sin,cos,abs,vec,tone,type P} from './geo'
import {ground,block} from './land'
import {devices,pendingDevice} from '../shared/tide.mjs'
import {broadleaf} from './trees'

const sides=[-1,1],ivory=0xfff0cc,marble=0xefd6ad,navy=0x173e64,brass=0xb06c37,gold=0xfcc85a,
 sky=0x8eeeff,jade=0x188c94,glaze=0x1e72a4,iron=0x354763,stone=0x67637b,pearl=0xfff6df
const marks=devices.filter(q=>q.quest===85||q.quest===87)
const trees=[[-115,-87],[-95,-87],[-120,-101],[-90,-101],[-121,-118],[-89,-118]]
const lamps=[-87,-95,-103,-111,-121]
export function heightsBounds(){
 for(const d of sides){
   for(const z of lamps)block(-105+d*6.66,z,.38)
   for(let j=0;j<4;j++)block(-105+d*19.98,-89-10*j,1.9)
 }
 for(const [x,z] of trees)block(x,z,.72)
 for(const q of marks)block(q.x,q.z,.49)
}
// A ribbed dome with a flared drum, pierced lantern and gilded finial.
function dome(g:Geo,x:number,y:number,z:number,r:number,roof:number,n=16){
 const profile=[[.98,0],[1.04,.22],[1.02,.43],[.91,.63],[.64,.86],[.27,1.07],[.048,1.31]]
 let last:P[]=[]
 for(const [w,h] of profile){
   const ring=g.ring(x,y+r*h,z,w*r,w*r,n,0)
   if(last.length){
     g.join(last,ring,roof,tone(roof,1.11))
     for(let j=0;j<n;j+=2)g.rod(last[j],ring[j],.021*r,.018*r,gold,4,false)
   }
   last=ring
 }
 g.tube(x,y-.07*r,z,r*1.1,r*1.11,.079*r,gold,n)
 g.tube(x,y+1.25*r,z,.052*r,.008*r,r*.59,gold,7)
 g.mode=4
 g.ball(x,y+1.46*r,z,.091*r,.14*r,.091*r,0xffdb70,7,4)
 g.mode=0
}
function tower(g:Geo,x:number,y:number,z:number,r:number,h:number,roof:number){
 g.tube(x,y,z,r,r*.79,h,marble,12,1,0,pearl)
 for(const u of [.047,.74,.92,1])g.tube(x,y+h*u,z,r*(u<.1?1.13:.92),r*1.08,.214*r,u===.74?jade:gold,12)
 for(let j=0;j<8;j++){
   const a=j*PI/4
   g.tube(x+r*.781*cos(a),y+h,z+r*.781*sin(a),.103*r,.08*r,r*1.81,ivory,6)
 }
 g.mode=4;g.tube(x,y+h,z,.33*r,.21*r,1.65*r,sky,8);g.mode=0
 dome(g,x,y+h+r*1.75,z,1.18*r,roof,12)
}
function fall(g:Geo,x:number,y:number,z:number,w:number){
 g.mode=1
 for(let j=0;j<7;j++){
   const tip=(i:number,b:number)=>vec(x+w*(i/7-.5)*(1+b*.221),y-b*(y+16),z+b*.78+sin(i*4.74)*.11)
   g.quad(tip(j,0),tip(j+1,0),tip(j+1,1),tip(j,1),j%2?0x44c6eb:sky,pearl)
 }
 g.mode=0
}
function palace(g:Geo,x:number,y:number,z:number){
 g.box(x,y+3.46,z-2.03,29,12,5,ivory)
 g.box(x,y+9.74,z-2.03,30,1,6.6,navy)
 g.box(x,y+10.33,z-2.03,30.18,.18,6.81,gold)
 g.tube(x,y+10.4,z-3,6.75,6.41,3.54,ivory,24)
 dome(g,x,y+13.9,z-3,6.84,jade,24)
 for(const d of sides){
   tower(g,x+d*14,y-3,z+2,1.58,20.56,glaze)
   tower(g,x+d*7.26,y-3,z+1,1.01,15.7,gold)
   dome(g,x+d*10.51,y+10.47,z-2.4,2.38,glaze)
   tower(g,x+d*6.8,y+10.49,z-6,.84,9.3,gold)
   fall(g,x+d*10.53,y+8.8,z+1.15,3.15)
   for(let j=0;j<7;j++){
     const a=j*PI/7
     g.rod([x+d*(6.78+.26*sin(a)),y+11,z-2.13+j*.34],[x+d*6.64,y+13.9,z-2.13+j*.34],.072,.09,gold,5)
   }
 }
 // Recessed portico with three scalloped arches.
 for(let i=-1;i<=1;i++){
   const u=x+i*4.1,z0=z+.66
   g.box(u,y+2.35,z0,3.82,5.27,.14,navy)
   for(let j=0;j<14;j++){
     const arch=(k:number,r:number)=>vec(u+cos(PI*k/14)*r,y+4.94+r*sin(PI*k/14)*1.84,z0+.1)
     g.tri([u,y+4.9,z0+.1],arch(j,1.92),arch(j+1,1.92),navy,glaze,jade)
     g.rod(arch(j,1.98),arch(j+1,1.98),.114,.114,gold,6)
   }
   for(const d of sides){
     g.tube(u+d*1.98,y,z0+.1,.217,.151,5.06,ivory,8)
     g.tube(u+d*1.98,y+4.64,z0+.1,.165,.31,.38,gold,7)
     for(let j=0;j<5;j++)g.rod([u+d*.27,y+.28+j*.78,z0+.19],[u+d*1.45,y+1.47+j*.78,z0+.19],.034,.034,brass,4,false)
   }
   g.mode=4;g.rod([u,y+1.4,z0+.33],[u,y+5.69,z0+.33],.042,.059,sky,6);g.mode=0
 }
}
function lotus(g:Geo,x:number,y:number,z:number){
 g.tube(x,y,z,.42,.29,.26,navy,8)
 g.tube(x,y+.26,z,.24,.086,1.42,ivory,8)
 g.tube(x,y+1.65,z,.12,.476,.32,gold,8)
 g.mode=4;g.ball(x,y+2.34,z,.186,.48,.186,0x68fdff,8,4);g.mode=0
 for(let j=0;j<6;j++){
   const pt=(a:number,h:number,r:number)=>vec(x+cos(a*PI/3)*r,y+h,z+sin(a*PI/3)*r)
   g.tri(pt(j-.62,1.94,.37),pt(j+.62,1.94,.37),pt(j,2.69,.55),jade,gold,ivory)
 }
}
export function heights(s:Scene,mat:ShaderMaterial,low:boolean){
 const g=new Geo(56000)
 g.mode=21
 for(let i=72;i<=124;i++){
   const w=i<=84?2.36:20
   for(let j=0;j<4;j++){
     const pt=(a:number,b:number)=>{const x=-105+w*(a*.5-1);return vec(x,ground(x,-b)+.02,-b)}
     g.quad(pt(j,i-1),pt(j+1,i-1),pt(j+1,i),pt(j,i),marble)
   }
 }
 g.mode=0
 palace(g,-105,ground(-105,-124),-126.6)
 for(const d of sides){
   for(let j=0;j<13;j++){
     const x=-105+d*2.35,z=-71-j,y=ground(x,z)
     g.rod([x,y+.54,z],[x,ground(x,z-1)+.54,z-1],.083,.083,gold,6)
     if(j%3===0)g.tube(x,y,z,.145,.116,.84,navy,7)
   }
   for(let j=0;j<4;j++){
     const x=-105+d*20,z=-89-j*10,y=ground(x,z)
     g.box(x+d*2,y-2,z,4.14,4.12,10.05,stone)
     tower(g,x,y-.3,z,1.46,j%2?11:7,j%2?glaze:jade)
     if(j<3)fall(g,x+d*1.22,y+1.7,z-5,3.1)
     g.box(x,y+.124,z,.45,.37,10,ivory)
   }
   for(const z of lamps)lotus(g,-105+d*6.66,ground(-105,z),z)
   for(let j=0;j<8;j++){
     const x=-105+d*(34+9*cos(j*2.5)),z=-151+j*10,y=26+12*sin(j*2.8)
     g.tube(x,y-19,z,1.24,7,19,iron,9,1,.41,stone)
     g.tube(x,y,z,7.44,6.86,.98,jade,10)
     tower(g,x,y+.51,z,2.42,8+j%3*3,glaze)
     if(j%2)fall(g,x,y+1,z+7,2.6)
   }
 }
 for(const [x,z] of trees)broadleaf(g,x,ground(x,z),z,8.52,0xc45fb8,low)
 for(const {x,z,quest} of marks){
   const y=ground(x,z)
   g.mode=0;g.tube(x,y,z,.39,.244,1.33,marble,8)
   g.tube(x,y+1.31,z,.29,.488,.241,gold,8)
   if(quest===85){
     g.tube(x,y+1.51,z,.039,.037,1.42,brass,6)
     g.mode=13;g.tri([x,y+2.89,z],[x,y+2.14,z],[x+.997,y+2.47,z],0xf43a72,gold,ivory)
   }else{
     g.mode=4;g.ball(x,y+2.09,z,.345,.479,.345,sky,10,5)
   }
 }
 const depth=bake(g,s,low?512:768,74,97,102)
 const tiles=g.tiles('Высоты',s,mat,13,0).map(m=>({m,b:m.getBoundingInfo().boundingSphere}))
 for(let i=0;i<(low?64:147);i++){
   const x=-105+19*cos(i*3.71),z=-105+19*sin(i*1.83),y=ground(x,z)+3+sin(i*2.71)*1.8
   g.mode=22+i%4;g.tri([x,y,z],[x+.17,y+.067,z-.11],[x+.04,y+.17,z],0xff69ab,pearl,0xffaed5)
 }
 const petals=g.make('Цветение высот',s,mat)
 g.mode=4
 for(let j=0;j<8;j++){
   const pt=(k:number)=>vec(.31*cos(k*tau/8),.04,.31*sin(k*tau/8))
   g.tri(pt(j),pt(j+1),[0,-.52,0],gold,pearl,sky)
 }
 const pin=g.make('Ключ шлюза',s,mat)
 let was=false,last=0,ox=0,oz=0
 return(t:number,x:number,z:number,economy:boolean,tide?:{active:number,count:number,used:boolean})=>{
   const near=z< -64&&x< -80
   if(near!==was||t>=last||abs(x-ox)+abs(z-oz)>4){
     if(near&&z<=-74)mat.setTexture('clockDepth',depth)
     for(const {m,b} of tiles){
       const visible=near&&(b.center.z< -124||(x-b.center.x)**2+(z-b.center.z)**2<(b.radius+(low||economy?32:52))**2)
       if(visible!==m.isEnabled())m.setEnabled(visible)
     }
     petals.setEnabled(near);was=near;last=t+.24;ox=x;oz=z
   }
   const q=near&&tide&&tide.active>=84&&tide.active<90&&pendingDevice({tide})
   if(pin.isEnabled()!==!!q)pin.setEnabled(!!q)
   if(q){pin.position.set(q.x,ground(q.x,q.z)+3.36+.14*sin(3*t),q.z);pin.rotation.y=t*1.67}
 }
}
