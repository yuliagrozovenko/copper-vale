import {Geo,tau,PI,sin,cos,vec,tone,type P} from './geo'
import type {Scene} from '@babylonjs/core/scene'
import type {ShaderMaterial} from '@babylonjs/core/Materials/shaderMaterial'
import type {TransformNode} from '@babylonjs/core/Meshes/transformNode'
const gold=0xe89c34,light=0xffefb5,steel=0x9eb7ce,night=0x14182b,red=0x8c0922,
 garnet=0xff4216,silk=0xe6e1d6,iron=0x33465a,sides=[-1,1]
export function crest(g:Geo,x:number,y:number,z:number,r:number){
 const p=(u:number,v:number,t=0)=>vec(x+u*r,y+v*r,z+t*r)
 g.mode=12
 for(const d of sides){
   for(let j=0;j<7;j++){
     const a=j*.3927,b=a+.46
     g.tri(p(d*.44*sin(a),.58*cos(a)),p(d*.68*sin(b),.66*cos(b)),p(d*(.14+.864*sin(a+.45)),.89*cos(a+.45)-.21,.06),gold,0x96411c,light)
   }
   g.tri(p(0,-.806,.14),p(d*.58,.35),p(0,.719,.07),0x831519,light,gold)
   g.rod(p(0,.041,.217),p(.476*d,.265,.132),.083*r,.022*r,night,5)
   g.ball(...p(.173*d,-.22,.19),r*.204,r*.163,r*.133,light,6,3)
   g.tri(p(.224*d,-.311,.242),p(.17*d,-.613,.27),p(.066*d,-.289,.238),silk)
 }
 g.tri(p(-.18,-.099,.309),p(.18,-.099,.309),p(0,-.273,.351),night)
}
export function escutcheon(g:Geo,scale=1){
 const p=(x:number,y:number,z:number)=>vec(scale*x,scale*y,scale*z)
 g.mode=12
 for(const d of sides){
   const rim=[p(0,.47,.082),p(d*.347,.326,-.023),p(d*.317,-.111,-.012),p(d*.209,-.296,.038),p(0,-.57,.097)]
   for(let j=0;j<4;j++){
     const a=rim[j],b=rim[j+1]
     g.tri(a,b,p(0,0,.117),night,iron,red)
     g.rod(a,b,.023*scale,.024*scale,gold,7)
     g.ball(...a,.032*scale,.032*scale,.032*scale,light,6,3)
     const line=(q:P)=>vec(q[0]*.85,q[1]*.85,q[2]+.034*scale)
     g.rod(line(a),line(b),.009*scale,.008*scale,steel,4)
   }
   for(let j=0;j<4;j++){
     const v=j*.066
     g.tri(p(.026*d,-.237+v,.111),p(.298*d,.219+v*.262,.02),p(.123*d,.08+v,.143),gold,steel,light)
   }
 }
 crest(g,0,.056*scale,.15*scale,.167*scale)
}
export function courtWeapon(g:Geo,bow:boolean,gem:number,r=1){
 const p=(x:number,y:number,z:number)=>vec(r*x,r*y,r*z)
 g.mode=12
 g.tube(0,-.167*r,0,.026*r,.029*r,.356*r,night,9)
 for(let j=-4;j<=4;j++)g.tube(0,j*.034*r,0,.032*r,.031*r,.01*r,gold,9)
 if(bow){
   for(const d of sides){
     const limb=(t:number,u=0)=>p(u,d*(.122+.944*t),.021+.155*sin(5.986*t)-.126*t*t)
     for(let i=0;i<16;i++){
       const t=i/16,b=t+.0625
       g.rod(limb(t),limb(b),.047-.024*t,.047-.024*b,i%4?iron:gold,8)
       g.mode=4;g.rod(limb(t,.039),limb(b,.039),.009,.008,gem,4);g.mode=12
       if(i%2===0&&i<13)for(const f of sides){
         const tip=p(f*.137,d*(.418+.86*t),.336-.178*t)
         g.tri(limb(t),limb(b),tip,gold,night,light)
         g.rod(limb(b),tip,.014,.002,gold,4)
       }
     }
     g.rod(limb(1),p(0,0,-.238),.004,.003,light,5)
   }
   g.rod(p(0,0,-.27),p(0,0,.794),.011,.008,steel,6)
   g.mode=4;g.rod(p(0,0,.766),p(0,0,.993),.057,0,gem,5)
 }else{
   g.ball(...p(0,-.17,0),.062*r,.077*r,.062*r,gold,9,6)
   for(const d of sides){
     const a=p(.013*d,.181,0),b=p(.247*d,.227,0),tip=p(.337*d,.331,0)
     g.rod(a,b,.058*r,.036*r,gold,7);g.rod(b,tip,.037*r,.001,light,7)
     for(let i=0;i<4;i++)g.rod(p(d*(.076+i*.042),.189,0),p(d*(.156+i*.031),.431-i*.056,0),.026*r,.002,gold,5)
     for(const f of sides){
       const point=p(0,1.446,0),u=p(.093*d,.246,0),v=p(.071*d,1.13,0),mid=p(0,1.135,.038*f)
       g.quad(u,v,mid,p(0,.246,.04*f),iron,steel)
       g.tri(v,mid,point,0xc3deee,steel,light)
       g.rod(u,v,.01*r,.008*r,silk,4)
       g.mode=4
       g.rod(p(.023*d,.384,.042*f),p(0,1.271,.03*f),.009*r,.001,gem,4)
       g.mode=12
     }
   }
   crest(g,0,.243*r,.063*r,.089*r)
 }
 g.mode=0
}
export function courtBeast(g:Geo,k:number,s:Scene,mat:ShaderMaterial,root:TransformNode,parts:TransformNode[]){
 function part(label:string,x:number,y:number,z:number){
   const limb=g.make(label,s,mat)
   limb.position.set(x,y,z);limb.parent=root;parts.push(limb);g.mode=0
 }
 const bear=k===62,dog=k===63,king=k===65
 if(k===61){
   for(const d of sides){
     g.ball(.352*d,.12,-.072,.489,.137,.279,0x873416,10,5,0,light)
     for(let j=0;j<14;j++){
       const t=j/13,a=vec((.137+.58*t)*d,.091,-.073-.16*t),tip=vec((.46+1.184*t)*d,.18+.254*t,-.863+.74*t)
       const b=vec(tip[0]-.146*d,tip[1]-.036,tip[2]-.298)
       g.tri(a,b,tip,0x534450,0x43171d,j%2?light:0xaf4824)
       g.tri(a,vec(a[0]+.23*d,.166,a[2]),tip,0xcd7827,iron,silk)
     }
     part('Маховые перья ястреба',.141*d,.61,0)
   }
   g.ball(0,.569,0,.242,.234,.59,0x583028,12,6,0,silk)
   g.ball(0,.733,.354,.214,.205,.251,silk,12,7)
   for(const d of sides){
     g.ball(.132*d,.779,.509,.062,.047,.061,night,8,4)
     g.ball(.146*d,.781,.549,.039,.028,.03,gold)
     g.rod([.13*d,.419,.068],[.152*d,.264,.198],.043,.056,gold)
     for(let j=0;j<4;j++)g.rod([.15*d,.268,.192],[(.081+j*.044)*d,.205,.315],.031,.003,night)
     for(let j=0;j<4;j++)g.tri([0,.59,-.264],[j*.092*d,.416,-.96],[(j+1)*.092*d,.446,-.91],steel,0x534450,light)
   }
   g.rod([0,.756,.51],[0,.726,.77],.103,.053,gold)
   g.rod([0,.726,.77],[0,.61,.739],.055,.006,gold)
   return
 }
 if(k===60||bear||dog){
   const fur=bear?0x43313c:dog?0x26263b:0x5c3023,coat=bear?steel:dog?0xc52c17:0xb26b46
   const h=(bear?1.063:dog?.962:.737),w=bear?.446:dog?.236:.312
   for(const d of sides)for(const f of sides){
     const u=f>0?.06:-.11
     g.ball(0,-.116,0,w*.513,h*.293,w*.62,fur,8,5,0,coat)
     g.rod([0,-.176,0],[0,-h*.613,u],w*.478,w*.315,fur,8)
     g.rod([0,-h*.611,u],[0,-h*.867,.031],w*.333,w*.252,0x534450,7)
     g.ball(0,-h*.903,.095,w*.371,.117,.211,night,8,4)
     for(let j=-1;j<2;j++)g.rod([j*.066,-h*.882,.156],[j*.081,-h*.962,.312],.047,.005,silk,5)
     part('Лапа',w*.692*d,h,f*.44)
   }
   g.ball(0,h,.02,w,h*.395,.817,fur,14,7,0,coat)
   g.ball(0,h+.032,.403,w*1.12,h*.476,.538,fur,13,7,0,coat)
   g.ball(0,h+.143,.796,w*.921,w*.914,.384,fur,12,7,0,coat)
   g.ball(0,h+.043,1.04,w*.652,w*.571,.271,fur,10,6,0,coat)
   g.ball(0,h+.074,1.284,.124,.091,.065,night)
   g.rod([0,h,-.624],[0,h+(dog?.42:.23),-1.09],.124,.043,fur)
   for(const d of sides){
     const a=(x:number,y:number,z:number)=>vec(x*d,h+y,z)
     if(bear)g.ball(...a(.292,.438,.742),.139,.162,.083,fur)
     else g.tri(a(.067,.234,.833),a(w,.584,.629),a(w,.24,.89),fur,coat,night)
     g.mode=4;g.ball(...a(w*.649,.219,1.064),.049,.039,.052,dog?garnet:light)
     g.mode=12
     g.rod(a(w*.699,-.059,1.09),a(w*.851,.02,1.247),.071,.054,silk)
     g.rod(a(w*.851,.02,1.247),a(w*.933,dog?-.113:.216,1.238),.056,.002,light)
     for(let j=0;j<8;j++){
       const t=j*.157,b=a(w*.78,.163,.697-t)
       const tip=a(w*1.38,.349+.157*sin(t*4),.546-t)
       g.tri(a(.02,h*.44,.621-t),b,tip,fur,bear?steel:coat,bear?gold:silk)
       if(bear)g.rod(b,tip,.05,.002,gold,6)
     }
     if(dog)for(let j=0;j<5;j++){
       g.mode=4;g.rod(a(.17,.18,.406-j*.143),a(.29,.64,.164-j*.164),.039,.002,j%2?garnet:gold)
     }
   }
   if(bear)crest(g,0,h+.357,1.076,.221)
   return
 }
 for(const d of sides){
   if(d<0)escutcheon(g,1.44)
   else courtWeapon(g,false,garnet,1.38)
   g.mode=12
   g.rod([0,.218,0],[.046*d,.757,-.266],.169,.204,iron,9)
   g.ball(.012*d,.091,0,.165,.211,.152,gold,8,5)
   part(d<0?'Щит стражи':'Меч стражи',.621*d,1.318,.512)
 }
 g.mode=13;g.tube(0,.36,0,.571,.367,.891,red,16,.784)
 g.mode=12;g.tube(0,1.016,0,.297,.556,.982,iron,14,.792)
 g.tube(0,1.141,0,.389,.39,.118,gold,12,.893)
 g.ball(0,2.214,.015,.279,.343,.285,night,12,7,0,iron)
 for(const d of sides){
   const a=(x:number,y:number,z:number)=>vec(x*d,y,z)
   g.rod(a(.253,.021,0),a(.223,1.061,0),.156,.201,iron,8)
   g.ball(...a(.239,.133,.097),.19,.137,.33,night,9,5)
   g.ball(...a(.544,1.983,0),.353,.277,.391,iron,10,5,0,steel)
   for(let j=0;j<5;j++){
     const b=a(.52+.06*j,1.83,.377-.116*j),tip=a(.92+.047*j,2.081+j*.083,.274-.212*j)
     g.tri(b,tip,a(.358,2.215,-.097*j),iron,light,gold)
     g.rod(b,tip,.04,.003,gold,5)
     g.rod(a(.012,1.341+j*.108,.431),a(.467,1.499+j*.101,.225),.035,.012,gold,5)
   }
   g.rod(a(.063,2.262,.284),a(.271,2.323,.113),.031,.036,night,5)
   for(let j=0;j<6;j++){
     g.mode=13
     const f=(t:number,v:number)=>a(.38+t*.43+.576*v,2.106-1.92*v+.121*t,-.277-.541*v-.099*sin(t*28))
     g.quad(f(j/6,0),f(j/6,1),f((j+1)/6,1),f((j+1)/6,0),j===5?gold:red,tone(red,1.4))
   }
   g.mode=12
   if(king){
     for(let j=0;j<7;j++){
       const a0=a(.173,2.348,.073-j*.046),tip=a(.442+.081*j,2.857-.076*j,-.086-j*.104)
       g.tri(a0,tip,a(.196,2.149,-.138),gold,silk,steel)
       g.rod(a0,tip,.041,.004,light,6)
     }
     crest(g,.586*d,2.043,.368,.22)
   }
   g.mode=4;g.rod(a(.031,2.208,.282),a(.214,2.246,.173),.03,.024,garnet)
 }
 g.mode=12;g.tube(0,2.341,.021,.297,.329,.096,gold,12)
 for(let j=0;j<12;j++){
   const a=j*PI/6
   g.rod([.308*cos(a),2.42,.308*sin(a)],[.369*cos(a),2.621+(king?.3:0)+.17*cos(a*4),.369*sin(a)],.073,.003,gold,5)
 }
 crest(g,0,1.732,.464,.32)
 g.mode=0
}
