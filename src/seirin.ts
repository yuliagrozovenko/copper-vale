import {Geo,tau,PI,sin,cos,vec,tone,type P} from './geo'
import type {Scene} from '@babylonjs/core/scene'
import type {ShaderMaterial} from '@babylonjs/core/Materials/shaderMaterial'
import type {TransformNode} from '@babylonjs/core/Meshes/transformNode'

const sides=[-1,1],gold=0xffbd53,bronze=0xad572b,silk=0xffe6bf,white=0xfffbeb,scarlet=0xdf281e,
 blue=0x115e9a,teal=0x06bdbf,mist=0xa7fbff,slate=0x343061,night=0x130f32,pink=0xf77898

function fin(g:Geo,base:P,tip:P,w:number,c:number,edge:number){
 const [x,y,z]=base,[a,b,h]=tip
 const mid=vec(.52*x+.48*a,.52*y+.48*b,.52*z+.48*h+w*.44)
 for(const d of sides){
   const wing=vec(.45*x+.55*a-w*d*(b-y),.45*y+.55*b+w*d*(a-x),.45*z+.55*h)
   g.tri(base,mid,wing,c,edge,c);g.tri(mid,tip,wing,edge,edge,c)
 }
}
// The two crests use the cape colour already synchronised with other clients.
export function lotusHelm(g:Geo,solar:boolean){
 if(solar){
   const at=(i:number,r:number)=>vec(r*cos(i*tau/32),.112+r*sin(i*tau/32),-.227)
   g.mode=12
   for(let i=0;i<32;i++){
     g.quad(at(i,.292),at(i,.314),at(i+1,.314),at(i+1,.292),bronze,gold)
     if(i%2===0)g.tri(at(i-.5,.303),at(i,.358),at(i+.5,.303),gold,silk,gold)
   }
   for(const d of sides){
     const root=vec(.128*d,.145,.076),bend=vec(.298*d,.245,.097),tip=vec(.314*d,.449,.047)
     g.rod(root,bend,.046,.039,bronze,8);g.rod(bend,tip,.041,.002,gold,8)
     for(let i=0;i<4;i++)fin(g,[.14*d,.135,.11-i*.043],[d*(.225+.043*i),.327-.059*i,.109-i*.094],.42,scarlet,gold)
     g.rod([0,.126,.184],root,.017,.024,gold)
     g.rod([.154*d,.139,.058],[.168*d,-.104,.026],.005,.014,scarlet,5)
     g.ball(.168*d,-.041,.034,.023,.023,.023,gold)
   }
   g.band(0,.154,0,.169,.164,.042,gold,16)
   g.mode=4;g.ball(0,.204,.169,.053,.077,.034,scarlet,9,6,0,silk)
   g.mode=0
   return
 }
 g.mode=12;g.band(0,.162,0,.167,.174,.031,gold,14,.99)
 for(const d of sides){
   const pt=(x:number,y:number,z:number)=>vec(d*x,y,z)
   for(let j=0;j<5;j++)fin(g,pt(.05+j*.025,.174,.178-j*.03),pt(.14+.057*j,.373-.032*j,.121-.052*j),.28,j%2?blue:teal,gold)
   g.rod(pt(.01,.13,.186),pt(.17,.199,.095),.014,.016,gold)
   g.rod(pt(.172,.168,.044),pt(.189,-.043,.018),.006,.004,gold,5)
   g.ball(...pt(.189,-.043,.018),.018,.046,.017,pink)
 }
 g.rod([0,.108,.188],[0,.284,.154],.009,.05,gold,6)
 g.mode=4;g.ball(0,.18,.204,.031,.051,.023,mist)
 g.mode=0
}
export function scales(g:Geo,d:number,solar:boolean){
 const base=solar?scarlet:blue,light=solar?0xff7631:teal
 for(let j=0;j<4;j++){
   const h=.126-.069*j,r=.167+j*.009
   g.mode=12
   for(let i=0;i<10;i++){
     const p=(n:number,v:number)=>{const a=n*PI/10;return vec(d*(.015+.023*j+r*v*sin(a)),h-.146*(v-.6),r*v*cos(a))}
     const tip=p(i+.5,1.31)
     g.quad(p(i,.58),p(i,1),p(i+1,1),p(i+1,.58),night,j%2?base:light)
     g.tri(p(i,1),p(i+1,1),tip,j%2?light:base,solar?bronze:slate,gold)
     g.rod(p(i,1),tip,.006,.003,gold,4,false)
     g.rod(p(i+1,1),tip,.006,.003,gold,4,false)
   }
 }
 for(let i=0;i<5;i++){
   const z=.128-.064*i
   fin(g,[d*.07,.038,z],[d*(.326-.026*i),.207-.019*i,z-.136],.31,base,gold)
 }
 g.mode=4;g.ball(d*.164,.023,.163,.032,.029,.03,solar?gold:mist)
 g.mode=0
}
export function riverWeapon(g:Geo,bell:boolean,gem:number){
 g.mode=12
 g.tube(0,-.52,0,.028,.042,1.24,night,10,1,0,scarlet)
 for(const y of [-.54,-.411,-.15,.135,.536,.585,.671])g.tube(0,y,0,.048,.052,.03,gold,9)
 if(bell){
   for(const [y,r,s,h,c] of [[.556,.296,.25,.081,gold],[.637,.25,.181,.121,bronze],[.758,.181,.145,.215,blue],[.973,.145,.066,.081,gold]]){
     g.tube(0,y,0,r,s,h,c,16,1,0,c===blue?teal:silk)
   }
   for(let j=0;j<10;j++){
     const a=j*PI/5,u=sin(a),v=cos(a)
     g.rod([.258*u,.609,.258*v],[.15*u,.954,.15*v],.018,.009,gold,5)
     g.mode=4;g.ball(.208*u,.743,.208*v,.023,.038,.023,gem,6,4);g.mode=12
   }
   g.ball(0,1.078,0,.077,.073,.071,gold)
 }else{
   g.tube(0,.608,0,.096,.124,.23,blue,11,1,0,teal)
   g.tube(0,.806,0,.13,.134,.05,gold,11)
   for(let i=0;i<20;i++){
     const a=i*2.39,x=.117*cos(a),z=.117*sin(a)
     g.rod([x*.78,.84,z*.78],[x,.986,z],.024,.037,i%2?white:silk,5,false)
     g.rod([x,.986,z],[.09,1.34+.017*sin(a),.018],.039,.004,i%3?slate:blue,5,false)
   }
   g.mode=4;g.ball(.09,1.394,.018,.036,.053,.036,gem)
 }
 g.mode=4;g.ball(0,-.558,0,.053,.073,.053,gem)
 g.mode=0
}
export function riverCreature(g:Geo,k:number,s:Scene,mat:ShaderMaterial,root:TransformNode,parts:TransformNode[]){
 function limb(name:string,x:number,y:number,z:number){
   const m=g.make(name,s,mat)
   m.parent=root;m.position.set(x,y,z);parts.push(m);g.mode=0
 }
 const dragon=k===113,lion=k===112
 if(dragon||lion){
   const hide=dragon?teal:0x427fad
   // Brow, lower jaw, nostrils, whiskers and two branching horns rotate with the skull.
   g.ball(0,.016,.027,.483,.461,.483,blue,17,10,0,hide)
   g.ball(0,-.164,.402,.349,.202,.481,hide,14,7,0,silk)
   g.ball(0,-.311,.511,.256,.078,.316,0x690f31,12,6)
   g.ball(0,-.382,.458,.281,.067,.335,silk,12,6)
   g.ball(0,-.117,.814,.249,.126,.116,night,11,6)
   for(const d of sides){
     const pt=(x:number,y:number,z:number)=>vec(x*d,y,z)
     g.ball(...pt(.119,-.081,.911),.066,.045,.02,blue)
     g.ball(...pt(.267,.043,.384),.156,.116,.099,night,12,6)
     g.mode=4;g.ball(...pt(.266,.055,.434),.098,.073,.064,0xff8421,11,6,0,silk)
     g.mode=0;g.ball(...pt(.269,.055,.492),.019,.063,.017,night)
     g.rod(pt(.091,.118,.472),pt(.537,.292,.17),.062,.116,gold,8)
     g.rod(pt(.537,.292,.17),pt(.834,.39,-.224),.116,.01,silk,7)
     for(let i=0;i<3;i++)g.rod(pt(.242,-.224,.617-i*.091),pt(.231,-.41+.034*i,.68-i*.1),.048,.001,white,6)
     if(dragon){
       g.mode=12
       g.rod(pt(.292,.276,0),pt(.51,.682,-.31),.137,.079,gold)
       g.rod(pt(.51,.682,-.31),pt(.661,1.27,-.472),.081,.003,silk)
       g.rod(pt(.501,.655,-.27),pt(.816,.989,-.19),.061,.003,gold)
       g.rod(pt(.558,.801,-.35),pt(.911,.998,-.641),.043,.005,gold)
       const whisker=(t:number)=>pt(.176+1.23*t,.29*sin(t*5.91)-.179,.798-.887*t)
       for(let j=0;j<17;j++)g.rod(whisker(j/17),whisker((j+1)/17),.026-j*.0012,.025-j*.0012,silk,5,false)
     }
     for(let i=0;i<12;i++){
       const a=i*.361
       fin(g,pt(.27,.34*cos(a),.145),pt(.638+.149*sin(a),.682*cos(a),-.46+.22*cos(a*3)),.27,i%2?blue:hide,i%3?gold:silk)
     }
   }
   g.mode=4;g.ball(0,.32,.412,.092,.146,.081,mist)
   limb('Маска',0,dragon?2.16:1.034,dragon?.76:.629)
   if(dragon){
     const line=(t:number)=>vec(.927*sin(t*9.24)*sin(2.89*t),2.21-1.82*t+.386*sin(t*6.28),.65-3.1*t+.6*sin(8*t))
     const radius=(t:number)=>.072+.382*(1-t*t)
     for(let j=0;j<38;j++){
       const t=j/38,u=(j+1)/38,a=line(t),b=line(u),r=radius(t)
       g.rod(a,b,r,radius(u),j%3?blue:teal,13,false)
       g.ball(...a,r,r*.942,r,j%2?blue:teal,12,6,0,teal)
       if(j%2===0)g.rod(a,[a[0],a[1]+1.72*r,a[2]-r*.84],r*.34,.006,gold,6)
       for(const d of sides){
         const x=a[0]+d*r*.82
         fin(g,[x,a[1]+.184*r,a[2]],[x+.418*d*r,a[1]-.37*r,a[2]-.387*r],.51,blue,mist)
       }
     }
     for(const d of sides){
       g.rod([d*.21,1.66,.301],[d*.722,1.24,.178],.184,.121,teal)
       g.rod([d*.722,1.24,.178],[d*.8,1.159,.641],.121,.092,blue)
       for(let j=0;j<3;j++)g.rod([d*.8,1.159,.641],[d*(.69+.117*j),1.009,.858],.061,.009,gold)
     }
     g.mode=4;g.ball(0,1.12,1.01,.196,.196,.196,0x55fffc,15,8,0,white)
   }else{
     for(const d of sides)for(const f of sides){
       g.tube(d*.31,.106,f*.458,.123,.196,.701,slate,8)
       g.ball(d*.31,.104,f*.458+.079,.198,.132,.276,blue,10,5,0,gold)
       g.band(d*.31,.197,f*.458,.154,.152,.092,gold)
     }
     g.ball(0,.782,0,.521,.431,.829,blue,11,7,0,teal)
     g.rod([0,.91,-.498],[.317,1.434,-.875],.091,.066,blue)
     g.ball(.317,1.434,-.875,.171,.171,.171,gold)
   }
 }else if(k===110){
   for(const d of sides){
     g.tube(0,-.607,0,.196,.157,.764,slate,10)
     g.ball(0,-.632,.13,.263,.281,.261,gold)
     for(let j=0;j<4;j++)g.band(0,-.423+j*.121,0,.247,.211,.125,j%2?gold:blue)
     limb('Каменная рука',d*.642,1.56,0)
   }
   g.tube(0,0,0,.813,.561,.719,night,12)
   for(let i=0;i<6;i++)g.tube(0,.564+.177*i,0,.623,.549,.178,i%2?blue:teal,12)
   g.ball(0,1.854,0,.416,.448,.419,gold)
   g.tube(0,2.1,0,.966,.047,.542,slate,14)
   g.mode=4;g.box(0,1.931,.407,.519,.083,.061,mist)
 }else if(k===111){
   g.mode=4;g.ball(0,0,0,.51,.628,.51,0xff3890,14,8,0,silk)
   g.mode=12
   for(let j=0;j<10;j++){
     const a=tau*j/10
     const p=(r:number,y:number)=>vec(r*cos(a),y,r*sin(a))
     for(const d of sides)g.rod(p(.52,0),p(.316,.51*d),.016,.031,gold,6)
     g.rod(p(.27,-.46),p(.46,-.91+.14*sin(3*a)),.047,.01,pink)
   }
   g.tube(0,.492,0,.516,.051,.416,slate)
   g.tube(0,-.62,0,.342,.36,.176,gold)
 }else{
   const koi=k===108,c=koi?scarlet:teal
   for(const d of sides){
     for(let i=0;i<9;i++){
       const t=i*.125
       fin(g,[0,0,.245-.37*t],[d*(koi?.512:1.04)*(.582+.35*sin(t*PI)),.114+.143*sin(t*3),.279-.959*t],.32,c,i%2?white:gold)
     }
     limb(koi?'Плавник':'Крыло',d*.164,0,0)
   }
   g.ball(0,0,0,.317,.353,.676,c,14,8,0,silk)
   g.ball(0,.065,.406,.281,.277,.317,c,11,7)
   if(!koi)g.rod([0,0,.6],[0,-.05,1.211],.111,.005,gold)
   for(const d of sides){
     g.ball(d*.201,.108,.606,.077,.089,.057,night)
     g.mode=4;g.ball(d*.21,.122,.646,.028,.034,.031,silk);g.mode=0
     for(let i=0;i<6;i++)g.tri([0,.135,-.534],[d*.062*i,.157,-1.16+i*.06],[d*.067*(i+1),-.258,-1.135+.07*i],c,white,c)
   }
 }
 g.mode=0
}
