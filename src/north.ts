import {Geo,tau,PI,sin,cos,vec,blend,type P} from './geo'
import type {Scene} from '@babylonjs/core/scene'
import type {ShaderMaterial} from '@babylonjs/core/Materials/shaderMaterial'
import type {TransformNode} from '@babylonjs/core/Meshes/transformNode'

const sides=[-1,1],snow=0xe7fbff,slate=0x304660,deep=0x142539,iron=0x547994,fur=0x92806c,
 amber=0xffbc53,brass=0xb06e32,pearl=0xffe6bc,ice=0x61ffef,night=0x132940
function branch(g:Geo,line:P[],size:number,c:number,end:number){
 for(let j=1;j<line.length;j++){
   const k=(j-1)/(line.length-1),n=j/(line.length-1)
   g.rod(line[j-1],line[j],size*(1-k),size*(1-n)+.001,blend(c,end,k),7,false)
 }
}
export function antlerHelm(g:Geo,c:number){
 for(const d of sides){
   g.mode=12
   const pt=(x:number,y:number,z:number)=>vec(d*x,y,z)
   branch(g,[pt(.084,.137,.075),pt(.172,.212,.06),pt(.256,.263,.004),pt(.28,.361,-.068),pt(.247,.427,-.097)],.037,brass,pearl)
   branch(g,[pt(.18,.22,.059),pt(.212,.331,.074),pt(.194,.382,.078)],.019,amber,pearl)
   g.rod(pt(0,.202,.139),pt(.133,.157,.052),.016,.016,amber,7,false)
   g.rod(pt(.119,.162,.079),pt(.126,.072,.077),.024,.016,iron,8)
   g.rod(pt(.126,.08,.08),pt(.102,.019,.124),.02,.007,amber)
 }
 g.mode=12;g.ball(0,.185,.146,.041,.063,.021,brass,8,4)
 g.mode=4;g.ball(0,.184,.161,.027,.049,.014,c,8,4);g.mode=0
}
export function wolfShoulder(g:Geo,d:number,c:number){
 const pt=(x:number,y:number,z:number)=>vec(d*x,y,z)
 for(let i=0;i<3;i++){
   const x=d*(.117-i*.018),y=-.123+.082*i,r=.127+.012*i
   g.mode=12;g.tube(x,y,0,r,r-.009,.09,deep,12,1.25,0,iron)
   g.band(x,y,0,r+.007,r+.006,.019,amber,12,1.25)
   for(let j=-1;j<2;j++)g.rod(pt(.107+j*.062,y,.169),pt(.137+j*.06,y+.052,.17),.006,.005,pearl,5,false)
 }
 // Tufts beneath the overlapping plates, then the gold wolf mask.
 g.mode=0
 for(let j=0;j<20;j++){
   const a=j*tau/20,x=.108+.142*cos(a),z=.167*sin(a)
   g.tri(pt(x,.092,z),pt(x+.036,.123,z-.042),pt(x+.081*cos(a),-.051+.05*sin(j*9),z*1.25),snow,fur,slate)
 }
 g.mode=12
 g.ball(.121*d,.114,0,.148,.11,.182,iron,12,6,0,deep)
 g.ball(.26*d,.096,0,.116,.084,.085,brass,9,5,0,amber)
 for(const s of sides){
   branch(g,[pt(.121,.174,.098*s),pt(.164,.231,.135*s),pt(.154,.307,.156*s)],.057,brass,pearl)
   g.rod(pt(.123,.184,.123*s),pt(.298,.14,.054*s),.029,.013,amber,7)
   g.mode=4;g.ball(.252*d,.126,.089*s,.038,.012,.014,c,6,4)
   g.mode=12;g.rod(pt(.31,.081,.047*s),pt(.317,.006,.052*s),.018,.001,snow)
 }
 g.ball(.357*d,.123,0,.037,.03,.046,deep,7,4);g.mode=0
}
export function northernWeapon(g:Geo,horn:boolean,c:number){
 g.mode=12
 if(horn){
   const at=(t:number)=>vec(0,.053+.71*sin(t*2.35),.048+.458*(1-cos(t*2.35)))
   const r=(t:number)=>.024+.043*t+.15*t**5
   for(let i=0;i<22;i++){
     const a=i/22,b=(i+1)/22
     g.rod(at(a),at(b),r(a),r(b),i%4?i>13?iron:pearl:brass,12,false)
     if(i%4===0||i===21)g.rod(at(b-.017),at(b),r(b)+.01,r(b)+.01,amber,12,false)
   }
   g.rod(at(.995),at(1),.213,.216,night,12)
   g.mode=4;g.rod(at(1),at(1.001),.136,.122,c,12)
   for(const d of sides){
     g.mode=12;branch(g,[[d*.126,.701,.662],[d*.231,.823,.528],[d*.251,.948,.29],[d*.187,.993,.194]],.056,brass,pearl)
     g.mode=4;g.ball(d*.128,.725,.678,.025,.048,.045,c,8,4)
   }
 }else{
   g.tube(0,-.418,0,.027,.038,1.39,deep,9)
   for(let j=-4;j<=10;j++)g.band(0,j*.09,0,.039,.037,.027,amber,9)
   g.ball(0,-.439,0,.055,.079,.055,brass,9,4)
   g.tube(0,.773,0,.069,.061,.266,brass,8)
   const arc=(t:number,d:number,y:number)=>vec(d*(.009+.092*(1-t)),.89+.137*sin(PI*t)-.186*t*t+y*(1-t)*.161,.041+t*.577)
   for(let i=0;i<10;i++)for(const d of sides){
     const u=i*.1,v=(i+1)*.1
     for(const j of sides)g.quad(arc(u,d,0),arc(u,0,j),arc(v,0,j),arc(v,d,0),j>0?iron:slate,i===9?pearl:snow)
     g.mode=4;g.rod(arc(u,d*1.04,0),arc(v,d*1.04,0),.009,.008,c,5,false);g.mode=12
   }
   g.rod([0,.899,0],[0,.895,-.251],.129,.105,iron,8)
   g.rod([0,.895,-.216],[0,.895,-.261],.133,.132,amber,8)
   g.mode=4;g.ball(0,.917,0,.141,.064,.071,c,10,5)
 }
 g.mode=0
}
export function northernLights(g:Geo){
 g.mode=4
 for(let j=0;j<3;j++){
   const at=(i:number,u:number)=>vec(.227*cos(j*2.094+i*.232),i*.049+u*(.04+.04*sin(.59*i)),.227*sin(j*2.094+i*.232))
   for(let i=0;i<24;i++)g.quad(at(i,0),at(i+1,0),at(i+1,1),at(i,1),j===0?0xc579ff:0x11a69f,j===1?0x65efee:snow)
 }
}
// Local +Z points toward the target. Each leg bends at a different hock.
export function northernCreature(g:Geo,k:number,s:Scene,mat:ShaderMaterial,root:TransformNode,parts:TransformNode[]){
 function limb(name:string,x:number,y:number,z:number){
   const m=g.make(name,s,mat)
   m.parent=root;m.position.set(x,y,z);parts.push(m);g.mode=0
 }
 const stag=k===131,bear=k===130,owl=k===127
 if(stag||bear){
   const h=stag?1.38:.826,w=stag?.314:.42,coat=stag?0xadc8cf:0xe9e6d9
   for(const f of [1,-1])for(const d of sides){
     const j=vec(0,-.405*h,f>0?.02:.241),heel=vec(0,-.69*h,f>0?-.062:-.113),paw=vec(0,-h+.09,.018)
     g.rod([0,0,0],j,w*.584,w*.388,coat,10)
     g.ball(0,-.077,0,w*.708,.448,w*.946,coat,11,6,0,stag?slate:fur)
     g.rod(j,heel,w*.39,w*.22,coat,9)
     g.ball(...heel,w*.276,.12,w*.34,slate,8,4)
     g.rod(heel,paw,w*.24,w*.19,stag?deep:fur,9)
     g.mode=12;g.rod(heel,[heel[0],heel[1]-.068,heel[2]+.025],w*.279,w*.285,amber,9)
     g.ball(...paw,w*.38,.117,w*.62,night,9,5)
     limb('Шаг',w*d,h,f*.65)
   }
   // The entire head, including the tines and earrings, follows a single neck pivot.
   if(stag){
     for(const d of sides){
       const pt=(x:number,y:number,z:number)=>vec(d*x,y,z)
       g.mode=12
       branch(g,[pt(.13,.185,.069),pt(.36,.43,.042),pt(.72,.613,-.086),pt(1.24,.767,-.31),pt(1.6,1.21,-.51),pt(1.74,1.81,-.53)],.103,brass,pearl)
       for(let j=0;j<5;j++){
         const x=.38+.268*j,y=.43+.119*j+.25*(j===4?1:0),z=.068-j*.137
         const scale=.75+.27*sin(j*.92)
         branch(g,[pt(x,y,z),pt(x+.056,y+.26,z),pt(x-.008,y+.616*scale,z-.07),pt(x+.185,y+scale,z-.156)],.061,amber,snow)
         g.mode=4;branch(g,[pt(x+.038,y+.46*scale,z-.048),pt(x+.192,y+.652*scale,z+.08),pt(x+.225,y+.895*scale,z+.106)],.035,ice,snow)
         g.mode=12
         if(j%2){
           g.rod(pt(x,y,z),pt(x,y-.366,z),.008,.007,amber,5,false)
           g.mode=4;g.ball(...pt(x,y-.43,z),.042,.117,.042,ice,7,4);g.mode=12
         }
       }
       branch(g,[pt(.205,.27,.11),pt(.38,.466,.399),pt(.48,.95,.583)],.057,amber,pearl)
       g.mode=0;g.rod(pt(.129,.136,0),pt(.511,.333,-.011),.097,.004,snow,8)
       g.tri(pt(.185,.058,.071),pt(.514,.333,0),pt(.202,.229,.093),slate,pearl,fur)
     }
   }else for(const d of sides)g.ball(.219*d,.245,0,.114,.12,.073,coat,10,5,0,deep)
   g.ball(0,0,0,stag?.222:.308,.293,.311,coat,15,9,0,snow)
   g.rod([0,.025,.086],[0,-.229,.444],.213,.134,coat,11)
   g.ball(0,-.239,.478,.126,.088,.101,night,11,6)
   for(const d of sides){
     g.ball(.171*d,.032,.205,.068,.072,.081,deep,10,6)
     g.mode=4;g.ball(.191*d,.044,.248,.055,.031,.048,stag?ice:amber,10,5)
     g.mode=12;g.rod([.064*d,.153,.279],[.244*d,.091,.234],.034,.022,stag?amber:snow,7)
     g.mode=0
   }
   if(stag){
     g.mode=12;g.rod([0,.206,.246],[0,-.121,.409],.042,.012,amber,7)
     g.mode=4;g.ball(0,.181,.26,.05,.106,.064,ice,9,5)
   }
   limb('Венец северных звёзд',0,h+(stag?1.04:.36),1.08)
   g.ball(0,h,0,w*1.65,w*1.59,1.134,coat,16,10,0,snow)
   g.rod([0,h,.417],[0,h+(stag?1.025:.359),1.015],w*1.36,w*.708,coat,14)
   for(let i=0;i<25;i++){
     const a=tau*i/25,x=.444*cos(a),z=.744+.398*sin(a),v=h+.287-.184*sin(a)
     g.tri([x,v,z],[x+.123*cos(a+1.57),v,z+.122*cos(a)],[x*1.17,v-.434-.24*cos(i*7.9),z*1.106],snow,coat,stag?iron:fur)
   }
   g.mode=12;g.rod([0,h+.533,.755],[0,h+.644,.806],w*1.029,w*1.011,brass,14)
   g.mode=4;g.ball(0,h+.325,1.118,.119,.201,.107,ice,10,5)
 }else if(k===128){
   for(const d of sides){
     g.mode=12;g.rod([0,0,0],[.104*d,-.79,.16],.177,.107,iron,9)
     wolfShoulder(g,d,ice)
     g.ball(.105*d,-.784,.16,.15,.164,.175,amber,9,5)
     if(d>0)northernWeapon(g,false,ice)
     limb('Рука ярла',.489*d,1.78,0)
     g.mode=12;g.tube(.216*d,.01,0,.137,.184,1.02,deep,9,1.31)
     g.ball(.216*d,.532,.19,.175,.181,.134,amber,9,5)
     limb('Поножа',0,0,0)
   }
   g.mode=12;g.tube(0,.625,0,.49,.332,.563,slate,12);g.tube(0,1.17,0,.37,.571,.772,iron,12,.83,0,deep)
   g.ball(0,2.067,0,.307,.41,.284,deep,12,7)
   for(const d of sides){
     g.mode=12;branch(g,[[.214*d,2.21,0],[.511*d,2.377,-.076],[.44*d,2.749,0]],.109,brass,pearl)
     g.rod([.086*d,1.271,.32],[.36*d,1.833,.362],.061,.042,amber,6)
     g.mode=4;g.ball(.113*d,2.117,.261,.093,.027,.053,ice,8,4)
   }
   g.ball(0,1.554,.412,.12,.21,.08,ice,9,5)
 }else if(k===126){
   for(const d of sides){
     g.ball(d*.293,0,0,.412,.069,.228,slate,9,5)
     limb('Ласт',d*.286,.201,.137)
   }
   g.ball(0,.321,-.145,.427,.346,.866,iron,14,7,0,snow)
   g.ball(0,.579,.41,.312,.31,.361,iron,14,8,0,snow)
   for(const d of sides){
     g.ball(.194*d,.652,.646,.069,.076,.053,deep,9,5)
     g.ball(.19*d,.666,.694,.018,.018,.013,snow,6,4)
     g.rod([.132*d,.486,.71],[.14*d,.226,.789],.054,.003,pearl,8)
     for(let j=0;j<4;j++)g.rod([.104*d,.55,.776],[.42*d,.47+.036*j,.766],.007,.002,pearl,4,false)
   }
   g.ball(0,.573,.754,.101,.064,.05,deep,9,5)
 }else{
   for(const d of sides){
     for(let j=0;j<12;j++){
       const z=.4-.052*j,x=(.841+.419*sin(.21*j))*d
       g.tri([0,.07,z],[x,-.21,z-.47],[0,.065,z-.26],owl?snow:iron,j%2?ice:slate,owl?slate:ice)
     }
     limb('Маховое перо',.18*d,0,0)
   }
   g.ball(0,0,0,.343,owl?.415:.167,.479,owl?snow:slate,12,6,0,iron)
   if(owl){
     g.ball(0,.317,.231,.361,.313,.279,snow,12,7)
     g.rod([0,.254,.481],[0,.157,.581],.064,.007,brass,7)
   }else branch(g,[[0,0,-.214],[0,-.147,-.961],[0,.067,-1.749]],.073,iron,ice)
   for(const d of sides){
     g.mode=0;g.ball(.152*d,owl?.356:.085,.423,.127,.144,.082,night,9,5)
     g.mode=4;g.ball(.149*d,owl?.355:.086,.49,.081,.084,.035,owl?amber:ice,8,4)
   }
 }
 g.mode=0
}
