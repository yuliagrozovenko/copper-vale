import {Geo,tau,PI,sin,cos,vec,tone} from './geo'
import {ground,block} from './land'
import {devices,pendingDevice} from '../shared/tide.mjs'
import type {Scene} from '@babylonjs/core/scene'
import type {ShaderMaterial} from '@babylonjs/core/Materials/shaderMaterial'

const slate=0x465269,lead=0x1a2437,stone=0x8c9996,iron=0x28213a,bronze=0xad6838,gold=0xfcc46e
const jade=0x20746a,teal=0x0e3c49,fire=0xff9940,light=0xffebae,mint=0x68fff1,wine=0x702c3c
const sides=[-1,1]
const devicesHere=devices.filter(i=>i.quest===151||i.quest===153)
const trees=[[183,11],[220,11],[211,18],[193,18],[218,22],[186,22],[216,28],[185,27],[220,39],[184,39]]
export function ravenBounds(){
 for(const {x,z} of devicesHere)block(x,z,.44)
 for(const [x,z] of trees)block(-x,z,.56)
 for(const d of sides)for(const z of [16.4,24.3])block(-202+6.6*d,z,.79)
}

function bastion(g:Geo,x:number,z:number,r:number,h:number,low:boolean){
 const n=low?8:12
 g.mode=0;g.tube(x,1,z,r*1.1,r,h-1,lead,n,1,PI/n,stone)
 for(const f of [.6,.86,.98])g.tube(x,h*f,z,1.14*r,1.17*r,.31,slate,n,1,PI/n,stone)
 for(let i=0;i<n;i++){
   const a=tau*i/n,p=(w:number,y:number,d=0)=>vec(x+w*r*sin(a+d),y,z+w*r*cos(a+d))
   g.mode=0;g.rod(p(1.11,4),p(1.027,h+1),.273,.143,slate,5,false)
   g.rod(p(1.045,h),p(1.03,h+3),.28,.01,lead,6,false)
   for(let j=0;j<(low?1:3);j++){
     const y=h-3.4-j*3.23,w=1.03+.04*j,d=PI/n
     g.rod(p(w,y,d),p(w,y+1.97,d),.302,.18,lead,5,false)
     g.mode=4;g.rod(p(w+.05,y+.14,d),p(w+.05,y+1.86,d),.182,.041,i%3?fire:light,4,false)
     g.mode=0
   }
   g.mode=12
   for(let j=0;j<4;j++){
     const pt=(t:number,d:number)=>p((1-t)*(1.23-.45*sin(t*PI)),h+t*r*3.8,d)
     const t=j/4,f=tau/n
     g.quad(pt(t,0),pt(t,f),pt(t+.25,f),pt(t+.25,0),teal,slate)
     if(!low||i%2===0)g.rod(pt(t,0),pt(t+.25,0),.067,.039,bronze,4,false)
   }
 }
 g.mode=12;g.tube(x,h+3.57*r,z,.16,0,3.8,gold,6)
}

