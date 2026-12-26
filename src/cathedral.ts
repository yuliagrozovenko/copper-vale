import {Geo,bake,tau,PI,sin,cos,abs,vec,tone,type P} from './geo'
import {block,ground} from './land'
import {broadleaf} from './trees'
import {devices,pendingDevice} from '../shared/tide.mjs'
import type {Scene} from '@babylonjs/core/scene'
import type {ShaderMaterial} from '@babylonjs/core/Materials/shaderMaterial'

const sides=[-1,1],wine=0x822343,soot=0x211c33,pearl=0xffdbac,stone=0x9b8397,marble=0xd7baba,
 iron=0x403752,gilt=0xcb8951,brass=0x954d39,amber=0xff962d,sky=0x56ceff,flame=0xff3215
const stops=devices.filter(q=>q.quest===79||q.quest===81)
const trees=[[89,-95],[121,-95],[89,-109],[121,-109],[94,-122],[116,-122]]
const lamps=[-87,-95,-103,-111,-119]
export function cathedralBounds(){
 for(const [x,z] of trees)block(x,z,.65)
 for(const d of sides){
   for(const z of lamps)block(105+6.6*d,z,.4)
   for(let i=0;i<5;i++)block(105+19.66*d,-88-i*8,1.05,1.05,41)
 }
 for(const q of stops)block(q.x,q.z,.55)
}
// Build a leaded rose window in the XY plane. The panes sit just behind the ribs.
function rose(g:Geo,x:number,y:number,z:number,r:number,n=12){
 const pt=(j:number,t:number,d=0)=>vec(x+r*t*cos(tau*j/n),y+r*t*sin(tau*j/n),z+d)
 for(let j=0;j<n;j++){
   const a=pt(j,.23),b=pt(j+.5,.87),l=pt(j+.23,.53),m=pt(j+.77,.53),e=pt(j+1,.23)
   g.mode=4
   g.tri(pt(0,0),a,e,0xfffcdd,amber,amber)
   g.tri(a,l,e,sky,0x5840fa,sky)
   g.quad(l,b,m,e,0xec235a,0xffad48)
   g.tri(pt(j,.95),l,b,0x2751d1,sky,pearl)
   g.tri(pt(j+1,.95),m,b,0x2751d1,sky,pearl)
   g.mode=0
   for(const t of [.22,.94,1.06])g.rod(pt(j,t,.05),pt(j+1,t,.05),r*.033,r*.033,t===.94?iron:gilt,5,false)
   for(const [u,v] of [[l,m],[l,pt(j,.23)],[m,e],[b,l],[b,m]])g.rod(u,v,r*.015,r*.015,soot,4,false)
   g.rod(pt(j,.21,.03),pt(j,.961,.03),r*.043,r*.018,stone,5)
 }
}
function lancet(g:Geo,x:number,y:number,z:number,w:number,h:number,side:number,c:number){
 const pt=(a:number,b:number,o=0)=>side?vec(x+o*side,y+h*b,z+a*w):vec(x+a*w,y+h*b,z+o)
 g.mode=4
 g.quad(pt(-1,0),pt(1,0),pt(1,.72),pt(-1,.72),c,pearl)
 g.tri(pt(-1,.72),pt(1,.72),pt(0,1),pearl,c,c)
 g.mode=0
 for(const d of sides){
   g.rod(pt(d,0,.03),pt(d,.73,.03),.114,.114,marble,5)
   g.rod(pt(d,.73,.03),pt(0,1.03,.03),.14,.11,marble,5)
   g.rod(pt(d,.48,.06),pt(0,.66,.06),.068,.068,iron,4)
 }
 g.rod(pt(0,0,.03),pt(0,.98,.03),.069,.069,iron,5)
}
function spire(g:Geo,x:number,y:number,z:number,w:number,h:number){
 g.tube(x,y,z,w,w*.84,h,iron,8,1,.393,stone)
 for(const b of [0,.38,.72,1])g.tube(x,y+b*h,z,w*1.07,w*1.14,w*.21,stone,8,1,.393,marble)
 g.tube(x,y+h+.28,z,w*1.14,.052,h*.67,soot,8,1,.393,0x794973)
 for(let i=0;i<8;i++){
   const a=tau*(i+.5)/8
   const pt=(r:number,v:number)=>vec(x+cos(a)*r*w,y+h*v,z+sin(a)*r*w)
   g.rod(pt(1.11,1),pt(.03,1.67),.097,.03,gilt,4)
   g.rod(pt(1,.05),pt(.99,1.07),w*.111,.074,marble,5)
   g.rod(pt(.99,1.07),pt(.99,1.24),w*.131,0,soot,5)
 }
 const top=y+1.67*h
 g.tube(x,top,z,.155,0,2.1,pearl,6)
 g.mode=4;g.ball(x,top+.11,z,.34,.47,.34,amber,7,3);g.mode=0
 if(w>1.8)for(const d of sides)lancet(g,x+w*.35*d,y+h*.45,z+w*.93,w*.22,h*.27,0,amber)
}
function nave(g:Geo){
 const x=105,y=ground(x,-124),z=-128
 g.box(x,y+8,z-4,17,18,8,iron)
 g.tri([x-9,y+17,z],[x+9,y+17,z],[x,y+25,z],iron,iron,stone)
 for(const d of sides){
   g.rod([x+9*d,y+17,z+.2],[x,y+25,z+.2],.54,.34,marble,7)
   g.rod([x+8.8*d,y+16,z+.3],[x,y+24,z+.3],.19,.15,gilt,5)
   spire(g,x+10.98*d,y-2,z+1,3.54,16.75)
   for(let j=0;j<3;j++)spire(g,x+(6.85-2.2*j)*d,y+14,z,1.016,4.87+j*1.92)
   for(let j=0;j<4;j++)lancet(g,x+d*(4.19+j*.99),y+.79,z+.05,.36,7,0,j%2?sky:flame)
   for(let j=0;j<4;j++){
     const w=2.65+.37*j
     g.rod([x+d*w,y,z+.23],[x+d*w,y+5.23,z+.23],.216,.198,j%2?stone:gilt,8)
     g.rod([x+d*w,y+5.23,z+.23],[x,y+7.13+j*.43,z+.23],.238,.182,j%2?stone:gilt,8)
   }
   for(let j=0;j<4;j++)g.box(x+d*(.36+j*.67),y+2.7,z+.138,.62,5.4,.155,soot)
 }
 rose(g,x,y+14.2,z+.34,5.48,16)
 spire(g,x,y+17,z-3,1.68,9)
}
function lantern(g:Geo,x:number,y:number,z:number){
 g.mode=0;g.tube(x,y,z,.41,.26,.34,iron,7)
 g.tube(x,y+.31,z,.155,.086,1.96,iron,7)
 g.tube(x,y+2.27,z,.098,.433,.36,gilt,6)
 g.mode=4;g.tube(x,y+2.63,z,.281,.393,.68,amber,6,1,0,pearl)
 g.mode=0;g.tube(x,y+3.31,z,.529,.03,.77,iron,6)
 for(let i=0;i<6;i++)g.rod([x+.283*cos(i*tau/6),y+2.59,z+.283*sin(i*tau/6)],[x+.411*cos(i*tau/6),y+3.34,z+.411*sin(i*tau/6)],.042,.042,soot,4)
}
function aisle(g:Geo,d:number){
 const x=105+19.66*d
 for(let j=0;j<5;j++){
   const z=-88-j*8,y=ground(x,z)
   g.box(x+3.26*d,y+4.49,z,2.41,12.88,8.08,iron)
   g.box(x+3.26*d,y+11,z,2.91,.54,8.08,marble)
   spire(g,x,y-1,z,1.29,11.23+j%2*4.68)
   for(const sign of sides){
     const u=z+sign*2
     lancet(g,x+1.91*d,y+1.5,u,1.39,7.99,-d,sign>0?0xda1944:0x7357ff)
     g.rod([x,y+4,z],[x,y+9.4,z+4*sign],.42,.34,stone,6)
   }
   // Pendant crimson velvet with a gold inlay and a split hem.
   const ax=x-.97*d
   g.mode=13
   for(let i=0;i<6;i++){
     const pt=(k:number,t:number)=>vec(ax-d*.13*cos(k*2),y+10-t*(6+.22*abs(k-3)),z-.91+.304*k)
     g.quad(pt(i,0),pt(i+1,0),pt(i+1,1),pt(i,1),i===0||i===5?gilt:tone(wine,1+.32*sin(i*2)))
   }
   g.mode=0
 }
}
export function cathedral(s:Scene,mat:ShaderMaterial,low:boolean){
 const g=new Geo(84000)
 g.mode=21
 for(let z=-124;z< -71;z++){
   const w=z< -84?20:2.48
   const pt=(a:number,b:number)=>vec(105+a,ground(105+a,b)+.013,b)
   for(let x=-w;x<w;x+=2){
     const u=Math.min(x+2,w)
     g.quad(pt(x,z),pt(u,z),pt(u,z+1),pt(x,z+1),marble)
   }
 }
 g.mode=0;nave(g)
 for(const d of sides){
   aisle(g,d)
   for(const z of lamps)lantern(g,105+6.6*d,ground(105,z),z)
   const x=105+2.43*d
   for(let i=-84;i< -71;i++){
     g.rod([x,ground(x,i)+1,i],[x,ground(x,i+1)+1,i+1],.113,.113,gilt,6)
     if(i%2===0)g.tube(x,ground(x,i)-12,i,.43,.22,13.3,stone,8)
   }
   for(let j=0;j<8;j++){
     const x=105+(31+11*sin(j*4.56))*d,z=-145+j*8
     g.tube(x,0,z,9,6.14,25+14*sin(j*2.52)**2,iron,7,1,j,stone)
     if(j%2===0)spire(g,x,24,z,2.98,15)
   }
 }
 for(const [x,z] of trees)broadleaf(g,x,ground(x,z),z,8.3,0xba224d,low)
 for(const q of stops){
   const {x,z,quest}=q,y=ground(x,z)
   g.tube(x,y,z,.53,.39,1.25,iron,7)
   g.tube(x,y+1.25,z,.55,.49,.185,gilt,7)
   if(quest===79)rose(g,x,y+2,z,.656,8)
   else{
     g.tube(x,y+1.44,z,.6,.35,.33,brass,12)
     g.tube(x,y+1.77,z,.348,.237,.57,gilt,12)
     g.tube(x,y+2.34,z,.128,.09,.13,pearl,8)
   }
 }
 const depth=bake(g,s,low?512:768,74,-127,91)
 const tiles=g.tiles('Собор',s,mat,12,0).map(m=>({m,b:m.getBoundingInfo().boundingSphere}))
 for(let i=0;i<(low?68:176);i++){
   const x=105+17*cos(i*3.71),y=26.53+sin(i*2.71)*3.2,z=-105+19*sin(i*1.83)
   g.mode=22+i%4;g.tri([x,y,z],[x+.149,y+.134,z-.1],[x-.126,y+.17,z],0xf52c4e,0xffb12b,0xfc4565)
 }
 const petals=g.make('Розы собора',s,mat)
 g.mode=4
 for(let j=0;j<8;j++){
   const pt=(k:number)=>vec(.31*cos(k*tau/8),.04,.31*sin(k*tau/8))
   g.tri(pt(j),pt(j+1),[0,-.52,0],amber,pearl,flame)
 }
 const pin=g.make('Звонница',s,mat)
 let was=false,last=0,ox=0,oz=0
 return(t:number,x:number,z:number,economy:boolean,tide?:{active:number,count:number,used:boolean})=>{
   const near=z< -64&&x>78
   if(near!==was||t>=last||abs(x-ox)+abs(z-oz)>4){
     if(near&&z<=-74)mat.setTexture('clockDepth',depth)
     for(const {m,b} of tiles){
       const visible=near&&(b.center.z< -124||(x-b.center.x)**2+(z-b.center.z)**2<(b.radius+(low||economy?32:47))**2)
       if(visible!==m.isEnabled())m.setEnabled(visible)
     }
     petals.setEnabled(near);was=near;last=t+.24;ox=x;oz=z
   }
   const q=near&&tide&&tide.active>=78&&pendingDevice({tide})
   if(pin.isEnabled()!==!!q)pin.setEnabled(!!q)
   if(q){pin.position.set(q.x,ground(q.x,q.z)+3.36+.14*sin(3*t),q.z);pin.rotation.y=t*1.67}
 }
}
