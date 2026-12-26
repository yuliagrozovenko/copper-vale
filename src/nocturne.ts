import {circlet,thorn} from './thorns'
import {Geo,tau,PI,sin,cos,vec,tone,type P} from './geo'
import {portrait,palette,cuirass} from './regalia'
import type {Scene} from '@babylonjs/core/scene'
import type {ShaderMaterial} from '@babylonjs/core/Materials/shaderMaterial'
import type {TransformNode} from '@babylonjs/core/Meshes/transformNode'

const sides=[-1,1],rose=0xff284f,gold=0xf5b25c,brass=0xb06e48,steel=0xc8d7f0,cream=0xffebc6,
 silk=0x9b1236,coal=0x221b31,grey=0x544d68,wine=0x660d29,ebony=0x260e19

export function nightWeapon(g:Geo,claws:boolean,c:number){
 g.mode=12
 if(claws){
   g.tube(0,-.075,0,.057,.063,.17,ebony,8)
   g.ball(0,.083,0,.184,.078,.147,grey,12,5,0,coal)
   g.tube(0,.04,0,.157,.18,.035,gold,12,.81)
   for(let j=-1;j<2;j++){
     const pt=(k:number,r=0,w=0)=>vec(j*(.111+k*.081)+r,.123+k*(.812-.125*j*j),.28*k*k-.083*k+w)
     for(let i=0;i<10;i++){
       const t=i/10,u=(i+1)/10,r=.064*(1-t*t),s=.064*(1-u*u)
       for(const d of sides){
         g.quad(pt(t,r*d),pt(u,s*d),pt(u,0,s*.71),pt(t,0,.71*r),steel,cream)
         g.quad(pt(t,r*d),pt(u,s*d),pt(u,0,-s*.7),pt(t,0,-.7*r),grey,steel)
       }
       g.mode=4;g.rod(pt(t,0,r*.75),pt(u,0,s*.75),.013,.008,c,4,false);g.mode=12
     }
   }
   g.mode=4;g.ball(0,.099,.149,.046,.069,.032,c,7,5)
 }else{
   // Carved maple back and front, edge binding, waist and ebony fingerboard.
   const width=(t:number)=>.13+.084*cos(4*PI*(t-.21))+.028*(1-t)
   const edge=(t:number,d:number,z:number)=>vec(d*width(t)*sin(PI*t)**.4,t*.693-.062,z)
   for(const d of sides){
     for(let i=0;i<32;i++){
       const t=i/32,v=(i+1)/32
       g.quad(edge(t,d,-.078),edge(v,d,-.078),edge(v,d,.04),edge(t,d,.04),wine,0xb04625)
       for(const z of [-.078,.04]){
         g.quad(edge(t,d,z),edge(v,d,z),edge(v,0,z*1.41),edge(t,0,z*1.41),0xa43e1d,0xf39035)
         g.rod(edge(t,d,z),edge(v,d,z),.009,.009,gold,4,false)
       }
     }
     for(let j=0;j<9;j++){
       const pt=(i:number)=>vec(d*(.083+.024*sin(i*.88)),.119+i*.023,.068)
       g.rod(pt(j),pt(j+1),.012,.011,coal,4)
     }
     g.ball(.061*d,.947+d*.044,0,.048,.028,.026,gold,7,4)
   }
   g.box(0,.693,0,.064,.709,.068,ebony)
   g.box(0,.576,.068,.084,.498,.027,coal)
   g.box(0,.203,.081,.144,.021,.052,cream)
   g.ball(0,1.067,0,.068,.111,.065,brass,11,6)
   for(let j=-1.5;j<=1.5;j++)g.rod([j*.016,.026,.097],[j*.011,1.056,.073],.004,.003,cream,3)
   g.mode=4;g.ball(0,1.099,.054,.047,.061,.039,c,9,5)
 }
 g.mode=0
}
export function bowStick(g:Geo){
 g.rod([0,-.17,0],[0,.864,0],.017,.014,brass,6)
 g.rod([0,.851,0],[0,.85,.063],.024,.016,gold)
 g.rod([0,-.143,.031],[0,.85,.061],.007,.007,cream,4)
 g.box(0,-.128,0,.039,.123,.064,coal)
}
function wing(g:Geo,d:number,r:number,stone:boolean){
 const web=stone?grey:wine
 const root=vec(0,0,0),wrist=vec(.82*r*d,.751*r,-.16*r)
 g.rod(root,wrist,.114*r,.061*r,coal,7)
 for(let i=0;i<6;i++){
   const point=(k:number,t:number)=>{
     const u=k/6
     return vec(d*r*(.82+t*(1.16-1.82*u)),r*(.751-t*(.322+1.79*u-.512*u*u)+.163*t*t*sin(PI*(k-i))),-.16*r-r*t*(.22+.393*u))
   }
   g.rod(wrist,point(i,1),.045*r,.025*r,stone?steel:brass,5)
   for(let j=0;j<5;j++)g.tri(wrist,point(i+j/5,1),point(i+(j+1)/5,1),coal,tone(web,1.16),tone(web,1.34))
   g.rod(point(i,.941),point(i,1.12),.036*r,.002,stone?steel:gold,5)
   if(i===5)g.tri(root,wrist,point(6,1),coal,web,coal)
 }
}
export function nocturnal(g:Geo,k:number,s:Scene,mat:ShaderMaterial,root:TransformNode,parts:TransformNode[]){
 function limb(name:string,x:number,y:number,z:number){
   const m=g.make(name,s,mat)
   m.parent=root;m.position.set(x,y,z);parts.push(m);g.mode=0
 }
 const countess=k===95,stone=k===92
 if(k===90||stone||countess){
   for(const d of sides){
     wing(g,d,countess?1.26:stone?.94:.566,stone)
     limb('Крыло ночи',.19*d,countess?1.74:stone?1.06:.08,-.166)
   }
 }
 if(countess||k===94){
   const p=palette(1,wine,104),y=1.27
   for(const d of sides){
     thorn(g,d);g.mode=12
     g.rod([0,0,0],[.113*d,-.33,0],.093,.079,coal,8)
     g.rod([.113*d,-.33,0],[.199*d,-.421,.273],.089,.066,gold,8)
     g.ball(.199*d,-.421,.273,.07,.092,.066,grey)
     for(let i=0;i<4;i++)g.rod([.199*d+.027*i,-.41,.28],[.229*d+.036*i,-.44,.431],.022,.003,steel,4)
     if(!countess&&d>0){
       g.rod([.205,-1.47,.27],[.205,.67,.27],.034,.022,brass)
       g.mode=4;g.ball(.205,.61,.27,.12,.21,.12,rose)
     }
     limb('Перчатка хора',d*.244,y+.456,0)
   }
   // The sculpted bust and diadem use the same proportions as a nearby hero.
   portrait(g,p,countess?7:5);circlet(g)
   const top=g.pos.length
   cuirass(g,p)
   const pos=g.pos
   for(let j=1;j<pos.length;j+=3)pos[j]+=y+(j<top?.593:0)
   g.mode=13
   for(let j=0;j<36;j++){
     const pt=(i:number,t:number)=>{
       const a=tau*i/36,r=.16+.62*t*t+.052*t*cos(9*a)
       return vec(sin(a)*r,y+.076-t*1.267+.055*t*cos(6*a),cos(a)*r*.78-.067*t)
     }
     for(let i=0;i<7;i++)g.quad(pt(j,i/7),pt(j+1,i/7),pt(j+1,(i+1)/7),pt(j,(i+1)/7),j%6===0?brass:countess?silk:grey,coal)
     g.quad(pt(j,.96),pt(j+1,.96),pt(j+1,1),pt(j,1),brass,cream)
   }
   return
 }
 if(k===93){
   for(const d of sides){
     g.rod([0,0,0],[d*.48,.18,0],.094,.068,brass)
     g.tube(.48*d,.15,0,.089,.092,.46,cream,8)
     g.mode=4;g.ball(.48*d,.691,0,.091,.173,.089,flameColor(d))
     limb('Свеча',d*.19,0,0)
   }
   g.tube(0,-.47,0,.14,.29,.581,brass,12)
   g.tube(0,.097,0,.294,.202,.39,cream,12)
   g.mode=4;g.ball(0,.622,0,.173,.47,.183,0xff842e,9,5,0,0xfffc8c)
 }else if(k===91){
   g.ball(0,0,0,.442,.651,.194,brass,16,10,0,cream)
   g.mode=12
   for(const d of sides)for(let i=0;i<6;i++){
     const a=i/6
     g.rod([.37*d,.08,0],[(.9-.413*a)*d,.347+a*.6,-.19],.111,.017,i%2?coal:silk,5)
   }
   g.rod([0,.18,.131],[0,-.19,.314],.091,.002,gold)
 }else{
   const y=stone?1.423:0
   g.ball(0,y,0,.365,.346,.348,stone?grey:coal,12,7)
   for(const d of sides)g.rod([d*.24,y+.19,0],[d*.375,y+.59,-.106],.152,.008,stone?steel:wine)
   if(stone){
     g.ball(0,.864,0,.48,.56,.39,grey,13,7,0,steel)
     for(const d of sides){
       g.rod([d*.25,.87,0],[d*.49,.14,.165],.194,.118,grey,8)
       g.ball(d*.49,.129,.19,.207,.142,.258,ironStone)
       g.rod([d*.29,1.13,0],[d*.603,.77,.33],.189,.076,grey,7)
       for(let j=-1;j<=1;j++)g.rod([d*.612,.751,.323],[d*.676+j*.065,.422,.519],.064,.014,steel,5)
     }
   }
 }
 for(const d of sides){
   const y=stone?1.468:.068,z=stone||k===90?.311:k===93?.259:.167
   g.mode=12;g.ball(d*.146,y,z,.139,.087,.057,coal,9,4)
   g.mode=4;g.ball(d*.146,y,z+.035,.08,.049,.044,k===91?rose:gold,8,4)
 }
 g.mode=0
}
const ironStone=0x372e4b
const flameColor=(d:number)=>d>0?0xff6812:0xffbf47
