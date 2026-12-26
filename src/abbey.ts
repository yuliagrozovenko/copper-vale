import {Geo,tau,PI,sin,cos,vec,tone} from './geo'
import {ground,block} from './land'
import {devices,pendingDevice} from '../shared/tide.mjs'
import type {Scene} from '@babylonjs/core/scene'
import type {ShaderMaterial} from '@babylonjs/core/Materials/shaderMaterial'

const slate=0x20324b,iron=0x172239,stone=0x728396,bronze=0xad6834,gold=0xfcc576
const lapis=0x194979,cyan=0x7fe3ff,wax=0xffe6aa,amber=0xff9920,sides=[-1,1]
const props=devices.filter(i=>i.quest===163||i.quest===165)
const nave=[14,20,27,34,41]
export function abbeyBounds(){
 for(const {x,z} of props)block(x,z,.44)
 for(const d of sides)for(const z of nave)block(-250+d*10.4,z,.68)
}
function pillar(g:Geo,x:number,z:number,y:number,h:number,low:boolean){
 g.mode=0;g.tube(x,y-1,z,.69,.54,h+1,slate,8,1,PI/8,stone)
 for(let j=0;j<(low?4:8);j++){
   const a=j*(low?PI/2:PI/4)
   g.tube(x+.58*sin(a),y,z+.58*cos(a),.118,.082,h,stone,5,1,0,slate)
 }
 for(const v of [0,.5,1.58,h-.6,h]){
   g.mode=12;g.tube(x,y+v,z,.791,.736,.153,bronze,8,1,PI/8,gold)
 }
 g.mode=0;g.tube(x,y+h,z,1.04,.579,1.99,iron,8)
 g.mode=12;g.tube(x,y+h+1.91,z,.596,0,4.87,gold,6)
}
function glass(g:Geo,x:number,y:number,z:number,r:number,n:number){
 const p=(a:number,u:number,t=0)=>vec(x+r*u*cos(a),y+r*u*sin(a),z+t)
 for(let j=0;j<n;j++){
   const a=tau*j/n,b=tau*(j+1)/n,c=(a+b)/2
   g.mode=4
   g.tri(p(a,0),p(a,.38),p(b,.38),wax,amber,cyan)
   g.quad(p(c,.24),p(a,.61),p(c,.94),p(b,.61),j%2?0x177dbb:0x2744bf,j%2?cyan:0x559cff)
   g.tri(p(a,.61),p(a,.97),p(c,.94),lapis,0xdd4b22,wax)
   g.tri(p(b,.61),p(b,.97),p(c,.94),lapis,0x138fcc,wax)
   g.mode=12
   for(const v of [.394,.988])g.rod(p(a,v,-.033),p(b,v,-.033),.025*r,.025*r,bronze,5,false)
   g.rod(p(c,.24,-.058),p(a,.61,-.058),.013*r,.014*r,gold,4,false)
   g.rod(p(a,.61,-.058),p(c,.94,-.058),.014*r,.015*r,gold,4,false)
   g.rod(p(a,.61,-.058),p(a,.97,-.058),.016*r,.015*r,bronze,4,false)
 }
}
function pipe(g:Geo,x:number,y:number,z:number,r:number,h:number){
 g.mode=12;g.tube(x,y,z,.42*r,r,h*.18,bronze,8)
 g.tube(x,y+h*.18,z,r,r,h*.82,bronze,10,1,0,0xffdb94)
 for(const v of [.17,.84,.97])g.tube(x,y+h*v,z,1.12*r,1.14*r,.123,gold,10)
 g.mode=4;g.box(x,y+.24*h,z-r,r*.92,r*.76,.05,cyan)
}
function lights(g:Geo,x:number,y:number,z:number,n:number){
 for(let i=0;i<n;i++){
   const u=x+.35*sin(i*8)*i/n,v=z+.43*cos(i*8)*i/n,h=.42+.207*sin(i*5+x+z)
   g.mode=0;g.tube(u,y,v,.082,.077,h,wax,5)
   g.mode=4;g.tube(u,y+h,v,.076,0,.19,amber,5,1,0,wax)
 }
}

