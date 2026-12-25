import {Geo,tau,PI,sin,cos,vec,tone,blend,type P} from './geo'
import {crystal} from './prism'
import type {Scene} from '@babylonjs/core/scene'
import type {ShaderMaterial} from '@babylonjs/core/Materials/shaderMaterial'
import type {TransformNode} from '@babylonjs/core/Meshes/transformNode'

const gold=0xffb352,pearl=0xffeed9,steel=0x6d78bb,ink=0x110e2a,amethyst=0xb047ff,
 teal=0x3fffe2,frost=0x83aaff,plum=0x411657,fire=0xff5634,sides=[-1,1]
export function prismWeapon(g:Geo,blade:boolean,c:number){
 g.mode=12
 g.tube(0,blade?-.24:-.92,0,.032,.029,blade?.55:1.55,ink,8)
 for(let j=0;j<7;j++)g.tube(0,-.196+j*.066,0,.035,.038,.019,gold,7)
 if(blade){
   for(const d of sides){
     const u=(a:number,w:number,z:number)=>vec(d*z,.321+w*.421*cos(a),w*.458*sin(a)-.053)
     for(let j=0;j<28;j++){
       const a=.27+j*.189,b=a+.189,k=.56+.41*cos(a),v=.56+.41*cos(b)
       g.mode=12
       g.quad(u(a,k,.014),u(b,v,.014),u(b,.85,.047),u(a,.85,.047),ink,steel)
       g.quad(u(a,.85,.047),u(b,.85,.047),u(b,1,0),u(a,1,0),frost,pearl)
       g.mode=4;g.rod(u(a,.85,.047),u(b,.85,.047),.012,.011,c,4)
       if(j%4===0)g.rod(u(a,.52,.028),u(a+.151,.82,.055),.023,.004,gold,4)
     }
   }
   g.mode=5;g.ball(0,.307,0,.071,.104,.081,c,7,5)
 }else{
   g.mode=12
   for(let j=0;j<3;j++){
     const a=j*tau/3
     g.rod([0,.241,0],[.21*cos(a),.945,.21*sin(a)],.052,.008,gold,6)
     g.rod([0,-.55,0],[.072*cos(a),-.976,.072*sin(a)],.046,.003,steel,5)
   }
   for(let j=0;j<3;j++){
     const pt=(a:number)=>vec(.326*cos(a)*sin(j*2.15),.934+.326*sin(a),.326*cos(a)*cos(j*2.15))
     for(let i=0;i<32;i++){
       g.mode=12;g.rod(pt(i*tau/32),pt((i+1)*tau/32),.012,.015,j?gold:pearl,4)
       if(i%8===0){g.mode=4;g.ball(...pt(i*tau/32),.036,.036,.036,j?c:teal,6,3)}
     }
   }
   crystal(g,0,.87,0,.151,.426,0,0,c)
   crystal(g,0,.87,0,.151,-.228,0,0,c)
   crystal(g,0,-.91,0,.062,-.228,0,0,c)
 }
 g.mode=0
}
// Each wing has a leading spar, five knuckles and a scalloped membrane.
function wing(g:Geo,d:number,r:number,c:number){
 const pt=(x:number,y:number,z:number)=>vec(d*x*r,y*r,z*r)
 const wrist=pt(.858,1.181,.19)
 g.mode=12;g.rod(pt(0,0,0),pt(.542,.42,-.22),.146*r,.089*r,steel,8)
 g.rod(pt(.542,.42,-.22),wrist,.09*r,.124*r,steel,7)
 g.rod(wrist,pt(.926,1.642,.139),.121*r,0,gold,6)
 const fan=[pt(0,-.358,-.38),pt(.857,-.926,-.824),pt(1.71,-.863,-1),pt(2.36,-.336,-.624),pt(2.985,.481,-.383),pt(3.536,1.864,-.46)]
 for(const [i,p] of fan.entries()){
   g.mode=12;g.rod(wrist,p,.073*r,.009*r,steel,6)
   if(!i)continue
   const u=fan[i-1]
   const span=(k:number,t:number):P=>[0,1,2].map(j=>wrist[j]*(1-t)+t*(u[j]+k*(p[j]-u[j]))+(j===1?.37:j===2?-.21:0)*r*t*sin(k*PI)) as P
   for(let j=0;j<7;j++){
     const k=j/7,l=(j+1)/7
     g.mode=0
     for(let b=0;b<4;b++){
       const a=b/4
       g.quad(span(k,a),span(l,a),span(l,a+.25),span(k,a+.25),blend(c,ink,a),blend(plum,c,a))
     }
     g.mode=4;g.rod(span(k,1),span(l,1),.012*r,.012*r,c,4)
     if(j%3===0)g.rod(span(k,.23),span(k,.82),.009*r,.001*r,teal,3)
   }
 }
 g.mode=0
}
function wyrm(g:Geo){
 g.mode=12
 g.ball(0,1.144,-.371,.568,.729,1.043,ink,14,9,0,steel)
 for(let i=0;i<9;i++){
   const h=i/9,y=1.28+1.079*sin(1.62*h),z=.358+h*.812,r=.442-.181*h
   g.ball(0,y,z,r,.224,r,plum,12,5,0,steel)
   g.rod([0,y+.021,z-r*.87],[0,y+.42,z-r-.29],.113,.002,i%2?amethyst:gold,6)
   for(const d of sides)g.rod([0,y-.145,z+r],[d*r*.82,y+.083,z+r*.44],.052,.031,gold,5)
 }
 for(let j=0;j<15;j++){
   const t=j/15
   const pt=(u:number)=>vec(1.073*sin(u*3.4),.84-.624*sin(u*2.54),-1.11-u*2.32)
   g.rod(pt(t),pt(t+1/15),.319*(1-t),.288*(1-t),steel,7)
 }
 for(const d of sides){
   for(const s of sides){
     const a=(x:number,y:number,z:number)=>vec(d*x,y,s*.578-.175+z)
     g.mode=12
     g.ball(...a(.467,.858,0),.27,.477,.353,steel,9,5,0,ink)
     g.rod(a(.467,.813,0),a(.729,.441,-.201),.202,.14,ink,7)
     g.rod(a(.729,.441,-.201),a(.837,.138,.011),.149,.136,steel,7)
     g.ball(...a(.832,.13,.115),.23,.112,.29,plum,8,4)
     for(let j=-1;j<2;j++)g.rod(a(.837+.119*j,.143,.252),a(.89+.162*j,.04,.606-.086*j*j),.078,.003,pearl,7)
   }
   for(let j=0;j<8;j++){
     const t=j/8
     g.rod([d*.39,1.17+t*.62,.32+t*.61],[d*(.833+.16*sin(j)),1.31+t*.94,-.339+t*.73],.103,.004,j%2?amethyst:frost,6)
   }
 }
 g.ball(0,2.38,1.32,.37,.31,.422,steel,12,7,0,plum)
 g.ball(0,2.31,1.675,.269,.168,.418,ink,10,5,0,steel)
 for(const d of sides){
   const a=(x:number,y:number,z:number)=>vec(x*d,y,z)
   g.mode=12
   g.rod(a(.238,2.49,1.26),a(.463,2.855,.852),.145,.112,ink,8)
   g.rod(a(.463,2.855,.852),a(.615,3.257,.536),.112,.004,gold,7)
   for(let i=0;i<5;i++){
     g.rod(a(.271,2.28+i*.069,1.282),a(.721-i*.031,2.296+i*.125,.826),.097,.006,i%2?steel:gold,6)
     g.rod(a(.234-i*.011,2.246,1.497+i*.114),a(.226-i*.01,2.113,1.56+i*.098),.039,.002,pearl,5)
   }
   g.mode=4
   g.rod(a(.213,2.407,1.683),a(.321,2.473,1.524),.046,.019,teal,7)
   g.rod(a(.181,2.332,2.006),a(.168,2.407,1.952),.022,.028,fire,5)
   g.mode=12;g.rod(a(.211,2.447,1.704),a(.41,2.613,1.383),.061,.014,gold,7)
 }
 crystal(g,0,2.48,1.633,.107,.441,0,-.194,teal)
}
export function crystalBeast(g:Geo,k:number,s:Scene,mat:ShaderMaterial,root:TransformNode,limbs:TransformNode[]){
 function part(name:string,p:P){
   const m=g.make(name,s,mat);m.parent=root;m.position.set(...p);limbs.push(m);g.mode=0
 }
 const dragon=k===71
 if(dragon||k===67){
   for(const d of sides){wing(g,d,dragon?1:.44,dragon?amethyst:fire);part('Перепонка',[d*(dragon?.412:.203),dragon?1.528:0,dragon?-.081:0])}
   if(dragon){
     g.mode=12;g.ball(0,0,.289,.247,.067,.417,plum,10,4,0,steel)
     g.mode=4;g.ball(0,.059,.322,.193,.038,.287,fire,8,4)
     part('Челюсть',[0,2.061,1.28])
     wyrm(g);return
   }
   g.ball(0,0,0,.263,.322,.268,plum,9,6,0,ink)
   for(const d of sides){
     g.mode=0;g.rod([d*.143,.12,0],[d*.334,.535,-.096],.134,0,plum)
     g.mode=4;g.ball(d*.111,.073,.227,.072,.062,.047,0xff653f,8,4)
   }
 }else if(k===66){
   for(const d of sides){
     g.mode=0;g.ball(0,-.135,.059,.124,.144,.152,plum,7,4);part('Башмак',[.148*d,.244,0])
   }
   g.ball(0,.44,0,.342,.409,.264,0xcd724d,10,6,0,pearl)
   g.tube(0,.768,0,.677,.498,.227,fire,12,1,0,0xd7165c)
   g.tube(0,.995,0,.499,.123,.23,0xcc1854,12,1,0,fire)
   g.mode=4
   for(let i=0;i<15;i++)g.ball(.574*sin(i*2.4),.919+.071*cos(i),.574*cos(i*2.4),.06,.051,.05,pearl,6,3)
   for(const d of sides){
     g.mode=0;g.ball(d*.127,.583,.248,.057,.089,.045,ink,7,4)
     g.mode=4;g.ball(d*.13,.617,.292,.014,.026,.014,teal,6,3)
   }
 }else if(k===70){
   for(const d of sides){
     g.mode=12;g.rod([0,.18,0],[d*.084,-.712,.427],.27,.328,steel,7)
     crystal(g,.073*d,-.61,.39,.39,-.67,0,.3,teal)
     part('Кулак',[d*.68,1.861,0])
   }
   g.mode=12;g.tube(0,1.04,0,.312,.794,.95,plum,7,.64,0,steel)
   g.ball(0,2.185,0,.346,.353,.296,ink,8,5)
   for(const d of sides){
     g.mode=12;g.rod([d*.208,1.15,0],[d*.404,.15,.166],.181,.243,steel,6)
     g.ball(d*.43,.147,.206,.28,.191,.456,ink,7,4)
     g.mode=4;g.rod([0,2.184,.27],[.18*d,2.22,.241],.042,.016,teal,6)
     for(let j=0;j<4;j++)crystal(g,.648*d,1.84,.151*j-.29,.191,.788-.12*j,.353*d,0,j%2?teal:amethyst)
   }
   crystal(g,0,1.342,.388,.199,.613,0,.046,amethyst)
 }else{
   const spider=k===68,c=spider?amethyst:teal
   for(const d of sides){
     for(let j=0;j<4;j++){
       const z=.556-j*.368,t=(z+.04)*1.58
       const a=vec(.864*d,.51,t*.636)
       g.mode=12;g.rod([0,0,z],a,.131,.078,steel,7)
       g.rod(a,[d*1.345,-.568,t*1.356],.112,.009,ink,6)
       g.mode=4;g.ball(...a,.092,.114,.104,c,7,4)
     }
     part('Лапы',[d*.276,.568,0])
   }
   if(!spider){
     for(let i=0;i<8;i++){
       const pt=(a:number)=>vec(0,.56+1.144*sin(a),-.621-.712*sin(2*a))
       g.mode=12;g.rod(pt(i*.21),pt((i+1)*.21),.18,.152,steel,7)
     }
     crystal(g,0,1.682,-.39,.197,-.622,0,.744,fire)
   }
   g.mode=12;g.ball(0,.675,-.436,.578,.624,.724,plum,11,7,0,steel)
   g.ball(0,.602,.414,.454,.39,.44,ink,10,6)
   for(const d of sides){
     g.mode=12;g.rod([.241*d,.557,.668],[.266*d,.178,1.061],.105,0,pearl,7)
     for(let j=0;j<4;j++){
       g.mode=4;g.ball((.091+.152*(j%2))*d,.648+.107*(j>>1),.846-.058*(j%2),.061,.053,.041,fire,6,3)
       if(spider)crystal(g,.152*d,.974,.211-j*.214,.172,.84-.104*j,.394*d,-.116,c)
     }
   }
 }
 g.mode=0
}
