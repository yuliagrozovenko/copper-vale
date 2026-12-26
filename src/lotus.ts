import type {Scene} from '@babylonjs/core/scene'
import type {ShaderMaterial} from '@babylonjs/core/Materials/shaderMaterial'
import {Geo,bake,abs,cos,sin,PI,tau,vec,tone,type P} from './geo'
import {ground,block} from './land'
import {broadleaf} from './trees'
import {devices,pendingDevice} from '../shared/tide.mjs'

const sides=[-1,1],rose=0xff7299,peach=0xffd7c6,milk=0xfff0d7,ink=0x17203e,
 jade=0x057677,sea=0x0ba699,vermilion=0xc9351c,wine=0x67142a,gold=0xffbc47,sun=0xffec94
const trees=[[-113,92],[-97,92],[-120,102],[-90,102],[-114,112],[-95,112],[-119,122],[-91,123]]
const bowls=devices.filter(q=>q.quest===97||q.quest===99)
export function lotusBounds(){
 for(const [x,z] of trees)block(x,z,.67)
 for(const {x,z} of bowls)block(x,z,.44)
 for(const z of [95,112])for(const d of sides)block(-105+d*5.45,z,.43)
 for(const d of sides)for(const z of [92,101,114,121])block(-105+d*3.86,z,.29)
}
function lantern(g:Geo,x:number,y:number,z:number,r:number){
 g.mode=12
 for(const d of sides)g.tube(x,y+d*r*.9,z,r*.69,r*.68,.122*r,gold,9)
 g.mode=4;g.ball(x,y,z,r,1.08*r,r,0xff391e,10,6,0,sun)
 g.mode=0
 for(let j=0;j<7;j++){
   const a=tau*j/7
   g.rod([x+r*.62*cos(a),y-.84*r,z+r*.62*sin(a)],[x+r*cos(a),y,z+r*sin(a)],.014,.012,wine,4,false)
 }
 g.rod([x,y-r,z],[x,y-1.6*r,z],.02,.051,vermilion,6)
}
// Curved eaves lift at every corner. The ridges follow the tiled surface.
function roof(g:Geo,x:number,y:number,z:number,w:number,h:number,n:number,low:boolean){
 const m=low?6:10
 for(let j=0;j<n;j++){
   const a=(j+.5)*tau/n
   const pt=(i:number,t:number,v=0)=>{
     const u=i/m*2-1,s=w*(1-.86*t),p=u*Math.tan(PI/n)
     return vec(x+s*(cos(a)-p*sin(a)),y+h*(t*t+.285*u**4*(1-t))+v,z+s*(sin(a)+p*cos(a)))
   }
   for(let i=0;i<m;i++){
     g.mode=12
     g.quad(pt(i,0,-.17),pt(i+1,0,-.17),pt(i+1,0),pt(i,0),wine,gold)
     g.mode=0
     for(let k=0;k<4;k++){
       const t=k*.25
       g.quad(pt(i,t),pt(i+1,t),pt(i+1,t+.25),pt(i,t+.25),i%2?jade:0x104858,0x112d45)
       if(!low||!i)g.rod(pt(i,t),pt(i,t+.25),i?.035:.121,i?.028:.091,i?sea:gold,5,false)
     }
   }
   g.rod(pt(0,0),pt(0,-.095,.44),.155,.018,gold,6)
   if(!low)lantern(g,...pt(0,0,-.63),.28)
 }
}
function pagoda(g:Geo,x:number,z:number,w:number,floors:number,low:boolean){
 let y=ground(x,z)-2
 g.tube(x,y-10,z,w*1.1,w*.91,12,ink,8)
 for(let j=0;j<floors;j++){
   const h=w*.72
   g.mode=0;g.tube(x,y,z,w*.71,w*.71,h,wine,8,1,PI/8)
   for(let i=0;i<8;i++){
     const a=i*PI/4,u=x+w*.686*cos(a),v=z+w*.686*sin(a)
     g.mode=4
     g.box(u,y+h*.51,v,.046,h*.55,w*.44,j%2?0xffbe5b:0xff9a41,a)
     g.mode=0
     g.tube(x+w*.784*cos(a+.393),y,z+w*.784*sin(a+.393),.18,.16,h,vermilion,7)
     for(const k of [-1,0,1])g.box(u-w*.118*k*sin(a)+.045*cos(a),y+h*.51,v+w*.118*k*cos(a)+.045*sin(a),.081,h*.58,.064,wine,a)
   }
   y+=h*.87;roof(g,x,y,z,w,h*.76,8,low)
   y+=h*.42;w*=.87
 }
 g.mode=12;g.tube(x,y,z,.39,0,3.8,gold,8)
 for(let j=0;j<5;j++)g.ball(x,y+1.6+j*.36,z,.44-j*.063,.095,.44-j*.063,gold,9,4)
 g.mode=4;g.ball(x,y+3.84,z,.21,.23,.21,sun)
 g.mode=0
}
function flower(g:Geo,x:number,y:number,z:number,s:number){
 g.mode=0;g.tube(x,y,z,s*1.1,s*1.13,.027,jade,10)
 for(let i=0;i<14;i++){
   const a=i*2.39,b=i<8?.92:.5,h=i<8?.51:.83
   const pt=(f:number,d:number,t:number)=>vec(x+s*(cos(a)*f*b+d*sin(a)),y+s*t+.03,z+s*(sin(a)*f*b-d*cos(a)))
   const root=pt(0,0,0),ridge=pt(.65,0,h*.36),tip=pt(1,0,h)
   for(const side of sides){
     const edge=pt(.56,side*.26,h*.55)
     g.tri(root,ridge,edge,wine,rose,peach);g.tri(ridge,edge,tip,rose,peach,milk)
   }
 }
 g.mode=4;g.ball(x,y+s*.47,z,s*.2,s*.32,s*.2,sun)
 g.mode=0
}
function arch(g:Geo,z:number){
 const y=ground(-105,z)
 for(const d of sides){
   const x=-105+5.45*d
   g.mode=0;g.tube(x,y,z,.46,.31,7.63,vermilion,14)
   for(const v of [.17,.91,5.46,6.82,7.52])g.band(x,y+v,z,v<2?.53:.42,v<2?.51:.46,.184,gold,14)
   for(const j of [1,2,3]){
     const h=y+5.61-.36*(j%2)
     g.rod([-105+j*d*1.31,h,z],[-105+j*d*1.31,y+6.46,z],.026,.018,gold)
     lantern(g,-105+j*d*1.31,h,z,.391)
   }
   g.rod([x,y+5.17,z],[x-1.41*d,y+6.43,z],.164,.161,gold)
   g.rod([x,y+5.17,z],[x+1.28*d,y+6.43,z],.164,.161,gold)
 }
 g.box(-105,y+6.43,z,15.2,.36,.41,wine)
 g.box(-105,y+6.6,z,15.44,.073,.47,gold)
 for(let i=-16;i<16;i++){
   const v=(j:number,h:number,d:number)=>vec(-105+.527*j,y+7.13+h+1.23*(j/16)**4,z+d)
   for(const d of sides){
     g.quad(v(i,0,d*.77),v(i+1,0,d*.77),v(i+1,.65,0),v(i,.65,0),sea,ink)
     g.rod(v(i,0,d*.77),v(i+1,0,d*.77),.086,.086,gold,6,false)
     g.rod(v(i,0,d*.77),v(i,.65,0),.052,.052,jade,5,false)
   }
   g.quad(v(i,0,-.77),v(i,0,.77),v(i+1,0,.77),v(i+1,0,-.77),wine)
 }
 g.mode=12;g.ball(-105,y+6.76,z-.53,.864,.864,.23,gold,24,8)
 g.mode=4;g.ball(-105,y+6.76,z-.734,.682,.682,.117,0x076376,20,7)
 for(let i=0;i<9;i++){
   const a=i*tau/9
   g.tri([-105,y+6.76,z-.894],[-105+.55*cos(a),y+6.76+.55*sin(a),z-.88],[-105+.26*cos(a+.564),y+6.76+.26*sin(a+.564),z-.88],sun,milk,rose)
 }
 g.mode=0
}
export function lotusScene(s:Scene,mat:ShaderMaterial,low:boolean){
 const g=new Geo(low?43700:87000)
 g.mode=21
 for(let z=84;z<126;z++){
   const w=z<90?2.45:21
   const p=(j:number,v:number)=>{const u=-105+w*(j*.25-1);return vec(u,ground(u,v)+.021,v)}
   for(let i=0;i<8;i++)g.quad(p(i,z),p(i+1,z),p(i+1,z+1),p(i,z+1),milk)
 }
 g.mode=0
 for(const d of sides){
   for(let j=0;j<12;j++){
     const z=84+j*.5,x=-105+d*2.37,y=ground(x,z)
     if(j%2===0)g.tube(x,y,z,.09,.078,1.03,wine,7)
     for(const h of [.45,.94])g.rod([x,y+h,z],[x,ground(x,z+.5)+h,z+.5],.08,.08,h>.5?gold:vermilion,6,false)
   }
   for(const z of [92,101,114,121]){
     const x=-105+3.86*d,y=ground(x,z)
     g.tube(x,y,z,.163,.097,1.91,wine,9)
     for(const k of [.31,1.87])g.tube(x,y+k,z,.24,.25,.07,gold,9)
     lantern(g,x,y+2.55,z,.5)
   }
   pagoda(g,-105+d*19.86,125.3,5.3,4,low)
   pagoda(g,-105+d*24.6,98,4.36,3,true)
   for(let j=0;j<6;j++){
     const x=-105+d*(22+3*cos(j)),z=88+7*j
     g.mode=0
     g.ball(x,ground(x,z)-4,z,4.3,5+2.6*cos(j*2.21),4.53,0x476879,8,6,.25,0x8bc4af)
   }
 }
 pagoda(g,-105,133,7.23,5,low)
 for(const z of [95,112])arch(g,z)
 for(const [i,[x,z]] of trees.entries())broadleaf(g,x,ground(x,z),z,7.13+1.14*sin(i),i%3?0xffa4bd:0xff649d,low)
 for(const {x,z,quest} of bowls){
   const y=ground(x,z)
   g.tube(x,y,z,.61,.364,.96,ink,10)
   g.tube(x,y+.9,z,.61,.66,.096,gold,10)
   if(quest===97)lantern(g,x,y+1.53,z,.434)
   else flower(g,x,y+1,z,.618)
 }
 for(let i=0;i<(low?30:64);i++){
   const z=90.4+(i*11.932)%22,x=-105+(i%2?1:-1)*(5.26+sin(i*1.62)*1.84+9.3*(i%3===0?1:0))
   flower(g,x,ground(x,z)+.028,z,.4+.162*cos(i))
 }
 const depth=bake(g,s,low?512:768,77,94,-112)
 const tiles=g.tiles('Заводь',s,mat,11,0).map(m=>({m,b:m.getBoundingInfo().boundingSphere}))
 for(let j=0;j<(low?90:246);j++){
   const x=-105+19*cos(j*3.71),z=107+17*sin(j*1.83),y=ground(x,z)+3.6+sin(j*2.71)*2
   g.mode=22+j%4;g.quad([x,y,z],[x+.09,y+.034,z-.015],[x+.11,y+.136,z+.014],[x-.03,y+.085,z+.043],rose,milk)
 }
 const petals=g.make('Дождь сакуры',s,mat)
 flower(g,0,0,0,.48)
 const pin=g.make('Знак воды',s,mat)
 let last=-1,ox=0,oz=0,was=false
 return(t:number,x:number,z:number,economy:boolean,tide?:{active:number,count:number,used:boolean})=>{
   const near=z>77&&x< -80
   if(near&&z>86)mat.setTexture('lionDepth',depth)
   if(was!==near||t>=last||abs(x-ox)+abs(z-oz)>4){
     for(const {m,b} of tiles){
       const show=near&&(b.center.z>124||(x-b.center.x)**2+(z-b.center.z)**2<(b.radius+(economy||low?30:49))**2)
       if(m.isEnabled()!==show)m.setEnabled(show)
     }
     petals.setEnabled(near);last=t+.24;ox=x;oz=z;was=near
   }
   const q=near&&tide&&tide.active>=96&&tide.active<102&&pendingDevice({tide})
   if(pin.isEnabled()!==!!q)pin.setEnabled(!!q)
   if(q){pin.position.set(q.x,ground(q.x,q.z)+2.23+.14*sin(3*t),q.z);pin.rotation.y=1.6*t}
 }
}
