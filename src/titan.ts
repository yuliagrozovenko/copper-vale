import {Geo,tau,PI,sin,cos,vec,type P} from './geo'
import type {Scene} from '@babylonjs/core/scene'
import type {ShaderMaterial} from '@babylonjs/core/Materials/shaderMaterial'
import type {TransformNode} from '@babylonjs/core/Meshes/transformNode'

const sides=[-1,1],gold=0xffaf39,bronze=0xb45820,bright=0xffe6a3,carbon=0x161624,
 steel=0x414860,ice=0x34e6ff,flame=0xff4814,white=0xfff9db

function plate(g:Geo,root:P,outer:P,ridge:P,tip:P,tint:number){
 g.tri(root,outer,ridge,carbon,tint,gold)
 g.tri(outer,ridge,tip,tint,bronze,bright)
 g.tri(root,ridge,tip,tint,gold,bright)
}
function orbit(g:Geo,x:number,y:number,z:number,r:number,n:number,c:number){
 const pt=(i:number,q:number)=>vec(x+r*q*sin(i*tau/n),y+r*q*cos(i*tau/n),z)
 for(let i=0;i<n;i++){
   g.quad(pt(i,.9),pt(i,1),pt(i+1,1),pt(i+1,.9),bronze,gold)
   g.tri(pt(i,.98),pt(i+.5,1.18),pt(i+1,.98),gold,c,bronze)
 }
}

export function forgeHelm(g:Geo,cryo:boolean){
 const c=cryo?ice:flame
 g.mode=12
 for(const d of sides){
   const p=(x:number,y:number,z:number)=>vec(x*d,y,z)
   const arc=cryo?[p(.121,.181,.045),p(.169,.267,-.012),p(.196,.39,-.06),p(.176,.467,.02)]:
    [p(.121,.135,.021),p(.236,.161,-.04),p(.273,.269,-.11),p(.207,.381,-.135)]
   for(let i=0;i<3;i++){
     g.rod(arc[i],arc[i+1],.059-.017*i,i===2?.001:.043-.017*i,i?bronze:carbon,8)
     g.ball(...arc[i],.058-i*.017,.054-i*.017,.056-i*.017,gold,8,4)
   }
   for(let i=0;i<4;i++){
     const a=p(.133,.157,.058-.041*i)
     plate(g,a,p(.087,.211,.119-.032*i),p(.181,.238-i*.02,.032-i*.033),p(.224+.024*i,.241-.026*i,-.168),steel)
   }
   g.rod(p(0,.177,.169),p(.142,.226,.069),.014,.028,gold,6)
   g.rod(p(.137,.151,.071),p(.124,.042,.076),.014,.004,bronze,6)
   g.mode=4;g.ball(...p(.127,.047,.079),.008,.024,.009,c,6,3);g.mode=12
 }
 orbit(g,0,.219,.164,.044,12,c)
 g.mode=4;g.ball(0,.217,.168,.026,.037,.021,c,8,4);g.mode=0
}
export function forgeShoulder(g:Geo,d:number,c:number){
 g.mode=12
 for(let j=0;j<4;j++){
   const h=.125-.067*j
   for(let i=0;i<9;i++){
     const pt=(k:number,r:number)=>vec(d*(.031*j+r*sin(PI*k/9)),h-.52*(r-.123),r*cos(PI*k/9))
     const a=pt(i,.12),b=pt(i+1,.12),l=pt(i,.2),v=pt(i+1,.2),f=pt(i+.5,.24)
     g.quad(a,b,v,l,carbon,j%2?steel:bronze)
     g.tri(l,v,f,steel,carbon,gold)
     g.rod(l,v,.007,.007,gold,4,false)
     if((i+j)%3===1){g.mode=4;g.tri(a,b,pt(i+.5,.18),c,bright,c);g.mode=12}
   }
 }
 for(let i=0;i<4;i++){
   const p=(x:number,y:number,z:number)=>vec(d*x,y,z-.084*i)
   plate(g,p(0,.031,.087),p(.102,.068,.168),p(.161,.131,.104),p(.304-.018*i,.189+.08*sin(i),-.029),steel)
 }
 orbit(g,.136*d,.002,.215,.062,10,c)
 g.mode=4;g.ball(.136*d,.002,.218,.042,.041,.016,c,9,4)
 g.mode=0
}
export function forgeWeapon(g:Geo,staff:boolean,c:number){
 g.mode=12
 g.tube(0,staff?-.64:-.37,0,.031,.036,staff?1.33:.61,carbon,8)
 for(let i=0;i<11;i++)g.band(0,-.309+.047*i,0,.032,.038,.019,i%3?bronze:gold,8)
 if(staff){
   for(const d of sides){
     g.rod([0,.36,0],[d*.186,.66,0],.039,.021,bronze,7)
     g.rod([d*.186,.66,0],[d*.245,.97,-.063],.024,.002,gold,6)
   }
   orbit(g,0,.838,0,.215,20,c)
   orbit(g,0,.838,.032,.15,12,c)
   g.mode=4;g.ball(0,.838,0,.095,.125,.095,flame,12,7,0,white)
 }else{
   // Symmetrical bevels, recessed fuller and a double swept guard.
   for(const d of sides){
     const rows=[[.138,.046],[.336,.14],[.476,.093],[1.13,.089],[1.26,.152],[1.532,0]]
     for(const side of sides)for(let i=1;i<rows.length;i++){
       const p=(j:number,w:number,z:number)=>vec(rows[j][1]*d*w,rows[j][0],side*z)
       g.quad(p(i-1,.04,.034),p(i-1,.79,.019),p(i,.79,.019),p(i,.04,.034),steel,carbon)
       g.quad(p(i-1,.79,.019),p(i-1,1,0),p(i,1,0),p(i,.79,.019),gold,white)
       g.mode=4;g.quad(p(i-1,0,.038),p(i-1,.069,.037),p(i,.069,.037),p(i,0,.038),flame,c);g.mode=12
     }
     plate(g,[0,.124,0],[d*.279,.19,0],[d*.178,.231,.063],[d*.383,.46,0],bronze)
     g.rod([0,.179,0],[d*.34,.068,0],.056,.004,gold,6)
     for(let i=0;i<7;i++){
       const h=.47+.091*i
       g.mode=4;g.rod([0,h,.04],[.047*d,h+.06,.035],.009,.002,c,4,false);g.mode=12
     }
   }
   orbit(g,0,.217,.056,.104,10,c)
   g.mode=4;g.ball(0,.211,.06,.062,.083,.061,c,9,5)
 }
 g.mode=0
}

