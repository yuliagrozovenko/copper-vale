import {Geo,tau,PI,sin,cos,vec,blend,type P} from './geo'
import type {Scene} from '@babylonjs/core/scene'
import type {ShaderMaterial} from '@babylonjs/core/Materials/shaderMaterial'
import type {TransformNode} from '@babylonjs/core/Meshes/transformNode'

const signs=[-1,1]
const navy=0x1d1b32,indigo=0x423764,mauve=0x906294,white=0xfff0ea,gold=0xffcd74,bronze=0xad572a
const cherry=0xb3224a,pink=0xff8da4,hot=0xff6a86,cyan=0x72eeff

function blossom(g:Geo,x:number,y:number,z:number,r:number,c:number){
 for(let i=0;i<5;i++){
   const a=tau*i/5
   const at=(u:number,v:number,h=0)=>vec(x+r*(u*cos(a)-v*sin(a)),y+r*(u*sin(a)+v*cos(a)),z+r*h)
   g.quad(at(.03,0),at(.73,-.386,.27),at(1,0,.39),at(.73,.386,.27),c,white)
 }
 g.ball(x,y,z+.23*r,.24*r,.24*r,.26*r,gold,6,3)
}
export function kabuto(g:Geo,c:number){
 g.mode=12
 for(const d of signs){
   const f=(t:number,u:number)=>vec(d*(.031+.246*sin(t*1.22)+u*(1-t)),.185+.045*t+.219*t*t,.164-.131*t*t)
   for(let i=0;i<9;i++){
     const a=i/9,b=(i+1)/9
     g.quad(f(a,-.045),f(a,.045),f(b,.045),f(b,-.045),bronze,gold)
     g.rod(f(a,.05),f(b,.05),.012,.011,gold,6,false)
     g.rod(f(a,-.05),f(b,-.05),.011,.008,white,5,false)
   }
   for(let i=0;i<4;i++){
     const y=.161-i*.037
     g.tube(.131*d,y,-.021,.067,.057,.044,i%2?cherry:navy,9,1.66,0,indigo)
     g.tube(.131*d,y,-.021,.068,.064,.006,gold,9,1.66)
   }
   for(let j=0;j<3;j++){
     const u=(.139+.012*j)*d
     g.rod([u,.15,.082],[u,.018-.018*j,.064],.002,.003,gold,5)
     g.ball(u,.014-.018*j,.064,.008,.021,.008,j%2?c:pink,6,3)
   }
   blossom(g,.135*d,.169,.087,.046,cherry)
 }
 blossom(g,0,.217,.177,.052,pink)
 g.mode=4;g.ball(0,.222,.193,.009,.018,.009,c,8,4)
 g.mode=0
}
export function lamellar(g:Geo,d:number,c:number){
 g.mode=12
 g.ball(.029*d,.037,.006,.165,.099,.149,navy,12,6,0,mauve)
 for(let i=0;i<5;i++){
   const y=.076-.063*i,x=d*(.048+.025*i)
   g.tube(x,y,0,.159,.119,.052,i%2?navy:cherry,10,1.07,0,indigo)
   g.tube(x,y-.009,0,.162,.161,.014,bronze,10,1.07,0,gold)
   for(let j=0;j<5;j++){
     const a=.43*(j-2)
     g.ball(x+d*.148*sin(a),y+.025,.16*cos(a),.011,.016,.011,j%2?pink:gold,5,3)
   }
 }
 blossom(g,.098*d,.069,.17,.052,c)
 g.mode=0
}
export function springWeapon(g:Geo,bow:boolean,c:number){
 g.mode=12
 if(bow){
   // Asymmetric limbs and reinforced tips of a long yumi.
   const curve=(u:number)=>vec(.061*sin(PI*u),u*(u>0?1.32:.91),-.47*u*u+.177*u**6)
   for(let i=-16;i<16;i++){
     const t=i/16,a=curve(t),b=curve(t+1/16)
     g.rod(a,b,.033,.031,Math.abs(i)%4?cherry:gold,7,false)
     g.rod([a[0],a[1],a[2]+.025],[b[0],b[1],b[2]+.025],.013,.011,i%3?bronze:white,5,false)
     if(Math.abs(i)%6===2)blossom(g,a[0]+.026,a[1],a[2],.067,pink)
   }
   g.mode=4;g.rod(curve(-1),curve(1),.005,.005,c,4)
   for(const d of signs){
     const a=curve(d)
     g.rod(a,[a[0],a[1]+.117*d,a[2]+.1],.049,.001,c,6)
   }
 }else{
   g.tube(0,-.806,0,.026,.023,1.585,navy,9)
   for(let i=0;i<15;i++)g.band(0,-.755+i*.105,0,.027,.027,.021,i%4?cherry:gold)
   g.rod([0,-.806,0],[0,-.977,0],.047,.001,gold,7)
   g.tube(0,.64,0,.049,.043,.15,bronze,9)
   g.tube(0,.759,0,.112,.111,.032,gold,10)
   const blade=(u:number,d:number,h=0)=>vec(-.25*u*u+d*(.066+.057*sin(PI*u))*(1-u**6),.785+.798*u,h)
   for(let i=0;i<13;i++){
     const a=i/13,b=(i+1)/13
     for(const d of signs)for(const side of signs){
       g.quad(blade(a,d),blade(a,0,.032*side),blade(b,0,.032*side),blade(b,d),d<0?white:indigo,d<0?0xb7d9ff:mauve)
     }
     g.mode=4;g.rod(blade(a,0,.032),blade(b,0,.032),.007,.005,c,4,false)
     g.mode=12;g.rod(blade(a,1),blade(b,1),.009,.006,gold,5,false)
   }
   for(const d of signs){
     g.rod([d*.077,.727,0],[d*.167,.361,-.112],.039,.014,cherry,5)
     blossom(g,.093*d,.731,.059,.067,pink)
   }
 }
 g.mode=0
}
export function blossomGlow(g:Geo){
 g.mode=4
 for(let i=0;i<11;i++){
   const a=2.39*i
   blossom(g,.191*sin(a),.077*i,.191*cos(a),.037+.018*cos(i),hot)
 }
 g.mode=0
}

