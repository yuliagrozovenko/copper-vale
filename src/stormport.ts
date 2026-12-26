import type {Scene} from '@babylonjs/core/scene'
import type {ShaderMaterial} from '@babylonjs/core/Materials/shaderMaterial'
import {Geo,bake,tau,PI,sin,cos,abs,vec,tone,type P} from './geo'
import {ground,block} from './land'
import {devices,pendingDevice} from '../shared/tide.mjs'

const sides=[-1,1],ivory=0xffe6bc,slate=0x323d4d,ink=0x192f3e,pine=0x854531,
 cedar=0x572f2c,brass=0xcd8743,gold=0xffcf73,amber=0xffaa40,ice=0x72ffff,
 teal=0x116372,blue=0x173e58,red=0xc83127,dark=0x331523
const marks=devices.filter(q=>q.quest===73||q.quest===75)
const lights=[-89,-96,-103,-115,-124]
export function portBounds(){
 for(const d of sides){
   for(const x of lights)block(x,-51+3.46*d,.43)
   for(const x of [-93,-107])block(x,-51+8*d,.7)
   for(let j=0;j<4;j++)if(d>0||j===0||j===3)block(-93-8*j,-51+19.15*d,3.54,1.22,10)
 }
 for(const q of marks)block(q.x,q.z,.52)
}
function rope(g:Geo,a:P,b:P,sag:number,w=.038,color=cedar,flags=false){
 const at=(t:number)=>vec(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-sag*4*t*(1-t),a[2]+(b[2]-a[2])*t)
 for(let j=0;j<12;j++){
   const p=at(j/12),q=at((j+1)/12)
   g.rod(p,q,w,w,color,4,false)
   if(flags&&j%3!==0){
     const u=at((j+.5)/12)
     g.tri(p,q,[u[0]+.43,u[1]-1.08,u[2]+.32],j%4?red:ivory,j%4?red:ivory,gold)
   }
 }
}
function lamp(g:Geo,x:number,y:number,z:number,h:number,c=amber){
 g.mode=0;g.tube(x,y-.15,z,.26,.159,h+.15,ink,9)
 g.mode=12;g.tube(x,y+h,z,.176,.327,.16,brass,9)
 const p=y+h+.16
 g.mode=4;g.tube(x,p,z,.23,.27,.54,c,8,1,0,ivory)
 g.mode=12;g.tube(x,p+.54,z,.366,.021,.35,teal,8,1,0,gold)
 for(const d of sides)for(const e of sides)
   g.rod([x+d*.16,p,z+e*.16],[x+d*.203,p+.54,z+e*.203],.027,.023,cedar,5)
 g.mode=0
}
function warehouse(g:Geo,x:number,z:number,d:number,j:number){
 const base=ground(x,z)-.23,h=5+(j%3)*1.37,c=j%2?teal:red
 g.box(x,base+h/2,z,7,h,2.4,j%2?0x9ca8a3:0xcb9e72)
 for(const e of sides){
   const f=z-1.23*d
   for(let i=0;i<3;i++){
     const px=x+e*(.32+i*1.42)
     g.box(px,base+h*.5,f,.17,h,.22,cedar)
     if(i!==2){
       g.mode=4;g.box(px+e*.7,base+h*.68,f,.82,.99,.14,j%2?amber:ivory);g.mode=0
       g.box(px+e*.7,base+h*.68,f-d*.071,.055,.99,.1,cedar)
     }
   }
   for(let r=0;r<3;r++)g.box(x,base+r*h*.46,f,7.18,.19,.3,pine)
   g.tri([x,base+h,f],[x+e*3.47,base+h,f],[x,base+h+2.56,f],pine)
   for(let i=0;i<9;i++){
     const b=(i+.5)*.417
     g.box(x+e*b,base+h+2.58-.72*b,z,.49,.43,3.6,tone(c,.87+.11*cos(i)))
   }
 }
 for(let i=0;i<9;i++){
   const pt=(a:number,b:number)=>vec(x-3.48+.774*a,base+3.61-b*.74,z-d*(1.22+b*2.7))
   g.quad(pt(i,0),pt(i+1,0),pt(i+1,1),pt(i,1),i%2?ivory:c)
 }
 g.tube(x-1.62,base+h,z,.42,.49,3.67,slate,8)
}
function ship(g:Geo,low:boolean){
 // Carvel planking follows the waterline and rises into two raised castles.
 const rim=(a:number,b:number,d:number):P=>[13.8*a,-1.69+5.23*b+1.84*a**4,d*(1.26+2.25*b)*(1-.972*Math.pow(abs(a),2.71))]
 for(const d of sides){
   for(let j=0;j<34;j++){
     const a=j/17-1,b=(j+1)/17-1
     for(let i=0;i<8;i++){
       g.mode=i===6?12:0
       g.quad(rim(a,i/8,d),rim(b,i/8,d),rim(b,(i+1)/8,d),rim(a,(i+1)/8,d),i===6?brass:i>=4?ink:pine,i===6?gold:i>=4?blue:cedar)
     }
     g.rod(rim(a,1,d),rim(b,1,d),.127,.127,gold,6,false)
     if(j%2===0&&abs(a)<.88){
       const [x,y,z]=rim(a,.715,d)
       g.mode=4;g.ball(x,y,z,.22,.21,.128,amber,7,4);g.mode=0
     }
   }
   g.rod([11,4,0],[19,8.3,0],.21,.09,pine,8)
 }
 for(const [x,h,r] of [[-8,16,4.2],[0,23,6.27],[8,18,4.63]]){
   g.tube(x,2,0,.33,.15,h-2,cedar,9)
   g.tube(x,h-1.39,0,.52,1.14,.91,ink,10)
   g.tube(x,h-.56,0,1.17,1.17,.16,gold,10)
   for(const d of sides){
     rope(g,[x,h,0],[x+3.11,4,d*3.42],.42)
     rope(g,[x,h,0],[x-3.11,4,d*3.42],.42)
   }
   for(const k of [0,1]){
     const y=h-1.81-k*(h-5.8)*.403,w=r*(k?1:.75)
     const pt=(u:number,v:number)=>vec(x-.636*w*u+.34+1.95*sin(v*PI)*(1-.77*u*u),y-v*(h-5.85)*.39+.72*v*u*u,w*u+.46*sin(v*PI))
     g.rod(pt(-1.11,0),pt(1.11,0),.145,.145,cedar,7)
     const n=low?8:16
     for(let i=0;i<n;i++)for(let j=0;j<8;j++){
       const a=2*i/n-1,b=2*(i+1)/n-1,u=j/8,v=(j+1)/8
       const c=i===0||i===n-1||j===7?gold:x===0?red:k?ivory:0x9a1f2c
       g.quad(pt(a,u),pt(b,u),pt(b,v),pt(a,v),tone(c,.81),c)
     }
     for(const d of sides)g.tri(pt(0,.15),pt(d*.36,.48),pt(0,.82),gold,ivory,gold)
   }
   g.tri([x,h,0],[x,h+1.48,0],[x-5,h+.54,.92],red,red,amber)
 }
 g.mode=0
}
function lightHouse(g:Geo){
 const x=-137,z=-42
 for(let j=0;j<21;j++){
   const a=tau*j/21,r=4+3*sin(j*12.23)
   g.tube(x+r*1.69*cos(a),-3,z+r*sin(a),3.49,2.22,9+4*cos(j*.57),slate,7,.98,a,0x899aa0)
 }
 for(let j=0;j<9;j++){
   g.mode=0;g.tube(x,6+j*2,z,4.2-.19*j,4.01-.19*j,2,j===3||j===6?red:0xe9d2ac,24)
   g.tube(x,6+j*2,z,4.31-.19*j,4.3-.19*j,.17,slate,24)
   if(j%2===0)for(let k=0;k<8;k++){
     const a=k*tau/8
     g.mode=4;g.ball(x+(4.1-.19*j)*cos(a),7+j*2,z+(4.1-.19*j)*sin(a),.258,.54,.258,amber,7,5)
   }
 }
 g.mode=12;g.tube(x,24,z,2.76,4.12,1,teal,22,1,0,gold)
 g.mode=4;g.tube(x,25,z,2.03,2.03,3.33,amber,24,1,0,ivory)
 g.mode=0
 for(let k=0;k<12;k++){
   const a=tau*k/12
   g.tube(x+2.23*cos(a),25,z+2.23*sin(a),.134,.136,3.45,ink,6)
 }
 g.tube(x,28.28,z,3.48,.21,4.48,teal,20,1,0,brass)
 g.tube(x,32,z,.15,.046,3,brass,8)
}
export function portScene(s:Scene,mat:ShaderMaterial,low:boolean){
 const g=new Geo(56000)
 g.mode=21
 for(let i=-126;i< -78;i++){
   const b=i< -88?20:2.44
   const pt=(x:number,z:number)=>vec(x,ground(x,z)+.011,z)
   for(let j=-b;j<b;j+=2){
     const z=-51+j,v=Math.min(-51+b,z+2)
     g.quad(pt(i,z),pt(i+1,z),pt(i+1,v),pt(i,v),ivory)
   }
 }
 for(const d of sides){
   g.mode=0
   for(let i=-126;i<=-88;i+=2){
     if(d<0&&abs(i+105)<3.15)continue
     g.box(i,1,-51+d*19.98,2.01,6,.22,slate)
     g.tube(i,-1,-51+d*20, .29,.242,ground(i,-51)+2.21,cedar,8)
   }
   for(let j=0;j<4;j++)if(d>0||j===0||j===3)warehouse(g,-93-j*8,-51+19.15*d,d,j)
   for(let i=-88;i<=-78;i+=2){
     const z=-51+d*2.42
     lamp(g,i,ground(i,-51),z,.92,ice)
     if(i< -78)rope(g,[i,ground(i,-51)+1,z],[i+2,ground(i+2,-51)+1,z],.21)
   }
   for(const x of lights)lamp(g,x,ground(x,-51),-51+3.46*d,1.69)
   for(const x of [-93,-107]){
     const z=-51+8*d,y=ground(x,z)
     g.tube(x,y-.5,z,.468,.206,10.6,pine,9)
     for(let j=0;j<4;j++)g.tube(x,y+j*2,z,.479-.05*j,.47-.05*j,.25,brass,8)
     rope(g,[x,y+9.84,z],[x-4,y,z+d*1.5],.26)
     lamp(g,x,y+9.95,z,.2,ice)
   }
   for(let i=0;i<15;i++){
     const x=-156-i*3.74,z=-51+d*(7+3.53*i)
     g.tube(x,-5,z,7.51,1.82,10+11*cos(i*.72)**2,ink,7,1,i,0x81949a)
   }
 }
 for(const x of [-93,-107])rope(g,[x,ground(x,-51)+9.8,-59],[x,ground(x,-51)+9.8,-43],1.26,.051,pine,true)
 for(let i=0;i<11;i++){
   const z=-71+i*4
   g.tube(-126,-2,z,.448,.33,ground(-126,z)+3,cedar,8)
 }
 for(const q of marks){
   const {x,z}=q,y=ground(x,z)
   if(q.quest===73)lamp(g,x,y,z,1.26,z< -51?0xff3021:0x2dff92)
   else{
     g.tube(x,y,z,.29,.26,1.25,teal,8)
     g.tube(x,y+1.25,z,.046,.023,2.06,brass,6)
     g.tri([x,y+3.28,z],[x,y+2.49,z],[x+.33,y+2.92,z+1.14],z===-54.5?amber:z> -51?red:ice)
   }
 }
 lightHouse(g)
 const depth=bake(g,s,low?512:768,74,101,47)
 const tiles=g.tiles('Порт',s,mat,11,0).map(m=>({m,b:m.getBoundingInfo().boundingSphere}))
 ship(g,low)
 const hull=g.make('Буревестник',s,mat)
 hull.rotation.y=-.83
 g.mode=1;g.quad([-203,1,-119],[-82,1,-119],[-82,1,21],[-203,1,21],teal)
 const sea=g.make('Прибой',s,mat)
 g.mode=4
 for(let j=0;j<8;j++){
   const a=tau*j/8
   g.rod([.31*cos(a),.4,.31*sin(a)],[0,-.17,0],.051,0,amber,6)
 }
 const pin=g.make('Сигнал порта',s,mat)
 let was=false,last=0,ox=0,oz=0
 return(t:number,x:number,z:number,economy:boolean,tide?:{active:number,count:number,used:boolean})=>{
   const near=z< -29&&z> -74&&x< -73
   if(near!==was||t>=last||abs(x-ox)+abs(z-oz)>4){
     if(near)mat.setTexture('clockDepth',depth)
     for(const {m,b} of tiles){
       const visible=near&&(b.center.x< -126||(x-b.center.x)**2+(z-b.center.z)**2<(b.radius+(low||economy?32:47))**2)
       if(visible!==m.isEnabled())m.setEnabled(visible)
     }
     sea.setEnabled(near);hull.setEnabled(near)
     was=near;last=t+.24;ox=x;oz=z
   }
   if(near){
     hull.position.set(-138,1.68+.37*sin(t*1.12),-62)
     hull.rotation.x=.037*sin(t*.71);hull.rotation.z=.034*cos(t*1.13)
   }
   const q=near&&tide&&tide.active>=72&&pendingDevice({tide})
   if(pin.isEnabled()!==!!q)pin.setEnabled(!!q)
   if(q){pin.position.set(q.x,ground(q.x,q.z)+3.71+.16*sin(3*t),q.z);pin.rotation.y=t*1.98}
 }
}
