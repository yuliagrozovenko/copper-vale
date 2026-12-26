import {Geo,tau,PI,sin,cos,vec,blend,type P} from './geo'
import {ground,block} from './land'
import {devices,pendingDevice} from '../shared/tide.mjs'
import type {Scene} from '@babylonjs/core/scene'
import type {ShaderMaterial} from '@babylonjs/core/Materials/shaderMaterial'

const vermilion=0xb32c2e,lacquer=0x5b1226,slate=0x22334c,pine=0x192139,brass=0xc58a44,gold=0xffdb8a,peach=0xff9a5c,paper=0xffddbc
const signs=[-1,1]
const props=devices.filter(i=>i.quest===157||i.quest===159)
const orchard=[[233,11],[267,11],[244,13],[256,13],[231,20],[269,20],[239,19],[261,19],[241,28],[259,28],[231,35],[269,35],[238,40],[262,40]]
export function hanamiBounds(){
 for(const {x,z} of props)block(x,z,.51)
 for(const [x,z] of orchard)block(x,z,.54)
 for(const d of signs)for(const z of [16.7,24])block(250+5.33*d,z,.58)
}
function light(g:Geo,x:number,y:number,z:number,r:number){
 g.mode=4
 g.ball(x,y,z,r,1.42*r,r,0xff682e,8,5,0,paper)
 g.mode=12
 for(const d of signs){
   g.tube(x,y+r*d*1.36,z,r*.58,r*.58,.115,slate,8)
   g.tube(x,y+r*d*.88,z,r*.812,r*.812,.045,gold,8)
 }
 g.rod([x,y-1.42*r,z],[x,y-2.37*r,z],.057,.022,brass,5)
}

