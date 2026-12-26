import type {Scene} from '@babylonjs/core/scene'
import type {ShaderMaterial} from '@babylonjs/core/Materials/shaderMaterial'
import {Geo,abs,sin,cos,vec,tau,PI,tone,blend,type P} from './geo'
import {ground,block} from './land'
import {devices,pendingDevice} from '../shared/tide.mjs'

const sides=[-1,1], jade=0x185268,lapis=0x222755,shadow=0x25183f,plum=0x573369,
 ivory=0xffedd7,gold=0xf9bd67,brass=0xb5723c,rose=0xff8ac8,aqua=0x7dffec
const roots=[[35.1,93],[48.9,93],[33,99],[51,99],[34.7,106],[49.3,106],
 [28,114],[56,113],[30,122],[54,122],[24,96],[60,96],[24,105],[60,105]]
const basins=devices.filter(q=>q.quest===109||q.quest===111)
export function gardenBounds(){
 for(const [x,z] of roots)block(x,z,.85)
 for(const q of basins)block(q.x,q.z,.61)
 for(const d of sides){
   for(const z of [94,105,117])block(42+d*22.2,z,3.54,4.7,40)
   for(const z of [92,102,109])block(42+d*5.45,z,.76)
 }
 block(42,130.3,20,5.11,45)
}
// Hanging clusters are single-sided, folded petals. A seed local to each
// trunk keeps the rest of the landscape independent of the quality setting.
function wisteria(g:Geo,x:number,z:number,low:boolean){
 let seed=(x*45294+z*381)|0
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const h=ground(x,z),r=x<26||x>58?1.57:1
 const p=(u:number,v:number,w:number)=>vec(x+u*r,h+v*r,z+w*r)
 const trunk=[p(0,-.17,0),p(.18,1.66,.08),p(-.34,3.2,.23),p(.126,4.74,.35),p(.32,5.97,.41)]
 g.mode=0
 for(let j=0;j<4;j++)g.rod(trunk[j],trunk[j+1],(.57-.11*j)*r,(.51-.11*j)*r,j?0x503154:0x372141,8,false)
 for(let j=0;j<7;j++){
   const a=j*2.39
   g.rod(p(.23,1,.08),p(1.46*cos(a),-.09,1.46*sin(a)),.347,.029,plum,5,false)
   const u=cos(a),v=sin(a),dist=1.5+rand()*2.2,b=3.96+.38*j
   const middle=p(u*dist*.63,b-.81,v*dist*.63),tip=p(u*dist,b+.29,v*dist)
   g.rod(trunk[j<4?2:3],middle,.254*r,.157*r,plum,6,false)
   g.rod(middle,tip,.179*r,.023*r,0x684469,6,false)
   g.mode=11
   const tint=j%3?0x885ab8:0xb78cde
   g.ball(...tip,1.98*r,.9*r,1.62*r,0x3c2c77,7,4,.21,tint)
   g.mode=0
   for(let k=0;k<(low?7:15);k++){
     const a=rand()*tau,d=.4+rand()*1.34
     const root=p(u*dist+cos(a)*d,b+.54*rand(),v*dist+sin(a)*d)
     const length=(1.03+rand()*2.72)*r,drift=(rand()-.5)*.51
     const n=low?4:8
     for(let q=0;q<n;q++){
       const t=q/n,w=(.17-.127*t)*r,ang=a+q*2.4
       const at=(s:number,offset:number)=>vec(root[0]+s*drift+offset*w*cos(ang),root[1]-s*length,root[2]+w*offset*sin(ang))
       const c=blend(tint,j%2?0xffc7ea:0xc9bbff,t)
       g.tri(at(t,0),at(t+.31/n,1),at(t+1.46/n,.14),tone(c,.74),c,blend(c,ivory,.52))
       g.tri(at(t+.21/n,.03),at(t+.68/n,-1),at(t+1.46/n,.14),tint,c,ivory)
     }
   }
 }
}
function lotus(g:Geo,x:number,y:number,z:number,r:number){
 for(let j=0;j<12;j++){
   const a=j*tau/12
   const at=(a:number,s:number,u:number)=>vec(x+r*s*cos(a),y+u*r,z+r*s*sin(a))
   const m=at(a,.55,.31),b=at(a,0,.03),e=at(a,j%2?.94:.67,j%2?.6:.91)
   for(const d of sides){
     const f=at(a+d*.46,.533,.244)
     g.tri(b,m,f,brass,ivory,rose);g.tri(m,f,e,ivory,rose,0xfffcf6)
   }
 }
 g.mode=4;g.ball(x,y+.577*r,z,.267*r,.446*r,.267*r,aqua,7,4,0,ivory);g.mode=0
}
function palace(g:Geo,x:number,z:number,w:number,h:number,n:number){
 const at=(a:number,s:number,y:number)=>vec(x+w*s*sin(a),h+y*w,z+w*s*cos(a))
 g.mode=0;g.tube(x,0,z,w*1.1,w,h,lapis,n)
 for(let i=0;i<n;i++){
   const a=tau*i/n,b=tau*(i+1)/n
   g.mode=0
   g.rod(at(a,.87,-.14),at(a,.87,1.61),.086*w,.048*w,ivory,7,false)
   g.mode=12
   for(const v of [.15,1.3,1.46])g.tube(...at(a,.87,v),.103*w,.103*w,.061*w,gold,7)
   g.rod(at(a,.87,1),at((a+b)*.5,.83,1.47),.071*w,.047*w,brass,6,false)
   g.rod(at(b,.87,1),at((a+b)*.5,.83,1.47),.071*w,.047*w,brass,6,false)
   for(const v of [.17,1.48])g.quad(at(a,1,v),at(b,1,v),at(b,1,v+.056),at(a,1,v+.056),brass,gold)
   g.mode=4;g.quad(at(a,.68,0),at(b,.68,0),at(b,.68,1.42),at(a,.68,1.42),plum,aqua)
 }
 const shape=[[1.49,1.24],[1.68,.89],[2.13,.77],[2.47,.52],[2.88,.12]]
 for(let j=1;j<shape.length;j++){
   const [u,r]=shape[j-1],[v,t]=shape[j]
   g.mode=0;g.tube(x,h+u*w,z,r*w,t*w,(v-u)*w,lapis,n,1,0,jade)
   g.mode=12
   for(let i=0;i<n;i++){
     const a=tau*i/n
     g.rod(at(a,r,u),at(a,t,v),.026*w,.019*w,gold,5,false)
   }
   g.band(x,h+u*w,z,r*w*1.01,r*w,.044*w,gold,n)
 }
 g.tube(x,h+w*2.85,z,.13*w,.007,w*.9,brass,7)
 g.mode=4;g.ball(x,h+3*w,z,.152*w,.23*w,.152*w,aqua,9,5,0,ivory);g.mode=0
}
function gate(g:Geo,z:number){
 const y=ground(42,z)
 for(const d of sides){
   const x=42+d*5.45
   g.mode=0;g.tube(x,y,z,.684,.352,7.36,lapis,9,1,0,jade)
   for(const v of [.13,.42,1.16,5.93,6.39,7.11]){
     g.mode=12;g.tube(x,y+v,z,v<2?.81:.59,v<2?.74:.72,.176,brass,9,1,0,gold)
   }
   const pt=(i:number,u:number,w:number)=>vec(42+d*(5.45+u)*cos(PI*.5*i/12),y+5.73+(4.2+u)*sin(PI*.5*i/12),z+w)
   for(let i=0;i<12;i++){
     g.mode=0;g.quad(pt(i,-.49,0),pt(i,.49,0),pt(i+1,.49,0),pt(i+1,-.49,0),lapis,jade)
     g.mode=12
     for(const r of [-.54,-.307,.46])g.rod(pt(i,r,0),pt(i+1,r,0),.087,.089,gold,6,false)
     g.tri(pt(i,.47,0),pt(i+1,.47,0),pt(i+.5,1.26,0),gold,brass,ivory)
     g.mode=4;g.tri(pt(i,.1,-.028),pt(i+.84,.1,-.028),pt(i+.37,.37,-.028),aqua,0x59d0ee,ivory)
     if(i%2===0&&i<7){
       const a=pt(i+.5,-.51,0),b=pt(i+.5,-.52,0)
       b[1]-=1.27+.54*cos(i*2)
       g.mode=12;g.rod(a,b,.025,.025,brass,5,false)
       g.mode=4;g.ball(...b,.124,.41,.122,rose,7,4,0,ivory)
     }
   }
 }
 lotus(g,42,y+10.43,z,1.24)
}
export function gardenScene(s:Scene,mat:ShaderMaterial,low:boolean){
 const g=new Geo(64000)
 for(let i=82;i<126;i++){
   const w=i<90?2.45:21
   const pt=(d:number,z:number)=>vec(42+d,ground(42,z)+.021,z)
   g.mode=21;g.quad(pt(-w,i),pt(w,i),pt(w,i+1),pt(-w,i+1),jade)
 }
 for(const z of [92,102,109])gate(g,z)
 for(const [x,z] of roots)wisteria(g,x,z,low)
 for(const d of sides){
   for(const z of [94,105,117])palace(g,42+22.2*d,z,3.37,12+(z%3)*1.6,10)
   for(let j=0;j<9;j++){
     const x=42+d*(11.7+.51*cos(1.7*j)),z=92+j*3.67
     lotus(g,x,ground(x,z),z,.47+.14*cos(x))
   }
   for(let j=0;j<4;j++){
     const z=82+j*2,x=42+2.42*d,y=ground(x,z)
     g.mode=12;g.tube(x,y,z,.225,.15,1.18,brass,7)
     g.rod([x,y+.86,z],[x,ground(x,z+2)+.86,z+2],.062,.062,gold,6,false)
     lotus(g,x,y+1,z,.369)
   }
   palace(g,42+d*10.15,131,5.41,19.5,12)
   for(let j=0;j<7;j++){
     const x=42+d*(4.28+3.09*j),z=131+1.56*cos(j*2.34),h=19+6.32*cos(j*3.17)
     g.mode=0;g.tube(x,2,z,5.4,3.11,h-2,lapis,8,1,j,0x546a82)
     if(j%2===0){
       g.mode=21;g.quad([x-1.6,9,125.76],[x+1.6,9,125.76],[x+1.6,h,126.3],[x-1.6,h,126.3],aqua)
     }
   }
 }
 palace(g,42,138,7.6,24,16)
 for(const {x,z,quest} of basins){
   const y=ground(x,z)
   g.mode=0;g.tube(x,y,z,.61,.387,1.27,lapis,8,1,0,jade)
   g.mode=12;g.tube(x,y+1.12,z,.453,.79,.246,brass,9,1,0,gold)
   if(quest===109){
     for(const d of sides)g.rod([x+.48*d,y+1,z],[x+.83*d,y+2.93,z],.086,.034,gold,7)
     g.rod([x-.83,y+2.93,z],[x+.83,y+2.93,z],.056,.066,ivory)
     for(let i=-3;i<=3;i++)g.rod([x+.136*i,y+1.36,z],[x+.179*i,y+2.93,z],.014,.016,gold,4,false)
   }
   lotus(g,x,y+1.36,z,.721)
 }
 const tiles=g.tiles('Глицинии',s,mat,11,0).map(m=>({m,b:m.getBoundingInfo().boundingSphere}))
 for(let i=0;i<(low?186:516);i++){
   // Quantised centres keep all three vertices on the same falling cycle.
   const x=42+Math.round(68*cos(i*3.51))*.25,z=107+Math.round(67*sin(i*7.923))*.25
   const y=Math.round((ground(x,z)+3.6+sin(i*1.41)*2)*4)*.25
   g.mode=22+i%4
   g.tri([x-.073,y,z],[x+.052,y+.046,z],[x,y+.11,z+.075],i%4?rose:ivory,ivory,0xc58acb)
 }
 const petals=g.make('Дождь глициний',s,mat)
 lotus(g,0,0,0,.404)
 const mark=g.make('Знак росы',s,mat)
 let active=false,until=-1,ox=0,oz=0
 return(t:number,x:number,z:number,economy:boolean,tide?:{active:number,count:number,used:boolean})=>{
   const near=z>76&&abs(x-42)<24
   if(near!==active||near&&(t>until||abs(x-ox)+abs(z-oz)>4)){
     for(const {m,b} of tiles){
       const show=near&&(x-b.center.x)**2+(z-b.center.z)**2<(b.radius+(economy||low?39:58))**2
       if(m.isEnabled()!==show)m.setEnabled(show)
     }
     petals.setEnabled(near);active=near;until=t+.27;ox=x;oz=z
   }
   if(!near){if(mark.isEnabled())mark.setEnabled(false);return}
   const q=tide&&tide.active>=108&&tide.active<114&&pendingDevice({tide})
   if(mark.isEnabled()!==!!q)mark.setEnabled(!!q)
   if(q){mark.position.set(q.x,ground(q.x,q.z)+(q.quest===109?3.35:2.41)+.14*sin(3*t),q.z);mark.rotation.y=t*1.4}
 }
}
