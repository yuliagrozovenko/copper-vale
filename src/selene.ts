import type {Scene} from '@babylonjs/core/scene'
import type {ShaderMaterial} from '@babylonjs/core/Materials/shaderMaterial'
import {Geo,bake,abs,cos,sin,PI,tau,vec,blend,type P} from './geo'
import {ground,block} from './land'
import {broadleaf} from './trees'
import {devices,pendingDevice} from '../shared/tide.mjs'

const sides=[-1,1],ivory=0xffeed9,limestone=0xababbc,navy=0x20345a,jade=0x137082,
 mint=0x60ffe8,brass=0xb47c39,gold=0xffd393,pink=0xff96c2,pearl=0xfffaff
const blossom=[[-6,-86],[7,-85],[-17,-92],[17,-92],[-7,-96],[7,-96],[-16,-107],[16,-112],[-16,-119],[16,-119]]
const arches=[-84,-95,-103,-114]
const stars=devices.filter(q=>q.quest===67||q.quest===69)
export function seleneBounds(){
 for(const [x,z] of blossom)block(x,z,.58)
 for(const d of sides){
   for(const z of arches)block(d*4.44,z,.65)
   for(let i=0;i<9;i+=2)block(d*(3.46+.33*sin(i*3)),-86.4-3.17*i,.32)
   for(let z=-86;z>=-122;z-=6)block(d*17.84,z,.58)
 }
 for(const q of stars)block(q.x,q.z,.49)
}
function pillar(g:Geo,x:number,y:number,z:number,h:number,low:boolean){
 g.mode=0
 const n=low?8:12
 g.tube(x,y-.22,z,.45,.329,h+.21,limestone,n,1,0,ivory)
 if(!low)for(let i=0;i<8;i++){
   const a=tau*i/8
   g.rod([x+.428*cos(a),y+.38,z+.428*sin(a)],[x+.328*cos(a),y+h-.5,z+.328*sin(a)],.056,.043,ivory,5)
 }
 for(const b of [0,h-.58]){
   g.mode=0;g.tube(x,y+b,z,.591,.514,.48,navy,n)
   g.mode=12;g.tube(x,y+b,z,.655,.623,.108,gold,n)
   g.tube(x,y+b+.39,z,.571,.639,.099,brass,n,1,0,gold)
   g.mode=4;g.tube(x,y+b+.226,z,.575,.572,.043,mint,n)
 }
 g.mode=0
}
// Pointed arches with a tapered gold edge and a pendant at the keystone.
function arch(g:Geo,x:number,y:number,z:number,w:number,h:number,along=false){
 const pt=(i:number,d:number,r=0,b=0):P=>{
   const u=PI*.5*i/12,a=d*(w+r)*cos(u),k=y+h+(w*1.35+r)*(1-(1-sin(u))**.61)
   return along?[x+b,k,z+a]:[x+a,k,z+b]
 }
 for(const d of sides)for(let j=0;j<12;j++){
   g.mode=0
   g.quad(pt(j,d,-.28,-.22),pt(j+1,d,-.28,-.22),pt(j+1,d,-.28,.22),pt(j,d,-.28,.22),navy)
   for(const s of sides){
     g.quad(pt(j,d,-.28,s*.22),pt(j+1,d,-.28,s*.22),pt(j+1,d,.34,s*.22),pt(j,d,.34,s*.22),limestone,ivory)
     g.mode=12;g.rod(pt(j,d,-.24,s*.25),pt(j+1,d,-.24,s*.25),.068,.068,gold,5)
   }
   if(!along&&j%3===0){
     const a=pt(j,d,-.31),b=vec(a[0],a[1]-.46-.61*sin(j*4)**2,a[2])
     g.rod(a,b,.019,.019,brass,4)
     g.mode=4;g.ball(...b,.076,.167,.076,j%2?mint:pink,5,3)
   }
 }
 g.mode=0
}
function lily(g:Geo,x:number,y:number,z:number,r:number,lit:boolean){
 g.mode=0;g.tube(x,y,z,r,.814*r,.06,jade,10)
 for(let j=0;j<12;j++){
   const a=tau*j/12,b=j%2?.791:.52,h=j%2?.48:.93
   const pt=(t:number,d:number)=>vec(x+r*(t*b*cos(a)-.218*d*sin(a)),y+.061+r*(h*t*t+.06*abs(d)),z+r*(t*b*sin(a)+.218*d*cos(a)))
   for(const d of sides){
     g.tri(pt(0,0),pt(.64,d),pt(.72,0),0x97386b,pink,ivory)
     g.tri(pt(.72,0),pt(.64,d),pt(1,0),pink,pearl,pearl)
   }
 }
 g.mode=lit?4:12;g.ball(x,y+.27*r,z,.21*r,.34*r,.21*r,lit?mint:gold,8,4);g.mode=0
}
function needle(g:Geo,x:number,y:number,z:number,r:number,h:number){
 g.mode=0;g.tube(x,y,z,r*1.22,r*.8,h,limestone,10,1,0,pearl)
 for(let j=0;j<3;j++){
   const k=y+h*(1-j*.286)
   g.mode=12;g.tube(x,k-.21,z,r*1.2,r*1.49,.5,brass,10,1,0,gold)
   g.mode=0;g.tube(x,k+.24,z,r*1.52,r,.8,jade,10)
 }
 g.mode=12;g.tube(x,y+h+.95,z,r,0,6*r,navy,10,1,0,gold)
 g.mode=4;g.ball(x,y+h+1+6*r,z,.15,.4,.15,mint,6,3);g.mode=0
}

