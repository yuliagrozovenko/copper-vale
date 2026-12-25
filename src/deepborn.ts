import type {Scene} from '@babylonjs/core/scene'
import type {ShaderMaterial} from '@babylonjs/core/Materials/shaderMaterial'
import type {TransformNode} from '@babylonjs/core/Meshes/transformNode'
import {Geo,sin,cos,tau,vec,blend,type P} from './geo'
import {feather} from './skyborn'
import {jelly} from './abyss'

const teal=0x38ffeb,ink=0x100c27,plum=0x592994,blue=0x164981,jade=0x009b9a,pink=0xff476f,cream=0xffedcd,gold=0xf6a431
const sides=[-1,1]
export function pearlWeapon(g:Geo,blade:boolean,gem:number){
 g.mode=12
 if(blade){
   g.tube(0,-.139,0,.026,.027,.328,ink,8)
   g.ball(0,-.164,0,.049,.067,.048,gold,9,5)
   for(let i=0;i<8;i++)g.tube(0,-.103+.029*i,0,.029,.029,.006,gold,7)
   for(const d of sides){
     const vine=(u:number)=>vec(d*.164*sin(3.43*u),.154-.329*u,.115*sin(3.141*u))
     for(let i=0;i<12;i++){
       g.rod(vine(i/12),vine((i+1)/12),.016,.013,gold,5)
       if(i%3===0)g.rod(vine(i/12),[d*.166,.159,0],.006,.003,gem,4)
     }
     g.rod([0,.156,0],[d*.231,.165+d*.086,0],.026,.006,gold)
     for(const f of sides){
       g.tri([0,.167,f*.03],[d*.044,.243,0],[0,1.428,0],blue,cream,gem)
       g.mode=4;g.rod([0,.192,.032*f],[0,1.426,0],.011,.001,gem,5);g.mode=12
     }
   }
   for(let j=0;j<7;j++){
     const a=j*tau/7
     g.rod([0,.121,0],[.083*cos(a),.253,.083*sin(a)],.047,.014,0xc42657,6)
   }
 }else{
   // Fan each leaf away from the spine and illuminate the calligraphy.
   for(const d of sides){
     const page=(x:number,z:number,y=0)=>vec(x*d,.106+x*.39+y,z)
     for(const [w,h,y,c] of [[.328,.238,0,plum],[.317,.225,.011,gold],[.29,.21,.03,cream],[.282,.201,.054,cream]]){
       g.quad(page(0,-h,y),page(w,-h,y),page(w,h,y),page(0,h,y),c)
       g.rod(page(w,-h,y),page(w,h,y),.018,.018,c,5)
     }
     for(let i=0;i<10;i++)g.rod(page(.037,.129-i*.032,.064),page(.233-.019*(i%3),.129-i*.032,.064),.004,.003,ink,4)
     for(let i=0;i<12;i++){
       const arc=(j:number)=>page(.154+.097*sin(j*tau/12),.112*cos(j*tau/12),-.008)
       g.mode=4;g.rod(arc(i),arc(i+1),.01,.006,gem,5)
     }
     g.rod(page(.155,-.139,-.016),page(.155,.145,-.016),.021,.001,teal,5)
     g.mode=12
   }
   g.rod([0,.098,-.259],[0,.098,.259],.049,.049,gold,9)
   feather(g,[.189,.23,.004],[.359,.647,.113],.035,.069,plum,gem)
   g.mode=4;g.ball(0,.387,0,.045,.089,.045,gem,9,5)
 }
 g.mode=0
}

