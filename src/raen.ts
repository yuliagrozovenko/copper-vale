import {Geo,tau,PI,sin,cos,vec,type P} from './geo'
import type {Scene} from '@babylonjs/core/scene'
import type {ShaderMaterial} from '@babylonjs/core/Materials/shaderMaterial'
import type {TransformNode} from '@babylonjs/core/Meshes/transformNode'
const sides=[-1,1],azure=0x2184a8,jewel=0x76eeff,blue=0x162c59,brass=0xb0602c,gold=0xffbd4e
const silver=0xd9e4ed,ink=0x17132d,ivory=0xffedb5,ruby=0xa92633,flame=0xff9f29

// Taper both facets toward the tip. Their shared ridge catches rim light.
function feather(g:Geo,a:P,b:P,w:number,base:number,c:number){
 const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1
 const at=(u:number,d:number,h=0)=>vec(a[0]+u*dx+d*w*dy/l,a[1]+u*dy-d*w*dx/l,a[2]+u*(b[2]-a[2])+h*w)
 const spine=at(.43,0,.81)
 for(const d of sides){
   const f=at(.32,d*.92),j=at(.69,d*.78)
   g.tri(a,f,spine,base,base,c);g.tri(f,j,spine,base,c,c);g.tri(j,b,spine,c,ivory,c)
 }
 g.tri(at(0,-.078,.4),at(0,.078,.4),at(.91,0,.27),gold,ivory,ivory)
}
function orbit(g:Geo,pt:(a:number)=>P,w:number,c:number,n=20){
 for(let i=0;i<n;i++)g.rod(pt(tau*i/n),pt(tau*(i+1)/n),w,w,c,5,false)
}
export function sunCrown(g:Geo,c:number){
 g.mode=12
 for(const d of sides){
   const p=(u:number,y:number,z:number)=>vec(u*d,y,z)
   for(let j=0;j<6;j++){
     const a=p(.136-.022*j,.178+.005*j,.018+j*.022)
     feather(g,a,p(.233-.034*j,.422-.019*j,-.132+.055*j),.027,brass,ivory)
     g.rod(a,p(.117-.019*j,.146+.01*j,.052+j*.019),.016,.005,gold,5)
   }
   for(let i=0;i<5;i++){
     const at=(j:number)=>p(.032*j,.157+j*.008,.145-.0035*j*j)
     g.rod(at(i),at(i+1),.012,.013,gold,5)
   }
   g.rod(p(.137,.157,.041),p(.128,.067,.053),.019,.009,gold,5)
   g.mode=4;g.ball(.13*d,.061,.053,.013,.028,.012,c,7,4);g.mode=12
 }
 g.rod([0,.148,.144],[0,.243,.141],.032,.004,gold,7)
 g.mode=4;g.ball(0,.17,.162,.015,.029,.012,c,8,4)
}
export function sunArmor(g:Geo,d:number,c:number){
 g.mode=12
 const at=(x:number,y:number,z:number)=>vec(x*d,y,z)
 for(let j=0;j<3;j++){
   const h=-.115+.056*j
   g.ball(.057*d,h,0,.175,.094,.178,j===1?gold:blue,11,6)
   orbit(g,a=>at(.057+.17*sin(a),h-.022,.179*cos(a)),.009,gold,14)
 }
 for(let j=0;j<6;j++){
   const a=at(.057,.039-.012*j,.153-j*.054)
   feather(g,a,at(.216+.019*j,.117+.027*j,-.022-.048*j),.043,brass,j%2?gold:ivory)
 }
 g.mode=4;g.ball(.112*d,.009,.166,.043,.061,.029,c,9,6)
}
export function solarWeapon(g:Geo,atlas:boolean,c:number){
 g.mode=12;g.tube(0,-.32,0,.031,.026,1.01,blue,9)
 for(let i=0;i<10;i++)g.tube(0,-.283+i*.096,0,.035,.034,.023,gold,8)
 g.ball(0,-.337,0,.062,.1,.062,brass,9,6,0,ivory)
 if(atlas){
   for(const a of [0,.83,-.83])orbit(g,u=>vec(.407*cos(u),1.01+.407*sin(u)*cos(a),.407*sin(u)*sin(a)),.018,gold,24)
   orbit(g,u=>vec(.32*cos(u),1.01+.32*sin(u),0),.012,silver)
   for(let i=0;i<12;i++){
     const u=tau*i/12
     feather(g,[.31*cos(u),1.01+.31*sin(u),0],[.5*cos(u),1.01+.5*sin(u),0],.041,blue,gold)
   }
   g.ball(0,1.01,0,.15,.15,.15,azure,14,9)
   g.mode=4;orbit(g,u=>vec(.191*cos(u),1.01+.083*sin(u),.191*sin(u)),.011,c)
   for(let i=0;i<5;i++)g.ball(.254*cos(2*i),1.01+.253*sin(2*i),.086,.034,.034,.034,c,6,4)
 }else{
   g.tube(0,.537,0,.087,.161,.55,brass,10,1,0,ivory)
   for(let i=0;i<8;i++){
     const a=i*tau/8
     const at=(r:number,h:number,b=0)=>vec(r*cos(a)+b*sin(a),h,r*sin(a)-b*cos(a))
     for(const d of sides){
       const u=at(.116,.73,d*.077),v=at(.152,1.07,d*.09)
       g.quad(u,v,at(.32,1.22),at(.304,.856),i%2?brass:blue,gold)
       g.tri(u,at(.304,.856),at(.07,.53),gold,ivory,brass)
       g.rod(u,at(.304,.856),.012,.008,ivory,4,false)
     }
     g.mode=4;g.rod(at(.307,.877),at(.321,1.203),.013,.011,c,4,false);g.mode=12
   }
   g.mode=4;g.tube(0,1.01,0,.161,.015,.41,c,7)
 }
}
export function solarRings(g:Geo){
 g.mode=4
 for(const d of sides)orbit(g,a=>vec(.41*cos(a),.91+.133*d*sin(a),.41*sin(a)),.009,d>0?flame:ivory,24)
 for(let j=0;j<7;j++)g.ball(.43*cos(3*j),.85+.17*sin(3*j),.43*sin(3*j),.024,.047,.024,ivory,6,4)
}
export function solarCreature(g:Geo,k:number,s:Scene,mat:ShaderMaterial,root:TransformNode,parts:TransformNode[]){
 function limb(name:string,x:number,y:number,z:number){
   const m=g.make(name,s,mat)
   m.parent=root;m.position.set(x,y,z);parts.push(m);g.mode=0
 }
 const griffin=k===149,lion=k===146
 if(griffin||k===145){
   for(const d of sides){
     const u=(x:number,y:number,z:number)=>vec(d*x,y,z)
     const end=u(1.81,1.17,-.41)
     g.mode=12;g.rod([0,0,0],u(.85,.96,-.153),.263,.117,brass,9)
     g.rod(u(.85,.96,-.153),end,.12,.028,gold,8)
     for(let i=0;i<14;i++){
       const t=i/13
       const a=u(.068+1.53*t,.024+1.09*sin(1.36*t),-.26*t)
       const b=u(.47+2.34*t,-.771+2.35*t*t,-.24-.31*t)
       g.mode=0;feather(g,a,b,.141,ink,griffin?(i%2?azure:blue):ruby)
       g.mode=12;feather(g,a,u(.343+1.866*t,-.266+1.595*t,-.078-.261*t),.105,brass,ivory)
       g.mode=4;g.rod([b[0]*.967,b[1]+.014,b[2]+.025],b,.015,.013,flame,4)
     }
     limb('Маховые перья',d*(griffin?.437:.31),griffin?1.57:.27,0)
   }
 }
 if(griffin||lion){
   for(const f of [-1,1])for(const d of sides){
     const a=vec(d*.062,-.527,-.229*f),b=vec(d*.084,-1.013,.047)
     g.mode=0;g.rod([0,0,0],a,.229,.147,brass,9);g.rod(a,b,.154,.118,lion?ruby:blue,8)
     g.mode=12;g.tube(b[0],-.923,.012,.167,.178,.142,gold,9)
     g.ball(b[0],-.998,.116,.208,.136,.261,brass,8,5,0,gold)
     for(const i of [-1,0,1])g.rod([b[0]+.114*i,-1.015,.247],[b[0]+.147*i,-1.106,.446],.061,.012,ivory,6)
     limb('Лапа стража',d*.34,1.14,f*.527)
   }
   g.mode=0;g.ball(0,0,0,.454,.527,.502,griffin?ivory:brass,16,10,0,gold)
   for(const d of sides){
     for(let i=0;i<10;i++){
       const a=i*.247
       feather(g,[d*.17,.062,.207],[d*(.464+.26*sin(a)),.802*cos(a)-.144,-.203],.161,griffin?blue:ruby,gold)
     }
     // Layer the orbital ridge, shadowed socket, iris and pupil.
     g.mode=0;g.ball(.211*d,.121,.42,.134,.081,.063,ink,10,6)
     g.mode=12;g.rod([d*.067,.142,.491],[d*.35,.262,.312],.048,.09,brass,7)
     g.rod([d*.12,.167,.511],[d*.443,.306,.242],.022,.013,gold,6)
     g.rod([d*.28,.327,.16],[d*.432,.644,-.163],.103,.01,gold,7)
     g.mode=4;g.ball(.2*d,.119,.471,.055,.05,.024,flame,9,6)
     g.mode=0;g.ball(.192*d,.12,.493,.027,.039,.013,ink,7,5)
     for(let i=0;i<5;i++){
       const u=i*.051
       feather(g,[d*.263,.104-u,.373],[d*(.509-.031*i),.093-u*2,.253],.058,brass,ivory)
     }
     g.mode=0
     if(lion)g.ball(.169*d,-.089,.407,.174,.149,.161,ivory,9,6)
   }
   g.mode=12
   feather(g,[0,.497,.26],[0,.124,.537],.12,brass,gold)
   g.mode=4;g.ball(0,.353,.437,.048,.082,.038,jewel,9,7);g.mode=12
   if(griffin){
     g.rod([0,.084,.368],[0,-.063,.786],.229,.118,flame,8)
     g.rod([0,-.063,.786],[0,-.307,.707],.121,.003,brass,7)
   }else g.ball(0,.018,.561,.12,.082,.062,ink,8,5)
   limb('Венец солнца',0,griffin?2.08:1.55,.89)
   g.ball(0,1.19,0,.537,.596,.943,griffin?blue:ruby,16,10,0,brass)
   g.mode=12;g.rod([0,1.16,.362],[0,griffin?1.97:1.53,.81],.556,.424,brass,12)
   for(let i=0;i<4;i++)g.ball(0,1.126+.141*i,.638,.502,.221,.319,i%2?blue:gold,10,6)
   for(const d of sides)for(let i=0;i<5;i++){
     const y=1.44-i*.092
     g.rod([d*.42,y+.128,.695],[0,y-.07,.977],.042,.022,i%2?gold:brass,6,false)
   }
   g.ball(0,1.27,.978,.127,.218,.048,gold,10,7)
   g.mode=4;g.ball(0,1.27,1.013,.079,.161,.044,jewel,9,6)
   if(griffin){
     g.mode=12;orbit(g,a=>vec(1.17*cos(a),2.16+1.17*sin(a),-.513),.035,gold,36)
     for(let j=0;j<24;j++){
       const a=tau*j/24
       g.rod([1.13*cos(a),2.16+1.13*sin(a),-.516],[1.327*cos(a),2.16+1.327*sin(a),-.516],.039,.002,gold,5)
     }
   }
 }else if(k===144){
   for(const d of sides){
     for(let j=-1;j<2;j++){
       const mid=vec(.52*d,.137,j*.316)
       g.rod([0,0,0],mid,.051,.041,brass,6)
       g.rod(mid,[.67*d,-.22,j*.42],.046,.009,ink,6)
     }
     limb('Лапки скарабея',d*.136,.256,0)
   }
   g.mode=12;g.ball(0,.38,0,.513,.331,.627,gold,12,8)
   for(const d of sides)g.ball(.232*d,.522,0,.261,.253,.54,blue,10,7,0,azure)
   g.mode=4;g.ball(0,.598,.464,.133,.122,.109,jewel,7,4)
 }else if(k===145){
   g.ball(0,.228,0,.341,.415,.68,azure,11,7)
   g.ball(0,.491,.472,.251,.254,.251,ivory,9,6)
   g.mode=12;g.rod([0,.49,.59],[0,.348,.998],.172,.003,gold,6)
   for(const d of sides)g.ball(d*.157,.525,.671,.047,.043,.043,ink,6,3)
 }else{
   const guard=k===148
   for(const d of sides){
     g.mode=12;g.rod([0,0,0],[d*.296,-.597,.316],.106,.144,gold,8)
     g.ball(d*.027,0,0,.256,.181,.22,blue,10,6)
     if(guard){
       g.rod([d*.286,-.68,.22],[d*.39,-.186,1.49],.107,.023,silver,6)
     }else{
       g.mode=4;g.ball(d*.282,-.67,.42,.154,.222,.148,flame,8,6)
     }
     limb('Наруч',.36*d,1.46,0)
   }
   g.mode=0;g.tube(0,.064,0,.315,.207,.79,ink,9,1,0,guard?azure:ruby)
   g.mode=12;g.tube(0,.813,0,.218,.441,.683,brass,9,1,0,gold)
   g.ball(0,1.687,0,.24,.315,.241,blue,11,6)
   g.mode=4;g.rod([-.162,1.705,.188],[.162,1.705,.188],.032,.036,guard?jewel:flame,5)
   if(!guard)for(let i=0;i<4;i++)orbit(g,a=>vec((.58-.09*i)*cos(a),.68-i*.17+.136*sin(a),(.58-.09*i)*sin(a)),.018,flame,13)
 }
}