export function seleneScene(s:Scene,mat:ShaderMaterial,low:boolean){
 const g=new Geo(low?48000:86000)
 const surface=(x:number,z:number)=>vec(x,ground(x,z)+.024,z)
 g.mode=21
 for(let z=-124;z< -70;z++){
   const w=z>=-84?2.5:18
   for(let x=-w;x<w;x+=2){
     const u=Math.min(x+2,w)
     g.quad(surface(x,z),surface(u,z),surface(u,z+1),surface(x,z+1),ivory)
   }
 }
 for(const d of sides){
   g.mode=0
   for(let z=-85;z> -125;z--){
     const y=ground(18*d,z)
     g.box(18*d,y-6.2,z,.86,13,1.02,limestone)
     g.box(18*d,y+.44,z,.92,.16,1.03,gold)
   }
   for(let z=-86;z>=-122;z-=6){
     const y=ground(18*d,z)
     pillar(g,17.84*d,y,z,6,low)
     if(z>-122)arch(g,17.84*d,y,z-3,3,6,true)
     if(z%12===-2)needle(g,d*20.8,4,z,1.69,23+5*cos(z))
   }
   for(const z of arches)pillar(g,d*4.44,ground(0,z),z,5.15,low)
   for(let i=0;i<9;i++){
     const x=d*(3.46+.33*sin(i*3)),z=-86.4-3.17*i,y=ground(x,z)
     if(i%2===0){
       g.mode=0;g.tube(x,y,z,.24,.14,1.18,navy,8)
       g.mode=12;g.tube(x,y+1.12,z,.159,.43,.251,gold,8)
       lily(g,x,y+1.36,z,.51,true);blockLight(g,x,y+2,z)
     }else lily(g,x,y+.05,z,.48,true)
   }
   for(let z=-83;z< -70;z++){
     const y=ground(0,z)
     g.mode=0;g.tube(d*2.39,y-.71,z,.125,.146,1.73,ivory,6)
     g.mode=12;g.rod([d*2.39,y+1,z],[d*2.39,ground(0,z+1)+1,z+1],.064,.064,gold,6)
   }
   for(let i=0;i<6;i++)needle(g,d*(9+6*i),2,-130-5*sin(i*4.42),1.53+sin(i)*.45,22+8*cos(i*3))
 }
 for(const z of arches)arch(g,0,ground(0,z),z,4.44,5.15)
 for(const q of stars){
   const {x,z}=q,y=ground(x,z)
   g.mode=0;g.tube(x,y,z,.455,.28,1.17,navy,10)
   g.mode=12;g.tube(x,y+1.05,z,.32,.639,.25,brass,10,1,0,gold)
   if(q.quest===67)lily(g,x,y+1.3,z,.87,true)
   else{
     for(let j=0;j<6;j++){
       const a=tau*j/6
       g.mode=4;g.rod([x,y+1.98,z],[x+.57*cos(a),y+1.98+.57*sin(a),z],.101,0,mint,5)
     }
   }
 }
 blossom.forEach(([x,z],i)=>broadleaf(g,x,ground(x,z)-.35,z,6.65+2.32*sin(i)**2,[0xf69fc8,0xda548e,0xd78ada,0xffd6d3][i%4],low))
 // A gilded crescent carved from two intersecting arcs.
 const crescent=(i:number,b:number,z:number):P=>{
   const t=i/48,a=1.09+4.1*t
   return [7.75*(cos(a)+b*.727*sin(t*PI)),28+7.75*sin(a),-129+z]
 }
 for(let i=0;i<48;i++){
   g.mode=12
   for(const z of [-.47,.47]){
     g.quad(crescent(i,0,z),crescent(i+1,0,z),crescent(i+1,1,z),crescent(i,1,z),brass,gold)
     g.rod(crescent(i,1,z),crescent(i+1,1,z),.133,.133,ivory,6)
   }
   g.quad(crescent(i,0,-.47),crescent(i+1,0,-.47),crescent(i+1,0,.47),crescent(i,0,.47),gold)
 }
 const depth=bake(g,s,low?512:768,65,-13,94)
 const tiles=g.tiles('Селена',s,mat,10,0).map(m=>({m,b:m.getBoundingInfo().boundingSphere}))
 g.mode=4
 for(let i=0;i<60;i++){
   const at=(u:number,r:number)=>vec(cos(tau*u/60)*r,sin(tau*u/60)*r,0)
   g.rod(at(i,8.52),at(i+1,8.52),.039,.039,0xffdfad,4)
   if(i%5===0)g.rod(at(i,8.88),at(i,7.61),.155,0,mint,5)
 }
 const orbit=g.make('Круг Селены',s,mat);orbit.position.set(0,28,-128)
 for(let i=0;i<(low?170:540);i++){
   const x=17*cos(3.47*i),z=-103+19*sin(i*2.29),y=ground(x,z)+3.6+3.46*sin(i*7.9)
   g.mode=22+i%4;g.tri([x-.078,y,z],[x,y+.108,z],[x+.107,y+.028,z+.03],pink,ivory,pearl)
 }
 const petals=g.make('Лепестки Селены',s,mat)
 blockLight(g,0,0,0)
 const pin=g.make('Звезда Охотника',s,mat)
 let last=-1,ox=0,oz=0,inside=false
 return (t:number,x:number,z:number,economy:boolean,tide?:{active:number,count:number,used:boolean})=>{
   const near=z< -65&&abs(x)<19&&(z<=-80||abs(x)<7)
   if(near!==inside||t>last||abs(x-ox)+abs(z-oz)>4){
     if(near)mat.setTexture('clockDepth',depth)
     for(const {m,b:{center:c,radius:r}} of tiles){
       const visible=near&&((x-c.x)**2+(z-c.z)**2<(r+(economy||low?29:42))**2||c.z< -124)
       if(visible!==m.isEnabled())m.setEnabled(visible)
     }
     orbit.setEnabled(near);petals.setEnabled(near)
     inside=near;last=t+.24;ox=x;oz=z
   }
   if(near)orbit.rotation.z=t*.044
   const q=near&&tide&&tide.active>=66&&pendingDevice({tide})
   if(pin.isEnabled()!==!!q)pin.setEnabled(!!q)
   if(q){pin.position.set(q.x,ground(q.x,q.z)+3.54+.18*sin(3*t),q.z);pin.rotation.y=t*1.7}
 }
}
function blockLight(g:Geo,x:number,y:number,z:number){
 g.mode=4
 for(const d of sides)g.tube(x,y+(d<0?-.44:0),z,d<0?0:.15,d<0?.15:0,.44,mint,6)
 g.mode=0
}
