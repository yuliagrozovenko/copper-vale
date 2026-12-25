import type {Scene} from '@babylonjs/core/scene'
import type {ShaderMaterial} from '@babylonjs/core/Materials/shaderMaterial'
import type {TransformNode} from '@babylonjs/core/Meshes/transformNode'
import {Geo,sin,cos,tau,vec,type P} from './geo'

const gold=0xefad39,ivory=0xffefcf,night=0x141935,blue=0x2846a2,brass=0x99512b,red=0xb31333,ice=0x4afaff
export function fleetWeapon(g:Geo,lance:boolean,gem:number){
 g.mode=12
 if(lance){
   g.tube(0,-.685,0,.026,.032,1.79,night,9,1,0,blue)
   for(let j=0;j<10;j++)g.tube(0,-.58+j*.165,0,.037,.036,.027,gold,9)
   g.tube(0,-.81,0,.002,.058,.222,gold,8)
   g.tube(0,.919,0,.045,.089,.206,gold,10)
   for(const d of [-1,1]){
     const pt=(x:number,y:number,z=0)=>vec(x*d,y,z)
     for(const f of [-1,1]){
       g.tri(pt(0,1.68),pt(.12,1.207),pt(0,1.05,.052*f),ivory,f===1?gem:gold,night)
       g.tri(pt(.166,1.317),pt(0,1.112,.055*f),pt(.041,.918),ivory,gold,brass)
     }
     g.rod(pt(0,1.67),pt(.119,1.207),.006,.013,ivory,4)
     g.mode=4;g.rod(pt(0,1.47,.026*d),pt(0,1.18,.047*d),.005,.027,gem,6)
     g.mode=0
     for(let j=0;j<10;j++){
       const flag=(u:number,k:number)=>vec(.07*sin(u*8+d),1.025-.311*u-.093*k+.053*sin(10*u),-.046-u*(.65+.139*d)+k*u*.128)
       g.quad(flag(j/10,0),flag((j+1)/10,0),flag((j+1)/10,1),flag(j/10,1),d>0?red:blue)
       g.rod(flag(j/10,0),flag((j+1)/10,0),.006,.006,gold,4)
     }
     g.mode=12
   }
 }else{
   g.tube(0,-.264,0,.059,.059,.449,brass,10)
   for(let i=0;i<7;i++)g.tube(0,-.208+.05*i,0,.064,.064,.014,night,9)
   for(const [y,r,w,c] of [[.078,.093,.091,gold],[.159,.148,.253,blue],[.399,.172,.051,gold],[.45,.126,.42,night],[.698,.151,.044,gold],[.857,.148,.07,gold],[.926,.116,.005,night]]){
     g.tube(0,y,0,r,r,w,c,12)
   }
   for(let i=0;i<8;i++){
     const a=tau*i/8,p=(y:number,r:number)=>vec(r*cos(a),y,r*sin(a))
     g.rod(p(.23,.135),p(.422,.177),.033,.013,gold,6)
     g.mode=4;g.rod(p(.484,.124),p(.662,.124),.017,.008,gem,5)
     g.rod(p(.933,.067),p(.939,.067),.038,.034,gem,6);g.mode=12
     g.rod(p(.684,.146),p(.983,.189),.034,0,ivory,5)
   }
   g.rod([0,.27,-.192],[0,.688,-.192],.043,.061,brass,9)
   g.rod([0,.242,-.192],[0,.29,-.192],.059,.059,gold,9)
 }
}
// Split vanes, with a bright rachis and contrasting secondaries.
export function feather(g:Geo,a:P,b:P,w:number,h:number,c:number,edge:number){
 const mid=vec(.52*a[0]+.48*b[0],.52*a[1]+.48*b[1],(a[2]+b[2])*.5+.039)
 for(const d of [-1,1]){
   const side=vec(mid[0]-d*h,mid[1]+d*w,mid[2]-.086)
   g.tri(a,mid,side,brass,c,edge)
   g.tri(b,mid,side,edge,c,c)
 }
 g.rod(a,b,.014,.002,gold,4)
}
export function skyborn(g:Geo,k:number,s:Scene,mat:ShaderMaterial,root:TransformNode,limbs:TransformNode[]){
 function joint(name:string,x:number,y:number,z:number){
   const part=g.make(name,s,mat);part.parent=root;part.position.set(x,y,z);limbs.push(part);g.mode=0
 }
 const sides=[-1,1]
 if(k===42||k===47){
   const king=k===47,fur=king?0xae5420:0xc33314,head=king?1.87:1.04
   if(king)for(const d of sides){
     const pt=(u:number,v:number,z:number)=>vec(d*u,v,z)
     for(let layer=0;layer<3;layer++)for(let i=13;i>=0;i--){
       const f=i/13,u=.15+1.6*f,v=.06+1.44*sin(f*1.72)
       const end=pt(u+(1.2-.465*layer)*(.19+f),v+(.946-.34*layer)*(2.39*f-1.6),-.93+.165*layer-f*.2)
       feather(g,pt(u*.81,v*.9,-.115+.113*layer),end,.177-.035*layer,.059-.116*f,layer===2?gold:layer?ivory:blue,layer?ivory:ice)
     }
     g.mode=12
     for(let i=0;i<10;i++){
       const p=(u:number)=>pt(1.661*u,1.435*sin(1.58*u),.123-.19*u)
       g.rod(p(i/10),p((i+1)/10),.141-i*.01,.131-i*.01,i%3?gold:night,8)
     }
     g.rod(pt(1.6,1.436,-.062),pt(2.46,2.139,-.18),.114,0,ivory,7)
     joint('Маховые перья',d*.368,1.64,.094)
   }
   for(const f of sides)for(const d of sides){
     const long=king?1.04:.568
     g.rod([0,.066,0],[0,-long*.51,-.14*f],king?.213:.111,king?.136:.073,fur,8)
     g.rod([0,-long*.51,-.14*f],[0,-long+.059,0],king?.119:.076,.067,night,7)
     g.ball(0,-long,.046,king?.167:.092,.094,king?.269:.138,king?gold:night,7,4)
     if(king)for(let i=-1;i<2;i++)g.rod([i*.096,-long,.162],[i*.136,-long-.066,.426-.076*i*i],.075,0,ivory,6)
     joint('Лапа',d*(king?.32:.163),long+.098,f*(king?.59:.326))
   }
   g.ball(0,king?1.278:.679,0,king?.526:.232,king?.519:.245,king?1.054:.637,fur,11,6,0,king?gold:0xff9742)
   const z=king?.83:.554
   g.rod([0,head*.641,z*.56],[0,head,z],king?.458:.263,king?.36:.239,ivory,10)
   g.ball(0,head,z,king?.426:.271,king?.443:.256,king?.43:.29,king?ivory:fur,12,7,0,ivory)
   for(const d of sides){
     const p=(u:number,h:number,r:number)=>vec(d*u,head+h,z+r)
     g.rod(p(.145,.147,0),p(.336,.563,-.211),.139,0,king?gold:fur,6)
     g.tri(p(.058,.123,.114),p(.314,.52,-.168),p(.257,.199,.096),0x571634,night,night)
     for(let i=0;i<(king?9:4);i++){
       const f=i/(king?9:4)
       g.rod(p(.118,-.27*f,.095),p((king?.59:.41)-.132*f,.085-.636*f,-.327),king?.208:.12,0,ivory,6)
     }
     const w=king?.196:.104,v=king?.339:.245
     g.rod(p(w,0,v),p(w+.116,.083,v-.094),.076,.042,night,6)
     g.mode=4;g.ball(w*d,.006,z+v+.035,.052,.026,.046,ice,7,4);g.mode=0
     if(king){
       g.rod(p(.012,.035,.416),p(.499,.279,-.08),.049,.016,gold)
       for(let i=0;i<6;i++)g.rod(p(.037*i,.212,.126),p(.066*i,.882-.069*i,-.37),.091,.001,i%2?blue:gold,6)
     }
   }
   if(king){
     g.rod([0,head-.03,1.08],[0,head-.138,1.59],.19,.084,gold,9)
     g.rod([0,head-.123,1.56],[0,head-.344,1.48],.098,.004,brass,7)
     g.ball(0,head-.58,1.074,.243,.29,.113,gold,9,6)
     g.mode=4;g.ball(0,head-.57,1.145,.147,.194,.085,ice,7,4);g.mode=0
     const tail=(u:number)=>vec(.41*sin(4*u),1.47+.441*sin(6.6*u),-.82-u*1.81)
     for(let i=0;i<12;i++)g.rod(tail(i/12),tail((i+1)/12),.053,.052,fur,6)
     g.rod(tail(.88),tail(1.15),.17,0,night,7)
   }else{
     g.rod([0,1,.743],[0,.947,1],.148,.059,ivory,8)
     g.ball(0,.959,1,.063,.049,.043,night)
     for(let i=-1;i<=1;i++){
       const tail=(u:number)=>vec(i*.65*u,.59+.79*u+.189*sin(u*6.28),-.392-u*1.255+.254*i*i*u)
       for(let j=0;j<10;j++)g.rod(tail(j/10),tail((j+1)/10),.083+.124*sin(j*.327),j===9?0:.083+.124*sin((j+1)*.327),j>=7?ivory:fur,7)
     }
   }
 }else if(k===43||k===45){
   const drone=k===45
   for(const d of sides){
     if(drone){
       g.mode=12
       for(let i=0;i<6;i++){
         const pt=(r:number,h:number,a=i*tau/6)=>vec(r*sin(a),h,r*cos(a))
         g.quad(pt(.076,0),pt(.574,.072),pt(.691,.014,i*tau/6+.249),pt(.13,-.04,i*tau/6+.44),blue,gold)
         g.rod(pt(.664,0),pt(.664,0,(i+1)*tau/6),.016,.016,gold)
       }
       g.tube(0,-.109,0,.11,.08,.23,gold,8)
       joint('Ротор',d*.855,1.35,0)
     }else{
       const p=(u:number,v:number)=>vec(d*1.34*u,.38*sin(3.9*u)+.127*sin(v*3),.666-1.033*u-v*1.53*(1-u))
       for(let i=0;i<12;i++)for(let j=0;j<10;j++){
         g.mode=j===1||j===8?4:0
         g.quad(p(i/12,j/10),p((i+1)/12,j/10),p((i+1)/12,(j+1)/10),p(i/12,(j+1)/10),j===1||j===8?ice:j<5?blue:0x493387,0x718edf)
       }
       joint('Плавник',d*.276,1.141,0)
     }
   }
   g.mode=12;g.ball(0,1.168,0,.405,.306,.744,night,12,7,0,drone?brass:blue)
   for(const d of sides){
     if(drone)g.rod([d*.26,1.19,0],[d*.849,1.286,0],.122,.069,gold,8)
     else g.rod([d*.216,1.14,.582],[d*.369,1.37,1.08],.084,0,ivory,6)
     g.rod([d*.162,1.21,.439],[d*.242,1.24,.767],.09,.064,gold,8)
     g.mode=4;g.ball(d*.242,1.24,.776,.057,.058,.039,ice,7,4);g.mode=12
   }
   if(!drone)for(let j=0;j<12;j++){
     const tail=(u:number)=>vec(.244*sin(u*6),1.16+.299*sin(u*7),-.496-u*2.35)
     g.rod(tail(j/12),tail((j+1)/12),.097-j*.008,.089-j*.008,j%3?blue:ice)
   }
 }else{
   const captain=k===46
   for(const d of sides){
     const r=captain?.133:.264
     g.mode=12;g.rod([0,0,0],[.09*d,-.659,0],r,r*.771,night,9)
     for(let i=0;i<4;i++)g.tube(.082*d,-.858+i*.128,0,r*1.33,r*1.27,.138,i===2?blue:gold,9)
     g.ball(0,0,0,r*1.47,r*1.19,r*1.35,blue,9,6,0,gold)
     if(!captain){
       for(let j=0;j<4;j++)g.box(d*.078,-.931,.156*j-.24,.581,.315,.135,j%2?gold:brass)
       g.rod([0,.081,0],[.369*d,.58,-.114],.159,0,gold)
     }else if(d===-1){
       g.rod([-.078,-.82,-.145],[-.078,-.82,.634],.169,.138,blue,10)
       g.rod([-.078,-.82,.55],[-.078,-.82,.711],.158,.158,gold,10)
       g.mode=4;g.ball(-.078,-.82,.715,.109,.106,.017,ice)
     }else{
       g.rod([0,-1.053,.035],[.15,-.531,.035],.044,.027,gold,7)
       g.rod([.092,-.827,0],[.144,-.52,1.148],.096,.036,ivory,6)
       g.rod([.144,-.52,1.148],[.15,-.28,1.458],.041,0,gold,6)
     }
     joint('Рука',d*(captain?.412:.721),1.646,.032)
   }
   g.mode=12
   for(const d of sides){
     g.rod([d*.28,.154,0],[d*.227,.96,0],captain?.126:.213,.146,night,8)
     g.tube(d*.27,.185,0,.182,.16,.09,gold,8)
     g.ball(d*.27,.137,.074,.192,.133,.277,night)
     if(captain)for(let j=0;j<10;j++){
       const f=(i:number,u:number)=>vec(d*(.326+.332*u)*sin(i*.28),1.076-u,.21*cos(i*.28)-u*(.04*i+.097))
       g.quad(f(j,0),f(j+1,0),f(j+1,1),f(j,1),j===4?gold:j<4?red:blue)
     }
   }
   g.tube(0,.813,0,.284,captain?.411:.682,.981,blue,10,.713,0,night)
   g.tube(0,1.031,0,.41,.42,.106,gold,10,.742)
   g.ball(0,2,.014,.285,.36,.276,night,9,6)
   if(captain){
     g.ball(0,2.212,0,.682,.106,.364,night,13,6)
     for(const d of sides){
       g.tri([d*.763,2.285,.046],[0,2.67,.116],[0,2.105,.408],night,blue,night)
       g.rod([d*.763,2.285,.046],[0,2.67,.116],.019,.024,gold)
     }
     g.rod([-.267,2.239,0],[-.401,2.913,-.19],.126,0,red,8)
   }else for(let i=0;i<9;i++){
     const a=i*tau/9
     g.rod([.465*cos(a),1.431+.465*sin(a),.31],[.321*cos(a),1.431+.321*sin(a),.437],.096,.096,gold)
   }
   g.mode=4
   g.rod([-.197,2,.222],[.197,2,.222],.039,.039,ice)
   g.ball(0,1.431,.297,captain?.086:.263,captain?.12:.263,.157,ice,10,6)
 }
}
