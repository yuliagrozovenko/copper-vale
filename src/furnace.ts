import type {Scene} from '@babylonjs/core/scene'
import type {ShaderMaterial} from '@babylonjs/core/Materials/shaderMaterial'
import {Geo,abs,cos,sin,tau,vec,tone,type P} from './geo'
import {ground,block} from './land'
import {devices,pendingDevice} from '../shared/tide.mjs'

const sides=[-1,1],rock=0x323142,slate=0x4c5369,black=0x161523,iron=0x212535,
 brass=0xb76827,gilt=0xffbc55,heat=0xff4309,fire=0xffba39,ice=0x3ee5fa
const machines=devices.filter(q=>q.quest===103||q.quest===105)
const halls=[94,102,113,123]
export function furnaceBounds(){
 for(const {x,z} of machines)block(x,z,.57)
 for(const d of sides){
   block(-56+d*12.6,88.6,9.3,1.71,24)
   block(-56+d*21.6,108,2.97,19,24)
 }
 block(-56,128.8,20,3.54,25)
 for(const d of sides)for(const z of halls)block(-56+6.6*d,z,1.05)
}
function chain(g:Geo,x:number,y:number,z:number,n:number){
 g.mode=12
 for(let j=0;j<n;j++){
   const point=(i:number)=>vec(x+(j%2?.02:.143)*sin(i),y-j*.49+.325*cos(i),z+(j%2?.143:.02)*sin(i))
   for(let i=0;i<8;i++)g.rod(point(i*tau/8),point((i+1)*tau/8),.042,.042,j%3?iron:brass,4,false)
 }
}
function wheel(g:Geo,x:number,y:number,z:number,r:number,n:number){
 const pt=(i:number,w:number,h=0)=>vec(x+r*w*sin(tau*i/n),y+r*w*cos(tau*i/n),z+r*h)
 for(let i=0;i<n;i++){
   g.mode=12
   g.quad(pt(i,.8),pt(i,1),pt(i+1,1),pt(i+1,.8),brass,gilt)
   g.quad(pt(i,1),pt(i,1,.17),pt(i+1,1,.17),pt(i+1,1),iron,slate)
   g.quad(pt(i,.99),pt(i,1.12),pt(i+.52,1.12),pt(i+.52,.99),brass,gilt)
   if(i%3===0)g.rod(pt(i,.13),pt(i,.91),.061*r,.034*r,brass,6,false)
   g.mode=4
   g.tri(pt(i,.88,-.012),pt(i+.86,.88,-.012),pt(i+.43,.967,-.012),fire,gilt,heat)
   g.quad(pt(i,.72,.01),pt(i,.756,.01),pt(i+1,.756,.01),pt(i+1,.72,.01),fire,heat)
 }
 g.ball(x,y,z,.218*r,.218*r,.203*r,heat,12,6,0,fire);g.mode=0
}
function arch(g:Geo,z:number,d:number,low:boolean){
 const x=-56+6.6*d,y=ground(x,z)
 g.mode=0;g.tube(x,y,z,1.35,.86,1.6,rock,8)
 g.tube(x,y+1,z,.953,.71,10,iron,8,1,0,slate)
 for(let i=0;i<8;i++){
   const a=tau*(i+.5)/8
   g.mode=i%2?12:4
   g.rod([x+sin(a)*.879,y+1,z+cos(a)*.879],[x+sin(a)*.715,y+9.58,z+cos(a)*.715],i%2?.166:.051,i%2?.142:.046,i%2?brass:heat,6,false)
 }
 for(const v of [.17,.72,1.34,1.66,6.42,8.85,9.23]){
   g.mode=12;g.tube(x,y+v,z,v<2?1.32:1.04,v<2?1.224:1.13,.214,brass,8,1,0,gilt)
 }
 const pts=[vec(x,y+5.88,z),vec(x-d*.823,y+8.57,z),vec(-56+d*4.31,y+10.27,z),vec(-56+d*2.7,y+11.1,z),vec(-56,y+11.97,z)]
 for(let i=1;i<pts.length;i++){
   const a=pts[i-1],b=pts[i]
   g.mode=0;g.rod(a,b,.82,.836,slate,8,false)
   g.mode=12;g.rod([a[0],a[1],z-.803],[b[0],b[1],z-.803],.149,.152,brass,6,false)
   g.mode=4;g.rod([a[0],a[1]-.477,z-.591],[b[0],b[1]-.477,z-.591],.034,.035,fire,5,false)
 }
 g.mode=12
 for(let i=0;i<3;i++)g.tube(x,y+2.6+i*.21,z-1.11,.482+i*.11,.597+i*.11,.217,brass,8)
 for(let i=0;i<9;i++){
   const a=tau*i/9
   g.mode=4;g.rod([x+.35*cos(a),y+3.1,z-1.11+.33*sin(a)],[x+.43*cos(a+.53),y+4.22+.42*cos(a*3),z-1.11+.37*sin(a+.6)],.19,.007,i%3?heat:fire,5)
 }
 if(!low||z!==123)chain(g,-56+d*4.48,y+10,z,9+(z%3))
 g.mode=0
}
export function furnaceScene(s:Scene,mat:ShaderMaterial,low:boolean){
 const g=new Geo(64000)
 g.mode=21
 for(let i=82;i<126;i++){
   const w=i<90?2.45:19.97
   const pt=(x:number,z:number)=>vec(-56+x,ground(-56,z)+.021,z)
   g.quad(pt(-w,i),pt(w,i),pt(w,i+1),pt(-w,i+1),slate)
 }
 for(const d of sides){
   for(const z of halls)arch(g,z,d,low)
   for(let j=0;j<20;j++){
     const x=-56+d*2.46,z=82+j*.4,y=ground(x,z)
     g.mode=12;g.box(x,y+.31,z,.29,.57,.348,brass)
     if(j%4===0){
       g.mode=0;g.tube(x,y,z,.38,.27,1.62,iron,7)
       g.mode=4;g.ball(x,y+1.63,z,.196,.396,.193,heat,7,5,0,fire)
     }
   }
   for(let j=0;j<6;j++){
     const z=91+6*j,x=-56+d*18.6
     g.mode=0;g.box(x+3*d,10,z,4,23,5.95,rock)
     for(const h of [2.4,8.4,14.4]){
       g.mode=12;g.box(x+.946*d,h,z,.56,.47,6.05,brass)
       g.mode=0;g.box(x+1.14*d,h+2.81,z,.51,5,4.14,iron)
       g.mode=4;g.box(x+.781*d,h+2.78,z,.111,4.41,2.1,j%3?heat:ice)
       for(let i=-1;i<=1;i++)g.box(x+.66*d,h+2.76,z+.67*i,.24,4.57,.25,black)
     }
     if(j%2===0)chain(g,x,17,z,21)
   }
   for(let j=0;j<15;j++){
     const x=-56+d*(7.58+(j%3)*3.73),z=92+(j*13%32)
     const y=ground(x,z)
     g.mode=12;g.rod([x,y-.08,z],[x+d*1.52,y-.08,z],.17,.19,brass,7)
     if(j%3===0)for(let k=-2;k<=2;k++){
       g.mode=4
       g.rod([x+k*.19,y,z],[x+k*.47,y+.57+.81*cos(k*.73),z+.23*sin(k*7)],.168,.017,k%2?0x428ddd:ice,5)
     }
   }
 }
 // The molten falls stream behind the retaining wall and through the grate.
 for(let i=-9;i<=9;i++){
   const x=-56+2.3*i,z=126.27-.47*cos(i*4)
   g.mode=0;g.tube(x,-1,z+1.31,2.23,1.94,28+.61*sin(i),rock,7)
   if(abs(i)%3===1){
     g.mode=21;g.quad([x-1.13,1,z-.68],[x+1.13,1,z-.68],[x+1.02,22,z-.68],[x-1.02,22,z-.68],heat)
   }else{
     g.mode=12;g.tube(x,1,z-.37,1.48,1.1,19,iron,8)
     for(let j=0;j<6;j++)g.tube(x,3+j*3,z-.37,1.56,1.57,.23,brass,8)
   }
 }
 for(let j=0;j<14;j++){
   const z=89+3*j
   g.mode=0;g.box(-56,23.5,z,44,2.34,3.24,black)
   for(let i=0;i<(low?6:14);i++){
     const x=-56+20*sin(i*7.5+j*4.41)
     g.tube(x,19.5+1.83*cos(i*1.86-j),z,.053,1.98,5,tone(rock,.94+.17*sin(i)),5)
   }
 }
 for(const d of sides){
   g.mode=0;g.box(-56+12.6*d,9,88.6,17,28,2.14,rock)
   g.mode=12;g.box(-56+d*3.48,7.3,88.6,.865,16,2.38,brass)
   g.mode=4;g.box(-56+d*3.48,7.3,87.29,.127,14.6,.123,heat)
 }
 g.mode=0;g.box(-56,18,88.6,13,9,2.51,iron)
 for(const {x,z} of machines){
   const y=ground(x,z)
   g.mode=12;g.tube(x,y,z,.79,.51,1.52,iron,9)
   for(const h of [.26,1.21,1.44])g.tube(x,y+h,z,.666,.688,.13,brass,9)
   wheel(g,x,y+1.73,z-.29,.68,12)
 }
 const tiles=g.tiles('Горнило',s,mat,11,0).map(m=>({m,b:m.getBoundingInfo().boundingSphere}))
 wheel(g,0,0,0,6.13,48)
 const sun=g.make('Диск плавильни',s,mat)
 sun.position.set(-56,14.45,124.91)
 wheel(g,0,0,0,1.67,18)
 const clock=g.make('Клеймо мастера',s,mat)
 clock.position.set(-56,ground(-56,94)+8.27,93.94)
 for(let i=0;i<(low?155:414);i++){
   const x=-56+15*sin(i*3.49),z=108+16*sin(i*2.34),y=ground(x,z)+3.6+sin(i*4)*2
   g.mode=22+i%4
   g.tri([x-.026,y,z],[x+.026,y,z],[x,y+.143,z],i%4?fire:ice)
 }
 const sparks=g.make('Летящие угли',s,mat)
 wheel(g,0,0,0,.39,12)
 const mark=g.make('Руна мехов',s,mat)
 let active=false,until=-1,ox=0,oz=0
 return(t:number,x:number,z:number,economy:boolean,tide?:{active:number,count:number,used:boolean})=>{
   const near=z>76&&x>=-75&&x< -32
   if(near!==active||near&&(t>until||abs(x-ox)+abs(z-oz)>4)){
     for(const {m,b} of tiles){
       const show=near&&(x-b.center.x)**2+(z-b.center.z)**2<(b.radius+(economy||low?34:51))**2
       if(m.isEnabled()!==show)m.setEnabled(show)
     }
     sun.setEnabled(near);clock.setEnabled(near);sparks.setEnabled(near)
     active=near;until=t+.255;ox=x;oz=z
   }
   if(!near){if(mark.isEnabled())mark.setEnabled(false);return}
   sun.rotation.z=t*.096;clock.rotation.z=-t*.261
   const q=tide&&tide.active>=102&&tide.active<108&&pendingDevice({tide})
   if(mark.isEnabled()!==!!q)mark.setEnabled(!!q)
   if(q){mark.position.set(q.x,ground(q.x,q.z)+2.97+.16*sin(3*t),q.z);mark.rotation.y=t*1.4}
 }
}