export function forgeCreature(g:Geo,k:number,s:Scene,mat:ShaderMaterial,root:TransformNode,parts:TransformNode[]){
 function limb(name:string,x:number,y:number,z:number){
   const m=g.make(name,s,mat)
   m.parent=root;m.position.set(x,y,z);parts.push(m);g.mode=0
 }
 const giant=k===119
 if(giant||k===116){
   // An independent shoulder pivot for each gauntlet and a turning sun core.
   for(const d of sides){
     g.mode=12
     for(let i=0;i<4;i++)g.tube(0,-.26-.26*i,0,.387-i*.021,.338,.246,i%2?bronze:steel,9)
     g.ball(0,.027,0,.527,.42,.49,carbon,10,6,0,bronze)
     for(let i=0;i<4;i++){
       const p=(x:number,y:number,z:number)=>vec(d*x,y,z-i*.211)
       plate(g,p(-.31,.091,.26),p(.33,.096,.46),p(.23,.317,.35),p(.59,.73-.09*i,.174),steel)
     }
     for(let i=0;i<4;i++)g.tube((i-1.5)*.136,-1.47,.16,.071,.093,.37,steel,6)
     g.box(0,-1.07,0,.641,.432,.584,carbon)
     g.mode=4
     for(let i=0;i<3;i++)g.band(0,-.193-.26*i,0,.366,.377,.039,giant?flame:ice,9)
     limb('Кулак',.736*d,1.938,0)
   }
   g.mode=12;orbit(g,0,0,0,.502,20,gold)
   g.mode=4;orbit(g,0,0,.029,.351,12,giant?gold:ice)
   g.ball(0,0,.04,.263,.263,.184,giant?flame:ice,11,7,0,white)
   limb('Сердце печи',0,1.73,.544)
   for(const d of sides){
     g.mode=12
     const x=.311*d
     g.box(x,.188,.132,.556,.393,.731,steel)
     for(let j=0;j<4;j++)g.tube(x,.21+.224*j,0,.28,.33,.204,j%2?carbon:steel,8)
     g.rod([.13*d,2.411,.05],[.522*d,2.626,-.206],.182,.087,bronze,9)
     g.rod([.522*d,2.626,-.206],[.447*d,3.027,-.226],.094,.008,gold,9)
     g.rod([.04*d,2.439,.297],[.319*d,2.53,.121],.071,.099,bronze)
     for(let j=0;j<4;j++)g.rod([.077*d,1.95-.17*j,.42],[.741*d,2.04-.156*j,.06],.096,.125,bronze,6)
   }
   g.tube(0,.85,0,.45,.83,1.32,carbon,12,1,0,steel)
   g.ball(0,2.371,0,.33,.377,.333,carbon,12,6,0,steel)
   g.mode=4
   for(const d of sides)g.rod([d*.03,2.396,.335],[d*.236,2.454,.264],.023,.014,giant?flame:ice)
 }else if(k===115){
   for(const d of sides){
     const p=(x:number,y:number,z:number)=>vec(d*x,y,z)
     for(let j=0;j<7;j++){
       const v=.176*j
       g.mode=12;g.rod(p(.03,0,0),p(1.37-.11*j,.44-v,-.16),.062,.018,bronze,5)
       g.mode=4;g.tri(p(.01,0,0),p(1.37-.11*j,.435-v,-.16),p(1.18-.14*j,.189-v,-.16),flame,bronze,white)
     }
     limb('Крыло угля',.18*d,.12,-.06)
   }
   g.ball(0,0,0,.217,.42,.236,carbon,9,6)
   g.mode=4;g.ball(0,.218,.179,.137,.116,.148,flame)
 }else if(k===117){
   for(const d of sides){g.mode=12;orbit(g,0,0,0,d<0?.69:.493,12,gold);limb('Печать шлака',0,0,0)}
   g.mode=4;g.ball(0,0,0,.341,.48,.34,flame,9,5,0,bright)
   for(let j=0;j<8;j++)g.rod([0,0,0],[.33*sin(j*2.35),1.324-.063*j,.32*cos(j*2.35)],.144,.007,j%2?flame:gold,6)
 }else if(k===114){
   for(const d of sides){
     g.mode=12;g.ball(0,.068,.218,.17,.16,.246,steel,9,6,0,bronze)
     for(const j of sides)g.rod([0,.065,.222],[.071*d,j*.106,.57],.088,.011,gold,6)
     limb('Клешня',.484*d,.413,.225)
   }
   for(const d of sides)for(let i=0;i<4;i++){
     const a=vec(d*.343,.317,.144-i*.132),b=vec(d*(.914-.046*i),.443,.273-i*.214)
     g.rod(a,b,.071,.053,bronze);g.rod(b,[b[0]+d*.057,.02,b[2]],.063,.004,steel)
   }
   g.ball(0,.401,0,.546,.274,.434,steel,12,6,0,bronze)
   g.mode=4;for(const d of sides)g.ball(.18*d,.477,.39,.066,.059,.059,gold)
 }else{
   for(let i=0;i<4;i++){
     g.mode=12;g.tube(0,-.59,0,.105,.173,.615,carbon,7)
     g.band(0,-.475,0,.135,.152,.083,bronze,7)
     limb('Копыто',(i%2?.274:-.274),.644,i<2?.358:-.358)
   }
   g.mode=12;g.ball(0,.814,0,.543,.574,.933,carbon,13,7,0,bronze)
   for(let i=0;i<6;i++)g.rod([0,1,.519-.19*i],[0,1.646-i*.087,.222-.21*i],.176,.005,steel)
   g.ball(0,.713,.741,.432,.481,.533,steel)
   g.ball(0,.598,1.173,.232,.163,.189,bronze)
   for(const d of sides){
     g.mode=12;g.rod([.196*d,.532,1.085],[.426*d,.956,1.21],.101,.006,bright)
     g.mode=4;g.ball(.22*d,.854,1.121,.064,.043,.039,flame)
   }
 }
 g.mode=0
}
