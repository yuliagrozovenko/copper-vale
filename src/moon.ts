import {Geo,tau,cos,sin,vec,r,pick,tone,type P} from './geo'
import {moonSite} from '../shared/rules.mjs'
import type {Scene} from '@babylonjs/core/scene'
import type {ShaderMaterial} from '@babylonjs/core/Materials/shaderMaterial'

const {x:X,z:Z}=moonSite
const bronze=0xba864e,ivory=0xffdb94,slate=0x354566,onyx=0x1d2541,ice=0x69edff
const polar=(a:number,radius:number,h:number)=>vec(X+radius*cos(a),h,Z+radius*sin(a))

// The floor is flat so the visible rings coincide with the server's damage radii.
export function temple(s:Scene,mat:ShaderMaterial){
 const g=new Geo()
 g.mode=1;g.quad([49,.45,-68],[132,.45,-68],[132,.45,29],[49,.45,29],0x275797);g.mode=0
 g.tube(X,-4,Z,15,12,6.85,onyx,72,1,0,slate)
 g.tube(X,2.85,Z,12.06,12.06,.22,bronze,72)
 g.tube(X,3.07,Z,12.15,12.15,.095,onyx,72)
 for(let row=0;row<8;row++){
   const sides=12+row*6
   for(let j=0;j<sides;j++){
     const a=tau*(j+.5*(row%2))/sides,b=a+tau/sides-.004,u=1.5*row,v=u+1.481
     g.quad(polar(a,u,3.2),polar(b,u,3.2),polar(b,v,3.2),polar(a,v,3.2),tone(row%3===0?0x4d5575:0x727d99,r(.83,1.08)))
   }
 }
 const circle=(d:number,w:number,c:number,h=3.214)=>{
   for(let j=0;j<96;j++){
     const a=j*tau/96,b=(j+1)*tau/96
     g.quad(polar(a,d-w,h),polar(a,d,h),polar(b,d,h),polar(b,d-w,h),c)
   }
 }
 for(const d of [1.5,3.74,4.84,8.96,9.21,11.44,11.98])circle(d,.085,bronze)
 g.mode=4
 circle(3.8,.032,0x71a1b9);circle(9.12,.021,ice)
 for(let j=0;j<32;j++){
   const a=j*tau/32
   g.quad(polar(a,8.91,3.218),polar(a-.022,8.19,3.218),polar(a,j%4?7.68:5.79,3.218),polar(a+.022,8.19,3.218),j%4?0xcd985a:ivory)
   g.tri(polar(a,9.35,3.22),polar(a-.041,10.48,3.22),polar(a+.041,10.48,3.22),0x79dce4,0x34477c,0x34477c)
   if(j%4===0)g.tri(polar(a,3.65,3.22),polar(a-.43,1.54,3.22),polar(a+.43,1.54,3.22),ivory,bronze,bronze)
 }
 g.mode=0
 // Stone causeway with paired votive lanterns.
 for(let i=-2;i<14;i++){
   const x=51.27+i*.54
   g.box(x,2.88,Z,.526,.634,4.7,i%2?0x717891:0x7d889c)
   for(let d of [-1,1]){
     g.box(x,3.206,Z+d*1.93,.527,.021,.085,bronze)
     if(i%5!==2)continue
     const z=Z+d*2.35
     g.tube(x,.25,z,.58,.21,4.03,slate,8)
     g.tube(x,4.18,z,.35,.29,.19,bronze,8)
     g.mode=4;g.tube(x,4.36,z,.02,.165,.29,ice,6);g.tube(x,4.65,z,.165,0,.4,ivory,6);g.mode=0
   }
 }
 // Pillars and ribbed flying buttresses outside the playable volume.
 for(let i=-9;i<=9;i++){
   if(!i)continue
   const a=i*tau/20,[x,,z]=polar(a,13.4,0),h=7.6+cos(a*3)*2.7+(Math.abs(i)===1?4:0)
   g.tube(x,.1,z,1.6,.98,3.6,onyx,8)
   g.tube(x,3.7,z,.64,.43,h,0x576786,10)
   for(const y of [3.7,4.14,h+3.06,h+3.55]){
     g.tube(x,y,z,.86,.75,.22,bronze,8)
     g.tube(x,y+.22,z,.79,.64,.2,slate,8)
   }
   for(const d of [-1,1]){
     const p=polar(a+d*.03,13,4.1)
     g.rod(p,polar(a+d*.027,13.13,h+3.34),.091,.055,bronze,5)
     g.rod(polar(a+d*.025,13.4,h+3.82),polar(a+d*.064,13.4,h+5.33),.187,.007,bronze)
     if(Math.abs(i)<8)for(let k=0;k<6;k++){
       const point=(v:number)=>polar(a+d*.157*v,13.45,3.62+h+1.57*sin(v*1.57))
       g.rod(point(k/6),point((k+1)/6),.21,.17,slate)
     }
   }
   g.mode=4
   g.tube(x,h+3.88,z,0,.36,.91,0x4467ed,6,1,0,ice)
   g.tube(x,h+4.79,z,.36,0,1.45,ice,6,1,0,0xeafffe)
   g.rod(polar(a,12.77,4.45),polar(a,12.97,h+2.99),.042,.016,ice,4)
   g.mode=0
 }
 // Basalt needles and suspended fragments over the sea.
 for(let i=0;i<68;i++){
   const a=r(-2.41,2.41),[x,,z]=polar(a,r(23,54),0),h=r(6,23),w=r(1.4,4.3)
   if(Math.abs(a)<.29||x<60&&z> -6)continue
   const floating=i%3===0,y=floating?r(10,22):.08
   g.tube(x,floating?y-h*.4:-3,z,floating?0:w*1.5,w,floating?h*.4:h*.64,onyx,6,.86,a,slate)
   g.tube(x,floating?y:y-3.08+h*.64,z,w,.04,h*(floating?.19:.36),slate,6,.86,a,0x837699)
   if(i%4===0)g.rod([x,y,z],[x+.34,y+h*.89,z+.1],.54,.034,0x829cbb)
 }
 // The eclipse is a physical disc, aligned to the dial even as the camera moves.
 g.mode=4
 for(let j=0;j<96;j++){
   const edge=(j:number,d:number)=>vec(X+12.86,10.55+sin(j*tau/96)*d,Z+cos(j*tau/96)*d)
   g.tri(edge(j,0),edge(j,3.08),edge(j+1,3.08),0x0d1126,0x262646,0x262646)
   g.quad(edge(j,3.08),edge(j+1,3.08),edge(j+1,3.26),edge(j,3.26),0xe8ffff,ice)
   g.quad(edge(j,3.26),edge(j+1,3.26),edge(j+1,4.15),edge(j,4.15),0x55aade,0x263470)
 }
 g.mode=0
 const fixed=g.make('Обсерватория над морем',s,mat)
 fixed.freezeWorldMatrix()
 // A clock of concentric engraved hoops above the far side of the arena.
 const wheels=[0,1].map(layer=>{
   const R=layer?4.7:6.14,point=(a:number,d:number):P=>[0,d*sin(a),d*cos(a)]
   for(let j=0;j<80;j++){
     const a=j*tau/80,b=(j+1)*tau/80
     g.rod(point(a,R),point(b,R),.118,.118,bronze,6)
     g.mode=4
     g.rod(point(a,R-.21),point(b,R-.21),.029,.029,layer?ice:ivory,4)
     if(j%10===0){
       g.quad(point(a,R+1.29),point(a-.07,R),point(a,R-.98),point(a+.07,R),ivory,0xc08643)
       g.ball(-.13,R*sin(a),R*cos(a),.12,.22,.21,ice,5,3)
     }else g.rod(point(a,R-.36),point(a,R-(j%2?.54:.73)),.042,.01,ivory,4)
     g.mode=0
   }
   const wheel=g.make('Часовой свод',s,mat)
   wheel.position.set(X+12+layer*.4,10.55,Z)
   return wheel
 })
 g.mode=4
 for(let j=0;j<200;j++){
   const [x,y,z]=polar(r(0,tau),r(2,15),r(3.8,14)),w=r(.01,.05)
   g.tri([x,y-w,z-w],[x,y-w,z+w],[x+w,y+2*w,z],pick([ice,ivory,0x84a1fe]))
 }
 const embers=g.make('Лунная пыль',s,mat)
 return (time:number,x:number)=>{
   const nearby=x>25
   if(fixed.isEnabled()!==nearby)for(const obj of [fixed,...wheels,embers])obj.setEnabled(nearby)
   if(!nearby)return
   wheels[0].rotation.x=time*.067;wheels[1].rotation.x=-time*.13
   embers.position.set(.56*cos(time*.53),.61*sin(time*.8),.4*sin(time))
 }
}

