import {Geo,tau,PI,sin,cos,vec,type P} from './geo'
import {ground,block} from './land'
import {devices,pendingDevice} from '../shared/tide.mjs'
import type {Scene} from '@babylonjs/core/scene'
import type {ShaderMaterial} from '@babylonjs/core/Materials/shaderMaterial'

const stone=0xe6b889,ivory=0xffebc0,gold=0xffc15e,brass=0xb5672a,lapis=0x143a5a,azure=0x188daa,midnight=0x111931
const ruby=0x9f2141,blush=0xf58478,flame=0xffdf83,teal=0x51efff,plum=0x4c2856,sides=[-1,1]
const props=devices.filter(p=>p.quest===133||p.quest===135)
const tents=[[144.4,11.1],[163.6,11.1],[143.7,20.1],[164.3,20.1],[171,12.1],[137,11.1]]
const trees=[[147.6,13],[160.4,13],[147,19.5],[161,19.5],[138,24],[170,24],[144,37],[164,37]]
export function solarBounds(){
 for(const [x,z] of tents)block(x,z,2.52,1.44,ground(x,z)+3)
 for(const [x,z] of trees)block(x,z,.58)
 for(const q of props)block(q.x,q.z,.47)
 for(const d of sides)for(const z of [17.6,25])block(154+5.9*d,z,.83)
}
function column(g:Geo,x:number,z:number,y:number,h:number,w:number){
 g.mode=0;g.tube(x,y,z,w,w*.69,h,stone,10,1,0,ivory)
 for(const [k,r,length] of [[0,1.36,.52],[.53,1.17,.13],[h-.68,.83,.2],[h-.49,1.18,.44]]){
   g.mode=k===0?0:12;g.tube(x,y+k,z,r*w,r*w,length,k===0?lapis:brass,10,1,0,gold)
 }
 for(let i=0;i<8;i++){
   const a=tau*i/8
   g.rod([x+.975*w*sin(a),y+.63,z+.975*w*cos(a)],[x+.67*w*sin(a),y+h-.53,z+.67*w*cos(a)],.036,.022,gold,4,false)
 }
}
function dome(g:Geo,x:number,z:number,y:number,w:number,h:number,low:boolean){
 const n=low?10:16,top=y+h
 g.mode=0;g.tube(x,y,z,w,w*.94,h,stone,n,1,0,ivory)
 g.mode=12;g.tube(x,top-.21,z,w,w*1.14,.29,brass,n,1,0,gold)
 g.mode=0;g.tube(x,top,z,w,w,1.9,lapis,n)
 for(let i=0;i<n;i++){
   const a=tau*(i+.5)/n,u=sin(a)*w,v=cos(a)*w
   g.mode=0;g.rod([x+u,y+.1,z+v],[x+u,top,z+v],.132,.15,ivory,5,false)
   g.mode=4;g.rod([x+u,top+.34,z+v],[x+u,top+1.62,z+v],w*.071,w*.066,flame,5)
   for(let j=0;j<3;j++){
     g.mode=0;g.rod([x+u*.978,top-2.85-j*3.2,z+v*.978],[x+u*.978,top-.93-j*3.2,z+v*.978],w*.091,.052,midnight,6)
   }
 }
 g.mode=12;g.tube(x,top+1.76,z,w*1.07,w,.26,brass,n,1,0,gold)
 const pt=(i:number,j:number)=>{
   const a=i*tau/n,t=j*PI/14,r=w*cos(t)*(.956+.236*sin(2*t))
   return vec(x+r*sin(a),top+2+w*(1.09*sin(t)+.32*(j/7)**5),z+r*cos(a))
 }
 for(let i=0;i<n;i++)for(let j=0;j<7;j++){
   const u=pt(i,j),v=pt(i,j+1)
   g.mode=12;g.quad(u,pt(i+1,j),pt(i+1,j+1),v,j%3===0?0x14748e:azure,j===6?gold:lapis)
   if(!low||i%2===0)g.rod(u,v,.061,.056,gold,4,false)
 }
 const crown=top+2+1.41*w
 g.mode=12;g.tube(x,crown-.13,z,.154,.011,2.44,gold,7)
 g.mode=4;g.ball(x,crown+.3,z,.29,.48,.29,flame,7,5)
}
function market(g:Geo,x:number,z:number,k:number,low:boolean){
 const y=ground(x,z),cloth=[ruby,azure,plum][k%3],d=z<15?1:-1
 g.mode=0;g.box(x,y+.448,z,4.32,.89,2.19,0x62302a)
 for(const a of sides){
   for(const b of sides)g.tube(x+a*2.08,y,z+b*.99,.074,.061,2.88,brass,7)
   g.mode=12;g.box(x,y+.86,z+1.11*a,4.39,.104,.09,gold)
 }
 for(let j=0;j<12;j++){
   const u=x-2.51+j*.42,c=j%2?ivory:cloth
   const pt=(x:number,t:number)=>vec(x,y+3.68-1.11*t-.3*sin(t*PI),z+d*(t*2.97-1.49))
   g.mode=13
   for(let h=0;h<4;h++)g.quad(pt(u,h/4),pt(u+.425,h/4),pt(u+.425,(h+1)/4),pt(u,(h+1)/4),c)
   g.tri(pt(u,1),pt(u+.422,1),[u+.21,y+2.18,z+d*1.48],c,c,gold)
 }
 for(let i=0;i<5;i++){
   const a=x-1.6+i*.8
   g.mode=0;g.tube(a,y+.91,z,.26,.38,.237,brass,7)
   for(let j=0;j<(low?3:8);j++){
     const angle=j*2.39
     g.ball(a+.206*cos(angle),y+1.17+.051*j,z+.22*sin(angle),.15,.161,.15,[0xdd4633,0xffac20,0x65942f,plum][(i+k)%4],6,3)
   }
 }
}
function palm(g:Geo,x:number,z:number,k:number,low:boolean){
 const h=ground(x,z),y=h+5.1+1.63*sin(k*7.13)
 g.mode=0;g.tube(x,h,z,.282,.164,y-h,0x54302a,8,1,0,brass)
 for(let j=0;j<9;j++)g.tube(x,h+(y-h)*j/10,z,.25,.186,.234,0x955934,7)
 for(let j=0;j<(low?9:16);j++){
   const a=j*2.399+k,r=2.4+.83*cos(a*7)
   const tip=(t:number,d:number)=>{
      const w=d*.52*sin(PI*t)
      return vec(x+t*r*cos(a)+w*sin(a),y+1.13*sin(PI*t)+t*(.98-2.75*(j%4)/3)-.22*Math.abs(w),z+t*r*sin(a)-w*cos(a))
   }
   for(let i=0;i<(low?6:11);i++){
     const t=i/(low?6:11),u=(i+1)/(low?6:11)
     g.mode=0;g.rod(tip(t,0),tip(u,0),.05,.036,0x6d8b37,4,false)
     for(const d of sides){
       g.mode=3;g.tri(tip(t,0),tip(u,0),tip(Math.min(u+.073,.98),d),0x123529,0x197564,0xaec743)
     }
   }
 }
}
function halo(g:Geo,x:number,y:number,z:number,r:number,lean:number,n:number){
 const pt=(a:number)=>vec(x+r*cos(a),y+r*sin(a)*cos(lean),z+r*sin(a)*sin(lean))
 g.mode=12
 for(let i=0;i<n;i++)g.rod(pt(tau*i/n),pt(tau*(i+1)/n),.022*r,.022*r,gold,5,false)
}
export function solarCity(s:Scene,mat:ShaderMaterial,low:boolean){
 const g=new Geo(44000)
 for(let j=5;j<44;j++){
   const a=ground(154,j)+.014,b=ground(154,j+1)+.014
   g.mode=21;g.quad([133.95,a,j],[174.1,a,j],[174.1,b,j+1],[133.95,b,j+1],ivory)
 }
 for(let i=126;i<134;i++){
   const a=ground(i,15),b=ground(i+1,15)
   g.mode=21;g.quad([i,a+.018,12.62],[i+1,b+.018,12.62],[i+1,b+.018,17.38],[i,a+.018,17.38],ivory)
   for(const d of sides){
     const z=15+2.43*d
     g.mode=12;g.rod([i,a+.86,z],[i+1,b+.86,z],.086,.086,gold,7,false)
     g.mode=0;g.tube(i,a-1.4,z,.233,.152,2.4,stone,8)
     if(i%2===0){g.mode=4;g.ball(i,a+1,z,.193,.39,.193,flame,7,4)}
   }
 }
 for(const [k,[x,z]] of tents.entries())market(g,x,z,k,low)
 for(const [k,[x,z]] of trees.entries())palm(g,x,z,k,low)
 for(const d of sides){
   for(const z of [17.6,25]){
     const x=154+d*5.9,y=ground(x,z)
     column(g,x,z,y,6,.58)
     const pt=(t:number)=>vec(154+d*5.9*cos(t),y+6+4.25*sin(t),z)
     for(let i=0;i<20;i++){
       const a=pt(i*PI/40),b=pt((i+1)*PI/40)
       g.mode=0;g.rod(a,b,.367,.372,i%2?ivory:0x9e4c44,7,false)
       const u=(p:P)=>vec(p[0],p[1]-.12,p[2]-.36)
       g.mode=12;g.rod(u(a),u(b),.073,.073,gold,5,false)
     }
     const side=z>20?-d:d
     g.mode=13;g.quad([x-side*.41,y+1.3,z],[x-side*1.96,y+1.97,z],[x-side*1.96,y+5.47,z],[x-side*.41,y+5.47,z],lapis,azure)
     g.mode=12
     for(const b of sides)for(const a of sides)g.rod([x-side*1.17,y+3.34+b*.89,z-.04],[x-side*1.17+.53*a,y+3.34,z-.04],.071,.063,gold,4)
   }
   for(let j=0;j<5;j++){
     const z=10+j*6.92
     if(j>1)dome(g,154+d*(23.52+1.87*cos(j*2.13)),z,3.8,3.19,12+6.53*sin(j*4.12),true)
     if(j<3)dome(g,154+d*(8.9+6.3*j),46+j%2*4,5,3.46-.23*j,16+(j===0?6:2),low)
   }
   for(let j=0;j<7;j++)column(g,154+d*(6.71+j*2.5),41.88,9,8,.443)
   g.mode=0;g.box(154+d*15,17,41.88,17.8,.52,1.78,ivory)
 }
 dome(g,154,53,6,6.32,14.53,low)
 for(const a of [0,.83,-.83])halo(g,154,21,44,7.24,a,low?29:51)
 g.mode=4;g.ball(154,21,44,1.87,1.87,1.87,flame,15,12)
 for(const [i,p] of props.entries()){
   const {x,z}=p,y=ground(x,z)
   g.mode=0;g.tube(x,y,z,.493,.297,1.1,lapis,8,1,0,azure)
   g.mode=12;g.tube(x,y+1,z,.45,.45,.123,gold,8)
   halo(g,x,y+1.63,z,.49,0,17)
   g.mode=4;g.ball(x,y+1.63,z,.184,.314,.184,i<2?flame:teal,8,6)
 }
 const tiles=g.tiles('Купола Солары',s,mat,12,0)
 halo(g,0,0,0,.41,0,14)
 g.mode=4;g.ball(0,0,0,.16,.22,.16,teal,8,5)
 const marker=g.make('Стрелка часов',s,mat)
 for(let i=0;i<(low?91:276);i++){
   const x=154+16*sin(i*2.41),z=29+12*cos(i*1.28),y=ground(x,z)+3.6+3.14*cos(i)
   g.mode=22+i%4;g.tri([x-.047,y,z],[x+.047,y,z],[x,y+.071,z],flame,ivory,gold)
 }
 const sparks=g.make('Песок времени',s,mat)
 let active=true
 return(t:number,x:number,z:number,economy:boolean,tide?:{active:number,count:number,used:boolean})=>{
   const near=x>119&&x<190&&z>4&&z<46
   if(near!==active){for(const m of tiles)m.setEnabled(near);sparks.setEnabled(near);active=near}
   const q=near&&tide&&tide.active>=132&&tide.active<138&&pendingDevice({tide})
   marker.setEnabled(!!q)
   if(q){marker.position.set(q.x,ground(q.x,q.z)+2.53+.166*sin(t*3),q.z);marker.rotation.y=t*1.87}
 }
}
