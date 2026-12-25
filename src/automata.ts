import type {Scene} from '@babylonjs/core/scene'
import type {ShaderMaterial} from '@babylonjs/core/Materials/shaderMaterial'
import type {TransformNode} from '@babylonjs/core/Meshes/transformNode'
import {Geo,tau,cos,sin,vec,type P} from './geo'
import {feather} from './skyborn'

const ink=0x14182f,blue=0x145267,turq=0x098285,red=0xab152d,brass=0xb6531d,gold=0xfeb132,
 light=0xffeed4,fire=0xff5107,ice=0x73fcff
const sides=[-1,1]
export function clockWeapon(g:Geo,flail:boolean,gem:number){
 g.mode=12
 if(flail){
   g.tube(0,-.176,0,.026,.034,.923,ink,10)
   for(let j=0;j<9;j++)g.tube(0,-.134+j*.1,0,.04,.038,.03,gold,9)
   g.rod([0,-.148,0],[0,-.265,0],.069,.004,gold,8)
   for(let j=0;j<6;j++){
     const a=j*tau/6,p=(r:number,h:number)=>vec(r*cos(a),h,r*sin(a))
     g.rod(p(.027,.449),p(.118,.769),.031,.001,gold,7)
     g.mode=4;g.rod(p(.039,.527),p(.066,.641),.013,.018,gem,6);g.mode=12
   }
 }else{
   // Ruby glass with a stream of luminous sand between the two bulbs.
   for(const d of sides){
     const y=.42+d*.271
     g.tube(0,y-.046,0,.235,.235,.085,ink,14)
     for(const off of [-.043,.034])g.tube(0,y+off,0,.247,.247,.014,gold,14)
     g.mode=4;g.rod([0,.42,0],[0,y,0],.008,.163,gem,12)
     g.mode=12
     for(let j=0;j<6;j++){
       const a=tau*j/6,p=(r:number,b:number)=>vec(cos(a)*r,.42+b*d,sin(a)*r)
       g.rod(p(.217,0),p(.217,.25),.016,.025,gold,7)
       g.rod(p(.126,.27),p(.281,.491),.051,0,gold,7)
       g.ball(...p(.216,0),.032,.053,.031,light,7,5)
     }
   }
   for(let j=0;j<12;j++){
     const a=j*.91,u=.246+.032*sin(7*a)
     g.mode=4;g.ball(.331*sin(a),.42+u*cos(a),.167*cos(2*a),.016,.026,.017,gem,6,3)
   }
 }
 g.mode=0
}
export function weight(g:Geo,gem:number){
 g.mode=12
 for(let j=0;j<7;j++){
   const loop=(i:number)=>{
     const a=tau*i/8,r=.032*cos(a)
     return vec(j%2?r:0,-.057-j*.069+.053*sin(a),j%2?0:r)
   }
   for(let i=0;i<8;i++)g.rod(loop(i),loop(i+1),.01,.01,gold,4)
 }
 g.ball(0,-.637,0,.178,.174,.178,ink,13,7,0,brass)
 for(let j=0;j<12;j++){
   const a=tau*j/12,d=j%2?1:-1
   const pt=(r:number,h:number)=>vec(r*cos(a),-.637+h*d,r*sin(a))
   g.rod(pt(.124,.044),pt(.258,.144),.064,.001,gold,7)
   g.mode=4;g.rod(pt(.175,-.018),pt(.16,-.079),.03,.017,gem,6);g.mode=12
 }
 g.rod([0,-.771,0],[0,-.969,0],.091,.002,gold,8)
 g.mode=0
}
function dial(g:Geo,x:number,y:number,z:number,r:number,n:number){
 const p=(j:number,w:number,h=0)=>vec(x+w*r*sin(tau*j/n),y+w*r*cos(tau*j/n),z+h*r)
 g.mode=12
 for(let j=0;j<n;j++){
   g.quad(p(j,.878),p(j+1,.878),p(j+1,1),p(j,1),brass,gold)
   g.quad(p(j+.158,.996),p(j+.79,.996),p(j+.72,1.121),p(j+.222,1.121),gold,light)
   g.mode=4;g.rod(p(j,.69),p(j,.884),r*.015,r*.023,j%3?fire:ice,5)
   g.mode=12
   if(j%3===0)g.rod(p(j,0),p(j,.89),r*.063,r*.029,gold,6)
 }
 g.mode=4;g.ball(x,y,z,r*.181,r*.181,r*.086,ice,9,5);g.mode=0
}
export function automaton(g:Geo,k:number,s:Scene,mat:ShaderMaterial,root:TransformNode,limbs:TransformNode[]){
 function joint(label:string,x:number,y:number,z:number){
   const part=g.make(label,s,mat)
   part.position.set(x,y,z);part.parent=root;limbs.push(part);g.mode=0
 }
 const lord=k===59,owl=k===55
 if(k===54){
   // Spring-tailed mechanical squirrel.
   for(let i=0;i<13;i++){
     const pt=(u:number)=>vec(.119*sin(4*u),.91*u-.29*sin(5*u),-.787*sin(2.84*u))
     const t=i/13
     g.mode=12;g.rod(pt(t),pt(t+.079),.065+.144*sin(t*2.9),.088+.133*sin(t*3),i%3?brass:gold,8)
   }
   g.mode=4;g.ball(0,1.24,-.26,.092,.146,.069,fire,7,4)
   joint('Пружина',0,.497,-.27)
   g.ball(0,.414,0,.311,.372,.507,brass,11,7,0,gold)
   g.ball(0,.796,.36,.359,.321,.315,brass,12,7,0,0xed6e28)
   g.ball(0,.71,.606,.17,.128,.145,light,9,5)
   g.ball(0,.764,.731,.057,.046,.039,ink,8,4)
   for(const d of sides){
     g.rod([.178*d,.893,.311],[.283*d,1.369,.16],.133,.008,brass,7)
     g.ball(.172*d,.841,.609,.078,.099,.071,ink,8,5)
     g.mode=4;g.ball(.16*d,.854,.673,.021,.036,.02,ice,6,4)
     g.mode=12;g.ball(.254*d,.29,-.204,.168,.218,.193,blue,9,5)
     for(const t of [-1,1]){
       g.rod([d*.226,.449,t*.231],[d*.317,.046,t*.324],.068,.053,brass,7)
       g.ball(d*.313,.062,t*.328+.094,.09,.06,.147,gold,7,4)
     }
   }
 }else if(owl||k===57){
   for(const d of sides){
     for(let j=0;j<(owl?13:7);j++){
       const t=j/(owl?12:6)
       const end=vec(d*(.416+t*1.12),.86*sin(t*1.71)-.92+.84*t,-.329-.224*t)
       feather(g,[.056*d,.03,-.05],end,.142,.08,owl?blue:turq,owl?gold:ice)
       if(owl)feather(g,[.051*d,.04,.016],[end[0]*.797,end[1]*.792,end[2]+.12],.11,.073,brass,light)
     }
     joint('Лопасти',.246*d,1.17,0)
   }
   if(owl){
     g.ball(0,.804,0,.469,.611,.43,ink,13,7,0,blue)
     g.ball(0,1.418,.049,.635,.48,.442,brass,14,7,0,gold)
     for(const d of sides){
       g.mode=12;g.ball(d*.249,1.409,.406,.257,.256,.087,ink,12,6)
       dial(g,d*.249,1.409,.491,.21,15)
       g.rod([.094*d,1.634,.459],[.716*d,1.969,.114],.089,.002,gold,6)
       g.rod([.17*d,.526,.034],[.196*d,.153,.104],.056,.061,gold,7)
       for(let j=0;j<3;j++)g.rod([.196*d,.166,.134],[d*(.102+j*.1),.086,.416],.049,.003,light,6)
     }
     g.rod([0,1.345,.506],[0,1.079,.579],.112,.002,brass,6)
   }else{
     for(let i=0;i<9;i++){
       const r=.086+.261*sin(i*.36)
       g.ball(0,.89-.44*sin(i*.433),-.854+.168*i,r,r,.218,i%2?ink:gold,9,5)
     }
     g.rod([0,.847,-.856],[0,.927,-1.333],.168,0,brass,6)
     g.ball(0,1.059,.489,.432,.381,.364,ink,11,6)
     for(const d of sides){
       g.mode=4;g.ball(.229*d,1.098,.74,.116,.174,.083,fire,9,5)
       g.mode=12
       for(let j=0;j<3;j++){
         g.rod([.173*d,.77,.21-j*.19],[.698*d,.34,.43-j*.349],.065,.044,brass)
         g.rod([.698*d,.34,.43-j*.349],[.535*d,-.16,.517-j*.432],.053,0,gold)
       }
     }
   }
 }else if(k===56){
   for(const d of sides){
     g.mode=12
     g.rod([0,0,0],[d*.477,.212,.453],.19,.224,ink,9)
     g.ball(d*.537,.268,.654,.418,.459,.436,brass,11,6,0,gold)
     for(const f of sides)g.rod([d*.524,.234+f*.23,.783],[d*.426,.357+f*.122,1.363],.244,.018,brass,8)
     joint('Тиски',d*.594,.98,.194)
   }
   g.mode=12;g.ball(0,.919,0,1.062,.61,.898,blue,14,8,0,turq)
   for(const d of sides)for(let i=0;i<4;i++){
     const t=-.691+i*.415,pt=vec(1.46*d,.648,t)
     g.rod([d*.67,.682,t*.8],pt,.191,.102,gold,7)
     g.rod(pt,[d*1.723,0,t+.061],.123,.013,ink,7)
     g.ball(...pt,.142,.146,.139,brass,8,5)
   }
   dial(g,0,1.063,.878,.384,18)
   for(const d of sides){
     g.rod([d*.316,1.242,.496],[d*.344,1.71,.644],.083,.058,gold,6)
     g.mode=4;g.ball(d*.344,1.71,.644,.121,.121,.132,fire,8,5);g.mode=0
   }
 }else{
   // The Archon has two independent shoulder escapements, a dial halo
   // and gold-edged wings. Its hands wind up before the floor strike.
   for(const d of sides){
     g.mode=12;g.ball(0,0,0,.384,.296,.414,blue,11,6,0,gold)
     g.rod([0,0,0],[.235*d,-.661,.109],.194,.126,ink,8)
     g.rod([.235*d,-.617,.105],[.259*d,-1.096,.415],.243,.146,blue,8)
     for(let j=0;j<4;j++)g.rod([d*.251,-.69-j*.105,.147+j*.069],[d*.255,-.725-j*.105,.171+j*.069],.251-j*.022,.247-j*.022,gold,8)
     g.ball(d*.264,-1.124,.496,.188,.181,.177,ink,10,5)
     dial(g,0,.031,.433,.28,15)
     for(let j=0;j<5;j++)feather(g,[d*.077,.152,0],[d*(.366+j*.094),.858-.158*j,-.267],.13,.124,blue,light)
     g.mode=12
     if(lord){
       g.rod([.261*d,-1.091,.57],[.241*d,-.62,1.749],.095,.067,brass,9)
       for(const f of sides)g.tri([.238*d,-.822,1.224],[.319*d+f*.436,-.311,1.786],[.23*d,-.187,2.526],gold,light,fire)
       dial(g,d*.24,-.571,1.392,.334,12)
     }else{
       g.rod([d*.26,-1.66,.47],[d*.26,.529,.69],.054,.049,gold,7)
       g.rod([d*.26,.375,.652],[d*.26,1.198,.859],.158,.006,ice,7)
     }
     joint('Латная перчатка',d*.61,1.949,0)
   }
   if(lord){
     dial(g,0,0,0,1.381,36)
     joint('Нимб часов',0,2.268,-.752)
     for(const d of sides){
       for(let j=0;j<17;j++){
         const t=j/16
         const a=vec(d*(.243+t*.437),t*.522,-.052)
         feather(g,a,[d*(1.878+.761*sin(t*2.61)),2.801*t-1.42,-.456],.224,.121,t<.5?red:blue,light)
         feather(g,a,[d*(1.186+.689*sin(t*2.61)),2.021*t-.736,-.289],.21,.171,brass,gold)
       }
       joint('Крыло времени',d*.357,1.652,-.491)
     }
   }
   g.mode=12
   g.tube(0,1.094,0,.376,.564,.976,blue,13,.671,0,turq)
   g.tube(0,.531,0,.674,.367,.747,ink,14,.637,0,red)
   for(const d of sides){
     for(let i=0;i<6;i++){
       const p=(u:number,y:number,z:number)=>vec(u*d,y-.113*i,z)
       g.rod(p(.016,1.893,.384),p(.553-i*.036,2.091,.09),.048,.025,gold,6)
       g.tri(p(.016,1.875,.361),p(.569-i*.029,2.11,.094),p(.262,1.731,.224),ink,turq,gold)
     }
     g.rod([d*.216,1.231,0],[d*.373,.573,.158],.184,.244,ink,9)
     g.rod([d*.373,.612,.158],[d*.343,.102,.018],.223,.116,blue,9)
     g.ball(d*.343,.123,.161,.163,.166,.317,brass,9,5)
   }
   dial(g,0,1.746,.404,.269,18)
   g.mode=12
   g.ball(0,2.422,0,.318,.43,.324,ink,14,8,0,blue)
   for(const d of sides){
     g.rod([0,2.51,.34],[.321*d,2.703,.091],.066,.093,gold,8)
     g.rod([d*.168,2.617,.148],[d*.461,3.239,-.138],.117,.005,gold,8)
     g.mode=4;g.rod([.013*d,2.45,.352],[.246*d,2.519,.214],.018,.044,ice,7)
     g.mode=12
     for(let j=0;j<5;j++)g.rod([d*(.012+j*.036),2.37,.319-.022*j],[d*(.009+j*.03),2.106,.215-.014*j],.013,.004,gold,5)
   }
   g.rod([0,2.652,.131],[0,3.477,-.156],.128,.003,brass,8)
 }
 g.mode=0
}
