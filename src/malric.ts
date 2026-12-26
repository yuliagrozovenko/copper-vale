import {Geo,tau,PI,sin,cos,tone,vec,type P} from './geo'
import type {Scene} from '@babylonjs/core/scene'
import type {ShaderMaterial} from '@babylonjs/core/Materials/shaderMaterial'
import type {TransformNode} from '@babylonjs/core/Meshes/transformNode'

const sides=[-1,1]
const ebony=0x141b2b,slate=0x364459,steel=0x85a4ba,silver=0xd2e5e6,brass=0xb87536,gold=0xf2bc68
const ivory=0xffefcf,cyan=0x53ffed,green=0x0d5258,wine=0x691833
// Central ridge, split vanes and gilded tip.
function plume(g:Geo,a:P,b:P,w:number,base:number,tip:number){
 const x=b[0]-a[0],y=b[1]-a[1],l=Math.hypot(x,y)||1
 const p=(u:number,v:number,h=0)=>vec(a[0]+x*u+w*v*y/l,a[1]+y*u-w*v*x/l,a[2]+(b[2]-a[2])*u+w*h)
 const mid=p(.39,0,.61)
 for(const d of sides){
   const q=p(.28,d),r=p(.73,.65*d)
   g.tri(a,q,mid,base,base,tip)
   g.tri(q,r,mid,base,tone(base,1.58),tip);g.tri(mid,r,b,base,base,tip)
   g.tri(p(.38,0,.64),p(.81,.43*d,.16),b,brass,tip,ivory)
 }
}

export function coronet(g:Geo,c:number){
 g.mode=12
 for(const d of sides){
   const p=(x:number,y:number,z:number)=>vec(d*x,y,z)
   for(let j=0;j<7;j++){
     const a=j/7,b=(j+1)/7
     const f=(t:number,u:number)=>p(.164*sin(t*1.6),.204+.038*t+u-.023*sin(PI*t),.168*cos(t*1.6))
     g.quad(f(a,0),f(a,.04),f(b,.04),f(b,0),brass,silver)
     g.rod(f(a,0),f(b,0),.006,.005,gold,5,false)
   }
   for(let i=0;i<5;i++){
     const t=i*.25
     plume(g,p(.137,.234-.019*t,.037),p(.169+.099*t,.43-.143*t,-.124-.038*t),.029,slate,i%2?gold:silver)
   }
   g.rod(p(.131,.234,.086),p(.158,.059,.074),.021,.001,gold,6)
   g.tri(p(0,.177,.177),p(.068,.26,.159),p(0,.326,.124),gold,brass,ivory)
 }
 g.mode=4;g.ball(0,.235,.171,.021,.043,.019,c,9,5)
 g.mode=0
}
export function ravenShoulder(g:Geo,d:number,c:number){
 const p=(x:number,y:number,z:number)=>vec(x*d,y,z)
 g.mode=12
 for(let j=0;j<3;j++){
   const r=.162-j*.02,y=.018-j*.077
   g.tube(.031*d,y,0,r,r*.75,.083,slate,12,1.1,0,steel)
   g.tube(.031*d,y-.012,0,r+.007,r+.004,.019,brass,12,1.1,0,ivory)
 }
 g.ball(.061*d,.08,.019,.132,.093,.132,ebony,12,6,0,slate)
 for(let j=0;j<7;j++){
   const t=j/6
   plume(g,p(.022,.069,.056-.138*t),p(.239+.111*t,.284-.235*t,-.048-.149*t),.056,slate,j%2?gold:silver)
 }
 for(let j=0;j<4;j++){
   const x=.074+.03*j
   g.rod(p(x,.11,.14-.02*j),p(x+.03,-.103+.028*j,.129-.006*j),.015,.001,gold,5)
 }
 g.rod(p(.054,.102,.107),p(.116,.018,.224),.055,.006,brass,7)
 g.mode=4;g.ball(...p(.106,.09,.137),.026,.017,.024,c,8,4)
 g.mode=0
}