// Local neck space lets each jaw track its own arc through the wave sequence.
function hydra(g:Geo,d:number){
 const h=d?2.16:3.26,w=1.57*d
 const spine=(t:number)=>vec(w*(t+.25*sin(3.14*t)),h*t,-.72*sin(t*4.06)+.021*t)
 const radius=(t:number)=>.284+.226*(1-t)**2+.057*cos(t*7)
 for(let i=0;i<14;i++){
   const u=i/14,a=spine(u),b=spine(u+.072)
   const r=radius(u),q=radius(u+.072)
   g.rod(a,b,r,q,i%2?blue:0x203068,10)
   const front=(p:P,s:number)=>vec(p[0],p[1],p[2]+s*.729)
   g.rod(front(a,r),front(b,q),r*.62,q*.56,i%2?0x67d9c9:jade,7)
   g.mode=12
   if(i%3===1)g.rod(a,spine(u+.023),r*1.04,r*1.056,gold,10)
   const tip=vec(a[0]+d*.213,a[1]+.446,a[2]-r-.31)
   g.tri(a,b,tip,plum,teal,cream)
   g.rod(a,tip,.123,.007,jade,6)
   g.mode=0
 }
 const z=spine(1)[2],m=d?1:1.13
 const head=(x:number,y:number,v:number)=>vec(w+x*m,h+y*m,z+v*m)
 g.ball(...head(0,.01,0),.44*m,.431*m,.591*m,blue,11,7,0,jade)
 g.ball(...head(0,-.012,.539),.323*m,.187*m,.51*m,jade,10,5,0,0x59d9cc)
 g.rod(head(0,-.178,.176),head(0,-.525,.924),.276*m,.162*m,blue,9)
 g.ball(...head(0,-.251,.542),.276*m,.204*m,.37*m,ink,10,5)
 g.rod(head(0,-.164,.32),head(0,-.408,.934),.206*m,.124*m,0xcf1744,8)
 for(const f of sides){
   const a=(x:number,y:number,v:number)=>head(x*f,y,v)
   for(let j=0;j<5;j++){
     const t=j/4
     g.rod(a(.253-.065*t,-.13,.492+.442*t),a(.224-.065*t,-.247-.138*(j%2),.54+.411*t),.062,.003,cream,6)
     g.rod(a(.235-.089*t,-.309-.189*t,.477+.427*t),a(.209-.089*t,-.217-.126*t,.456+.407*t),.046,.003,cream,5)
   }
   g.mode=12
   g.rod(a(.26,.205,-.068),a(.402,.663,-.443),.142,.092,gold,7)
   g.rod(a(.402,.663,-.443),a(.306,1.004,-.758),.105,.005,cream,7)
   for(let j=0;j<6;j++){
     const b=a(.841-.071*j,.55-j*.183,-.479)
     g.tri(a(.314,.231,.137),b,a(.226,-.28,-.225),plum,teal,jade)
     g.rod(a(.336,.134-j*.067,.093),b,.053,.001,gold,6)
   }
   g.rod(a(.125,.184,.619),a(.437,.382,.121),.067,.096,ink,8)
   g.mode=4;g.rod(a(.195,.126,.579),a(.372,.191,.33),.036,.068,0xff8223,8)
   g.ball(...a(.146,.112,.906),.038,.036,.049,pink,6,4)
   g.mode=0
 }
 g.mode=12;g.rod(head(0,.16,.558),head(0,d?.553:.915,.143),.117,0,gold,7)
 g.mode=4;g.ball(...head(0,.327,.446),.075,.131,.079,pink,7,5)
}

