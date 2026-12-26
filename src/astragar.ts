import {Geo,tau,PI,sin,cos,vec,type P,blend,tone} from './geo'
import type {Scene} from '@babylonjs/core/scene'
import type {ShaderMaterial} from '@babylonjs/core/Materials/shaderMaterial'
import type {TransformNode} from '@babylonjs/core/Meshes/transformNode'
const sides=[-1,1]
const steel=0x323346,black=0x161323,slate=0x575671,russet=0x7d231a,red=0xc72d17
const ivory=0xffefcf,bronze=0xad5424,gold=0xfac25f,flame=0xff7331,sun=0xffcd6c,blue=0x59dfff

// Tapered ridged vanes for the visor, scales and blades.
function vane(g:Geo,a:P,b:P,w:number,base:number,c:number,edge=gold){
 const x=b[0]-a[0],y=b[1]-a[1],l=Math.hypot(x,y)||1
 const at=(t:number,d:number,h=0)=>vec(a[0]+x*t+w*d*y/l,a[1]+y*t-w*d*x/l,a[2]+(b[2]-a[2])*t+w*h)
 const mid=at(.411,0,.68)
 for(const d of sides){
   const f=at(.237,d),k=at(.554,d*.783)
   g.tri(a,f,mid,base,base,c);g.tri(f,k,mid,base,edge,c);g.tri(k,b,mid,c,edge,c)
   g.rod(k,b,.071*w,.031*w,edge,4,false)
 }
}
export function falconCrown(g:Geo,jewel:number){
 g.mode=12
 for(const d of sides){
   const pt=(x:number,y:number,z:number)=>vec(d*x,y,z)
   for(let j=0;j<9;j++){
     const a=j*.228
     const f=pt(.131*sin(a),.18+.029*sin(a*2),.148*cos(a))
     const t=pt(.146*sin(a),.326+.016*cos(a*3),.084*cos(a)-.041)
     vane(g,f,t,.037,black,steel,j%3===0?gold:slate)
     g.rod(f,pt(.132*sin(a+.24),.186+.029*sin((a+.24)*2),.149*cos(a+.24)),.011,.012,gold,6)
   }
   for(let j=0;j<5;j++){
     vane(g,pt(.102,.161-.016*j,.079-.007*j),pt(.177+.021*j,.462-.066*j,-.124-.017*j),.031,bronze,j%2?jewel:gold,ivory)
   }
   vane(g,pt(.124,.163,.068),pt(.093,.029,.094),.031,steel,black)
   g.rod(pt(.124,.154,.068),pt(.084,.159,.124),.017,.009,gold,7)
   g.ball(...pt(.116,.144,.091),.016,.016,.014,jewel,8,5)
 }
 vane(g,[0,.15,.142],[0,.409,.069],.046,bronze,gold)
 g.mode=4;g.ball(0,.224,.151,.02,.039,.018,jewel,9,6)
}
export function falconArmor(g:Geo,d:number,c:number){
 const p=(x:number,y:number,z:number)=>vec(x*d,y,z)
 g.mode=12
 for(let j=0;j<3;j++){
   const h=-.089+j*.079,r=.135+j*.016
   g.ball(.048*d,h,0,r,.088,r*1.04,j%2?black:steel,14,7,0,slate)
   g.band(.048*d,h-.039,0,r*.95,r,.013,gold,16,1.08)
   for(let i=0;i<6;i++)g.ball(...p(.042+r*.9*sin(i*.36),h-.022,r*.99*cos(i*.36)),.011,.011,.011,ivory,5,4)
 }
 for(let j=0;j<5;j++){
   const u=j/4
   vane(g,p(.05,.074-.041*j,.149-.026*u),p(.316-u*.092,.211-.083*j,-.059),.044,black,j%2?bronze:steel)
   vane(g,p(.075,.119,.1-.049*j),p(.239,.26-.023*j,-.12-.022*j),.035,steel,slate,j%2?gold:c)
 }
 g.ball(...p(.066,.043,.154),.047,.063,.029,gold,10,7)
 g.mode=4;g.ball(...p(.066,.045,.179),.028,.04,.019,c,9,6)
}
export function falconWeapon(g:Geo,bow:boolean,c:number){
 g.mode=12
 if(bow){
   for(const d of sides){
     const u=(t:number,z=0)=>vec(.268*sin(t*4.52)-.082*sin(t*PI),d*(.08+t*1.024),z)
     for(let j=0;j<18;j++){
       const t=j/18,v=t+1/18
       g.rod(u(t),u(v),.057-.033*t,.057-.033*v,j%3?steel:gold,8,false)
       g.rod(u(t,.051-.026*t),u(v,.051-.026*v),.009,.008,ivory,5,false)
       if(j<11&&j%2===0)vane(g,u(t),[u(t)[0]+.087+.138*t,u(t)[1]+.164*d,.02],.041,bronze,c)
     }
     g.rod(u(1),[u(1)[0],0,0],.004,.003,ivory,4,false)
     g.rod([0,0,0],u(0),.044,.051,bronze,8)
     g.ball(...u(.41,.049),.038,.052,.022,blue,8,6)
   }
 }else{
   g.rod([0,-.719,0],[0,1.031,0],.031,.034,black,10)
   for(let j=0;j<25;j++)g.tube(0,-.658+.066*j,0,.038,.034,j%4?.012:.031,j%4?bronze:gold,8)
   vane(g,[0,-.61,0],[0,-.957,0],.057,steel,ivory)
   for(const d of sides){
     vane(g,[0,.845,0],[.197*d,1.321,-.046],.067,black,bronze)
     vane(g,[.042*d,.918,.042],[.145*d,1.287,.014],.037,russet,flame)
     for(let j=0;j<4;j++)vane(g,[.018*d,.837+.056*j,.004],[d*(.19+j*.023),.748+.109*j,0],.031,steel,slate)
   }
   for(const f of sides)vane(g,[0,.942,.01*f],[0,1.726,0],.118,black,steel,ivory)
   g.rod([0,1.051,.071],[0,1.674,.01],.022,.001,gold,6)
   g.ball(0,1,.042,.083,.101,.057,bronze,9,6)
   g.mode=4;g.ball(0,1,.095,.044,.061,.029,c,9,6)
 }
}
export function cinderPlume(g:Geo){
 g.mode=4
 for(let i=0;i<7;i++){
   const a=tau*i/7,u=sin(a),v=cos(a)
   const p=(t:number,s=0)=>vec(u*(.107+.21*t*t)+s*v,.76+.64*t,v*(.107+.21*t*t)-s*u)
   for(let j=0;j<6;j++){
     const t=j/6
     for(const d of sides)g.tri(p(t),p(t+.075,.048*d*(1-t)),p(t+.218),flame,red,sun)
   }
   g.ball(...p(1),.012,.025,.012,ivory,6,4)
 }
}

