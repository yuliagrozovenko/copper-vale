import {Geo,cos,sin,tau,vec,tone,blend,type P} from './geo'
import {pivot} from './hunt'

const gold=0xe7a34e,sun=0xffedac,pearl=0xffefe0,blue=0x40f9ff,night=0x171831,sky=0x439bd2,ruby=0xd43244
// Folded vanes with a bright shaft. Used by the solar bird and its trophy.
export function feather(g:Geo,from:P,to:P,w:number,base:number,end:number){
 const [x,y,z]=from,dx=to[0]-x,dy=to[1]-y,dz=to[2]-z,n=Math.hypot(dx,dy)||1
 const a=(u:number,v:number,depth=0)=>vec(x+u*dx-dy*v*w/n,y+u*dy+dx*v*w/n,z+u*dz+depth)
 const mid=a(.53,0,.048)
 for(const d of [-1,1]){
   const broad=a(.42,d),edge=a(.76,d*.63),shadow=d<0?.66:.99
   g.tri(from,broad,mid,tone(base,.67),tone(base,shadow),end)
   g.tri(broad,mid,edge,tone(base,shadow),end,blend(base,end,.69))
   g.tri(mid,edge,to,end,tone(end,shadow),end)
 }
 g.tri(a(.22,-.058,.043),a(.22,.058,.043),to,end)
}
function hart(g:Geo){
 for(let d of [-1,1])for(let f of [-1,1]){
   const back=f<0,k=back?-.22:.073
   const hip=(d===-1?2:6)+(back?0:2)
   g.joint=hip
   g.rod([0,0,0],[0,-.415,k],back?.156:.118,.072,0xd1b7a3,8)
   g.joint=hip+1
   const shin=g.pos.length
   g.rod([0,-.39,k],[0,-.82,.024],.066,.045,pearl,7)
   g.tube(0,-.88,.054,.082,.054,.14,night,7,1.24)
   g.mode=12;g.tube(0,-.68,.016,.063,.071,.089,gold,7);g.mode=0
   pivot(g,shin,0,-.415,k)
 }
 g.mode=0;g.joint=0
 g.ball(0,1.006,0,.363,.414,.848,0x927678,12,7,0,pearl)
 g.ball(0,1.09,.512,.357,.445,.424,0xbc9385,10,6,0,pearl)
 g.joint=10
 g.rod([0,0,0],[0,.214,-.463],.143,0,pearl,7)
 g.joint=1
 const neck=g.pos.length
 g.rod([0,1.06,.511],[0,1.798,.773],.32,.154,pearl,9)
 g.ball(0,1.833,.873,.226,.237,.331,0xc18970,11,6,0,pearl)
 g.rod([0,1.86,.968],[0,1.681,1.298],.176,.108,0xe9ccab,9)
 g.ball(0,1.702,1.307,.101,.066,.053,night,7,4)
 for(let d of [-1,1]){
   const p=(x:number,y:number,z:number)=>vec(d*x,y,z)
   g.mode=0;g.rod(p(.137,1.91,.833),p(.504,2.13,.702),.095,.003,pearl,6)
   g.tri(p(.181,1.895,.882),p(.466,2.105,.742),p(.238,1.993,.886),0xd17d80)
   g.ball(...p(.153,1.865,1.068),.054,.05,.05,night,8,4)
   g.mode=4;g.ball(...p(.168,1.87,1.1),.027,.023,.022,blue,6,3)
   g.mode=12
   for(let i=0;i<5;i++){
     const at=(u:number)=>p(.104+.123*u,1.97+.16*u,.769-.115*u+.013*u*u)
     g.rod(at(i),at(i+1),.065-.01*i,.055-.01*i,gold,6)
     if(i>0)g.rod(at(i),p(.11+.094*i,2.32+.17*i,.88-.143*i),.038,.001,sun,5)
     feather(g,p(.055,1.66-i*.069,.593),p(.085+i*.044,1.68-i*.17,.227),.086,sky,blue)
   }
 }
 pivot(g,neck,0,1.06,.511)
 g.joint=0
 for(const d of [-1,1])for(let i=0;i<7;i++)g.ball(.338*d,1.152+.059*sin(i*1.6),.345-i*.102,.033,.042,.053,sun,5,3)
 g.tube(0,1.37,.608,.272,.261,.119,gold,12,1.13)
 g.mode=4;g.ball(0,1.379,.931,.059,.127,.052,blue,7,5);g.mode=0
}
function moth(g:Geo){
 for(const d of [-1,1]){
   const at=(u:number,v:number)=>vec(u*d,v,-u*.2)
   for(let j=0;j<2;j++){
     g.joint=(d<0?1:2)+j*2
     const shape=j?[[0,0],[.67,.02],[1.04,-.46],[.75,-.53],[.85,-1.27],[.569,-.596],[.43,-.69],[.19,-.48]]:[[0,0],[.35,.61],[.88,1.03],[1.52,1.15],[1.29,.62],[1.36,.41],[1.078,.17],[1.08,-.09],[.45,-.21]]
     const center=at(.59,j?-.29:.36);center[2]+=.088
     for(let i=0;i<shape.length;i++){
       let [x,y]=shape[i],[u,v]=shape[(i+1)%shape.length]
       const a=at(x,y),b=at(u,v)
       g.tri(center,a,b,j?0xdb73c2:blue,i%2?0x3e4497:0x842a8e,night)
       g.rod(a,b,.016,.016,gold,3)
     }
     g.ball(...center,.137,.15,.043,night,8,4)
     g.mode=4;g.ball(center[0],center[1],center[2]+.025,.082,.076,.031,j?sun:blue,8,4);g.mode=0
   }
   g.joint=0
 }
 for(let i=0;i<6;i++)g.ball(0,.142-i*.126,-i*.053,.151-i*.012,.16,.17-i*.009,i%2?gold:0x713176,8,5)
 for(let d of [-1,1]){
   g.joint=d<0?5:6
   g.rod([d*.062,.21,0],[d*.232,.539,.136],.023,.008,night,5)
   g.mode=4;g.ball(.232*d,.539,.136,.041,.045,.045,sun,5,4)
   g.joint=0;g.ball(.077*d,.181,.122,.042,.061,.041,blue,6,4);g.mode=0
 }
}
function phoenix(g:Geo){
 for(const d of [-1,1]){
   const p=(x:number,y:number,z:number)=>vec(d*x,y,z)
   g.mode=12
   for(let j=0;j<3;j++){
     for(let i=0;i<12;i++){
       const t=i/11,scale=1-j*.19
       const outer=i>=8
       g.joint=(d<0?1:2)+(outer?2:0)
       const offset=g.pos.length
       const start=p(.06+.86*t,.05+.39*t,.017*j)
       const end=p((.33+2.34*t)*scale,(-1+2.03*t+.51*t*t)*scale+.234*j,-.58+.29*t+.23*j)
       feather(g,start,end,.207-j*.035,[0x692451,ruby,0xff6826][j],[0xff5d2f,gold,sun][j])
       if(outer)pivot(g,offset,.74*d,.61,.038)
     }
   }
   g.joint=d<0?1:2
   g.rod(p(0,0,.064),p(.74,.61,.038),.178,.088,gold,7)
   g.rod(p(.74,.61,.038),p(1.86,1.02,-.068),.101,.005,sun,6)
   g.mode=4;g.ball(...p(.731,.572,.119),.073,.086,.055,blue,7,4)
   g.joint=0;g.mode=0
 }
 g.joint=9;g.ball(0,0,0,.566,.787,.612,0x5d1735,14,9,0,0xf56b28)
 const head=g.pos.length
 g.joint=5
 g.rod([0,1.46,.13],[0,2.41,.462],.49,.22,0xffa93c,12)
 g.ball(0,2.32,.491,.356,.337,.383,0xb33533,12,7,0,gold)
 g.mode=12;g.rod([0,2.281,.691],[0,2.112,1.156],.195,.044,sun,8)
 g.rod([0,2.128,1.132],[0,1.964,1.071],.058,0,bronze,6)
 pivot(g,head,0,1.46,.13)
 for(let d of [-1,1]){
   const p=(x:number,y:number,z:number)=>vec(x*d,y,z)
   const start=g.pos.length
   g.joint=5
   for(let j=0;j<7;j++){
     feather(g,p(.097,2.354,.493),p(.229+j*.045,3.073-j*.1,.092-j*.098),.094,ruby,sun)
   }
   g.ball(...p(.201,2.393,.787),.111,.079,.065,night,9,5)
   feather(g,p(.088,2.441,.867),p(.503,2.72,.366),.082,bronze,sun)
   feather(g,p(.113,2.31,.849),p(.445,2.45,.42),.052,ruby,gold)
   g.mode=4;g.ball(...p(.192,2.39,.832),.056,.05,.024,blue,8,4)
   g.mode=12;g.ball(...p(.192,2.393,.853),.019,.044,.014,night,7,5)
   pivot(g,start,0,1.46,.13)
   for(let j=0;j<7;j++){
     g.joint=6
     feather(g,p(.159,.0,0),p(.179+j*.187,-1.586+.094*j,-1.382-j*.065),.151,ruby,gold)
     g.joint=0
     feather(g,p(.04,1.956-j*.096,.64),p(.46,1.67-j*.132,.421),.12,ruby,sun)
   }
   g.joint=d<0?7:8
   const leg=g.pos.length
   g.rod(p(.255,1.02,.024),p(.276,.495,.345),.142,.067,gold,7)
   for(let j=0;j<3;j++)g.rod(p(.276,.51,.334),p(.18+.113*j,.34,.69),.056,.004,sun,5)
   pivot(g,leg,d*.255,1.02,.024)
 }
 g.joint=0
 g.mode=4;g.ball(0,1.625,.659,.126,.206,.098,0xffec94,9,6);g.mode=0
}
const bronze=0x91512a
export function dawnBeast(g:Geo,k:number){
 if(k===9)hart(g)
 if(k===10)moth(g)
 if(k===11)phoenix(g)
}