// Swept corner eaves. Build pairs of courses on all four sides.
function roof(g:Geo,x:number,y:number,z:number,w:number,h:number,n:number){
 for(let side=0;side<4;side++){
   const a=side*PI/2,c=cos(a),s=sin(a)
   const at=(u:number,v:number,k=0)=>{
     const r=w*(.47+.53*v)
     return vec(x+r*(s+c*u),y+h*(1-v)**2+.21*w*u**4*v**2+k,z+r*(c-s*u))
   }
   for(let j=0;j<n;j++){
     const u=j*2/n-1,b=u+2/n
     for(let i=0;i<4;i++){
       const t=i*.25,f=t+.25
       g.mode=0;g.quad(at(u,t),at(b,t),at(b,f),at(u,f),j%2?0x344163:slate,pine)
       if(!j){g.mode=12;g.rod(at(u,t),at(u,f),.12,.113,brass,5,false)}
     }
     g.mode=0;g.quad(at(u,1),at(b,1),at(b,1,-.38),at(u,1,-.38),pine,lacquer)
     g.mode=12;g.rod(at(u,1),at(b,1),.064,.064,gold,4,false)
     g.mode=4;g.rod(at(u,1,-.36),at(b,1,-.36),.041,.041,peach,4,false)
   }
 }
}
function pagoda(g:Geo,x:number,z:number,levels:number,width:number,low:boolean){
 let y=14
 for(let j=0;j<levels;j++){
   const r=width*(1-.103*j)
   g.mode=0;g.box(x,y+1.6,z,r*1.18,4.2,r*1.18,lacquer)
   for(const d of signs){
     g.mode=4;g.box(x,y+1.69,z+.596*r*d,1.1*r,1.46,.1,paper)
     g.box(x+.596*r*d,y+1.69,z,.1,1.46,r*1.1,peach)
     for(let k=-3;k<=3;k++){
       g.mode=0
       g.box(x+k*.18*r,y+1.74,z+.611*r*d,.118,2.52,.17,vermilion)
       g.box(x+.611*r*d,y+1.74,z+k*.18*r,.17,2.52,.118,vermilion)
     }
   }
   roof(g,x,y+3,z,r,1.44,low?4:8)
   y+=3.8
 }
 g.mode=12;g.tube(x,y,z,.23,.033,3.8,gold,7)
 for(let i=0;i<5;i++)g.tube(x,y+.58*i,z,.59-i*.076,.17,.34,brass,8)
}
function sakura(g:Geo,x:number,z:number,index:number,low:boolean){
 const y=ground(x,z),dx=x<250?1:-1,bark=0x482839
 const mid=vec(x-.37*dx,y+2.67,z+.4*sin(index))
 g.mode=0;g.rod([x,y-.35,z],mid,.45,.28,bark,8)
 for(let i=0;i<(low?6:9);i++){
   const a=i*2.39+index*.8,q=1.81+1.42*sin(i*7.43)**2
   const elbow=vec(mid[0]+q*.51*cos(a),y+3.16+.25*i,z+.62*q*sin(a))
   const tip=vec(x+cos(a)*q,y+4.18+i*.34+.39*cos(index+i),z+sin(a)*q)
   g.mode=0;g.rod(mid,elbow,.187,.105,bark,6,false)
   g.rod(elbow,tip,.115,.044,bark,5,false)
   const petal=index%3?0xffb5c8:0xe9bafb
   for(let j=0;j<(low?2:4);j++){
     const r=j?1.18:1.75,ang=a+j*2.07
     const xx=tip[0]+(j?1.29*cos(ang):0),zz=tip[2]+(j?1.2*sin(ang):0)
     g.mode=11
     g.ball(xx,tip[1]+.45*sin(j*4.77),zz,r,.51*r,r*.83,blend(0xaf4977,petal,.36+.25*sin(i+j)),low?6:7,3,.28,petal,false,true)
     if(!low)for(let k=0;k<8;k++){
       const t=2.39*k,yy=tip[1]+.53*cos(k*8.14)
       const u=xx+cos(t)*r,v=zz+sin(t)*r*.9
       g.tri([u-.26,yy,v],[u,yy+.31,v-.14],[u+.27,yy,v-.25],0xe6749d,0xffe6da,petal)
     }
   }
   if(i===2)light(g,tip[0],tip[1]-1.42,tip[2],.273)
 }
}
function torii(g:Geo,z:number){
 const y=ground(250,z)
 for(const d of signs){
   const x=250+d*5.33
   g.mode=0;g.tube(x,y,z,.526,.42,8.48,vermilion,14,1,0,lacquer)
   g.tube(x,y,z,.65,.59,1.34,pine,12)
   for(const h of [.3,1.34,6.18,7.85]){
     g.mode=12;g.tube(x,y+h,z,.642,.642,.146,brass,12,1,0,gold)
   }
   for(const t of [3.95,6.49]){
     g.rod([250+d*t,y+6.6,z],[250+d*t,y+5.71,z],.036,.036,brass,5)
     light(g,250+d*t,y+5.25,z,.438)
   }
 }
 g.mode=0;g.box(250,y+6.56,z,14.4,.46,.64,vermilion)
 g.box(250,y+7.28,z,1.32,1.98,.735,pine)
 for(let i=0;i<24;i++){
   const u=i/12-1,b=u+1/12
   for(const j of [0,1,2]){
     const at=(v:number)=>vec(250+v*(j===0?8.12:8.7),y+7.94+.28*j+1.28*v**4,z)
     g.mode=j===1?12:0;g.rod(at(u),at(b),j===1?.213:.338,j===1?.213:.338,[vermilion,brass,pine][j],7,false)
   }
   const cord=(v:number)=>vec(250+5.12*v,y+5.34+.95*v*v,z)
   g.mode=12;g.rod(cord(u),cord(b),.072,.072,gold,5,false)
   if(i%3===0){
     const [a,h,c]=cord(u)
     g.mode=4;g.quad([a,h,c],[a+.16,h,c],[a+.05,h-.42,c],[a-.13,h-.42,c],paper)
     g.quad([a-.13,h-.42,c],[a+.05,h-.42,c],[a+.22,h-.85,c],[a,h-.85,c],paper)
   }
 }
 for(let i=0;i<5;i++){
   const a=i*tau/5
   g.mode=4;g.ball(250+.275*cos(a),y+7.28+.275*sin(a),z-.37,.14,.133,.05,gold,6,3)
 }
}
export function hanamiScene(scene:Scene,mat:ShaderMaterial,low:boolean){
 const g=new Geo(low?32000:78000)
 for(let z=8;z<44;z++){
   const y=ground(250,z)+.013,u=ground(250,z+1)+.013
   g.mode=21;g.quad([230,y,z],[270,y,z],[270,u,z+1],[230,u,z+1],slate)
 }
 for(let x=222;x<230;x++){
   const y=ground(x,15),u=ground(x+1,15)
   g.mode=0;g.quad([x,y+.018,12.58],[x+1,u+.018,12.58],[x+1,u+.018,17.42],[x,y+.018,17.42],lacquer)
   for(const z of [12.56,17.44]){
     g.tube(x,y-5,z,.29,.135,6.19,vermilion,7)
     g.rod([x,y+.93,z],[x+1,u+.93,z],.08,.08,vermilion,6)
     if(x%2===0)light(g,x,y+1.37,z,.196)
   }
 }
 for(const d of signs){
   pagoda(g,250+d*13.8,49,4,5.3,low)
   pagoda(g,250+d*25,28,5,4.22,low)
   for(let i=0;i<11;i++){
     const x=250+d*(1+i*6.43)
     g.mode=0;g.tube(x,-6,72+i%3*7,15,1.95,38+14*cos(i*2.42),0x433355,7,1,i,0x92768e)
   }
   for(let j=0;j<10;j++){
     const x=250+d*(1+j*2.12)
     g.mode=0;g.box(x,17.2,43.72,2.17,4.63,.66,vermilion)
     g.box(x,19.7,43.72,2.17,.54,1.22,pine)
     g.mode=4;g.box(x,18.33,43.28,1.52,1.06,.08,peach)
   }
 }
 pagoda(g,250,59,6,7.2,low)
 for(const z of [16.7,24])torii(g,z)
 orchard.forEach(([x,z],i)=>sakura(g,x,z,i,low))
 for(let i=0;i<(low?940:2360);i++){
   const x=250+19.7*sin(i*3.721),z=25+15*cos(i*5.825)
   if(Math.abs(x-250)<3||z>26&&Math.abs(x-250)<11)continue
   const y=ground(x,z)+.003
   g.mode=3
   for(let k=0;k<3;k++){
     const a=i+k*2.39,u=.147*cos(a),v=.156*sin(a)
     g.tri([x,y,z],[x+v*.39,y,z-u*.39],[x+u,y+.18+.149*cos(i*12.7),z+v],0x143647,0x417467,k===2?0xff90b6:0x91a179)
   }
 }
 for(const [i,{x,z}] of props.entries()){
   const y=ground(x,z)
   g.mode=0;g.tube(x,y,z,.613,.553,.45,pine,10)
   if(i<2){
     g.rod([x,y,z],[x,y+2.72,z],.114,.088,lacquer)
     for(let h=1;h<=2;h++){
       g.rod([x-.97,y+h+.25,z],[x+.97,y+h+.25,z],.073,.067,vermilion,6)
       for(let j=-2;j<=2;j++)g.box(x+j*.39,y+h-.08,z,.27,.54,.04,j%2?peach:paper)
     }
   }else{
     g.mode=12;g.tube(x,y+.47,z,.47,.618,1.12,vermilion,12)
     g.tube(x,y+1.59,z,.64,.64,.09,gold,12)
     g.mode=0;g.tube(x,y+1.68,z,.58,.58,.05,paper,12)
     for(const d of signs)g.rod([x+.69*d,y+1.88,z],[x-.58*d,y+1.79,z+.33],.047,.082,brass,6)
   }
 }
 const tiles=g.tiles('Роща Хосико',scene,mat,12,0)
 g.mode=4;g.ball(0,0,0,.19,.46,.19,0xffca79,8,6)
 const mark=g.make('Зов барабана',scene,mat)
 for(let j=0;j<(low?120:398);j++){
   const x=250+19.4*cos(j*2.37),z=25+15*sin(j*6.67),y=13+j%19*.66
   g.mode=22+j%4
   g.quad([x-.075,y,z],[x+.015,y+.04,z-.052],[x+.139,y+.097,z+.02],[x+.012,y+.05,z+.077],0xffadc7,0xffe7de)
 }
 const petals=g.make('Цветение над рощей',scene,mat)
 petals.alwaysSelectAsActiveMesh=true
 let active=true
 return (t:number,x:number,z:number,tide?:{active:number,count:number,used:boolean})=>{
   const near=x>215&&x<286&&z>4&&z<46
   if(near!==active){for(const m of tiles)m.setEnabled(near);petals.setEnabled(near);active=near}
   if(!near&&!mark.isEnabled())return
   const q=near&&tide&&tide.active>=156&&tide.active<162&&pendingDevice({tide})
   if(mark.isEnabled()!==!!q)mark.setEnabled(!!q)
   if(q){mark.position.set(q.x,ground(q.x,q.z)+2.96+.21*sin(3*t),q.z);mark.rotation.y=t*1.87}
 }
}
