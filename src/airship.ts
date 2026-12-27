import {Geo,tau,PI,sin,cos,vec,blend} from './geo'
import type {Scene} from '@babylonjs/core/scene'
import type {ShaderMaterial} from '@babylonjs/core/Materials/shaderMaterial'
import type {TransformNode} from '@babylonjs/core/Meshes/transformNode'

const sides=[-1,1],gold=0xe59a42,light=0xffe6aa,ice=0x65feff,blue=0x106390,night=0x0d152f,iron=0x40516a
// All metal parts of a compass share the same local plane.
function compass(g:Geo,x:number,y:number,z:number,r:number,c:number,n=16){
 const p=(j:number,w:number,h=0)=>vec(x+r*w*cos(j*tau/n),y+r*w*sin(j*tau/n),z+r*h)
 g.mode=12
 for(let j=0;j<n;j++){
   g.quad(p(j,1),p(j+1,1),p(j+1,.75,.19),p(j,.75,.19),gold,light)
   g.tri(p(j,.77,.17),p(j+1,.77,.17),p(0,0,.26),blue,night,night)
   if(j%2===0)g.tri(p(j,.95,.23),p(j-.91,.24,.31),p(j+.91,.24,.31),light,gold,light)
 }
 g.mode=4;g.ball(x,y,z+r*.32,r*.22,r*.22,r*.16,c,7,4)
 g.mode=12
}
export function navigatorPlate(g:Geo,d:number,c:number){
 g.mode=12
 for(let i=0;i<4;i++){
   const h=.077-.052*i
   g.ball(.061*d,h,0,.171-.013*i,.093,.162-.006*i,i%2?blue:iron,12,5,0,night)
   g.band(d*.061,h-.047,0,.159-i*.012,.15-i*.01,.011,gold,12)
 }
 for(let i=0;i<4;i++){
   const p=(s:number,t:number)=>vec(d*(.085+.215*s+.039*t),.046+.205*s-.166*t,.129-.068*i-.147*s)
   g.quad(p(0,0),p(.21,.426),p(1,0),p(.55,-.167),night,blue)
   g.rod(p(0,0),p(1,0),.009,.004,light,5,false)
 }
 compass(g,.075*d,.022,.15,.081,c,12)
 g.mode=0
}
export function navigatorCrown(g:Geo,c:number){
 g.mode=12
 for(const d of sides){
   for(let j=0;j<3;j++){
     const a=vec(d*.1,.211,.061-.041*j),b=vec(d*(.203+.026*j),.353-.026*j,-.107-.061*j)
     g.tri(a,b,[d*.136,.229,-.038-.046*j],gold,light,blue)
     g.rod(a,b,.006,.003,light,5,false)
   }
   for(let i=0;i<8;i++){
     const p=(j:number)=>vec(d*.13*sin(j*.193),.185+.035*sin(j*.31),.144*cos(j*.193))
     g.rod(p(i),p(i+1),.012,.011,gold,5,false)
   }
 }
 compass(g,0,.203,.142,.039,c,12)
 g.mode=0
}
export function airWeapon(g:Geo,ranged:boolean,c:number){
 g.mode=12
 g.tube(0,-.442,0,.031,.023,1.28,night,9,1,0,blue)
 for(let i=0;i<10;i++)g.tube(0,-.399+.125*i,0,.038,.033,.039,gold,9,1,0,light)
 if(ranged){
   for(const d of sides){
     const p=(a:number)=>vec(d*(.023+.182*sin(PI*a)),.65+.544*a,.084*cos(PI*a))
     for(let j=0;j<10;j++)g.rod(p(j/10),p((j+1)/10),.026-.0015*j,.023-.0015*j,gold,7,false)
     g.mode=4
     for(let i=0;i<5;i++)g.rod([0,.963,0],p(i*.153+.18),.006,.002,ice,4)
     g.mode=12
   }
   for(let i=0;i<8;i++)g.tube(0,.387+.033*i,0,.054+.004*i,.054+.004*i,.018,gold,10)
   g.mode=4;g.ball(0,.96,0,.098,.127,.098,c,12,7,0,ice)
 }else{
   for(let j=0;j<5;j++){
     const p=(a:number,t:number,z=0)=>vec(t*cos(a+j*tau/5),.786+t*sin(a+j*tau/5),z)
     for(let i=0;i<7;i++){
       const t=i/7,v=(i+1)/7
       const edge=(u:number,h:number)=>p(.492*u*u+h*.443*(1.-u*u),.147+.367*u,.076*h)
       g.quad(edge(t,0),edge(t,1),edge(v,1),edge(v,0),night,blue)
       g.rod(edge(t,1),edge(v,1),.014,.011,light,5,false)
       g.rod(edge(t,0),edge(v,0),.014,.009,gold,5,false)
     }
   }
   compass(g,0,.786,.06,.201,c)
 }
 g.mode=0
}
export function cometGlow(g:Geo){
 g.mode=4
 for(let j=0;j<3;j++){
   const p=(t:number)=>vec(.231*cos(j*tau/3+2*t),.611-.639*t+.041*j,.231*sin(j*tau/3+2*t))
   g.ball(...p(0),.042,.059,.042,light,8,4,0,ice)
   for(let i=0;i<9;i++)g.rod(p(i/9),p((i+1)/9),.022-.0024*i,.02-.0022*i,blend(0xffcc48,0xff372a,i/9),4,false)
 }
 g.mode=0
}
export function airEnemy(g:Geo,k:number,s:Scene,mat:ShaderMaterial,root:TransformNode,parts:TransformNode[]){
 function part(name:string,x:number,y:number,z:number){
   const m=g.make(name,s,mat)
   m.parent=root;m.position.set(x,y,z);parts.push(m);g.mode=0
 }
 const ray=k===197
 if(ray||k===196){
   const r=ray?1:.63
   // Swept pectoral fins with a raised spine, curved trailing edge, luminous ocelli.
   for(const d of sides){
     const pt=(t:number,a:number,offset=0)=>vec(r*d*3.79*t,r*(.064+.842*t*t+.232*sin(t*PI)*sin(a*PI)+offset),r*(1.07-1.6*t*t-a*2.35*(1.-t)+.443*t))
     for(let i=0;i<16;i++){
       const t=i/16,u=(i+1)/16
       for(let j=0;j<8;j++){
         g.mode=j===1?4:12
         const a=j/8,b=(j+1)/8
         g.quad(pt(t,a),pt(t,b),pt(u,b),pt(u,a),j===1?ice:j===7?gold:night,j===1?blue:j===7?light:ray?0x145375:0x913a36)
       }
       g.mode=12;g.rod(pt(t,0),pt(u,0),.094-.085*t,.094-.085*u,gold,6,false)
       if(i%2!==0&&i<14){
         g.mode=4;g.rod(pt(t,.27,-.015),pt(t,.93,-.016),.021,.003,ice,4,false)
         g.mode=12
         g.ball(...pt(t,.532),.095,.055,.119,gold,8,4)
         g.mode=4;g.ball(...pt(t,.532,-.038),.067,.041,.087,ice,7,4)
       }
     }
     part('Плавник Керна',d*.327,.074,.052)
   }
   for(let j=0;j<16;j++){
     const p=(a:number)=>vec(.243*sin(.39*a),-.094*a+.0054*a*a,-.19*a)
     g.mode=j%4===2?4:12;g.rod(p(j),p(j+1),.19-.011*j,.179-.011*j,j%4===2?ice:night,8,false)
   }
   part('Хвост ската',0,.01,-1.03)
   g.mode=12;g.ball(0,0,0,.927,.493,1.58,blue,22,12,0,night,false,true)
   g.ball(0,-.17,.094,.784,.391,1.4,0x68bbd5,18,9,0,night,false,true)
   for(const d of sides){
     for(let i=0;i<6;i++)g.rod([d*(.344+.027*i),-.431+.016*i,.84-.208*i],[.767*d,-.15,.64-.19*i],.042,.017,night,5)
     const horn=(i:number)=>vec(d*(.55+.3*sin(i*.36)),.066+.0036*i*i,.76+.145*i)
     for(let j=0;j<10;j++)g.rod(horn(j),horn(j+1),.165-.016*j,.15-.016*j,gold,8,false)
     g.mode=4;g.ball(.429*d,.097,1.294,.129,.072,.118,ice,9,5);g.mode=12
   }
   compass(g,0,.062,1.58,.308,ice)
 }else if(k===194){
   for(const d of sides){
     g.mode=12;g.tube(0,-.62,0,.194,.241,.614,iron,10,1,0,night)
     g.ball(0,-.59,.091,.272,.17,.35,0x946043,9,5);part('Опора',d*.322,.73,0)
   }
   for(const d of sides){
     g.mode=12;g.ball(0,0,0,.416,.376,.39,blue,12,6,0,night)
     g.tube(0,-.96,0,.211,.241,.94,gold,9,1,0,night)
     g.ball(0,-.943,.1,.326,.34,.387,iron,9,6)
     compass(g,0,-.93,.473,.167,ice)
     part('Кулак',d*.797,1.674,0)
   }
   g.mode=12;g.tube(0,.676,0,.437,.737,1.166,night,10,.79,0,iron)
   for(let j=0;j<6;j++){
     g.band(0,.73+.158*j,0,.472+.043*j,.498+.043*j,.056,j%2?gold:blue,10,.8)
   }
   for(const d of sides){
     g.rod([.467*d,.818,.18],[.747*d,1.93,.15],.082,.141,gold,7)
     for(let j=0;j<3;j++){
       const y=1.816-.141*j
       g.ball(.799*d,y,0,.468,.152,.455,j===1?gold:iron,11,4,0,j===1?light:blue)
     }
     g.rod([.218*d,2.1,0],[.481*d,2.531,-.14],.087,.012,gold,6)
     for(let i=0;i<5;i++){
       const a=.33+i*.207
       g.ball(d*.77*sin(a),1.807,.617*cos(a),.045,.045,.045,light,6,3)
     }
   }
   g.ball(0,1.94,0,.385,.391,.377,iron,10,6)
   compass(g,0,1.38,.543,.389,ice)
   g.mode=4;g.rod([-.207,1.966,.307],[.207,1.966,.307],.041,.041,ice,6)
 }else if(k===195){
   for(let i=0;i<8;i++){
     const p=(j:number)=>vec(cos(i*PI/4)*j*.124,-.185*j+.019*j*j,sin(i*PI/4)*j*.124)
     for(let j=0;j<9;j++){
       g.mode=j===6?4:12;g.rod(p(j),p(j+1),.127-.012*j,.115-.012*j,j===6?ice:0x804d99,7,false)
     }
     part('Щупальце',.21*cos(i*PI/4),-.34,.21*sin(i*PI/4))
   }
   g.mode=12;g.ball(0,.082,0,.664,.72,.585,0x7f67ce,13,9,0,night)
   for(const d of sides)compass(g,d*.272,.017,.508,.142,ice,10)
 }else if(k===193){
   for(const d of sides){
     g.mode=12;g.ball(d*.592,.113,0,.734,.04,.256,light,13,5,0,blue)
     part('Крыло осы',d*.087,.192,-.014)
   }
   for(let j=0;j<8;j++){
     const r=.173+.147*sin(j*PI/7)
     g.mode=12;g.ball(0,0,.146-.121*j,r,r,.24,j%2?gold:night,9,6)
   }
   g.rod([0,0,-.85],[0,-.13,-1.31],.114,.002,gold)
   for(const d of sides){g.mode=4;g.ball(d*.121,.03,.337,.089,.118,.074,ice)}
 }else{
   for(const d of sides){
     g.ball(0,.288,0,.118,.409,.098,0xc0c0dc,10,7,0,0xffedd7,false,true)
     g.ball(0,.291,.053,.077,.321,.057,0x8e687f,8,6,0,0xefaf98)
     part('Ухо',.151*d,.928,.307)
   }
   g.ball(0,.441,-.143,.404,.421,.56,0xa0bdd1,13,8,0,0xfef1de,false,true)
   g.ball(0,.744,.286,.368,.343,.337,0xb7cfe1,14,9,0,0xffe7c4,false,true)
   g.ball(0,.622,.621,.043,.033,.032,0x743c3e)
   for(const d of sides){
     g.ball(d*.192,.757,.557,.052,.066,.044,night,8,5)
     g.ball(d*.183,.779,.594,.016,.018,.012,light,6,3)
     g.ball(d*.234,.119,.137,.157,.129,.296,0xf3ddc2,8,4)
     for(let j=0;j<3;j++)g.rod([.055*d,.614,.6],[.51*d,.562+.071*j,.533],.007,.001,light,4,false)
   }
   g.mode=12;g.band(0,.526,0,.354,.334,.107,blue,12,1.32)
   compass(g,0,.501,.474,.082,gold)
 }
 g.mode=0
}