function tail(g:Geo,i:number,count:number){
 const a=count===1?.44:(i-4)*.367,big=count>1
 const at=(u:number,t:number)=>{
   const h=u*(big?2.45:1.04),w=(big?.339:.192)*(.39+.61*sin(u*PI))*(1-u**9)
   const bend=.16*sin(u*PI*2+i*.69)*u
   return vec(h*sin(a)+cos(a)*(w*cos(t)+bend),h*cos(a)+.21*u+sin(a)*(w*cos(t)+bend)*-1,-1.23*u+.16*sin(2*PI*u)+w*sin(t))
 }
 for(let j=0;j<12;j++){
   const u=j/12,v=(j+1)/12
   for(let k=0;k<8;k++){
     const b=k*PI/4,h=b+PI/4
     g.mode=j>=10?4:0
     const c=j<7?blend(big?mauve:cherry,big?white:0xff9745,j/6):j===7?gold:j<10?hot:white
     g.quad(at(u,b),at(u,h),at(v,h),at(v,b),c,blend(c,white,.28))
     if(j>2&&j<9&&k%2)g.tri(at(u,b),at(v,h),at(v+.087,b+.44),c,c,white)
   }
 }
 g.mode=0
}
export function forestEnemy(g:Geo,k:number,s:Scene,mat:ShaderMaterial,root:TransformNode,parts:TransformNode[]){
 function limb(name:string,x:number,y:number,z:number){
   const m=g.make(name,s,mat)
   m.parent=root;m.position.set(x,y,z);parts.push(m)
 }
 if(k===168||k===173){
   const big=k===173,fur=big?white:0xe75d29,shadow=big?0x947da8:0x9b2b21
   for(const v of signs)for(const d of signs){
     const knee=vec(0,-.392,v<0?-.123:.037)
     g.ball(0,-.127,.021,.143,.27,.189,shadow,8,6,0,fur)
     g.rod([0,0,.06],knee,.143,.066,fur,8)
     g.rod(knee,[0,-.694,.09],.081,.054,navy,7)
     g.mode=12;g.tube(0,-.51,0,.092,.093,.056,gold,8)
     g.mode=0;g.ball(0,-.705,.151,.093,.072,.16,navy,8,4,0,shadow)
     for(let j=-1;j<2;j++)g.rod([.043*j,-.723,.248],[.05*j,-.749,.324],.024,.001,white,5)
     limb('Лапа лисы',d*.182,.768,v*.446)
   }
   for(let i=0;i<(big?9:1);i++){
     tail(g,i,big?9:1);limb('Хвост Хосико',0,.812,-.522)
   }
   g.ball(0,.81,-.036,.333,.359,.792,shadow,14,9,0,fur)
   g.ball(0,.861,.396,.384,.449,.378,shadow,13,9,0,white)
   g.ball(0,1.218,.591,.352,.337,.362,shadow,14,9,0,fur)
   g.ball(0,1.119,.854,.164,.133,.261,white,12,7,0,fur)
   g.ball(0,1.173,1.083,.076,.054,.064,navy,8,5)
   for(const d of signs){
     const p=(x:number,y:number,z:number)=>vec(x*d,y,z)
     g.tri(p(.062,1.412,.76),p(.404,1.926,.464),p(.335,1.241,.648),white,fur,shadow)
     g.tri(p(.062,1.412,.76),p(.404,1.926,.464),p(.161,1.359,.335),fur,fur,shadow)
     g.tri(p(.335,1.241,.648),p(.404,1.926,.464),p(.161,1.359,.335),fur,fur,shadow)
     g.tri(p(.131,1.411,.754),p(.379,1.831,.524),p(.289,1.319,.716),cherry,pink,navy)
     for(let i=0;i<7;i++){
       const t=i/6
       g.tri(p(.164,1.29-.58*t,.846-.11*t),p(.235,1.13-.51*t,.76-.17*t),p(.529-.1*t,1.35-.89*t,.577-.24*t),fur,shadow,white)
     }
     g.tri(p(.038,1.255,.963),p(.304,1.362,.843),p(.172,1.191,.936),navy)
     g.mode=4;g.rod(p(.086,1.244,.969),p(.26,1.309,.896),.024,.005,cyan,6)
     g.mode=0
     for(let i=0;i<3;i++)g.rod(p(.1+i*.047,1.197-i*.022,.963-i*.021),p(.273+i*.024,1.248-i*.036,.881-i*.022),.013,.006,cherry,5)
     if(big){
       g.mode=12;g.rod(p(0,1.396,.946),p(.299,1.52,.724),.034,.024,gold,7)
       g.rod(p(.31,1.528,.761),p(.41,1.051,.789),.015,.009,bronze,5)
       blossom(g,.413*d,1.051,.794,.076,pink)
       g.mode=0
     }
   }
   if(big){
     g.mode=12;g.tube(0,.962,.419,.44,.416,.086,bronze,14,1,0,gold)
     g.mode=4;g.ball(0,1.433,.906,.051,.097,.031,cyan,8,6)
     blossom(g,0,.918,.825,.146,hot)
   }
 }else if(k===169||k===171){
   for(const d of signs){
     g.mode=4
     if(k===169){
       for(let j=0;j<17;j++){
         const a=j/17
         const tip=(t:number)=>vec(d*(.52+.71*t+.23*sin(t*tau)),1.37*t-.56,-.39*t)
         g.tri([0,.14,0],tip(a),tip(a+1/17),indigo,j%3?pink:gold,j%4?mauve:white)
         g.rod([0,.14,0],tip(a),.018,.006,navy,4,false)
       }
     }else{
       for(let i=0;i<5;i++)g.rod([0,-.12,.15],[d*(.66-.114*i),.59+.114*i,.041],.118,.001,i%2?cyan:0x5f68ff,6)
     }
     limb('Крыло духа',d*.067,.71,0)
   }
   g.mode=12;g.ball(0,.724,0,.166,.455,.17,navy,9,6,0,mauve)
   g.mode=4;g.ball(0,.823,.151,.134,.218,.14,k===169?gold:cyan,9,6)
   if(k===171)for(let i=0;i<9;i++)g.rod([.168*cos(i),.521,.167*sin(i)],[.33*sin(i),1.41,.23*cos(i)],.113,.001,cyan,7)
 }else{
   const oni=k===170
   for(const d of signs){
     g.mode=12
     for(let i=0;i<4;i++){
       g.tube(0,-.24+.098*i,0,.238,.19,.123,oni?slateStone:cherry,9,1,0,indigo)
       g.tube(0,-.25+.098*i,0,.244,.24,.029,gold,9)
     }
     g.rod([0,-.25,0],[0,-.776,.143],.191,.098,indigo,8)
     g.ball(0,-.77,.163,.157,.16,.177,navy,8,5)
     if(d>0){
       g.rod([0,-.81,-.351],[0,-.69,1.39],.061,.071,gold,8)
       if(oni)g.rod([0,-.75,.79],[0,-.69,1.45],.231,.266,navy,8)
       else g.rod([0,-.69,.537],[0,-.467,1.91],.082,.001,white,7)
     }
     limb('Рука стража',d*.406,1.47,0)
   }
   for(const d of signs){
     g.rod([.18*d,.86,0],[d*.237,.083,.05],.186,.128,navy,8)
     g.ball(.238*d,.098,.103,.179,.113,.227,indigo,8,5)
   }
   for(let i=0;i<7;i++){
     const y=.68+i*.126,r=.32+.084*cos(i*.886)
     g.tube(0,y,0,r,r-.044,.149,oni?slateStone:cherry,10,.89,0,indigo)
     g.tube(0,y,0,r+.011,r,.021,gold,10,.89)
   }
   g.ball(0,1.822,0,.287,.346,.257,navy,10,7,0,indigo)
   for(const d of signs){
     g.rod([.134*d,2,.19],[.397*d,2.52,.161],.119,.001,gold,7)
     g.tri([0,2.046,.283],[d*.259,1.957,.188],[0,1.497,.348],white,hot,white)
     g.mode=4;g.rod([.046*d,1.848,.322],[.216*d,1.924,.267],.033,.014,cyan,6)
     g.mode=12
   }
   if(!oni)g.tube(0,1.974,0,.569,.061,.312,navy,15,1,0,gold)
 }
 g.mode=0
}
const slateStone=0x606684
