import type {Scene} from '@babylonjs/core/scene'
import type {ShaderMaterial} from '@babylonjs/core/Materials/shaderMaterial'
import {Geo,bake,abs,sin,cos,tau,PI,vec,tone,type P} from './geo'
import {block,ground} from './land'
import {devices,pendingDevice} from '../shared/tide.mjs'
const bronze=0x9a571d,gold=0xf9bc50,ivory=0xffefb5,stone=0xb6b8a4,
 slate=0x16263a,viridian=0x0d6258,wood=0x392937,amber=0xff8521,
 blue=0x37fbe6,teal=0x087d71,rose=0xff668e
const groveDevices=devices.filter(q=>q.quest>=24&&q.quest<30)
const groves=[[-47,52],[-35,52],[-57,59],[-49,62],[-33,61],[-21,52],[-61,53],[-31,68],[-55,70],[-22,78],[-62,79],[-40,89]]
const aisles=[[-41,56,4.2],[-41,66,5.6],[-41,72,6.6],[-41,84,7.44],[-56,82,5],[-26,82,5]]
export function groveBounds(){
 for(const [x,z] of groves)block(x,z,.985)
 for(const [x,z,w] of aisles)for(const d of [-1,1])block(x+w*d,z,.914)
 for(const q of groveDevices)block(q.x,q.z,.68)
}
// Curved trunks, gilded bark, drooping garlands and isolated leaf clusters.
// Local phases are deterministic regardless of the order regions are visited.
function tree(g:Geo,x:number,z:number,scale:number,ancient=false){
 const h=ground(x,z)-.07,leaf=ancient||sin(x*z)>.1?amber:0x148465
 const pt=(a:number,y:number,b:number)=>vec(x+a*scale,h+y*scale,z+b*scale)
 const bark=(a:P,b:P,w:number,r:number)=>g.rod(a,b,w*scale,r*scale,wood,7)
 for(let i=0;i<8;i++){
   const a=i*tau/8
   bark(pt(0,1.81,0),pt(cos(a)*2.12,-.11,sin(a)*1.94),.459,.056)
 }
 const neck=pt(.42,3.54,.07)
 bark(pt(0,0,0),neck,.845,.598);bark(neck,pt(-.23,5.62,0),.64,.49)
 for(let j=0;j<(ancient?19:11);j++){
   const a=j*2.399+x,b=3.63+.87*sin(j*12.178),t=5.1+j*.21+cos(j*5.42)
   const start=j%2?neck:pt(-.23,5.4,0)
   const mid=pt(b*.54*cos(a),t-.91,b*.53*sin(a)),end=pt(b*cos(a),t,b*sin(a))
   bark(start,mid,.309,.184);bark(mid,end,.189,.054)
   if(ancient||j%3===0){
     g.mode=4
     g.rod([start[0],start[1]-.19*scale,start[2]],[mid[0],mid[1]-.166*scale,mid[2]],.025*scale,.016*scale,gold,4)
     g.mode=0
   }
   for(let f=0;f<4;f++){
     const v=a+f*1.52
     const [u,y,w]=pt(b*cos(a)+cos(v)*1.022,t+sin(j*3.1+f)*.456,b*sin(a)+sin(v)*1.025)
     g.mode=11
     const c=tone(leaf,.77+.15*sin(j*2.4+f))
     g.ball(u,y,w,1.466*scale,.773*scale,1.355*scale,c,7,3,0,leaf===amber?0xffde55:0x68bb6a)
     const len=(1.03+.946*sin(j*2.18+f*3.81))*scale
     if(f<2||ancient){
       g.mode=0;g.rod([u,y,w],[u+.149,y-len,w],.048*scale,.012,viridian,3)
       for(let i=0;i<6;i++){
         const d=i%2?1:-1,k=y-len*i/6
         g.tri([u+.09,k,w],[u+.376*d,k-.149,w+.056],[u+.138,k-.451,w],teal,0x8db93e,viridian)
       }
       g.mode=4;g.rod([u+.151,y-len,w],[u+.151,y-len-.27,w],.064,.001,leaf===amber?gold:blue,5)
     }
     g.mode=0
   }
 }
}
function column(g:Geo,x:number,y:number,z:number,h:number,w:number){
 g.tube(x,y,z,w*.842,w*.573,h,stone,10,1,0,ivory)
 for(const [u,r,v,c] of [[0,1.41,.4,slate],[.42,1.19,.216,gold],[.65,.985,.243,teal],[h-.66,.85,.39,viridian],[h-.28,1.15,.22,gold],[h-.04,1.29,.21,slate]]){
   g.tube(x,y+u,z,w*r,w*(r-.06),v,c,10)
 }
 for(let i=0;i<8;i++){
   const a=i*tau/8
   g.rod([x+w*.85*sin(a),y+.79,z+w*.85*cos(a)],[x+w*.586*sin(a),y+h-.54,z+w*.586*cos(a)],.047,.031,bronze,4)
 }
 g.rod([x,y+h,z],[x,y+h+3.16*w,z],.711*w,0,slate,6)
 g.mode=4;g.rod([x,y+h+2.55*w,z],[x,y+h+4.077*w,z],.167*w,0,gold)
 g.mode=0
}
function arch(g:Geo,x:number,z:number,w:number){
 const y=ground(x,z),h=w*.79+.68
 for(const d of [-1,1]){
   column(g,x+d*w,y-.1,z,h,.659)
   const at=(i:number,u:number,v:number=0)=>{
     const a=i/16*PI*.5
     return vec(x+d*(w*(1-sin(a)**1.435)+u*cos(a)),y+h+(w+u)*sin(a)+.21*w*(1-cos(a)),z+v)
   }
   for(let i=0;i<16;i++){
     const l=at(i,0),r=at(i+1,0)
     g.rod(l,r,.49,.497,i%4?stone:bronze,7)
     g.rod(at(i,-.39,-.27),at(i+1,-.39,-.27),.089,.09,gold,4)
     g.rod(at(i,.366,-.243),at(i+1,.366,-.243),.092,.084,teal,4)
     if(i%4===0){
       g.mode=4;g.rod(at(i,-.41,-.09),at(i,-.879,-.09),.097,0,blue)
       g.mode=0
     }
   }
   g.rod([x+d*w,y+h,z],[x+d*.23*w,y+h+w*1.097,z],.144,.071,bronze)
 }
 const v=y+h+w*1.21
 g.rod([x,v,z],[x,v-2.013,z],.028,.018,gold)
 g.mode=4;g.tube(x,v-2.46,z,0,.24,.49,blue,6);g.tube(x,v-1.97,z,.24,0,.423,ivory,6)
 g.mode=0
}
function roseWindow(g:Geo,x:number,y:number,z:number,w:number){
 const point=(r:number,a:number,d=0)=>vec(x+w*r*cos(a),y+w*r*sin(a),z+d)
 for(let j=0;j<48;j++){
   const a=tau*j/48,b=tau*(j+1)/48
   g.mode=4
   g.tri(point(.08,a,.09),point(.951,a,.09),point(.951,b,.09),ivory,j%4?blue:0x4599ff,j%2?teal:0x29b0af)
   g.mode=0
   for(const r of [.32,.83,1])g.rod(point(r,a),point(r,b),r===1?.222:.074,r===1?.222:.074,r===1?stone:gold,5)
   g.rod(point(j%4?.26:.05,a),point(.98,a),.055,.046,bronze,4)
   if(j%4===0)for(let f of [-1,1]){
     g.rod(point(.158,a,-.17),point(.597,a+.187*f,-.21),.089,.072,slate)
     g.rod(point(.597,a+.187*f,-.21),point(.947,a,-.166),.072,.053,gold)
   }
 }
}
function bloom(g:Geo,x:number,y:number,z:number,w:number,c:number){
 g.mode=0;g.tube(x,y,z,w*.893,w,.046,viridian,10,.89)
 for(let j=0;j<10;j++){
   const a=j*tau/10,r=w*(j%2?.63:.42),b=y+.07,h=w*(j%2?.35:.689)
   g.mode=4
   g.tri([x,b,z],[x+r*cos(a-.563),b+h*.41,z+r*sin(a-.563)],[x+r*cos(a),b+h,z+r*sin(a)],ivory,c,0xffdcef)
 }
 g.ball(x,y+.159,z,.128,.139,.128,gold,6,3)
 g.mode=0
}
function cluster(g:Geo,x:number,z:number,w:number){
 const y=ground(x,z)
 for(let i=0;i<4;i++){
   const a=tau*i/4,r=w*(.507+.119*sin(i*7)),h=w*(.765+.47*sin(i*1.55+x)),u=x+w*cos(a)*.58,v=z+w*sin(a)*.56
   g.rod([u,y-.16,v],[u+.091,y+h,v],.125*w,.044*w,0x75908b,6)
   g.mode=4;g.tube(u+.091,y+h,v,r,r*.916,.075,blue,10)
   g.mode=0;g.tube(u+.091,y+h+.063,v,r*.96,r*.321,r*.56,teal,10,1,0,0x71d4ca)
   for(let j=0;j<6;j++){
     g.mode=4;g.ball(u+.091+.445*r*cos(j),y+h+.067+r*.471,v+.445*r*sin(j),.046,.039,.045,ivory,5,2)
   }
   g.mode=0
 }
}
export function groveScene(s:Scene,mat:ShaderMaterial,low:boolean){
 const g=new Geo(94000)
 g.mode=21
 for(let x=-63;x<-13;x++)for(let z=50;z<91;z++){
   if(z>=82&&(x>=-59&&x< -53||x>=-27&&x< -21)||z>=89&&(x<=-37||x>=-28))continue
   const point=(i:number,j:number)=>vec(i,ground(i,j)+.016,j)
   g.quad(point(x,z),point(x,z+1),point(x+1,z+1),point(x+1,z),viridian)
 }
 g.mode=0
 for(let j=0;j<38;j++){
   const z=40.5+j*.25,y=ground(-41,z),h=ground(-41,z+.25)
   g.quad([-43.41,y+.033,z],[-38.59,y+.033,z],[-38.59,h+.033,z+.25],[-43.41,h+.033,z+.25],j%4?0x675246:bronze)
   for(const d of [-1,1]){
     const x=-41+2.439*d
     g.rod([x,y+.83,z],[x,h+.83,z+.25],.052,.054,gold,5)
     if(j%5===0){
       g.tube(x,y-4.1,z,.379,.152,5.13,stone,7)
       g.mode=4;g.rod([x,y+1,z],[x,y+1.58,z],.174,.001,blue);g.mode=0
     }
   }
 }
 // Water spills over the southern lip into the harbour on either side of the bridge.
 for(const d of [-1,1])for(let i=0;i<24;i++){
   const x=-41+d*(2.43+i),end=x+d
   const high=4.67
   if(i%7<3){
     g.mode=2
     g.quad([x,high,50.03],[end,high,50.03],[end,0,49.34],[x,0,49.34],teal,0xace2f3)
   }else{
     g.mode=0
     g.tube(x+.5*d,-.7,50.45,.94,.71,high+.933+.243*sin(i*3.1),slate,6,1,0,viridian)
     if(i%2===0)cluster(g,x+.5*d,50.57,.67)
   }
 }
 g.mode=0
 for(const [x,z] of groves)tree(g,x,z,z>83?3.16:1.04+.219*sin(x),z>83)
 for(const [x,z,w] of aisles)arch(g,x,z,w)
 for(const d of [-1,1]){
   for(let i=0;i<8;i++){
     const x=-41+d*(27.3+.89*sin(i)),z=51+i*5.2,h=15+7*cos(i*3.59)
     if(d<0&&abs(z-63)<8)continue
     g.tube(x,0,z,6.166,3.32,h,slate,8,1,i,viridian)
     if(i%2===0){
       g.mode=2
       const at=(f:number,u:number)=>vec(x-d*(3.25+3.21*u),h+.05-(h-3)*u,z+f*1.615)
       for(let j=0;j<8;j++)g.quad(at(-1,j/8),at(1,j/8),at(1,(j+1)/8),at(-1,(j+1)/8),0x6ab7ce,0x27ced0)
       g.mode=0
     }
   }
   for(let i=0;i<5;i++){
     const x=-41+d*(9+i*3.63)
     if(abs(x+56)<3.5||abs(x+24)<3.5)continue
     column(g,x,6.1,86.6,13+7*cos(i*1.62),1.09)
   }
   for(let j=0;j<25;j++){
     const x=-41+d*(3.61+15.93*(.5+.5*sin(j*3.71))),z=51+j*1.235
     bloom(g,x,ground(x,z)+.032,z,.41+.294*sin(j*6.92),j%3?rose:blue)
   }
   for(let j=0;j<7;j++){
     const x=-41+d*(3.16+.63*cos(j*2.1)),z=51.3+j*2.46
     if(j%2===0)cluster(g,x,z,.49)
     else bloom(g,x,ground(x,z)+.061,z,.966,rose)
   }
 }
 for(const [x,z] of groves)cluster(g,x-.79,z-.793,.962)
 roseWindow(g,-41,16.27,85.26,5.36)
 for(const {x,z,quest} of groveDevices){
   const y=ground(x,z)
   if(quest===25)bloom(g,x,y+.07,z,1.08,blue)
   else{
     for(const d of [-1,1])g.rod([x+.251*d,y,z],[x+.619*d,y+2.131,z],.166,.066,gold)
     g.rod([x-.619,y+2.131,z],[x+.619,y+2.131,z],.084,.089,bronze)
     g.mode=4
     for(let j=-3;j<=3;j++)g.rod([x+j*.066,y,z],[x+j*.159,y+2.116,z],.017,.012,blue,3)
     g.mode=0
   }
 }
 mat.setTexture('groveDepth',bake(g,s,low?512:768,77,34,-66))
 const tiles=g.tiles('Чаща',s,mat,11,0)
 for(let i=0;i<(low?354:764);i++){
   const x=-41+23*cos(i*1.34),z=66+17*sin(i*17.534),y=ground(x,z)+.81+4.24*(.5+.5*sin(i*1.97)),r=.018+.027*sin(i*2.7)**2
   g.mode=22+i%4;g.tri([x-r,y,z],[x+r,y,z],[x,y+2.1*r,z+.014],i%3?gold:blue)
 }
 const spores=g.make('Светлячки',s,mat)
 g.mode=4
 for(let j=0;j<8;j++){
   const a=j*tau/8
   g.rod([0,.058,0],[.496*sin(a),.219,.496*cos(a)],.095,.008,j%2?gold:blue)
 }
 const guide=g.make('Звезда рощи',s,mat)
 let last=-1,ox=0,oz=0
 return (t:number,x:number,z:number,economy:boolean,tide?:{active:number,count:number,used:boolean})=>{
   const near=z>30&&z<95&&x< -11&&x> -87
   if(t>=last||abs(x-ox)+abs(z-oz)>4){
     for(const m of tiles){
       const {center:b,radius}=m.getBoundingInfo().boundingSphere
       const visible=near&&(x-b.x)**2+(z-b.z)**2<(radius+(economy?25:38))**2
       if(visible!==m.isEnabled())m.setEnabled(visible)
     }
     last=t+.245;ox=x;oz=z
   }
   if(spores.isEnabled()!==near)spores.setEnabled(near)
   const q=near&&tide&&tide.active>=24&&tide.active<30&&pendingDevice({tide})
   if(guide.isEnabled()!==!!q)guide.setEnabled(!!q)
   if(q){guide.position.set(q.x,ground(q.x,q.z)+2.19+.166*sin(t*3),q.z);guide.rotation.y=t*1.34}
 }
}
