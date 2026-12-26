import {Geo,tau,PI,sin,cos,vec,blend,type P} from './geo'
import type {Scene} from '@babylonjs/core/scene'
import type {ShaderMaterial} from '@babylonjs/core/Materials/shaderMaterial'
import type {TransformNode} from '@babylonjs/core/Meshes/transformNode'

const sides=[-1,1],ivory=0xfff1de,indigo=0x211948,lapis=0x364aad,gold=0xf5bd67,
 sea=0x09636f,foam=0x69ffdf,lavender=0x9463b9,rose=0xff87d3

// Central shaft, overlapping barbs and the four nested rings of the eyespot.
function plume(g:Geo,root:P,a:number,r:number,width:number,pearl:number,dense=false){
 const point=(t:number,u:number,z=0)=>vec(root[0]+r*t*sin(a)+width*u*cos(a),root[1]+r*t*cos(a)-width*u*sin(a),root[2]+z*width)
 g.mode=12
 const n=dense?12:5
 for(let j=0;j<n;j++){
   const t=j/n,b=(j+1)/n,w=Math.pow(sin(PI*Math.pow(b,.99)),.52)*(.43+.83*t)
   for(const d of sides){
     const shade=blend(indigo,sea,t),edge=blend(lapis,pearl,.18+.72*t)
     g.tri(point(t,0,.03),point(b,0,.06),point(b+.075,d*w),shade,edge,pearl)
     g.tri(point(t,0,.03),point(b+.075,d*w),point(t+.047,d*w*.88),sea,edge,lavender)
   }
 }
 g.rod(point(.06,0,.07),point(.74,0,.079),width*.035,width*.014,gold,4,false)
 for(let row=0;row<4;row++){
   const k=[1,.827,.576,.351][row],c=[gold,foam,lapis,indigo][row],o=.09+.016*row
   g.mode=row===1?4:12
   const pt=(i:number)=>point(.777+.142*k*cos(i*tau/n),.79*k*sin(i*tau/n),o)
   for(let j=0;j<n;j++)g.tri(point(.777,0,o),pt(j),pt(j+1),c,c,c)
 }
 g.mode=0
}
export function fanHelm(g:Geo,c:number){
 for(const d of sides){
   for(let j=0;j<3;j++)plume(g,[d*.092,.136,.021-j*.042],d*(.29+j*.34),.305-j*.044,.041,c)
   g.mode=12
   g.rod([0,.183,.137],[d*.124,.215,.05],.014,.012,gold,7,false)
   g.rod([d*.124,.215,.05],[d*.146,.096,-.026],.014,.008,ivory,7,false)
 }
 g.mode=4;g.ball(0,.204,.149,.019,.032,.011,c,8,4)
 g.mode=0
}
export function fanShoulder(g:Geo,d:number,c:number){
 g.mode=12
 for(let j=0;j<3;j++){
   const h=-.081+.064*j,u=.07*d+j*.017*d,w=.128+j*.009
   g.tube(u,h,0,w,w*.94,.063,indigo,12,1.19,0,sea)
   g.band(u,h,0,w+.006,w,.019,gold,12,1.19)
   for(let q=0;q<5;q++){
     const a=q*.433-.5
     g.ball(u+d*w*sin(a),h+.037,w*1.183*cos(a),.009,.013,.008,ivory,6,3)
   }
 }
 g.ball(.107*d,.076,0,.146,.069,.179,sea,12,5,0,indigo)
 for(let j=0;j<6;j++)plume(g,[d*.153,.038,.158-j*.057],d*(.72+j*.198),.24+.106*sin(j*.8),.065,c)
 g.mode=12;g.rod([.032*d,.144,.143],[.27*d,.007,.164],.02,.014,gold,6)
 g.mode=4;g.ball(.14*d,.056,.197,.027,.039,.017,c,8,5);g.mode=0
}
export function gardenWeapon(g:Geo,shuttle:boolean,c:number){
 g.mode=12
 g.tube(0,-.331,0,.026,.031,shuttle?1.13:.66,indigo,9)
 for(let i=0;i<6;i++)g.band(0,i*.083-.22,0,.033,.036,.027,gold,9)
 if(shuttle){
   for(const d of sides){
     const pt=(j:number,w:number)=>vec(d*w*sin(j*PI/12),.41+.065*j,0)
     for(let j=0;j<12;j++){
       g.mode=12;g.quad(pt(j,.136),pt(j,.208),pt(j+1,.208),pt(j+1,.136),lavender,gold)
       g.mode=4;g.rod(pt(j,.112),pt(j+1,.112),.009,.008,c,4,false)
     }
     plume(g,[0,.396,0],d*.61,.48,.067,c)
   }
   g.mode=4;g.ball(0,.833,0,.071,.202,.069,c,10,6,0,ivory)
 }else for(const d of sides){
   const p=(j:number,u:number,v:number)=>vec(d*(u+.19*(j/8)**2),d*(.238+.098*j),v)
   for(let j=0;j<8;j++){
     g.mode=12
     const w=(j:number)=>.12*sin(PI*(.2+.8*j/8))
     for(const f of sides){
       g.quad(p(j,0,.037*f),p(j,w(j),0),p(j+1,w(j+1),0),p(j+1,0,.037*f),sea,ivory)
       g.quad(p(j,-w(j)*.55,0),p(j,0,.037*f),p(j+1,0,.037*f),p(j+1,-w(j+1)*.55,0),gold,lapis)
       g.mode=4;g.rod(p(j,0,.037*f),p(j+1,0,.037*f),.011,.008,c,4,false);g.mode=12
     }
   }
   for(const f of sides)plume(g,[0,d*.184,0],(d<0?PI:0)+f*1.01,.327,.055,c)
   g.mode=4;g.ball(0,d*.21,0,.059,.059,.059,c,8,4)
 }
 g.mode=0
}
export function royalFeathers(g:Geo){
 for(let j=0;j<6;j++){
   const a=tau*j/6
   plume(g,[.165*sin(a),.163*j,.165*cos(a)],.62*sin(a),.267,.046,j%2?foam:rose)
 }
}
export function gardenCreature(g:Geo,k:number,s:Scene,mat:ShaderMaterial,root:TransformNode,parts:TransformNode[]){
 function limb(name:string,x:number,y:number,z:number){
   const m=g.make(name,s,mat)
   m.parent=root;m.position.set(x,y,z);parts.push(m);g.mode=0
 }
 const royal=k===125
 if(royal||k===122){
   for(const d of sides){
     for(let j=0;j<8;j++)plume(g,[0,.045,-.111*j],d*(2.15+.12*j),.771+.148*sin(j*.68),.16,royal?foam:rose)
     g.mode=12;g.ball(.16*d,0,-.319,.191,.363,.761,royal?sea:lavender,12,6,0,gold)
     limb('Крыло ибиса',.371*d,1.127,.211)
   }
   if(royal){
     for(let j=-15;j<=15;j++)plume(g,[0,0,-.112],j*.11,3.98+.174*cos(j*2.7),.26,j%3?foam:rose,true)
     for(let j=-10;j<=10;j++)plume(g,[0,0,.041],j*.172,2.77+.144*cos(j*3),.253,j%3?foam:rose,true)
     for(let j=-8;j<=8;j++)plume(g,[0,0,.108],j*.222,1.75,.199,gold)
     limb('Тысяча глаз',0,1.05,-.682)
   }
   const blue=royal?lapis:0x9b839f
   for(const d of sides){
     g.mode=12
     g.rod([d*.216,.06,.142],[d*.185,.89,0],.047,.096,gold,7)
     for(const j of [-1,0,1])g.rod([d*.218,.077,.14],[d*.211+j*.112,.04,.47],.044,.01,ivory,5)
     for(let j=0;j<3;j++)g.tube(.207*d,.28+.111*j,.085,.081,.079,.031,indigo,7)
   }
   g.ball(0,1.04,-.092,.55,.586,.822,blue,14,9,0,sea)
   const neck=[vec(0,1.03,.22),vec(0,1.47,.56),vec(0,1.92,.427),vec(0,2.241,.48)]
   for(let j=0;j<3;j++){
     const a=neck[j],b=neck[j+1]
     g.rod(a,b,.334-.054*j,.28-.054*j,blue,14,false)
     g.ball(...a,.334-.054*j,.321,.334-.054*j,blue,12,7)
     g.tube(...b,.297-.054*j,.298-.054*j,.049,gold,12)
   }
   g.ball(0,2.333,.58,.297,.29,.327,blue,16,9,0,sea)
   g.rod([0,2.306,.776],[0,2.194,royal?1.173:1.591],.116,.012,gold,8)
   for(const d of sides){
     g.ball(d*.195,2.393,.799,.101,.092,.057,indigo,9,6)
     g.mode=4;g.ball(d*.201,2.395,.843,.064,.043,.039,royal?foam:rose,9,5)
     for(let j=0;j<3;j++)plume(g,[d*.087,2.549,.477-j*.07],d*(.28+j*.34),.713-j*.133,.096,foam)
     for(let j=0;j<6;j++)plume(g,[d*.29,1.57,.61-j*.141],d*(2.22+j*.097),.469,.095,foam)
   }
 }else if(k===121){
   for(const d of sides){
     for(let j=0;j<6;j++)plume(g,[0,0,0],d*(.556+j*.47),1.25+.32*cos(j*1.2),.341,j%2?rose:ivory)
     limb('Шёлковое крыло',.084*d,0,0)
   }
   g.ball(0,0,0,.164,.525,.157,indigo,9,5,0,lavender)
   for(const d of sides)g.rod([0,.44,0],[d*.288,.911,.189],.021,.009,gold,5)
 }else if(k===123){
   for(const d of sides){
     for(let j=0;j<6;j++){
       const a=j*PI/6
       const at=(i:number)=>vec(d*.58*cos(a)+.11*sin(i),-.296*i,.48*sin(a)*d+.041*i)
       for(let i=0;i<5;i++)g.rod(at(i),at(i+1),.061-i*.009,.046-i*.009,i%2?lavender:rose,5,false)
     }
     limb('Щупальца',0,0,0)
   }
   g.mode=4;g.ball(0,.261,0,.79,.51,.79,rose,14,8,0,lavender)
   g.mode=12;g.band(0,.041,0,.762,.791,.112,gold,14)
 }else{
   const lynx=k===124,coat=lynx?0x523e86:0xe4c7c0
   for(const f of sides)for(const d of sides){
     g.mode=0;g.ball(0,-.19,0,.119,.265,.143,coat,8,4)
     g.ball(0,-.441,.072,.118,.128,.239,ivory,8,4)
     limb('Лапка',.229*d,.58,.351*f)
   }
   g.ball(0,.737,-.087,.411,.421,.731,coat,13,7,0,ivory)
   g.ball(0,.985,.449,.343,.322,.345,coat,12,7,0,ivory)
   g.ball(0,.894,.706,.176,.149,.17,ivory,9,5)
   g.ball(0,.952,.856,.057,.044,.048,indigo,7,4)
   for(const d of sides){
     g.rod([.164*d,1.171,.433],[.38*d,lynx?1.57:1.96,.28],.133,.018,coat,8)
     g.tri([.121*d,1.249,.544],[.253*d,1.249,.54],[.38*d,lynx?1.529:1.9,.314],rose,lavender,rose)
     g.ball(.189*d,1.009,.717,.061,.071,.049,indigo,8,5)
     g.mode=4;g.ball(.189*d,1.022,.758,.029,.037,.021,foam,7,4);g.mode=0
     for(let i=0;i<3;i++)g.rod([.122*d,.904,.813],[.429*d,.914+.039*i,.791],.006,.002,ivory,4,false)
     if(lynx)for(let j=0;j<4;j++)plume(g,[.3*d,.897,.297-j*.186],d*1.21,.36,.105,gold)
   }
   if(lynx)g.rod([0,.77,-.58],[0,1.15,-1.47],.126,.05,lavender,8)
   else g.ball(0,.844,-.783,.197,.216,.204,ivory,8,4)
 }
 g.mode=0
}
