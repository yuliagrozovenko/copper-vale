import {Geo,tau,PI,sin,cos,vec,tone,blend,type P} from './geo'
import type {Scene} from '@babylonjs/core/scene'
import type {ShaderMaterial} from '@babylonjs/core/Materials/shaderMaterial'
import type {TransformNode} from '@babylonjs/core/Meshes/transformNode'

const blue=0x345284,ice=0x6abbd3,amber=0xff9831,sides=[-1,1],wine=0x932934,ivory=0xffeed1,mint=0x76fff3,gold=0xffba57,
 brass=0xb46a32,ink=0x101b2c,teal=0x126773,wood=0x56232a,ember=0xff6332,steel=0x86b9c9
// A curled three-cornered brim built around the brow, with a folded silk
// cockade, chased edge and two distinct rows of barbs on each feather.
export function tricorn(g:Geo){
 g.mode=13;g.tube(0,.248,-.023,.179,.157,.16,ink,18,1.08)
 g.ball(0,.399,-.024,.158,.044,.162,ink,18,6)
 const at=(i:number,u:number):P=>{
   const a=tau*i/48,k=.5+.5*cos(a*3),r=.144+u*(.084+.131*k)
   return [sin(a)*r,.247+u*u*(.158-.128*k),cos(a)*r-.019]
 }
 for(let i=0;i<48;i++){
   for(let j=0;j<4;j++)g.quad(at(i,j/4),at(i+1,j/4),at(i+1,(j+1)/4),at(i,(j+1)/4),ink,j===3?0x244458:ink)
   g.mode=12;g.rod(at(i,1),at(i+1,1),.012,.011,gold,5,false);g.mode=13
 }
 for(let j=0;j<3;j++){
   const feather=(u:number,v:number)=>vec(.161+u*(.237-j*.051)+.036*v,.314+u*(.208+.071*j)+.054*sin(u*PI),.076-u*u*.36+.06*v)
   for(let i=0;i<15;i++){
     const a=i/15,c=j===0?ivory:j===1?0xe4382e:teal
     for(const d of sides)g.tri(feather(a,0),feather(a+.16,d*sin(PI*a)),feather(a+.088,0),tone(c,.58),c,ivory)
     g.rod(feather(a,0),feather(a+1/15,0),.005,.004,brass,4,false)
   }
 }
 g.mode=12;g.ball(.178,.33,.079,.047,.049,.043,gold,9,6)
 g.mode=4;g.ball(.197,.334,.108,.027,.032,.026,mint);g.mode=0
}
export function epaulette(g:Geo,d:number){
 g.mode=12
 for(let i=0;i<3;i++){
   const r=.173-.012*i
   g.ball(.038*d,.026+i*.041,0,r,.067,r,ink,14,6,0,i===2?teal:steel)
   g.tube(.038*d,.015+i*.041,0,r+.008,r+.008,.017,gold,16)
 }
 for(let i=0;i<15;i++){
   const a=(i/14-.5)*3.49,x=d*(.049+.161*cos(a)),z=.152*sin(a),h=.14+.029*cos(a*2)
   g.rod([x,.024,z],[x+.014*d,-h,z],.017,.009,i%2?gold:brass,6)
   g.ball(x+.014*d,-h,z,.015,.022,.015,gold,6,3)
 }
 g.mode=4;g.ball(.047*d,.173,0,.033,.019,.042,mint,8,4);g.mode=0
}
export function portWeapon(g:Geo,pistol:boolean,c:number){
 g.mode=12
 if(pistol){
   const tube=(a:number,b:number,r:number,k:number,h=.077)=>g.rod([0,h,a],[0,h,b],r,r,k,12)
   g.rod([0,-.157,-.102],[0,.057,.091],.061,.052,wood,9)
   g.ball(0,-.164,-.119,.067,.067,.081,gold,10,5)
   tube(-.08,.46,.066,wood,.049);tube(-.078,.72,.057,ink,.12)
   for(const z of [-.04,.086,.37,.53,.632,.685])tube(z,z+.023,.068,gold,.12)
   g.rod([0,.12,.646],[0,.12,.784],.056,.089,brass,12)
   tube(.773,.793,.094,gold,.12);tube(.793,.798,.069,ink,.12)
   for(const d of sides){
     g.rod([d*.077,.08,-.018],[d*.081,.189,-.081],.028,.018,steel)
     g.ball(.076*d,.091,.012,.02,.062,.074,gold,9,5)
     g.rod([d*.05,.091,.205],[d*.054,.109,.611],.01,.003,gold,6)
     g.mode=4;g.ball(.094*d,.099,.009,.009,.037,.039,c);g.mode=12
   }
   for(let i=0;i<12;i++){
     const p=(j:number)=>vec(0,.044-.107*sin(j*PI/12),.116+.116*cos(j*PI/12))
     g.rod(p(i),p(i+1),.011,.011,gold,5)
   }
 }else{
   g.tube(0,-.838,0,.039,.028,1.83,teal,10)
   for(let j=0;j<20;j++)g.tube(0,-.78+.086*j,0,.047,.046,j%4?.012:.035,j%3?brass:ivory,9)
   g.tube(0,-.987,0,0,.081,.22,steel,8);g.tube(0,.784,0,.055,.116,.17,gold,9)
   for(const d of sides){
     const p=(u:number,h:number,w=0)=>vec(d*u,h,w)
     for(const k of sides){
       g.tri(p(0,.865,.057*k),p(.147,1.111),p(0,1.608),brass,steel,ivory)
       g.tri(p(.25,.811),p(.046,1.03,.047*k),p(.092,1.229),ivory,teal,gold)
       g.tri(p(.23,.924),p(.265,1.25),p(.074,.978,.029*k),teal,ivory,brass)
     }
     g.mode=4;g.rod(p(.066,1.099,.044),p(0,1.567,.009),.021,.001,c,5);g.mode=12
   }
   g.mode=4;g.ball(0,1.045,0,.078,.152,.079,c,9,6)
 }
 g.mode=0
}
export function seaBeast(g:Geo,k:number,s:Scene,mat:ShaderMaterial,root:TransformNode,parts:TransformNode[]){
 function limb(name:string,x:number,y:number,z:number){
   const m=g.make(name,s,mat)
   m.parent=root;m.position.set(x,y,z);parts.push(m);g.mode=0
 }
 const eye=(x:number,y:number,z:number,r:number)=>{
   g.mode=12;g.ball(x,y,z,r*1.36,r,r*.79,ink,12,6)
   g.mode=4;g.ball(x,y,z+r*.39,r*1.07,r*.68,r*.61,k===89?amber:mint,12,6)
   g.mode=0;g.ball(x,y,z+r,.234*r,.61*r,.11*r,ink,8,5)
 }
 if(k===89){
   // Each arm bends out of the mantle, curls above the dock and carries
   // paired suction cups on the inside of its taper.
   for(let i=0;i<8;i++){
     const a=tau*(i+.5)/8,d=i%2?1:-1
     const pt=(t:number,u=0,v=0):P=>{
       const r=(2.91+.48*cos(i*4.3))*sin(t*PI*.682)+v
       const b=.58*d*sin(t*5.2)+u
       return [r*sin(a)+b*cos(a),.35-1.42*sin(t*PI)+(1.34+.85*sin(i*3.86))*t*t+.6*sin(8*t+i)*t,r*cos(a)-b*sin(a)]
     }
     for(let j=0;j<22;j++){
       const t=j/22,r=.399*(1-.941*t),end=pt(t+1/22)
       g.rod(pt(t),end,r,r*.89,blend(0x291644,0x128695,t),9,false)
       g.ball(...pt(t),r,r,r,blend(0x291644,0x0d8099,t),9,5)
       if(j%2===0)for(const e of sides){
         const c=pt(t,e*r*.55,-r*.68)
         g.mode=12;g.ball(...c,.314*r,.28*r,.34*r,0xcb6798,7,4)
         g.mode=4;g.ball(...pt(t,e*r*.59,-r*.855),.146*r,.175*r,.187*r,mint,6,3)
         g.mode=0
       }
     }
     limb('Щупальце Ворна',sin(a)*.67,1.28,cos(a)*.67)
   }
   g.ball(0,2.25,-.28,1.409,1.96,1.38,0x381042,26,17,0,0x227e8e)
   g.ball(0,1.51,.44,1.29,.87,1.13,0x23152c,20,10,0,0x63194e)
   for(const d of sides){
     eye(.644*d,2.37,1.024,.31)
     g.rod([.11*d,2.45,1.22],[1.33*d,2.96,.29],.154,.248,teal,10)
     for(let j=0;j<6;j++){
       const c=.134+j*.186
       g.mode=12;g.rod([c*d,2.8,.74],[d*c*1.54,4.82-.121*j,.028-j*.196],.158,0,j%2?teal:brass,8)
       g.mode=4;g.ball(c*d,2.77+.68*sin(j*.44),1.035-c*.56,.064,.116,.073,mint)
       g.mode=0;g.rod([d*c,1.83,1.367-c*.315],[d*c*.74,.993,1.72-c*.17],.144,.016,0x3e183e,9)
     }
     g.rod([.57*d,1.18,1.56],[.28*d,1.896,1.69],.19,0,ivory,9)
   }
   g.mode=12;g.rod([0,2.71,1.16],[0,2.036,1.64],.264,.031,brass,8)
 }else if(k===84){
   for(const d of sides){
     for(let i=0;i<11;i++){
       const a=i*.147,pt=(t:number)=>vec(d*t*(1.12-.43*i/11),.19*sin(t*PI),.39-t*a)
       g.tri(pt(0),pt(.99),[d,.1,.51-a],blue,steel,mint)
       g.rod(pt(0),pt(1),.024,.005,gold,5)
     }
     limb('Плавник',.15*d,0,.06)
   }
   g.ball(0,0,0,.26,.34,.73,0x284577,14,8,0,ice)
   for(const d of sides){
     eye(d*.149,.09,.561,.074)
     g.tri([0,0,-.49],[0,.451*d,-1.16],[0,0,-.889],teal,gold,steel)
   }
 }else if(k===85||k===86){
   const crab=k===86
   for(const d of sides)for(const e of sides){
     g.rod([0,0,0],[.494*d,-.139,.295*e],.176,.199,crab?wine:teal,8)
     if(crab&&e>0){
       g.ball(.557*d,.009,.39,.39,.361,.39,wine,13,7,0,ember)
       for(const b of sides)g.rod([.574*d,.173*b,.51],[.55*d,.114*b,1.01],.24,.018,brass,7)
     }else g.rod([.494*d,-.139,.295*e],[.613*d,-.481,.459*e],.202,.061,crab?wine:teal,7)
     limb(crab?'Клешня':'Ласта',.333*d,.487,.27*e)
   }
   g.ball(0,.633,0,.749,.398,.961,ink,17,9,0,teal)
   if(crab)for(let j=0;j<32;j++){
     const a=j*.559,r=.756-j*.0216
     g.ball(r*cos(a),1.083+r*sin(a),-.154,.29-j*.006,.298-j*.006,.636-j*.013,j%4?brass:gold,9,5,0,ivory)
   }
   else for(let j=0;j<9;j++){
     const a=tau*j/9
     g.ball(.476*cos(a),.886,.586*sin(a),.243,.141,.32,teal,7,4,0,j%2?mint:brass)
   }
   g.ball(0,.629,.877,.282,.289,.393,crab?wine:teal,12,7)
   for(const d of sides)eye(.14*d,.705,1.163,.066)
 }else if(k===87){
   for(let j=0;j<5;j++){
     const a=tau*j/5
     g.rod([0,0,0],[.96*cos(a),.96*sin(a),0],.327,.014,wine,10)
     for(let i=2;i<7;i++){
       const b=i*.121
       g.mode=4;g.ball(b*cos(a),b*sin(a),.232*(1-b),.053,.054,.072,i%2?gold:ember)
     }
     limb('Луч морской звезды',0,0,0)
   }
   g.ball(0,0,0,.42,.42,.211,wine,14,7);eye(0,0,.159,.178)
 }else{
   for(const d of sides){
     g.tube(0,-.626,0,.148,.118,.709,blue,8)
     for(let i=0;i<5;i++)g.tube(0,-.58+i*.12,0,.164,.147,.05,brass,8)
     g.rod([0,-.61,0],[d*.276,-.28,.97],.061,.006,steel,7)
     limb('Клинок капитана',d*.327,1.26,0)
   }
   g.mode=13;g.tube(0,0,0,.411,.171,.893,ink,12,1,0,teal)
   g.mode=12;g.tube(0,.75,0,.181,.349,.613,teal,12)
   for(let j=0;j<5;j++)g.tube(0,.818+j*.099,0,.222+.027*j,.224+.027*j,.03,gold)
   g.ball(0,1.528,0,.207,.239,.23,steel,10,7)
   for(const d of sides)eye(.084*d,1.531,.199,.051)
   g.tube(0,1.654,0,.413,.225,.124,ink,12)
   g.tube(0,1.761,0,.214,.18,.232,teal,10)
   g.tube(0,1.826,0,.21,.214,.046,gold,10)
 }
 g.mode=0
}
