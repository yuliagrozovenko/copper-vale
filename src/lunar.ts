import {Geo,tau,PI,sin,cos,vec,tone,blend,type P} from './geo'
import type {Scene} from '@babylonjs/core/scene'
import type {ShaderMaterial} from '@babylonjs/core/Materials/shaderMaterial'
import type {TransformNode} from '@babylonjs/core/Meshes/transformNode'

const sides=[-1,1],rose=0xff87c0,azure=0x377bc3,ice=0x8cfff9,navy=0x17224f,pearl=0xfff9ed,
 gold=0xf2bc68,brass=0xb46e2e,teal=0x137280,iris=0x584496,plum=0x5c275e

function trail(g:Geo,pt:(t:number)=>P,r:number,c:number,n=9){
 for(let j=0;j<n;j++)g.rod(pt(j/n),pt((j+1)/n),r*(1-j/n),r*(1-(j+1)/n),c,5)
}

export function lunarWeapon(g:Geo,axe:boolean,gem:number){
 g.mode=12
 g.tube(0,-.685,0,.033,.024,1.42,navy,9)
 for(let j=0;j<12;j++)g.tube(0,j*.11-.598,0,.035,.038,.016,j%3?teal:gold,8)
 g.tube(0,-.817,0,.007,.062,.157,gold,7)
 if(axe){
   for(const d of sides){
     const at=(u:number,w:number,s=0):P=>[s*.046*sin(w*PI),.768+(u-.5)*(.31+w*.61),d*(.023+.53*w*(1-.37*cos(u*PI-.45)**2))]
     for(let i=0;i<16;i++){
       const t=i/16,v=t+.0625
       for(const k of sides)for(const [a,b,c,h] of [[0,.22,brass,gold],[.22,.67,navy,azure],[.67,.75,gold,pearl],[.75,.9,teal,navy],[.9,1,azure,pearl]]){
         g.quad(at(t,a,k),at(v,a,k),at(v,b,k),at(t,b,k),c,h)
       }
       if(i%4===0)g.rod(at(t,.48,d),at(t,.83,d),.023,.002,gold,5)
       g.mode=4;g.rod(at(t,1),at(v,1),.012,.011,gem,5);g.mode=12
     }
   }
   g.tube(0,.39,0,.068,.011,1.01,gold,7)
 }else{
   const ring=(j:number,w:number,v=0)=>vec(w*cos(j*tau/32),.86+w*1.14*sin(j*tau/32),v)
   for(let j=0;j<32;j++){
     g.mode=12;g.rod(ring(j,.318),ring(j+1,.318),.024,.024,gold,6)
     if(j%2===0)for(const k of sides){
       g.tri(ring(j,.294),ring(j+2,.294),ring(j+1,j%4?.352:.442,k*.066),navy,gold,pearl)
     }
     g.mode=4;g.rod(ring(j,.259),ring(j+1,.259),.008,.007,gem,5)
   }
   g.mode=12;g.ball(0,.86,0,.22,.266,.048,navy,20,10,0,azure)
 }
 g.mode=4;g.ball(0,.84,0,.065,.114,.066,gem,10,6)
 for(let j=0;j<8;j++){
   const a=j*PI/4
   g.rod([0,.84,0],[.184*cos(a),.84+.207*sin(a),0],.035,0,gem,5)
 }
 g.mode=0
}

// Five layers of chased metal with inlaid eyes like the tips of a peacock train.
export function plume(g:Geo,d:number){
 g.mode=12;g.ball(.038*d,.018,0,.168,.132,.179,navy,12,7,0,teal)
 for(let j=0;j<6;j++){
   const a=(u:number,w:number)=>vec(d*(.064+.214*u+.042*sin(u*PI)),.026+.252*u+.077*w-.025*j,.117-j*.047-.144*u+.033*w)
   for(const s of sides){
     g.tri(a(0,0),a(.62,s),a(1.14,0),brass,gold,pearl)
     g.tri(a(.03,0),a(.59,s*.85),a(1.06,0),navy,teal,ice)
   }
   g.ball(...a(.73,0),.029,.038,.026,gold,7,4)
   g.mode=4;g.ball(...a(.75,0),.033,.021,.029,j%2?ice:rose,7,4);g.mode=12
 }
 g.mode=0
}
export function diadem(g:Geo){
 g.mode=12
 for(const d of sides){
   for(let i=0;i<10;i++){
     const a=(t:number)=>vec(.143*d*sin(t*1.69),.202+.03*sin(t*PI),.148*cos(t*1.5))
     g.rod(a(i/10),a((i+1)/10),.011,.011,gold,6)
   }
   for(let j=0;j<4;j++){
     trail(g,t=>[d*(.083+.098*t+.036*sin(PI*t)),.212+t*(.152-.015*j),.11-t*(.132+.048*j)],.027,j%2?pearl:gold,6)
   }
   g.rod([0,.17,.148],[.106*d,.245,.119],.012,.008,gold)
 }
 g.mode=4;g.ball(0,.211,.157,.021,.045,.019,ice,9,5);g.mode=0
}