export function abbeyScene(scene:Scene,mat:ShaderMaterial,low:boolean){
 const g=new Geo(low?37000:63000)
 for(let z=6;z<44;z++){
   const y=ground(-250,z)+.02,b=ground(-250,z+1)+.02
   g.mode=21;g.quad([-270,y,z],[-230,y,z],[-230,b,z+1],[-270,b,z+1],slate)
 }
 for(let x=-230;x< -222;x++){
   const y=ground(x,15),b=ground(x+1,15)
   g.mode=0;g.quad([x,y+.02,12.58],[x+1,b+.02,12.58],[x+1,b+.02,17.42],[x,y+.02,17.42],stone)
   for(const z of [12.56,17.44]){
     g.mode=12;g.rod([x,y+.81,z],[x+1,b+.81,z],.081,.087,gold,6,false)
     g.mode=0;g.tube(x,y-4,z,.393,.229,5.02,slate,7)
     if(x%2===0)lights(g,x,y+1,z,1)
   }
 }
 // Repeated ribs meet on a pointed ridge. Each bay is open to the flooded cloister.
 for(const d of sides){
   for(const z of nave){
     const x=-250+d*10.4,y=ground(x,z)
     pillar(g,x,z,y,10.6-y,low)
     for(let i=0;i<10;i++){
       const arc=(t:number,u:number,v:number)=>vec(x-d*(10.4*t*t+u),10.6+10.2*t-1.6*t*t,z+v)
       const a=i/10,b=a+.1
       g.mode=0;g.rod(arc(a,0,0),arc(b,0,0),.63,.65,stone,8,false)
       g.mode=12;g.rod(arc(a,.44,-.432),arc(b,.44,-.432),.113,.113,gold,6,false)
       if(!low)g.rod(arc(a,-.42,-.44),arc(b,-.42,-.44),.14,.14,bronze,5,false)
       if(z>=27){
         g.mode=0
         g.quad(arc(a,-.44,0),arc(b,-.44,0),arc(b,-.44,7),arc(a,-.44,7),iron,lapis)
       }
     }
     for(const side of sides)lights(g,x-.79*d,y,z+side*.67,low?2:6)
     if(d<0||z>=27){
       const u=-250+22*d
       pillar(g,u,z,y-1,16+6*sin(2*z),true)
       g.mode=0;g.box(u,6,z,3.54,10,4.24,slate)
       for(let i=0;i<3;i++){
         const v=z+(i-1)*1.12
         g.mode=4;g.tube(u-1.82*d,5,v,.32,.11,4.2,cyan,4)
       }
     }
   }
   // Hanging standards clear of the two safe lanes.
   for(const z of [14.4,20.4,27.4,40.5]){
     const x=-250+d*8.46
     g.mode=12;g.rod([x-1.42,10.05,z],[x+1.42,10.05,z],.086,.092,gold)
     const f=(t:number,u:number)=>vec(x+u,10-4.18*t+.82*Math.abs(u)*t,z+.187*sin(8.7*u+.61*t)-.12*t)
     for(let j=-7;j<7;j++){
       const u=j/7,v=(j+1)/7
       g.mode=0;g.quad(f(0,u),f(0,v),f(1,v),f(1,u),j===-7||j===6?gold:0x841d32,0x510e24)
       g.mode=12;g.rod(f(1,u),f(1,v),.036,.036,gold,5,false)
       if(j%2===0)g.rod(f(.318,u*.76),f(.751,u*.124),.047,.015,gold,5,false)
     }
   }
   for(let j=0;j<20;j++){
     const x=-250+d*(1+j*.83)
     pipe(g,x,2.4,42.71+cos(j*.73)*.57,.398,4+.275*j+1.48*cos(j*.89)+3.6*(j%6===0?1:0))
   }
   for(const z of [10.26,17.5,23.22,29.3,39.12]){
     const x=-250+d*4.86,y=ground(x,z)
     g.mode=0;g.tube(x,y,z,.393,.278,.51,slate,8)
     g.mode=12;g.tube(x,y+.46,z,.341,.415,.213,gold,8)
     lights(g,x,y+.66,z,low?2:6)
   }
   for(let j=0;j<9;j++){
     const x=-250+17*d+sin(62*j),z=11+j*3
     if(d===1&&z<21)continue
     const y=ground(x,z)
     g.mode=0;g.ball(x,y-.8,z,1.45,1.32,1.37,iron,7,5,.25,stone,false,true)
     lights(g,x,y+.38,z,2)
   }
 }
 g.mode=0;g.box(-250,8,45.1,43,32,1.72,iron)
 glass(g,-250,13.2,43.56,5.91,24)
 glass(g,-250,15.92,26.8,2.41,12)
 for(const [i,{x,z}] of props.entries()){
   const y=ground(x,z)
   g.mode=0;g.tube(x,y,z,.64,.59,.63,slate,9)
   if(i<2){
     g.tube(x,y+.59,z,.295,.13,1.32,bronze,6)
     glass(g,x,y+1.91,z,1.09,12)
   }else{
     for(let j=-1;j<2;j++)pipe(g,x+j*.32,y+.53,z,.144,1.89+.31*(4-i)-.43*Math.abs(j))
   }
 }
 const tiles=g.tiles('Аббатство Ауреля',scene,mat,12,0)
 g.mode=4;g.ball(0,0,0,.138,.37,.138,0xffdf77,8,5)
 const mark=g.make('Ключ органа',scene,mat)
 for(let j=0;j<(low?132:390);j++){
   const x=18.9*sin(j*3.43),y=.32+(j%49)*.207,z=14.2*cos(j*6.93)
   const r=.023+.016*cos(j)
   g.tri([x-r,y,z],[x+r,y,z],[x,y+r*2,z+r*.5],gold,wax,cyan)
 }
 const dust=g.make('Пыль в лучах',scene,mat)
 dust.position.set(-250,2,25)
 let active=true
 return (t:number,x:number,z:number,tide?:{active:number,count:number,used:boolean})=>{
   const near=x< -215&&x> -286&&z>4&&z<46
   if(near!==active){for(const m of tiles)m.setEnabled(near);dust.setEnabled(near);active=near}
   if(!near&&!mark.isEnabled())return
   dust.position.y=2+.87*cos(.61*t);dust.rotation.y=.126*sin(.16*t)
   const q=near&&tide&&tide.active>=162&&tide.active<168&&pendingDevice({tide})
   if(mark.isEnabled()!==!!q)mark.setEnabled(!!q)
   if(q){mark.position.set(q.x,ground(q.x,q.z)+3.41+.21*sin(3*t),q.z);mark.rotation.y=t*1.87}
 }
}