export function deepborn(g:Geo,k:number,s:Scene,mat:ShaderMaterial,root:TransformNode,limbs:TransformNode[]){
 function joint(name:string,x:number,y:number,z:number){
   const m=g.make(name,s,mat);m.parent=root;m.position.set(x,y,z);limbs.push(m);g.mode=0
 }
 if(k===53){
   for(const d of [-1,0,1]){hydra(g,d);joint('Пасть',d*.536,.931,.011)}
   g.ball(0,.715,-.168,1.246,.889,1.216,ink,14,7,0,blue)
   for(let j=0;j<24;j++){
     const t=j/24
     const tail=(v:number)=>vec(1.58*sin(5.37*v),.461+.456*v,-.796-2.536*v)
     const a=tail(t),b=tail(t+.042)
     g.rod(a,b,.631*(1-t),.612*(1-t),j%3?jade:gold,8)
     g.rod(a,[a[0],a[1]+1.07-.69*t,a[2]-.26],.145,.005,jade,5)
   }
   for(const d of sides)for(let i=0;i<9;i++){
     const v=i/9
     feather(g,[d*.529,.61,-v],[d*(1.74+.74*sin(v*3)),.284+v,-.1-2*v],.236,.151,blue,teal)
   }
 }else if(k===48){
   for(let i=0;i<9;i++){
     const v=i/9
     const p=(u:number,y=0)=>vec(.19*sin(6*u),.126*u+y,-1.301*u)
     g.rod(p(v),p(v+.112),.215*(1-v),.201*(1-v),0xc13e79,7)
     g.tri(p(v),p(v+.112),p(v,.34+.146*sin(v*5)),pink,cream,0xe73282)
   }
   joint('Хвост',0,.39,-.266)
   g.ball(0,.407,.013,.342,.289,.669,pink,11,6,0,0xffafab)
   g.ball(0,.547,.53,.509,.363,.414,0xef6c85,13,7,0,cream)
   for(const d of sides){
     for(const z of [-.283,.266]){
       g.rod([.13*d,.464,z],[.448*d,.091,z+.121],.129,.072,pink,7)
       for(let j=0;j<3;j++)g.rod([.448*d,.084,z+.119],[(.341+j*.115)*d,.045,z+.302],.045,.017,cream,5)
     }
     g.ball(.274*d,.621,.846,.067,.094,.069,ink,8,5)
     g.mode=4;g.ball(.253*d,.668,.896,.019,.018,.021,cream,6,4)
     for(let i=0;i<3;i++){
       const p=(u:number,v=0)=>vec(d*(.341+u*(.29+i*.083)+v),.511+(.636-i*.298)*u+v,.394-.166*u)
       g.rod(p(0),p(1),.088,.009,0xff2168,7)
       for(let j=1;j<=6;j++)g.rod(p(j/7),p(j/7+.13,.128),.025,.001,pink,5)
     }
     g.mode=0
   }
 }else if(k===49){
   for(const d of sides){
     const p=(u:number)=>vec(.241*sin(u*7+d),-2.47*u,.219*cos(u*9+d))
     g.mode=4
     for(let j=0;j<14;j++)g.rod(p(j/14),p((j+1)/14),.071-j*.004,.067-j*.004,blend(pink,teal,j/14),6)
     joint('Шлейф',d*.364,0,.049)
   }
   jelly(g)
 }else if(k===50){
   for(const d of sides){
     for(let j=0;j<5;j++){
       const p=(u:number)=>vec(.35*d*sin(u*6+j)+u*d*.491,.462*cos(u*5+j*.9)-.296*u,u*.862)
       for(let i=0;i<8;i++)g.rod(p(i/8),p((i+1)/8),.122-i*.014,.108-i*.014,i%3?plum:gold,6)
     }
     joint('Щупальца',d*.21,.711,.742)
   }
   g.ball(0,.814,.451,.728,.615,.737,ink,11,6,0,jade)
   g.ball(0,1.287,-.166,.661,1.018,1.068,plum,15,8,0,blue)
   for(const d of sides){
     const p=(t:number)=>vec(d*(.665-.413*t*t),1.277+t*cos(12*t),-.119+t*sin(12*t))
     g.mode=12
     for(let j=0;j<48;j++){
       const a=p(j/48)
       g.rod(a,p((j+1)/48),.064,.066,j%4?gold:cream,6)
       if(j%2===0)g.rod(a,[0,1.287,-.166],.071,.029,jade,5)
     }
     g.mode=4;g.ball(.39*d,.973,1.043,.096,.114,.083,teal,8,4)
   }
 }else{
   const knight=k===52
   for(const d of sides){
     if(!knight){
       for(let layer=0;layer<3;layer++)for(let j=0;j<13;j++){
         const t=j/12,f=1-layer*.24
         feather(g,[d*t*1.133,.49*sin(t*1.81),-.11*t],[d*(.43+t*(.68+f*1.06)),.641*sin(t*1.84)+f*(1.02*t-1.144),-.341+.155*layer],.152,.087,layer===2?gold:layer?jade:plum,layer?cream:teal)
       }
     }else{
       g.rod([0,0,0],[d*.19,-.681,.27],.191,.125,blue,10)
       g.mode=12;g.ball(0,0,0,.323,.34,.387,plum,11,6,0,jade)
       if(d===1){
         g.rod([.26,-1.88,.311],[.226,1.16,.311],.052,.049,gold,8)
         g.rod([.23,.66,.311],[.226,1.517,.311],.153,.001,teal,7)
         for(const v of sides)g.tri([.22,.192,.311],[.24,1.08,.311],[.228+.516*v,1.46,.311],blue,gold,cream)
       }else{
         g.ball(-.104,-.526,.589,.532,.806,.186,gold,9,6)
         g.ball(-.104,-.526,.62,.49,.729,.19,blue,9,6,0,jade)
         g.mode=4;g.rod([-.104,-.962,.822],[-.104,-.179,.817],.028,.051,teal,6)
       }
     }
     joint(knight?'Латы':'Маховые перья',d*.345,1.571,0)
   }
   g.tube(0,.971,0,.208,.41,.724,blue,12,.729,0,jade)
   g.tube(0,.303,0,.426,.222,.771,ink,13,.866,0,plum)
   g.ball(0,1.934,0,.253,.34,.241,knight?ink:0xb9715e,11,6)
   g.mode=12
   for(let j=0;j<6;j++)g.tube(0,1.083+j*.098,0,.274+.028*j,.297+.029*j,.041,gold,12,.8)
   for(const d of sides){
     g.rod([d*.151,.921,0],[d*.231,.105,.094],.154,.093,blue,7)
     g.rod([d*.237,.116,.094],[d*.26,.069,.29],.114,.061,gold,7)
     for(let j=0;j<7;j++){
       feather(g,[d*.07,2.139,.165],[d*(.134+.056*j),2.654-.113*j,-.116-.079*j],.086,.072,knight?blue:plum,teal)
       feather(g,[d*.073,1.047,.16],[d*(.122+.085*j),.28+j*.066,-.356],.112,.113,jade,gold)
     }
     g.mode=4;g.rod([d*.032,1.968,.251],[d*.178,2.015,.178],.028,.047,teal,6);g.mode=12
   }
   g.ball(0,2.109,-.026,.278,.211,.275,knight?blue:plum,11,5)
   g.ball(0,1.638,.318,.074,.134,.069,teal,8,5)
 }
 g.mode=0
}
