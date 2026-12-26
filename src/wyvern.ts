import {Geo,tau,PI,sin,cos,vec,tone} from './geo'
import {ground,block} from './land'
import {devices,pendingDevice} from '../shared/tide.mjs'
import type {Scene} from '@babylonjs/core/scene'
import type {ShaderMaterial} from '@babylonjs/core/Materials/shaderMaterial'

const iron=0x202231,slate=0x55464d,red=0x8e261d,fire=0xff8438,warm=0xffdb8a,ash=0x967064
const bronze=0x9e5426,gold=0xfaba64,pearl=0xfff0cf,plum=0x49232d
const sides=[-1,1]
const props=devices.filter(i=>i.quest===145||i.quest===147)
const trunks=[[185,11],[219,12],[194,19],[210,19],[184,22],[220,22],[189,29],[215,27],[184,39],[221,39]]
export function wyvernBounds(){
 for(const {x,z} of props)block(x,z,.44)
 for(const [x,z] of trunks)block(x,z,.67)
 for(const d of sides)for(const z of [16.4,24.4])block(202+5.88*d,z,.77)
}
function spire(g:Geo,x:number,z:number,r:number,h:number,low:boolean){
 const n=low?8:12
 g.mode=0;g.tube(x,4,z,r*1.12,r*.84,h-4,iron,n,1,0,ash)
 for(const t of [.43,.76,.96]){
   g.tube(x,4+(h-4)*t,z,r*(1.22-.26*t),r*(1.15-.26*t),.41,slate,n,1,0,bronze)
 }
 for(let i=0;i<n;i++){
   const a=tau*i/n,at=(w:number,y:number)=>vec(x+w*r*sin(a),y,z+w*r*cos(a))
   g.mode=0;g.rod(at(1.1,4),at(.852,h+.53),r*.108,r*.064,slate,5,false)
   g.rod(at(.86,h-.15),at(1.04,h+1.57),r*.144,.018,bronze,6,false)
   g.mode=4
   for(let j=0;j<(low?1:3);j++){
     const y=h-5-j*3.1,q=.84+.28*(h-y)/(h-4)
     g.rod(at(q,y),at(q-.015,y+1.52),.095,.055,(i+j)%3?fire:warm,5,false)
   }
   const pt=(t:number,u:number)=>{
     const w=r*(1-t)*(1.08-.53*sin(t*PI)),angle=a+u
     return vec(x+w*sin(angle),h+t*r*2.7,z+w*cos(angle))
   }
   g.mode=12
   for(let j=0;j<5;j++){
     const t=j/5,b=t+.2,f=tau/n
     g.quad(pt(t,0),pt(t,f),pt(b,f),pt(b,0),j%2?plum:iron,red)
     if(!low||i%2===0)g.rod(pt(t,0),pt(b,0),.079,.035,bronze,4,false)
   }
 }
 g.mode=12;g.tube(x,h+2.55*r,z,.21,0,3.8,gold,7)
}
function maple(g:Geo,x:number,z:number,i:number,low:boolean){
 const y=ground(x,z)-.23,h=5.1+1.3*sin(9*i)
 g.mode=0
 const stem=vec(x+.341,y+h*.68,z+.16)
 g.rod([x,y,z],stem,.49,.198,0x331721,8,false)
 for(let j=0;j<(low?5:9);j++){
   const a=i+2.39*j,s=sin(a),c=cos(a),u=1+1.18*Math.abs(sin(j*11))
   const b=vec(x+u*s,y+h-.75+1.24*cos(j*5),z+u*c)
   const twig=vec(x+s*.88,y+h*.6+.56*sin(j*3),z+c*.92)
   g.mode=0;g.rod(stem,twig,.174,.098,0x391926,6,false);g.rod(twig,b,.108,.029,0x55292a,5,false)
   g.mode=11
   const color=[0xe83e14,0xb7121f,0xf46719,0xcf3915][(i+j)%4]
   g.ball(...b,1.63,.88,1.49,tone(color,.49),low?6:9,low?3:5,.31,color,false,true)
   for(let t=0;t<(low?14:46);t++){
     const a=t*3.83+j,r=1.27+.54*sin(t*31),l=.14+.118*cos(t*4.29)
     const p=vec(b[0]+r*cos(a),b[1]+.63*sin(t*7.9),b[2]+r*sin(a))
     g.tri(p,[p[0]+l,p[1]-.12,p[2]+l],[p[0]+.23,p[1]+l,p[2]+.03],red,color,t%4?fire:warm)
   }
 }
}
function gate(g:Geo,z:number,y:number){
 for(const d of sides){
   const x=202+d*5.88
   g.mode=0;g.tube(x,y-2,z,1.08,.621,8.64,iron,8,1,0,ash)
   for(const h of [.31,1.09,4.87,5.25,6.6]){
     g.mode=12;g.tube(x,y+h,z,1.04,.93,.196,bronze,8,1,0,gold)
   }
   for(let j=0;j<6;j++){
     const pt=(t:number,f:number,b:number)=>vec(202+d*(5.88*(1-t)+f),y+5.56+4.4*t**1.62+b,z-.72)
     const a=j/6,b=(j+1)/6
     g.mode=0;g.quad(pt(a,0,0),pt(a,0,.92),pt(b,0,.93),pt(b,0,0),slate,iron)
     g.mode=12;g.rod(pt(a,0,0),pt(b,0,0),.133,.121,bronze,6,false)
     g.rod(pt(a,0,.99),pt(a,.38,1.85),.169,.012,gold,6)
     g.mode=4;g.rod(pt(a,0,.295),pt(b,0,.295),.047,.048,warm,5,false)
   }
   // Forked banners with a stitched chevron.
   const f=(t:number,u:number)=>vec(x-d*(1.64+.57*u),y+5.6-3.78*t+.72*t**4*Math.abs(u),z-.28+.199*sin(t*6+u*1.79))
   g.mode=12;g.rod([x,y+5.62,z-.28],f(0,1.46),.08,.051,gold,6)
   for(const u of sides)for(let j=0;j<12;j++){
     const a=j/12,b=a+1/12
     g.mode=13;g.quad(f(a,u),f(a,0),f(b,0),f(b,u),j%5===3?gold:red,j%5===3?pearl:plum)
   }
 }
}
export function wyvernScene(scene:Scene,mat:ShaderMaterial,low:boolean){
 const g=new Geo(44000)
 for(let z=8;z<44;z++){
   const y=ground(202,z)+.013,u=ground(202,z+1)+.013
   g.mode=21;g.quad([182,y,z],[222,y,z],[222,u,z+1],[182,u,z+1],ash)
 }
 for(let x=174;x<182;x++){
   const y=ground(x,15),u=ground(x+1,15)
   g.mode=21;g.quad([x,y+.01,12.58],[x+1,u+.01,12.58],[x+1,u+.01,17.42],[x,y+.01,17.42],slate)
   for(const z of [12.56,17.44]){
     g.mode=0;g.tube(x,y-5,z,.44,.121,6.16,iron,7)
     g.mode=12;g.rod([x,y+.87,z],[x+1,u+.87,z],.086,.082,bronze,6,false)
     g.mode=4;g.ball(x,y+1.22,z,.112,.178,.112,fire,6,4)
   }
 }
 for(const d of sides){
   for(let i=0;i<6;i++){
     if(i<2)continue
     const z=8+i*7.41
     spire(g,202+d*(24.85+1.86*cos(i)),z,3.22,24+6.73*cos(i*4.5),true)
   }
   for(let i=0;i<3;i++)spire(g,202+d*(5.99+i*6.99),46+i%2*4.7,3.08,26+7.61*sin(i*1.7),low)
   for(let j=0;j<9;j++){
     const x=202+d*(3.92+j*2.089)
     g.mode=0;g.box(x,15.9,42.84,2.1,8.81,1.49,slate)
     g.box(x,20.77,42.84,1.32,1.41,1.63,iron)
     g.mode=4;g.tube(x,16.9,42.064,.108,.103,1.99,fire,6)
   }
   for(let i=0;i<11;i++){
     const x=202+d*(i*6+1),y=22+13*sin(i*6.96)**2
     g.mode=0;g.tube(x,-8,64+i%4*5,12,1,y+8,iron,7,1,i,ash)
   }
 }
 spire(g,202,56,4.48,39,low)
 for(const z of [16.4,24.4])gate(g,z,ground(202,z))
 trunks.forEach(([x,z],i)=>maple(g,x,z,i,low))
 for(let i=0;i<(low?1300:3200);i++){
   const x=202+19.7*sin(i*7.643),z=25+15*cos(i*4.727)
   if(Math.abs(x-202)<3||z>26&&Math.abs(x-202)<11)continue
   const y=ground(x,z)+.001
   g.mode=3
   for(let k=0;k<3;k++){
     const a=i+k*2.39,u=.137*cos(a),v=.14*sin(a)
     g.tri([x,y,z],[x+v*.39,y,z-u*.39],[x+u,y+.26+.2*cos(i*12.7),z+v],0x59322b,0x99431f,k===2?fire:0xe9b350)
   }
 }
 for(const [i,{x,z}] of props.entries()){
   const y=ground(x,z)
   g.mode=0;g.tube(x,y,z,.576,.314,.99,iron,8)
   g.mode=12;g.tube(x,y+.91,z,.308,.494,.249,bronze,10,1,0,gold)
   if(i<2){
     for(const d of sides){
       g.rod([x,y+1.32,z],[x+.971*d,y+1.32,z-.51],.093,.055,bronze,7)
       g.rod([x+.971*d,y+1.32,z-.51],[x,y+1.17,z-1.11],.017,.017,pearl,4)
     }
     g.rod([x,y+1.15,z-1.19],[x,y+1.63,z+.82],.072,.053,gold,8)
   }
   g.mode=4;g.ball(x,y+1.39,z,.17,.34,.17,[gold,gold,fire,0x6abaff,pearl][i],8,5)
 }
 const tiles=g.tiles('Замок Астрагора',scene,mat,12,0)
 g.mode=4
 for(let i=0;i<(low?85:261);i++){
   // Shared phase per leaf. All vertices stay together on the wrap.
   const x=202+19*sin(i*6.416),z=25+15.2*cos(i*18.72),y=13+i%19*.66
   g.mode=22+i%4
   g.tri([x-.056,y,z],[x+.08,y+.01,z+.05],[x+.024,y+.16,z-.04],red,fire,i%3?warm:pearl)
 }
 const leaves=g.make('Листопад над долиной',scene,mat)
 g.mode=4;g.ball(0,0,0,.17,.37,.17,warm,9,7)
 for(let i=0;i<6;i++){
   const a=tau*i/6
   g.rod([0,-.55,0],[.277*sin(a),0,.277*cos(a)],.015,.033,fire,5)
 }
 const mark=g.make('Зов сокола',scene,mat)
 let active=true
 return (t:number,x:number,z:number,tide?:{active:number,count:number,used:boolean})=>{
   const near=x>167&&x<238&&z>4&&z<46
   if(near!==active){for(const m of tiles)m.setEnabled(near);leaves.setEnabled(near);active=near}
   const q=near&&tide&&tide.active>=144&&tide.active<150&&pendingDevice({tide})
   mark.setEnabled(!!q)
   if(q){mark.position.set(q.x,ground(q.x,q.z)+2.55+.19*sin(3*t),q.z);mark.rotation.y=t*1.87}
 }
}