function dragonWing(g:Geo,d:number,big:boolean){
 const at=(u:number,v:number,h=0)=>{
   const s=Math.sin(PI*u)
   const race=Math.abs(sin(5*u*PI))
   const rise=1.73*s+.31*sin(2*PI*u)
   const span=(1-u)**.4*(2.45+.911*s-.42*race)
   return vec(d*(4.17*u+.08*v),rise-.63*u-.86*v+.211*sin(PI*v)*s+h,1.02*s-.819*u-span*v)
 }
 g.mode=0
 const n=big?40:20
 for(let i=0;i<n;i++){
   const l=i/n,r=(i+1)/n
   for(let j=0;j<6;j++){
     const u=j/6,v=(j+1)/6
     const k=sin(l*5*PI)**2
     g.quad(at(l,u),at(r,u),at(r,v),at(l,v),blend(plumage,red,.75*k*u),blend(russet,flame,k*v*v))
   }
   g.mode=12;g.rod(at(l,0),at(r,0),.141-.093*l,.141-.093*r,i%5?steel:bronze,7,false)
   if(i%(n/5)===0){
     g.rod(at(l,0),at(l,0,.372),.121,.012,ivory,6)
     for(let j=0;j<6;j++)g.rod(at(l,j/6),at(l,(j+1)/6),.084-j*.011,.073-j*.011,black,6,false)
   }
   g.mode=4;g.rod(at(l,1),at(r,1),.018,.014,i%3?red:flame,4,false)
   g.mode=0
 }
}
const plumage=0x411727
function drakeHead(g:Geo){
 g.mode=0
 g.ball(0,.063,.264,.454,.384,.626,black,17,11,.026,slate)
 g.ball(0,-.108,.788,.321,.192,.511,plumage,13,9,.033,steel)
 g.ball(0,-.326,.736,.261,.079,.498,black,13,7,.01,bronze)
 for(const d of sides){
   const p=(x:number,y:number,z:number)=>vec(d*x,y,z)
   g.mode=12
   for(let i=0;i<3;i++){
     const a=p(.258+.081*i,.241-.137*i,.117)
     const b=p(.564+.091*i,.677-.206*i,-.37)
     g.rod(a,b,.161-.024*i,.084-.016*i,i%2?bronze:steel,9)
     g.rod(b,p(.748+.126*i,1.088-.351*i,-.94),.086-.016*i,.004,i?gold:ivory,8)
   }
   for(let j=0;j<6;j++)vane(g,p(.23,.146-.058*j,.501),p(.59+.132*cos(j*.83),.249-.129*j,.046),.091,black,slate)
   g.rod(p(.152,.082,.784),p(.478,.302,.317),.082,.141,bronze,8)
   g.mode=4;g.ball(...p(.31,.07,.622),.111,.064,.109,sun,9,6)
   g.mode=0;g.ball(...p(.322,.077,.71),.014,.061,.026,black,7,5)
   g.ball(...p(.123,-.058,1.237),.049,.059,.046,black,7,4)
   for(let j=0;j<8;j++){
     const z=.683+.073*j
     g.rod(p(.196-.009*j,-.198,z),p(.224-.01*j,-.34-.036*cos(j),z+.04),.048,.002,ivory,7)
   }
 }
 g.mode=12
 for(let i=0;i<5;i++)vane(g,[0,.094+.036*i,.878-.165*i],[0,.266+i*.115,.586-.184*i],.162-.015*i,steel,black,gold)
 g.mode=4;g.ball(0,-.255,.717,.194,.08,.465,flame,12,7,0,red)
}
export function wingCreature(g:Geo,k:number,s:Scene,mat:ShaderMaterial,root:TransformNode,parts:TransformNode[]){
 function limb(name:string,x:number,y:number,z:number){
   const mesh=g.make(name,s,mat)
   mesh.parent=root;mesh.position.set(x,y,z);parts.push(mesh);g.mode=0
 }
 if(k===161||k===157){
   const big=k===161
   for(const d of sides){dragonWing(g,d,big);limb('Крыло',.434*d,.21,0)}
   drakeHead(g);limb('Голова',0,.266,1.12)
   for(let j=0;j<14;j++){
     const p=(i:number)=>vec(.23*sin(i*.44),-.29*sin(i*.38),-.21*i)
     g.rod(p(j),p(j+1),.316-.021*j,.295-.021*j,j%3?steel:bronze,9,false)
     g.rod(p(j),[p(j)[0],p(j)[1]+.574-.031*j,p(j)[2]-.26],.107,.007,j%2?slate:flame,6)
   }
   limb('Хвост',0,-.13,-.94)
   for(const d of sides){
     g.rod([0,0,0],[d*.25,-.444,.301],.207,.136,steel,8)
     g.rod([d*.25,-.444,.301],[d*.26,-.732,.16],.133,.073,bronze,8)
     for(let j=-1;j<2;j++)g.rod([d*.26,-.732,.16],[d*.26+.127*j,-.867,.469],.068,.007,ivory,6)
     limb('Когти',d*.34,-.16,-.531)
   }
   g.ball(0,0,0,.643,.554,1.17,black,15,12,.02,steel)
   g.rod([0,0,.48],[0,.28,1.49],.586,.286,slate,12)
   for(let j=0;j<10;j++){
     const a=(j-5)*.177
     g.mode=12
     for(const d of sides)vane(g,[.28*d,.42,a],[.645*d,-.166,a-.23],.101,black,j%2?bronze:slate)
     g.rod([0,.31,a],[0,.89-.029*j,a-.325],.135,.002,j%3?steel:gold,6)
     g.rod([-.226,-.463,a],[.226,-.463,a],.087,.086,j%2?bronze:russet,7,false)
   }
 }else if(k===156||k===158){
   const pig=k===158
   for(const d of sides)for(const z of [-1,1]){
     g.rod([0,0,0],[0,-.328,.137*z],.139,.093,plumage,7)
     g.rod([0,-.328,.137*z],[0,-.609,0],.098,.079,black,7)
     g.ball(0,-.632,.025,.096,.073,.136,steel,7,5)
     limb('Лапа',d*.19,.68,z*.374)
   }
   g.ball(0,.77,0,.362,pig?.46:.341,.792,black,12,8,.029,pig?red:slate)
   g.ball(0,.951,.589,.298,.324,.371,steel,11,8)
   for(const d of sides){
     g.mode=12
     g.rod([.11*d,1.11,.621],[d*.297,1.482,.469],.159,.006,black,7)
     g.rod([.167*d,.764,.811],[.289*d,pig?1.347:.611,1.095],pig?.093:.042,.003,ivory,9)
     for(let j=0;j<7;j++)vane(g,[.109*d,1,.5-j*.164],[.41*d,.81,.389-j*.164],.121,steel,pig?bronze:slate)
     g.mode=4;g.ball(.155*d,1.009,.889,.054,.032,.06,flame,7,4)
   }
   g.mode=0;g.ball(0,.849,.941,.156,.124,pig?.169:.239,black,9,7)
   for(let j=0;j<9;j++)g.rod([0,1,.5-j*.13],[0,1.476-.028*j,.21-j*.13],.116,.007,pig?bronze:black,7)
 }else{
   for(const d of sides){
     if(k===159){
       for(let j=0;j<13;j++)vane(g,[0,0,0],[d*(1.71-.081*j),.661-.143*j,-.1*j],.134,black,j%2?red:slate)
     }else{
       g.rod([0,0,0],[d*.201,-.524,.3],.134,.099,steel,8)
       g.mode=12;g.rod([.201*d,-.792,.324],[d*.241,.588,.384],.053,.044,bronze,7)
       vane(g,[d*.241,.21,.384],[d*.349,1.145,.476],.148,steel,ivory)
     }
     limb('Страж',.29*d,1.328,0)
   }
   g.tube(0,.11,0,.477,.212,.75,black,10,1,0,red)
   g.mode=12;g.tube(0,.77,0,.21,.389,.681,black,10,.73,0,slate)
   g.ball(0,1.63,0,.217,.254,.223,steel,10,7)
   falconCrownAt(g)
 }
}
function falconCrownAt(g:Geo){
 for(const d of sides){
   g.mode=12;vane(g,[.09*d,1.643,.173],[d*.272,2.214,-.067],.132,steel,bronze)
   g.mode=4;g.rod([.03*d,1.647,.217],[.162*d,1.688,.156],.025,.023,flame,6)
 }
}