// A floating guardian with two separately articulated fans of flight feathers.
export function sentinel(g:Geo,s:Scene,mat:ShaderMaterial){
 const wings=[]
 g.tube(0,.15,0,.68,.26,1.42,0x211638,12,.73,0,0x493a73)
 g.tube(0,1.24,0,.24,.52,.71,0x171935,9,.72,0,0x6381a8)
 for(let j=0;j<12;j++){
   const a=tau*j/12,d=j%2?.64:.93
   const pt=(a:number,h:number,w:number):P=>[w*cos(a),h,w*.78*sin(a)]
   const end=pt(a,.11+.27*(j%2),d)
   g.quad(pt(a,1.52,.32),pt(a-.28,.65,.62),end,pt(a+.28,.65,.62),j%2?0x524482:0x2a335a,onyx)
   g.rod(pt(a+.26,.71,.63),end,.024,.002,bronze,4)
 }
 g.tube(0,1.3,0,.313,.32,.115,bronze,9)
 g.ball(0,2.18,.03,.225,.301,.21,0x0d1029,10,6)
 for(let d of [-1,1]){
   for(let i=0;i<3;i++){
     g.rod([d*.092,2.29,-i*.056],[d*(.28+i*.135),2.91-i*.126,-.08-i*.18],.114,.002,i%2?ivory:bronze,5)
     g.rod([d*.36,1.88,-i*.05],[d*(.74+.145*i),2.063+i*.15,-.09-i*.24],.151,.002,i===1?bronze:slate,5)
     g.rod([d*.414,1.9-i*.105,.1],[0,1.681-i*.103,.333],.065,.024,i===1?ivory:bronze,5)
   }
   g.rod([d*.41,1.811,0],[d*.673,1.38,.096],.167,.121,slate)
   g.rod([d*.673,1.38,.096],[d*.88,1.49,.47],.142,.1,bronze)
   g.ball(d*.881,1.49,.47,.116,.111,.13,onyx,7,4)
   g.rod([d*.194,2.357,.175],[0,2.218,.268],.07,.021,bronze)
   g.mode=4
   g.rod([d*.14,2.24,.217],[d*.027,2.173,.257],.025,.012,ice)
   g.tri([d*.117,1.656,.315],[0,1.766,.393],[0,1.416,.325],0x5083ff,ice,0xeeffff)
   g.mode=0
 }
 g.rod([0,2.276,.177],[0,2.005,.34],.069,.004,ivory)
 g.rod([-.934,.17,.43],[-.81,2.71,.523],.051,.045,bronze)
 for(const d of [-1,1])g.rod([-.81,2.52,.513],[-.8+.24*d,3.126,.56],.077,.009,ivory)
 g.mode=4
 g.tube(-.79,2.683,.545,0,.132,.279,ice,6);g.tube(-.79,2.96,.545,.132,0,.473,ice,6)
 for(let j=0;j<40;j++){
   const p=(j:number,w:number):P=>[w*sin(j*tau/40),2.23+w*cos(j*tau/40),-.43]
   g.rod(p(j,.88),p(j+1,.88),.02,.02,ivory,4)
   if(!(j%2))g.rod(p(j,.951),p(j,j%5?1.06:1.26),.022,.001,ivory)
 }
 g.mode=0
 const body=g.make('Аэлис',s,mat)
 for(const d of [-1,1]){
   g.rod([0,0,0],[d*1.26,.976,-.39],.21,.114,slate)
   g.rod([d*1.26,.976,-.39],[d*2.236,1.53,-.8],.12,.006,bronze)
   for(let row=0;row<3;row++)for(let j=0;j<12;j++){
     const a=j/11,scale=1-row*.215,u=.28+a*1.04,h=.686*a
     const root:P=[d*u,h,-.38*a+.074*row]
     const tip:P=[d*(u+scale*(.29+1.81*a)),h+scale*(-1.64+2.25*a*a),-.83-.45*a+.26*row]
     const mid:P=[(root[0]+tip[0])*.5+.147*d,(root[1]+tip[1])*.5+.08,tip[2]*.38+.104]
     const edge:P=[mid[0]-.27*d,mid[1]-.28,mid[2]-.064]
     const shade=row===2?0x7584b8:row?0x4c5792:0x2a285c
     g.quad(root,mid,tip,edge,0x161b38,tone(shade,1+.21*sin(j)))
     g.mode=4
     g.rod(mid,tip,.019,.002,row===0?0x5683de:row===1?0x8bc4ef:0xcf9259,3)
     g.mode=0
   }
   const wing=g.make('Маховые перья',s,mat)
   wing.position.set(.19*d,1.76,-.22)
   wings.push(wing)
 }
 return {body,wings}
}
export function prism(g:Geo){
 g.mode=4
 for(let j=0;j<6;j++){
   const a=j*tau/6,p=(b:number):P=>[.5*cos(b),1.26,.5*sin(b)]
   g.tri([0,.27,0],p(a),p(a+tau/6),0x6b277e,j%2?0xbf77ff:0x7945cd,0xfcabff)
   g.tri([0,2.48,0],p(a+tau/6),p(a),0xf7deff,0xd78fff,j%2?0x58abff:0x875edd)
   g.rod([.72*cos(a),.64,.72*sin(a)],[.72*cos(a),1.94,.72*sin(a)],.047,.002,ivory)
 }
 g.mode=0
}