export function lunarBeast(g:Geo,k:number,s:Scene,mat:ShaderMaterial,root:TransformNode,limbs:TransformNode[]){
 function limb(name:string,x:number,y:number,z:number){
   const m=g.make(name,s,mat)
   m.parent=root;m.position.set(x,y,z);limbs.push(m);g.mode=0
 }
 if(k===83){
   // Pair of broad cambered fins. Each pivots at the gills, with a continuous
   // leading ridge, a scalloped trailing edge and luminous lateral lines.
   for(const d of sides){
     const skin=(u:number,v:number,h=0):P=>[d*u*3.71,.19*sin(1.67*PI*u)+.336*sin(PI*v)*(1-u)+.71*u**5+h,
       1.24-.49*u-1.6*u*u-(2.53+.24*sin(u*PI*8))*(1-u)*v]
     for(let i=0;i<26;i++){
       const a=i/26,b=(i+1)/26
       for(let j=0;j<9;j++){
         const u=j/9,v=(j+1)/9
         g.quad(skin(a,u),skin(b,u),skin(b,v),skin(a,v),blend(azure,navy,u),blend(iris,teal,a))
         if(i%5===0)g.rod(skin(a,u,.014),skin(a,v,.014),.018,.016,pearl,4)
       }
       g.mode=12;g.rod(skin(a,0),skin(b,0),.079-.057*a,.079-.057*b,gold,7)
       g.mode=4
       for(const u of [.067,.89])g.rod(skin(a,u,.04),skin(b,u,.04),.019,.016,ice,5)
       if(i%2===0)g.ball(...skin(a,.37+.17*sin(a*22),.042),.044,.045,.063,i%4?rose:ice,6,3)
       g.mode=0
     }
     for(let j=0;j<4;j++)trail(g,t=>{const [x,y,z]=skin(.16*j+.16,1);return [x+.13*d*sin(7*t),y-.71*t,z-2.067*t]},.065,j%2?ice:iris)
     limb('Крыло Нимеи',d*.55,0,0)
   }
   for(const d of sides)trail(g,t=>[.42*sin(t*7)+d*.056,.18*cos(t*11)-.53*t,-t*4.82],.169,d<0?teal:gold,17)
   limb('Хвост Нимеи',0,0,-1.13)
   g.ball(0,.016,.06,.94,.521,1.72,navy,24,12,0,azure)
   g.ball(0,-.18,.49,.813,.39,1.34,teal,16,8,0,pearl)
   g.mode=12
   for(const d of sides){
     trail(g,t=>[d*(.58+.42*sin(t*PI*.95)),.07+.66*t**2,1.21+1.23*t],.181,gold)
     trail(g,t=>[d*(.45+.224*t),.291+.22*sin(t*PI),1.27-2.24*t],.063,gold)
     for(let j=0;j<4;j++){
       const u=j/4
       g.ball(d*(.384+.288*u),.134+.105*u,1.571-.49*u,.153,.104,.121,navy,10,6)
       g.mode=4;g.ball(d*(.41+.282*u),.126+.105*u,1.64-.48*u,.113,.053,.084,ice,10,5);g.mode=12
     }
   }
   for(let j=0;j<9;j++){
     const u=j/9
     g.rod([0,.265,1.46-u*2.88],[0,.618+.45*sin(u*PI),1.38-u*3.3],.163,.006,j%2?gold:ice,6)
   }
 }else if(k===78||k===79){
   const moth=k===78
   for(const d of sides){
     for(let j=0;j<14;j++){
       const u=j/14
       const at=(t:number,w=0)=>vec(d*(t*(1.55-.61*u*u)+.085*w),.37*t+.107*w+.6*t*(1-u),t*(.86-2*u)-.122*w)
       for(const v of sides)g.tri(at(0),at(.68,v),at(1+.15*sin(u*7)),navy,moth?iris:azure,moth?rose:pearl)
       g.mode=4;g.rod(at(.53),at(.93),.01,.023,moth?rose:ice,4)
       if(j%4===0)g.ball(...at(.72),.089,.046,.09,ice,6,4)
       g.mode=0
     }
     limb(moth?'Шёлковое крыло':'Белое перо',d*.106,0,0)
   }
   g.ball(0,0,0,.205,.195,.586,moth?plum:navy,12,6,0,moth?rose:pearl)
   if(!moth){
     trail(g,t=>[0,.62*sin(t*2.5),.16+t*.87],.17,pearl)
     g.ball(0,.465,1,.181,.17,.244,pearl,9,6)
     g.rod([0,.463,1.16],[0,.341,1.84],.086,0,brass,6)
   }
   for(const d of sides){
     if(moth)trail(g,t=>[d*t*.42,t*.52,.31+.36*sin(t)],.029,gold)
     else g.rod([.08*d,0,-.21],[.141*d,-.21,-1.273],.036,.013,brass,6)
     g.mode=4;g.ball(.121*d,moth?.12:.49,moth?.38:1.101,.062,.066,.059,moth?ice:navy,7,4)
   }
 }else if(k===80){
   for(const d of sides)for(const b of sides){
     g.rod([0,0,0],[0,-.61,b*.11],.119,.056,pearl,8)
     g.rod([0,-.61,b*.11],[0,-1.02,0],.069,.046,gold,8)
     g.ball(0,-1.023,.043,.076,.071,.129,navy,8,5)
     limb('Копыто',d*.219,1.08,b*.544)
   }
   g.ball(0,1.149,0,.365,.442,.94,teal,16,9,0,pearl)
   g.rod([0,1.22,.55],[0,2.1,1],.32,.166,pearl,12)
   g.ball(0,2.01,1.182,.23,.22,.39,navy,12,7,0,pearl)
   for(const d of sides){
     const at=(t:number)=>vec(d*(.139+.73*t+.171*sin(t*3)),2.12+.92*t,1-.87*t)
     g.mode=12;trail(g,at,.074,gold)
     for(let j=1;j<6;j++){
       const u=j/6,[x,y,z]=at(u)
       g.rod(at(u),[x+d*.012,y+.27+.315*sin(u*PI),z+.21],.046,0,ice,6)
     }
     g.mode=4;g.ball(.191*d,2.064,1.31,.067,.053,.066,ice)
   }
 }else if(k===81){
   for(const d of sides){
     for(let j=0;j<7;j++){
       const a=PI*j/7
       trail(g,t=>[d*(.46+.28*sin(6*t))*sin(a),-t*(1.216+.431*sin(j)),.466*cos(a)+.21*sin(7*t)],.052,j%2?ice:rose,10)
     }
     limb('Ленты медузы',0,0,0)
   }
   g.ball(0,.173,0,.665,.383,.665,iris,16,8,0,rose)
   for(let i=0;i<18;i++){
     const a=i*tau/18
     g.mode=4;g.ball(.599*cos(a),.05,.599*sin(a),.077,.133,.077,i%3?ice:rose,7,4)
   }
 }else{
   for(const d of sides){
     g.rod([0,0,0],[.28*d,-.23,.29],.102,.088,navy,9)
     g.rod([.28*d,-.23,.29],[.22*d,-.14,.616],.092,.053,gold,8)
     g.mode=4;g.ball(.25*d,-.02,.755,.119,.162,.126,d<0?rose:ice)
     limb('Рука жрицы',d*.242,1.53,0)
   }
   for(let j=0;j<8;j++)g.tube(0,.13+j*.129,0,.561-.048*j,.413-.029*j,.241,j%2?navy:teal,12,.76)
   g.tube(0,1.08,0,.194,.314,.54,iris,10,.75)
   g.ball(0,1.884,0,.219,.291,.221,navy,14,9,0,iris)
   for(const d of sides){
     g.mode=4;g.ball(.067*d,1.876,.209,.044,.019,.016,ice)
     for(let j=0;j<4;j++)g.rod([.09*d,1.964,0],[d*(.211+.125*j),2.52-j*.12,0],.081,.002,gold,6)
   }
 }
 g.mode=0
}
