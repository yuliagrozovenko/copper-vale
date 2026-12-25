import {Geo,tau,PI,sin,cos,vec,tone,blend,type P} from './geo'
import {feather} from './bestiary'
import {zodiac} from './astral'
import type {TransformNode} from '@babylonjs/core/Meshes/transformNode'
import type {Scene} from '@babylonjs/core/scene'
import type {ShaderMaterial} from '@babylonjs/core/Materials/shaderMaterial'
const night=0x141638,ivory=0xffeed9,gold=0xf2bc74,ice=0x63ecff,amethyst=0xa778e5,pink=0xff5598

export function relic(g:Geo,orb:boolean,c:number){
 g.mode=12
 if(orb){
   // A miniature armillary sphere, suspended above the open hand.
   g.ball(0,.35,0,.15,.15,.15,0x331556,10,6,0,c)
   for(let j=0;j<3;j++){
     const a=j*PI/3
     const p=(u:number)=>vec(.253*cos(a)*sin(u),.35+.253*cos(u),.253*sin(a)*sin(u))
     for(let i=0;i<24;i++)g.rod(p(i*tau/24),p((i+1)*tau/24),.012,.011,gold,4)
     g.mode=4;g.ball(...p(a*2),.052,.052,.052,c,6,4);g.mode=12
   }
   for(let i=0;i<8;i++){
     const point=(k:number)=>vec(.287*cos(k),.35,.287*sin(k)),a=i*PI/4
     g.rod(point(a),point(a+PI/4),.012,.012,c,4)
     g.rod(point(a),[.356*cos(a),.35,.356*sin(a)],.031,.001,gold,4)
   }
 }else{
   g.tube(0,-.8,0,.027,.039,1.88,night,8,1,0,0x524268)
   for(let i=0;i<11;i++)g.tube(0,-.773+.173*i,0,.041,.045,.031,gold,7)
   g.tube(0,-.94,0,0,.056,.19,c,6)
   // Curved edge, bevel and spine with a line of inset runes.
   const point=(u:number,r:number,z=0)=>vec(.84*sin(u)*r,.126+.96*cos(u)*r,z)
   for(let i=0;i<22;i++){
     const a=-.21+i*.078,b=a+.078
     const k=(t:number)=>.76+.24*(Math.abs(t)/1.51)**2
     for(const side of [-1,1]){
       const f=(t:number)=>point(t,(1+k(t))/2,.036*side)
       g.quad(point(a,1),point(b,1),f(b),f(a),gold,0x334581)
       g.quad(f(a),f(b),point(b,k(b)),point(a,k(a)),night,c)
       if(i%3===0)g.tri(f(a),f(b),point(b,k(b),.012*side),c)
     }
     g.mode=4;g.rod(point(a,k(a)),point(b,k(b)),.013,.011,c,4);g.mode=12
   }
   for(const d of [-1,1])for(let i=0;i<4;i++)feather(g,[0,.78,0],[d*(.102+i*.048),1.37-.13*i,-.041],.056,gold,i%2?c:ivory)
   g.mode=4;g.ball(0,.95,.04,.083,.131,.062,c,7,5)
 }
 g.mode=0
}
export function starlit(g:Geo,k:number,s:Scene,mat:ShaderMaterial,root:TransformNode,limbs:TransformNode[]){
 const dragon=k===20||k===23,eye=k===19||k===21
 const skin=k===20?0x13586d:k===23?0x442256:k===22?0xb65f42:0x273b75
 const light=k===21?0xff842e:k===23?pink:k===22?gold:ice
 for(const d of [-1,1]){
   if(eye){
     zodiac(g,d>0?.76:.59,light)
   }else{
     // Paired bones support the membrane or three overlapping flights of feathers.
     const arc=(u:number)=>vec(d*(u*1.65+.23*sin(u*PI)),.12+.78*sin(u*2.7),-.28*u)
     g.mode=12
     for(let j=0;j<13;j++){
       const u=j/13,v=(j+1)/13
       g.rod(arc(u),arc(v),.094-.07*u,.094-.07*v,skin,6)
       if(dragon){
         const tip=(t:number)=>vec(d*(.14+2.01*t),-.69+.87*t-.18*cos(t*PI*6),-.7-.12*t)
         g.mode=13;g.quad(arc(u),arc(v),tip(v),tip(u),night,blend(skin,light,.53));g.mode=12
         if(j%2===0)g.rod(arc(u),tip(u),.061,.012,j%4?gold:skin,5)
         if(j%3===0){
           const a=arc(u);g.rod(a,[a[0]+.13*d,a[1]+.28,a[2]-.16],.074,.002,gold,5)
         }
       }else for(let i=0;i<3;i++){
         const a=arc(u),t=1-.29*i
         feather(g,a,[a[0]+d*t*(.21+.53*u),a[1]-t*(.94-.34*u),a[2]-.51*t+i*.04],.114,i===2?gold:skin,i===1?light:i?skin:ivory)
       }
     }
   }
   const limb=g.make(eye?'Орбита':'Крыло',s,mat)
   limb.position.set(eye?0:d*.18,dragon?.35:0,0);limb.parent=root;limbs.push(limb)
 }
 if(eye){
   g.mode=12;g.ball(0,0,0,.421,.421,.421,night,16,9,0,light)
   g.mode=4;g.ball(0,0,.356,.277,.214,.081,light,12,5,0,ivory)
   g.mode=7;g.ball(0,0,.427,.051,.172,.037,night,8,5)
   for(let i=0;i<6;i++){
     g.mode=12;const a=tau*i/6
     g.rod([cos(a)*.38,sin(a)*.38,0],[cos(a)*.68,sin(a)*.68,-.17],.118,.001,gold,5)
   }
 }else if(dragon){
   // S-shaped spine with a segmented belly, paired fins, fangs and horns.
   const spine=(u:number)=>vec(sin(u*6.28)*.58*(1-u),.48-u*1.29,-u*2.38+.17)
   g.mode=12
   for(let i=0;i<17;i++){
     const u=i/17,r=.378-.332*u,x=spine(u),y=spine(u+1/17)
     g.rod(x,y,r,r-.021,i%4?skin:gold,10)
     g.rod([x[0],x[1]+r*.72,x[2]],[x[0],x[1]+r*1.8,x[2]-.25],r*.36,.002,i%3?light:gold,5)
     g.rod([x[0],x[1]-r*.84,x[2]],[y[0],y[1]-r*.84,y[2]],r*.5,r*.41,0xb57757,6)
   }
   g.rod([0,.27,0],[0,.88,.592],.38,.22,skin,10)
   g.ball(0,.88,.68,.354,.301,.411,skin,12,7,0,0x85688f)
   g.ball(0,.8,1.044,.23,.157,.334,skin,10,5,0,gold)
   g.ball(0,.575,1.018,.203,.074,.32,night,9,5,0,light)
   g.rod([0,.66,.934],[0,.58,1.283],.104,.061,0x602147,9)
   for(let j=0;j<4;j++)g.rod([0,1.1,.65-j*.14],[0,1.36-j*.055,.47-j*.14],.082,.011,gold,6)
   for(const d of [-1,1]){
     g.mode=7;g.ball(.086*d,.852,1.343,.034,.037,.021,night,6,3)
     g.mode=12;g.rod([d*.166,.711,1.183],[d*.167,.505,1.247],.049,0,ivory,6)
     for(let i=0;i<5;i++){
       const x=d*(.205+i*.065)
       g.rod([x,.69-i*.029,.972-i*.029],[x+d*.089,.661-i*.039,.947-i*.043],.012,.011,gold,4)
     }
     g.rod([d*.21,1,.58],[d*.382,1.41,.138],.117,.044,gold,7)
     g.rod([d*.382,1.41,.138],[d*.39,1.63,.081],.044,0,ivory,6)
     for(let j=0;j<4;j++){
       feather(g,[d*.24,.89-j*.059,.66],[d*(.61-j*.046),1.23-j*.176,.21],.101,skin,light)
       g.rod([d*.155,.75,.98+.081*j],[d*.155,.62,.988+.081*j],.031,0,ivory,4)
     }
     g.mode=4;g.ball(d*.22,.975,.947,.091,.052,.069,light,8,5)
     g.mode=7;g.ball(d*.215,.976,1.01,.015,.047,.021,night,5,3);g.mode=12
     g.rod([d*.127,1.014,1.028],[d*.315,1.02,.743],.025,.103,gold,5)
     g.rod([d*.25,.242,.11],[d*.49,-.091,.414],.124,.081,skin,7)
     for(let i=-1;i<=1;i++)g.rod([d*.49,-.091,.414],[d*.49+.09*i,-.284,.65],.055,.005,gold,5)
   }
 }else{
   g.ball(0,-.063,0,.332,.396,.605,night,10,6,0,skin)
   g.ball(0,.18,.39,.258,.262,.312,skin,10,6,0,k===22?ivory:amethyst)
   g.mode=12;g.rod([0,.19,.53],[0,.066,.93],.145,.009,gold,6)
   for(const d of [-1,1]){
     g.mode=4;g.ball(d*.157,.226,.615,.046,.045,.052,light,6,3);g.mode=12
     feather(g,[d*.121,.36,.33],[d*.25,.611,.13],.081,gold,ivory)
     for(let i=0;i<5;i++)feather(g,[0,0,-.38],[d*i*.108,-.45+i*.07,-1.47+.099*i],.097,skin,light)
     for(let i=0;i<4;i++)feather(g,[d*.066,.097,.568],[d*(.08+i*.049),-.42+i*.082,.421],.096,gold,ivory)
   }
 }
 g.mode=0
}