export function ravenWeapon(g:Geo,orb:boolean,c:number){
 g.mode=12
 g.tube(0,-.244,0,.031,.024,.609,ebony,9)
 for(let i=0;i<8;i++)g.band(0,-.21+i*.051,0,.032,.032,.009,brass)
 g.ball(0,-.25,0,.053,.08,.054,gold,8,5)
 if(orb){
   g.tube(0,.198,0,.047,.165,.22,bronzeColor,9,1,0,steel)
   for(let j=0;j<8;j++){
     const a=tau*j/8
     const p=(t:number)=>vec((.091+.114*sin(t*PI))*sin(a+t*.58),.343+t*.47,(.091+.114*sin(t*PI))*cos(a+t*.58))
     for(let i=0;i<6;i++)g.rod(p(i/6),p((i+1)/6),.012,.011,j%2?gold:silver,5,false)
   }
   g.tube(0,.779,0,.146,.039,.127,brass,8,1,0,gold)
   g.mode=4;g.ball(0,.565,0,.137,.183,.137,green,12,8,0,c)
   g.ball(0,.95,0,.041,.067,.041,c,7,5)
   g.mode=12
   for(const d of sides)for(let j=0;j<5;j++)plume(g,[.086*d,.317+.02*j,0],[(.244+.026*j)*d,.905-j*.101,-.071],.051,slate,gold)
 }else{
   // A narrow sinuous fuller follows the curve of both cutting edges.
   const point=(t:number,d:number,f:number)=>vec(.031*sin(t*PI*9)*sin(t*PI)+d*.091*(1-.36*t)*(1-t**12),.218+1.528*t,.025*f*(1-t*t))
   for(let i=0;i<36;i++){
     const t=i/36,u=(i+1)/36
     for(const d of sides)for(const f of sides){
       g.quad(point(t,0,f),point(t,d,0),point(u,d,0),point(u,0,f),d*f>0?steel:slate,d*f>0?ivory:silver)
       g.mode=4;g.quad(point(t,0,1.1*f),point(t,.13*d,1.06*f),point(u,.13*d,1.06*f),point(u,0,1.1*f),c,ivory)
       g.mode=12
     }
   }
   for(const d of sides){
     g.rod([0,.239,0],[d*.287,.17,0],.062,.018,brass,7)
     for(let j=0;j<4;j++)plume(g,[.045*d,.24,.029],[(.142+.058*j)*d,.564-j*.093,0],.043,slate,gold)
   }
   g.mode=4;g.ball(0,.269,.059,.048,.077,.034,c,9,5)
 }
 g.mode=0
}
const bronzeColor=0x89502b
export function flockGlow(g:Geo){
 g.mode=4
 for(let i=0;i<11;i++){
   const a=tau*i/11
   plume(g,[.15*sin(a),.22+i*.056,.15*cos(a)],[.267*sin(a+.63),.45+i*.056,.267*cos(a+.63)],.046,green,cyan)
 }
 g.mode=0
}
function wing(g:Geo,d:number,n:number){
 g.mode=12
 for(let i=0;i<n;i++){
   const t=i/(n-1)
   plume(g,[d*.15,.36,-.013],[d*(2.33-1.42*t),1.41-2.17*t,-.482-.28*t],.181,ebony,i%3?steel:gold)
 }
 for(let i=0;i<8;i++){
   const t=i/7
   plume(g,[0,0,.12],[d*(1.62-.91*t),1.27-1.21*t,-.164],.146,slate,i%2?steel:ivory)
 }
 for(let j=0;j<3;j++)g.rod([0,0,.097],[d*(.54+.346*j),.73+.177*j,.052-.07*j],.081,.018,gold,7,false)
 g.mode=0
}
export function ravenEnemy(g:Geo,k:number,s:Scene,mat:ShaderMaterial,root:TransformNode,parts:TransformNode[]){
 function limb(name:string,x:number,y:number,z:number){
   const m=g.make(name,s,mat)
   m.parent=root;m.position.set(x,y,z);parts.push(m)
 }
 if(k===162){
   for(const v of sides)for(const d of sides){
     g.rod([0,0,0],[0,-.39,-.06],.138,.061,slate,7)
     g.rod([0,-.385,-.06],[0,-.64,.07],.081,.054,ebony,6)
     g.ball(0,-.628,.134,.103,.08,.168,ebony,7,4)
     limb('Лапа цепного пса',d*.184,.69,v*.399)
   }
   g.ball(0,.719,-.07,.31,.334,.776,ebony,11,7,0,slate)
   g.ball(0,.969,.561,.284,.293,.312,slate,10,7,0,steel)
   g.ball(0,.857,.832,.171,.141,.231,ebony,9,6)
   g.rod([0,.79,-.67],[0,1.09,-1.22],.113,.025,slate,7)
   for(const d of sides){
     g.rod([d*.142,1.122,.49],[d*.223,1.441,.41],.113,.004,slate,7)
     g.mode=4;g.ball(.139*d,1.031,.798,.051,.035,.041,fireColor,7,4)
     g.mode=12
     for(let j=0;j<5;j++)g.rod([d*.24,.935,.36-.167*j],[d*.35,1.199,.142-.144*j],.103,.01,j%2?brass:steel,6)
   }
 }else if(k===163){
   for(const d of sides){wing(g,d,10);limb('Крыло разведчика',.172*d,.113,0)}
   g.mode=0;g.ball(0,0,0,.338,.44,.77,ebony,12,7,0,slate)
   g.ball(0,.36,.469,.32,.294,.388,ebony,12,8,0,slate)
   g.rod([0,.36,.684],[0,.199,1.14],.151,.022,brass,8)
   for(const d of sides){
     g.mode=4;g.ball(d*.181,.437,.748,.064,.043,.051,cyan,8,4)
     g.mode=12;plume(g,[0,0,-.58],[.45*d,-.134,-1.42],.183,slate,gold)
   }
 }else{
   const king=k===167,ghost=k===165,warden=k===164
   const c=warden?fireColor:cyan,metal=warden?bronzeColor:slate
   for(const d of sides){
     if(!ghost){
       g.mode=12;g.tube(0,-.53,0,.158,.147,.56,metal,8,1,0,steel)
       g.ball(0,-.604,.044,.18,.176,.208,ebony,9,6)
       g.tube(0,-.48,0,.182,.176,.055,gold,8)
       if(d===1){
         g.rod([0,-.576,-.28],[0,-.576,1.62],.051,.032,gold,7)
         if(warden)g.box(0,-.576,1.42,.66,.48,.56,metal)
         else for(const f of sides){
           g.tri([0,-.548,.53],[f*.186,-.6,1.41],[0,-.55,2.14],leadColor,steel,ivory)
           g.tri([0,-.548,.53],[0,-.55,2.14],[0,-.451,1.37],gold,c,steel)
         }
       }
     }else{
       g.mode=4;g.rod([0,0,0],[0,-.48,.152],.112,.045,c,8)
       for(let j=0;j<5;j++)g.rod([0,-.482,.154],[.136*sin(j*2.7),-.847,.158+.014*j],.021,.008,c,5)
     }
     limb('Десница',.458*d,1.53,0)
   }
   if(king)for(const d of sides){wing(g,d,17);limb('Оперение Малрика',.258*d,1.62,-.272)}
   g.mode=12
   if(ghost)g.tube(0,.05,0,.37,.242,1.26,green,11,1,0,tealColor)
   else for(const d of sides){
     g.tube(.214*d,.095,0,.139,.156,.97,metal,9,1,0,steel)
     g.ball(.214*d,.11,.028,.17,.138,.237,ebony,10,5)
     for(let i=0;i<3;i++)g.tube(d*.214,.28+.23*i,0,.166,.167,.041,gold,8)
   }
   g.tube(0,.845,0,.317,.451,.873,ebony,12,.81,0,metal)
   for(let j=0;j<5;j++){
     const r=.28+.034*j
     g.tube(0,.89+.132*j,.036,r+.04,r,.176,j%2?metal:slate,10,.87,0,steel)
     g.tube(0,.87+.132*j,.036,r+.045,r+.048,.023,gold,10,.87)
   }
   for(const d of sides){
     const x=.413*d
     g.ball(x,1.621,0,.254,.192,.305,ebony,9,6,0,metal)
     for(let j=0;j<5;j++)plume(g,[d*.115,1.405+.07*j,.408],[d*(.418+.072*j),1.17+.162*j,.193],.131,metal,gold)
     g.quad([0,1.55,-.149],[d*.451,1.61,-.226],[d*.797,.19,-.586],[0,.23,-.61],king?wine:tealColor,ebony)
   }
   g.ball(0,1.94,.014,.261,.337,.254,ebony,12,8,0,metal)
   for(const d of sides){
     g.mode=4;g.rod([d*.041,1.939,.272],[d*.213,1.989,.185],.031,.013,c,6)
     g.mode=12;g.rod([0,2.03,.263],[d*.24,2.112,.157],.048,.024,gold,6)
     for(let j=0;j<(king?6:3);j++){
       const t=j*.09
       g.rod([d*.155,1.842,.089-t*.3],[d*(.227+.33*t),1.54,.172-.36*t],.056,.009,steel,5)
     }
   }
   g.mode=4;g.ball(0,1.443,.426,.089,.147,.071,c,9,6)
   g.mode=12;g.rod([0,2.134,.264],[0,1.662,.327],.084,.005,gold,7)
   for(let j=0;j<(king?14:7);j++){
     const a=j*tau/(king?14:7)
     const p=(r:number,h:number)=>vec(r*sin(a),h,r*cos(a))
     g.rod(p(.182,2.066),p(.291,2.342+(king?.161:.09)*cos(a*4)),.077,.008,king?gold:steel,6)
   }
 }
 g.mode=0
}
const leadColor=0x212431,fireColor=0xff9637,tealColor=0x1b5461
