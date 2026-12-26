import type {Scene} from '@babylonjs/core/scene'
import type {ShaderMaterial} from '@babylonjs/core/Materials/shaderMaterial'
import {Geo,bake,abs,cos,sin,PI,tau,vec,tone,type P} from './geo'
import {ground,block} from './land'
import {devices,pendingDevice} from '../shared/tide.mjs'
const cream=0xf3d7ab,rock=0xaa9588,stone=0xc6b7a3,ash=0x5c5360,ink=0x192138,
 oak=0x4c2832,tile=0x304364,red=0xad0c28,iron=0x354761,gold=0xf2ad46,
 sun=0xffe6a1,blue=0x2d66bb,ice=0x68ecff
const seals=devices.filter(q=>q.quest>=48&&q.quest<54)
const trees=[[-77,57],[-81,70],[-91,56],[-89,72],[-95,81],[-99,57],[-109,76],[-112,51],[-120,79],[-121,52]]
const flags=[[-81,4.7],[-91,5.4],[-101,6.6],[-110,8.5]]
const stalls=[[-79,53],[-87,74],[-95,56],[-96,80]]
const sides=[-1,1]
export function valBounds(){
 block(-79.58,59.7,1.05,.47,ground(-79.58,59.7)+1.2)
 block(-78.36,59.71,.19)
 for(const {x,z} of seals)block(x,z,.58)
 for(const [x,z] of trees)block(x,z,.67)
 for(const [x,z] of stalls)block(x,z,2.1,1.3,ground(x,z)+3)
 for(const [x,r] of flags)for(const d of sides)block(x,63+r*d,.61)
}
function light(g:Geo,x:number,y:number,z:number){
 g.mode=0;g.tube(x,y,z,.265,.29,.58,iron,6)
 g.tube(x,y+.58,z,.376,.064,.38,tile,6)
 g.mode=4;g.ball(x,y+.33,z,.297,.31,.293,0xff842e,8,4,0,sun)
 g.mode=0
}
function roof(g:Geo,x:number,y:number,z:number,r:number,h:number,n:number){
 for(let j=0;j<4;j++){
   const k=1-j*.25
   g.tube(x,y+h*j/4,z,r*(k*k*.68+k*.32+.06),r*((k-.25)**2*.68+(k-.25)*.32),h*.25,tile,n,1,PI/n,ink)
 }
 g.mode=12;g.tube(x,y+h-.21,z,.116,.006,1.64,gold,7)
 g.ball(x,y+h+.32,z,.166,.224,.166,sun,8,4)
 g.mode=0
}
// Narrow arched windows on façades facing east or into the avenue.
function windowPane(g:Geo,x:number,y:number,z:number,w:number,h:number,d=0){
 const pt=(u:number,v:number,t=0)=>d?vec(x+w*u,y+h*v,z+d*t):vec(x+t,y+h*v,z+w*u)
 g.mode=0
 g.quad(pt(-1,0),pt(1,0),pt(1,.79),pt(-1,.79),ink)
 g.tri(pt(1,.79),pt(-1,.79),pt(0,1.08),ink)
 for(const s of sides){
   g.mode=4;g.quad(pt(.1*s,.08,.028),pt(.78*s,.08,.028),pt(.78*s,.74,.028),pt(.1*s,.911,.028),0xff8e47,sun)
   g.mode=0;g.rod(pt(s,0),pt(s,.79),.067,.067,cream,4)
   g.rod(pt(s,.79),pt(0,1.08),.078,.073,cream,5)
 }
 g.rod(pt(-1,.55,.084),pt(1,.55,.084),.051,.051,oak,4)
 g.rod(pt(-1.24,0,.052),pt(1.24,0,.052),.126,.133,stone,4)
}
function tower(g:Geo,x:number,z:number,y:number,r:number,h:number,low:boolean){
 g.mode=0
 g.tube(x,y-4,z,r*1.1,r,h+4,stone,12,1,0,ash)
 for(const v of [.33,.71,.97])g.tube(x,y+v*h,z,r*1.087,r*1.1,.37,cream,12)
 for(let j=0;j<8;j++){
   const u=x+r*cos(j*PI/4),v=z+r*sin(j*PI/4)
   g.tube(u,y+h-1.6,v,.48,.267,3.55,cream,6)
   if(!low)roof(g,u,y+h+1.85,v,.561,1.641,6)
 }
 for(let j=0;j<3;j++)windowPane(g,x+r+.06,y+h*.32+h*.203*j,z,r*.26,h*.131)
 g.tube(x,y+h,z,r*1.25,r*1.2,.43,ink,12)
 roof(g,x,y+h+.3,z,r*1.231,r*3.114,12)
}
function inn(g:Geo,x:number,z:number,d:number,j:number,low:boolean){
 const y=ground(x,63),h=6.9+1.63*sin(j*1.77+d),w=2.91,r=h*.557
 const pt=(a:number,b:number,c=0)=>vec(x+a,y+b,z+d*c)
 g.mode=0
 g.box(x,y+h*.5-2,z-d*2.39,w*2,h+4,4.74,j%2?stone:cream)
 for(const v of [0,3.77,h])g.box(...pt(0,v),6,.263,.485,oak)
 for(const a of [-w,0,w])g.box(...pt(a,h*.5),.227,h,.278,oak)
 g.tri(pt(-w,h),pt(0,h+r),pt(w,h),cream)
 for(const s of sides){
   for(let i=0;i<4;i++){
     const a=i/4,b=(i+1)/4
     const panel=(t:number,u:number)=>pt(s*(w+.45)*t,h+r-r*t+.294*cos(PI*t),u)
     g.quad(panel(a,-5.7),panel(a,.69),panel(b,.69),panel(b,-5.7),j%3===0?red:tile,j%3===0?oak:ink)
     g.rod(panel(a,.69),panel(b,.69),.118,.149,oak,5)
   }
   for(const v of [1,4.15]){
     windowPane(g,...pt(s*1.468,v,.071),.593,v===1?2.16:(h-v)*.69,d)
   }
   if(!low){
     g.rod(pt(s*w,h,.19),pt(s*.62,h+r*.71,.19),.071,.103,oak,4)
     g.rod(pt(s*w,3.7,.215),pt(s*2.07,h,.215),.124,.124,oak,5)
     light(g,...pt(s*w,2.43,.418))
   }
 }
 g.box(...pt(1.86,h+.96,-2),.75,3.72,.651,ash)
 if(!low)windowPane(g,...pt(0,h+.5,.039),.612,r*.513,d)
}
function canopy(g:Geo,x:number,z:number,i:number){
 const h=ground(x,z),d=z<63?1:-1
 for(const s of sides){
   g.tube(x+s*1.848,h,z,.096,.073,3.11,oak,7)
   g.mode=12;g.ball(x+s*1.848,h+3.16,z,.124,.23,.124,gold,7,4);g.mode=0
 }
 const a=(j:number,t:number)=>vec(x-2.147+j*.43,h+3.056-.776*t+.29*t*t,z+d*(t*2.51-1.32))
 for(let j=0;j<10;j++){
   const c=j%2?cream:i%2?blue:red
   for(let k=0;k<4;k++)g.quad(a(j,k/4),a(j+1,k/4),a(j+1,(k+1)/4),a(j,(k+1)/4),c)
   g.tri(a(j,1),a(j+1,1),[x-1.93+j*.43,h+2.09,z+d*1.23],c)
 }
 g.box(x,h+.5,z,3.82,1,1.637,oak)
 for(let j=0;j<3;j++){
   const u=x-1.205+j*1.203
   g.box(u,h+1,z,1.138,.256,1.19,0xac6036)
   for(let k=0;k<13;k++)g.ball(u+.422*cos(k*2.417),h+1.13+.137*(k%3),z+.34*sin(k*2.417),.16,.144,.158,[red,gold,0x83a326][j],6,3)
 }
}
function maple(g:Geo,x:number,z:number,j:number,low:boolean){
 const y=ground(x,z),r=.89+.154*sin(j*2.2)
 const p=(a:number,h:number,b:number)=>vec(x+a*r,y+h*r,z+b*r)
 g.mode=0;g.rod(p(0,-.17,0),p(.21,3.4,.15),.53,.29,oak,9)
 for(let i=0;i<8;i++){
   const a=2.413*i,h=4+i*.467,q=2.24-.19*i
   const c=p(cos(a)*q,h,sin(a)*q)
   g.mode=0;g.rod(p(.21,2.24+i*.16,.15),c,.198,.061,oak,6)
   const leaf=[0xbf2f0f,0xe56415,0xd53519,0xff9918][(j+i)%4]
   g.mode=11;g.ball(...c,2.16*r,1.35*r,2.09*r,leaf,8,4,.24,0xffb923)
   for(let k=0;k<(low?27:74);k++){
     const b=k*2.403,v=1.98*r*cos(.45*k)
     const u=c[0]+v*cos(b),w=c[2]+v*sin(b),f=c[1]+1.17*r*sin(.45*k)
     g.tri([u-.34,f+.28,w],[u+.31,f-.367,w+.078],[u+.24,f+.16,w+.31],leaf,0xffcb43,0xff7c1c)
   }
 }
 g.mode=0
}
function banner(g:Geo,x:number,z:number,r:number){
 const y=ground(x,z)
 g.mode=0;g.tube(x,y,z,.37,.137,r,iron,8)
 g.mode=12;g.tube(x,y+r,z,.203,.01,.891,gold,7)
 g.rod([x,y+r-.26,z-1.438],[x,y+r-.26,z+1.438],.084,.078,gold,7)
 g.mode=13
 const cloth=(u:number,v:number,t=0)=>vec(x+.227+.203*sin(6.11*u+v*.85)+t,y+r-.36-v*(r*.54)+(abs(u)*.832-.832)*v,z+u*1.254)
 for(let i=0;i<16;i++){
   const u=i/8-1,v=u+.125
   g.quad(cloth(u,0),cloth(v,0),cloth(v,1),cloth(u,1),i===0||i===15?gold:0x830822,i===0||i===15?sun:red)
   g.quad(cloth(u,.875,.016),cloth(v,.875,.016),cloth(v,.902,.016),cloth(u,.902,.016),gold)
 }
 for(const s of sides)for(let i=0;i<5;i++){
   const a=(u:number,v:number)=>cloth(s*u,v,.064)
   g.tri(a(.186,.63-i*.061),a(.057,.594-i*.064),a(.77-i*.087,.221-i*.02),gold,sun,cream)
 }
 g.mode=0
}
// Stained-glass wheel with radial tracery and a pair of flanking buttresses.
function palace(g:Geo){
 const y=ground(-123,64)
 g.box(-128,y+10,64,5.5,26,18.3,ash)
 g.box(-125.4,y+11,64,.513,21,16.3,stone)
 for(let i=-6;i<=6;i++){
   const height=7.92-.092*i*i
   g.box(-125.014,y+height/2,64+i*.973,.56,height,.973,abs(i)===6?rock:ink)
   if(abs(i)<6)g.box(-124.68,y+height/2,64+i*.973,.169,height-.51,.88,oak)
   if(i%2===0)g.box(-125,y+23.65,64+i*1.21,.89,2.14,1.14,cream)
 }
 for(const d of sides){
   for(let i=0;i<4;i++)g.box(-124.53,y+1.12+1.527*i,64+2.42*d,.174,.198,4.37,gold)
   for(let i=0;i<3;i++)windowPane(g,-125.02,y+18.28,64+d*(1.332+2.318*i),.845,3.24)
   banner(g,-123.92,64+d*7.174,14)
 }
 const at=(a:number,r:number,k=0)=>vec(-124.889+k,y+13.628+sin(a)*r,64+cos(a)*r)
 for(let i=0;i<72;i++){
   const a=i*tau/72,b=(i+1)*tau/72
   g.mode=0;g.quad(at(a,5.1),at(b,5.1),at(b,4.6),at(a,4.6),i%2?cream:rock,ash)
   g.mode=4
   g.tri(at(a,4.65),at(b,4.65),at(a,0),i%3?blue:ice,ice,0xff7466)
   g.mode=12
   for(const r of [1.01,2.21,4.53])g.quad(at(a,r,.18),at(b,r,.18),at(b,r+.143,.18),at(a,r+.143,.18),gold)
   const k=2.49-.969*cos(a*12)
   g.rod(at(a,k,.15),at(b,2.49-.969*cos(b*12),.15),.087,.078,cream,5)
   if(i%3===0)g.rod(at(a,.31,.14),at(a,4.7,.14),.113,.047,gold,5)
 }
 g.mode=0
}
function tavern(g:Geo){
 const x=-79.58,y=ground(x,60),z=59.7
 g.mode=0
 g.box(x,y+.51,z,1.975,1.03,.718,oak)
 for(let i=-4;i<=4;i++)g.box(x+.209*i,y+.485,z+.366,.188,.89,.028,0x98573c)
 g.box(x,y+1,z,2.26,.115,.881,cream)
 for(const i of [-1,0,1]){
   const u=x+i*.46
   g.tube(u,y+1.05,z,.113,.1,.25,i?iron:gold,8)
   g.tube(u,y+1.281,z,.107,.099,.026,sun,8)
 }
 const pt=(a:number,b:number,c=0)=>vec(x+1.22+c,y+b,z+a)
 g.tube(...pt(0,0),.132,.09,4.21,oak,7)
 g.rod(pt(-.16,4.12),pt(1.46,4.12),.073,.056,oak,6)
 g.rod(pt(0,3.54),pt(.6,4.1),.064,.061,iron,5)
 for(const d of sides)g.rod(pt(.858+d*.335,4.07),pt(.858+d*.335,3.66),.027,.023,gold,5)
 g.box(...pt(.864,3.191),.152,1.07,1.196,gold)
 g.box(...pt(.864,3.191),.174,.978,1.096,0x701626)
 for(const d of sides){
   g.box(...pt(.931,3.164,d*.096),.058,.565,.438,gold)
   g.box(...pt(.932,3.453,d*.096),.075,.114,.537,sun)
   for(let j=0;j<9;j++){
     const a=j*PI/9,b=a+PI/9
     const at=(t:number)=>pt(.719-.169*sin(t),3.181+.16*cos(t),.11*d)
     g.rod(at(a),at(b),.039,.039,sun,5)
   }
 }
}
export function valScene(s:Scene,mat:ShaderMaterial,low:boolean){
 const g=new Geo(94000)
 g.mode=21
 for(let x=-126;x< -76;x++)for(let z=48;z<87;z++){
   if(z>=84&&x>=-107&&x< -103)continue
   const p=(i:number,j:number)=>vec(i,ground(i,j)+.015,j)
   g.quad(p(x,z),p(x+1,z),p(x+1,z+1),p(x,z+1),stone)
 }
 g.mode=0
 for(let j=0;j<39;j++){
   const x=-63-j/3,u=x-1/3,y=ground(x,63),h=ground(u,63)
   g.quad([x,y+.04,60.51],[x,y+.04,65.49],[u,h+.04,65.49],[u,h+.04,60.51],j%4?stone:ash)
   for(const d of sides){
     const z=63+2.481*d
     g.rod([x,y+.91,z],[u,h+.91,z],.085,.085,cream,5)
     if(j%4===0)g.tube(x,y-8,z,.434,.217,9.12,ash,7)
   }
 }
 for(const d of sides){
   for(let i=0;i<8;i++)if(d===1||i!==4&&i!==5)inn(g,-78.62-i*5.96,d===1?49.39:84.61,d,i,low)
   tower(g,-126,64+10.641*d,12,3.33,21.8,low)
   tower(g,-132,64+6.219*d,12,2.221,30.23,low)
   tower(g,-112.74,66.8+d*19.74,12,2.142,14.427,low)
   tower(g,d===1?-97.55:-104.45,66.8+d*19.73,10,2.13,13.418,low)
 }
 tower(g,-135,64,12,4.06,36,low)
 palace(g)
 tavern(g)
 for(const [x,r] of flags)for(const d of sides){
   const z=63+r*d
   banner(g,x,z,7.23+r*.234);light(g,x+.42,ground(x,z)+2.19,z)
 }
 stalls.forEach(([x,z],i)=>canopy(g,x,z,i))
 trees.forEach(([x,z],i)=>maple(g,x,z,i,low))
 seals.forEach(({x,z},i)=>{
   const y=ground(x,z)
   g.mode=0;g.tube(x,y,z,.659,.389,1.248,iron,8)
   g.mode=12;g.tube(x,y+1.18,z,.428,.552,.175,gold,8)
   if(i<2){g.mode=4;g.ball(x,y+1.766,z,.375,.385,.375,i?ice:0xff2621,10,5)}
   else banner(g,x,z,4.375)
 })
 const depth=bake(g,s,low?512:768,77,92,-72)
 const tiles=g.tiles('Вальгард',s,mat,11,0)
 const sections=tiles.map(m=>({m,b:m.getBoundingInfo().boundingSphere}))
 for(let i=0;i<(low?240:659);i++){
   const x=-76-47*(.5+.5*cos(i*3.21)),z=66+15.3*sin(i*2.184),y=ground(x,z)+4.98+2.67*cos(i*.433)
   g.mode=22+i%4;g.tri([x,y,z],[x+.062,y+.118,z],[x-.048,y+.03,z+.095],i%2?gold:0xff5824)
 }
 const leaves=g.make('Листопад',s,mat)
 g.mode=4
 for(let j=0;j<10;j++){
   const a=j*tau/10
   g.rod([.52*cos(a),0,.52*sin(a)],[0,-.781,0],.07,.027,sun,5)
 }
 const pin=g.make('Печать Вальгарда',s,mat)
 g.mode=12
 g.tube(0,0,0,.082,.046,4.71,gold,7)
 g.mode=4
 for(const d of sides)g.tri([0,4.71,0],[0,2.71,0],[0,3.35,d*1.24],sun,0xbd3409,gold)
 const safe=g.make('Знамя спасения',s,mat)
 let next=-1,ox=0,oz=0
 return (t:number,x:number,z:number,economy:boolean,tide?:{active:number,count:number,used:boolean},flag?:{x:number,z:number}):void=>{
   const near=z>45&&z<97&&(z<=84||x< -80)&&x< -54
   if(near&&z<=86)mat.setTexture('lionDepth',depth)
   if(t>=next||abs(ox-x)+abs(oz-z)>4){
     for(const {m,b:{center:b,radius:r}} of sections){
       const show=near&&(b.x< -121||(x-b.x)**2+(z-b.z)**2<(r+(economy?24:37))**2)
       if(m.isEnabled()!==show)m.setEnabled(show)
     }
     if(leaves.isEnabled()!==near)leaves.setEnabled(near)
     next=t+.22;ox=x;oz=z
   }
   const q=near&&tide&&tide.active>=48&&tide.active<54&&pendingDevice({tide})
   if(pin.isEnabled()!==!!q)pin.setEnabled(!!q)
   if(q){pin.position.set(q.x,ground(q.x,q.z)+3.447+.17*sin(t*3),q.z);pin.rotation.y=t*1.69}
   if(safe.isEnabled()!==!!flag)safe.setEnabled(!!flag)
   if(flag){safe.position.set(flag.x,ground(flag.x,flag.z),flag.z);safe.rotation.y=t*.87}
 }
}