// Layered branches with pale tips. Draw entire conifers in the static tile.
function pine(g:Geo,x:number,z:number,h:number,low:boolean){
 const y=ground(x,z)-.61
 g.mode=0;g.tube(x,y,z,.42,.061,h,0x382934,7)
 g.mode=11
 for(let j=0;j<(low?6:9);j++){
   const t=j/(low?6:9),w=h*.32*(1-t*.84)
   const n=low?7:13
   for(let i=0;i<n;i++){
     const a=tau*i/n+j*8.46,r=w*(.84+.24*cos(i*7.9+j*2))
     const p=(u:number,v:number,f=0)=>vec(x+r*u*sin(a+f),y+h*(.218+t*.704)+v*r,z+r*u*cos(a+f))
     const c=[0x153b39,0x225d50,0x344c50][(j+i)%3]
     g.tri(p(0,.63),p(1,-.28),p(.73,-.12,.53),0x0b2533,c,tone(c,1.48))
     g.tri(p(.71,-.046,-.49),p(1,-.28),p(0,.63),tone(c,1.43),c,0x101f31)
     if(!low)for(let k=0;k<4;k++){
       const l=.49+k*.12
       g.tri(p(l,-.06*k,.12),p(l+.26,-.32,-.17),p(l-.17,.13-.054*k),tone(c,1.6),c,0x172b32)
     }
   }
 }
}
function span(g:Geo,z:number,y:number){
 for(const d of sides){
   const x=-202+6.6*d
   g.mode=0;g.tube(x,y-2,z,1.14,.783,9.21,lead,8,1,0,stone)
   for(const a of [.04,.87,3.65,5.62,6.41,7.19]){
     g.mode=12;g.tube(x,y+a,z,1.13,1.07,.2,slate,8,1,0,gold)
   }
   g.tube(x,y+7.32,z,.99,0,4.76,teal,8,1,0,bronze)
   for(let j=0;j<10;j++){
     const p=(t:number,b:number,q=0)=>vec(-202+d*6.6*(1-t),y+5.23+5.97*Math.sqrt(1-(1-t)**1.39)+b,z+q)
     const a=j/10,b=(j+1)/10
     g.mode=0;g.quad(p(a,0),p(a,1.22),p(b,1.22),p(b,0),stone,j%2?lead:slate)
     g.quad(p(a,0),p(b,0),p(b,0,.62),p(a,0,.62),lead,slate)
     g.mode=12;g.rod(p(a,.19,-.02),p(b,.19,-.02),.088,.086,gold,5,false)
     g.rod(p(a,1.21),p(b,1.21),.151,.141,slate,5,false)
   }
   // Lit braziers and split standards on both sides of the road.
   g.mode=12;g.rod([x,y+2,z],[x,y+3,z-1.6],.14,.078,bronze,6,false)
   g.tube(x,y+2.9,z-1.6,.19,.56,.59,lead,8,1,0,gold)
   for(let i=0;i<7;i++){
     const a=tau*i/7
     g.mode=4;g.tube(x+.24*sin(a),y+3.47,z-1.6+.24*cos(a),.18,0,.61+.43*sin(i*7.4),fire,5,1,0,light)
   }
   const flag=(t:number,u:number)=>vec(x-d*(1.93+.78*u),y+7.9-5*t+.89*t**6*Math.abs(u),z-.48+.21*sin(7*t+u))
   g.mode=12;g.rod([x,y+7.9,z],flag(0,1.6),.084,.06,gold,6)
   for(const v of sides)for(let j=0;j<15;j++){
     const a=j/15,b=a+1/15
     g.mode=13;g.quad(flag(a,v),flag(a,0),flag(b,0),flag(b,v),j===12?gold:teal,j===12?light:jade)
     if(j===4||j===6)g.tri(flag(a,.84*v),flag(b,.11*v),flag(b+.104,0),gold,light,bronze)
   }
 }
}
function rose(g:Geo){
 const pt=(a:number,r:number,z=43.13)=>vec(-202+sin(a)*r,20+cos(a)*r,z)
 g.mode=4
 for(let j=0;j<48;j++){
   const a=tau*j/48,b=a+tau/48
   g.tri(pt(0,0),pt(a,4.8),pt(b,4.8),mint,j%3?jade:gold,teal)
 }
 g.mode=12
 for(const r of [1.01,3.9,4.86,5.09])for(let j=0;j<48;j++)g.rod(pt(j*tau/48,r,43),pt((j+1)*tau/48,r,43),.112,.105,gold,5,false)
 for(let j=0;j<12;j++){
   const a=tau*j/12
   for(const d of sides)for(let k=0;k<7;k++){
     const p=(t:number)=>pt(a+d*.225*sin(t*PI),1.01+3.76*t,42.91)
     g.rod(p(k/7),p((k+1)/7),.083,.067,bronze,5,false)
   }
 }
}
export function ravenScene(scene:Scene,mat:ShaderMaterial,low:boolean){
 const g=new Geo(low?28000:49000)
 for(let z=6;z<44;z++){
   const y=ground(-202,z)+.02,b=ground(-202,z+1)+.02
   g.mode=21;g.quad([-223,y,z],[-182,y,z],[-182,b,z+1],[-223,b,z+1],slate)
 }
 for(let x=-182;x< -174;x++){
   const y=ground(x,15),b=ground(x+1,15)
   g.mode=21;g.quad([x,y+.025,12.58],[x+1,b+.025,12.58],[x+1,b+.025,17.42],[x,y+.025,17.42],slate)
   for(const d of sides){
     const z=15+2.47*d
     g.mode=12;g.rod([x,y+.76,z],[x+1,b+.76,z],.081,.087,bronze,6,false)
     g.mode=0;g.tube(x,y-6,z,.368,.165,7.31,slate,7)
     g.mode=4;g.ball(x,y+1.32,z,.143,.24,.14,mint,7,5)
   }
 }
 for(const d of sides){
   for(let i=0;i<4;i++){
     if(d>0&&i===0)continue
     bastion(g,-202+25*d,10+10.06*i,3.66,18+3.71*sin(i*19.7+d),true)
   }
   for(let i=0;i<3;i++)bastion(g,-202+d*(7.68+i*6.56),44+i%2*4.8,3.44,25+8.54*cos(i*2.7),low)
   for(let j=0;j<9;j++){
     const x=-202+d*(4.05+j*2.372)
     g.mode=0;g.box(x,10.15,44.18,2.38,11.43,1.45,slate)
     g.box(x,16.59,44.18,1.28,1.68,1.53,lead)
     g.mode=4;g.tube(x,12.44,43.32,.124,.088,1.64,fire,6)
   }
   for(let j=0;j<14;j++){
     if(d>0&&j<5)continue
     const z=6+j*2.8
     g.mode=0;g.ball(-202+d*22.38,4,z,2.28,5.37+3.36*cos(j*2.86),3.37,lead,7,4,.21,slate,false,true)
   }
 }
 g.mode=0;g.box(-202,16.3,45.68,13.4,24.22,3.23,lead)
 rose(g)
 for(let i=0;i<trees.length;i++){
   const [x,z]=trees[i];pine(g,-x,z,6.76+1.45*sin(i*12.98),low)
 }
 span(g,16.4,ground(-202,16.4));span(g,24.3,ground(-202,24.3))
 // Two beacons, a winch, a powder keg and a mobile ram.
 for(const [i,{x,z}] of devicesHere.entries()){
   const y=ground(x,z)
   g.mode=0;g.tube(x,y,z,.57,.45,.82,i===3?wine:lead,10,1,0,slate)
   for(const b of [.09,.68]){g.mode=12;g.tube(x,y+b,z,.581,.574,.094,bronze,10,1,0,gold)}
   if(i===4){
     g.rod([x,y+1,z-1.69],[x,y+1,z+1.6],.321,.24,0x683523,10)
     g.rod([x,y+1,z+1.49],[x,y+1,z+2.26],.26,.046,stone,8)
     for(const d of sides)for(const v of sides)g.rod([x+d*.35,y+.42,z+v*.78],[x+d*.56,y+.42,z+v*.78],.404,.404,bronze,10)
   }else if(i===2){
     g.rod([x-.74,y+1,z],[x+.74,y+1,z],.151,.15,bronze,6)
     for(let j=0;j<4;j++)g.rod([x+.61,y+1,z],[x+.61,y+1+.56*cos(j*PI/2),z+.56*sin(j*PI/2)],.07,.08,gold,6)
   }else if(i<2){
     g.tube(x,y+.76,z,.15,.4,.75,bronze,8)
     g.mode=4;g.ball(x,y+1.67,z,.27,.54,.27,mint,8,5)
   }
 }
 const tiles=g.tiles('Шпиль Малрика',scene,mat,12,0)
 g.mode=4;g.ball(0,0,0,.165,.351,.165,mint,9,7)
 for(let j=0;j<8;j++){
   const a=tau*j/8
   g.rod([0,-.55,0],[.28*sin(a),0,.28*cos(a)],.015,.034,gold,5)
 }
 const mark=g.make('Огни перевала',scene,mat)
 for(let j=0;j<(low?5:12);j++)for(const d of sides){
   g.mode=26+j%4
   const x=1.5*sin(j*7.5),z=j*3.3
   g.tri([x,0,z],[x+.21*d,.54,z+.04],[x+.72*d,.71,z-.19],lead,slate,iron)
   g.tri([x,0,z],[x-.12*d,.04,z-.37],[x+.3*d,.63,z-.116],lead,iron,lead)
 }
 const flock=g.make('Вороны над крепостью',scene,mat)
 flock.position.set(-202,8.52,0);flock.alwaysSelectAsActiveMesh=true
 let active=true
 return (t:number,x:number,z:number,tide?:{active:number,count:number,used:boolean})=>{
   const near=x< -167&&z>4&&z<46
   if(near!==active){for(const m of tiles)m.setEnabled(near);flock.setEnabled(near);active=near}
   if(!near&&!mark.isEnabled())return
   const q=near&&tide&&tide.active>=150&&tide.active<156&&pendingDevice({tide})
   if(mark.isEnabled()!==!!q)mark.setEnabled(!!q)
   if(q){mark.position.set(q.x,ground(q.x,q.z)+2.58+.18*sin(3*t),q.z);mark.rotation.y=t*1.87}
 }
}
