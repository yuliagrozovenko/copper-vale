import {Geo,bake,sin,cos,abs,PI,tau,vec,tone,blend,type P} from './geo'
import {block,ground} from './land'
import {broadleaf} from './trees'
import type {Scene} from '@babylonjs/core/scene'
import type {ShaderMaterial} from '@babylonjs/core/Materials/shaderMaterial'
import {hero} from './hero'

const H=19.3,brick=0xb08b69,stone=0xb5aba2,ivory=0xf2daae,wood=0x5f3928,oak=0x8c5834,coal=0x292027,
 verdigris=0x246463,brass=0xc58a42,trim=0xffda8c,slate=0x364859,night=0x11212c,water=0x61bbce
const sides=[-1,1],trees=[[93,-42],[93,-60],[101,-63],[104,-39],[116,-60],[116,-42]]
const kiosks=[[100,-59,0],[110,-59,1],[110,-43,2],[100,-43,3]]
const facade=[0xdec89e,0xb76242,0xd4a379,0x93aeb4,0xdabc9e,0xc79973]

export function cityBounds(){
 for(const [x,z] of trees)block(x,z,.63)
 for(const [x,z] of kiosks)block(x,z,2.52,1.53,H+3.46)
 for(const d of sides){
   for(const x of [99,111])block(x,-51+d*4.1,.42)
   for(let i=0;i<6;i++)if(d>0||i!==2&&i!==3)block(90.5+i*6.28,-51+d*17.64,3.15,3.43,H+12)
   for(const z of [-60,-42])block(d<0?88.1:123.9,z,2.44,4.2,H+19)
   block(90,-51+d*4.6,1.64)
   block(120,-51+d*5.7,1.59)
 }
 block(123,-51,3.03,5.24,H+24)
 block(105,-51,2.42)
}
// A local frame lets the same stonework face either a street or the square.
function front(g:Geo,x:number,z:number,a:number){
 const u=cos(a),v=sin(a)
 const p=(s:number,y:number,h=0)=>vec(x+s*u+h*v,H+y,z+h*u-s*v)
 const box=(s:number,y:number,h:number,w:number,b:number,d:number,c:number)=>g.box(...p(s,y,h),w,b,d,c,a)
 const arch=(cx:number,y:number,h:number,r:number,w:number,c:number)=>{
   const at=(i:number,l:number)=>p(cx+l*cos(i*PI/16),y+l*sin(i*PI/16),h)
   for(let i=0;i<16;i++){
     g.quad(at(i,r),at(i+.983,r),at(i+.983,r+w),at(i,r+w),tone(c,.87+.19*cos(i)),c)
     g.tri(p(cx,y,h-.05),at(i,r),at(i+1,r),night)
   }
 }
 return {p,box,arch}
}
const singleDormer=[0],pairDormers=[-1,1]
function house(g:Geo,x:number,z:number,a:number,bays:number,n:number,low:boolean){
 const {p,box,arch}=front(g,x,z,a)
 const height=6.7+1.6*(n%3),w=bays*1.98,plaster=facade[n%6],roof=[0x813922,slate,0x723628][n%3]
 g.mode=0
 box(0,1.6,0,w,3.25,5.32,stone)
 box(0,(height+3.1)/2,0,w+.18,height-3.1,5.8,plaster)
 for(const y of [.23,2.89,3.19,height-.15])box(0,y,0,w+.38,.21,y>3?6.07:5.67,wood)
 for(let j=0;j<=bays;j++)box((j-bays*.5)*1.98,(height+3.1)/2,2.94,.16,height-3,.14,wood)
 for(let j=0;j<bays;j++){
   const u=(j-(bays-1)/2)*1.98
   box(u,.96,2.695,1.45,2.08,.12,coal)
   arch(u,1.99,2.802,.72,.211,ivory)
   for(const d of sides){
     box(u+.816*d,1,2.74,.19,2,.245,brick)
     g.rod(p(u+.83*d,3.23,3.064),p(u+.26*d,3.98,3.064),.075,.069,wood,5)
   }
   const door=j===1
   if(!door&&low)box(u,1.04,2.77,1.39,1.94,.06,night)
   else for(let i=0;i<6;i++)box(u-.575+.23*i,1.04,2.77,.221,1.94,.059,door?tone(wood,1+.11*cos(i)):night)
   if(door){
     g.ball(...p(u+.39,1.04,2.827),.06,.06,.06,brass,6,3)
     for(const y of [.41,1.78])box(u,y,2.817,1.37,.056,.06,coal)
   }else{
     for(let i=-1;i<2;i++)box(u+.4*i,1.23,2.87,.036,1.64,.044,brass)
     box(u,.45,2.89,1.65,.91,.26,wood)
   }
   for(let y=4.75;y<height-.6;y+=2.53){
     box(u,y,2.987,1.238,1.919,.183,coal)
     g.mode=(j+n)%4?4:0
     box(u,y,3.103,.98,1.673,.034,(j+n)%4?0xf9aa53:night)
     g.mode=0
     box(u,y,3.136,.064,1.711,.083,wood)
     for(const h of [-.85,-.261,.323])box(u,y+h,3.136,1.112,.067,.088,wood)
     box(u,y-.96,3.09,1.51,.145,.538,oak)
     if((j+n)%3===0&&y<5){
       // A cantilevered loggia above one shop bay. Brackets never reach
       // the pavement or narrow the playable path below.
       box(u,y-.936,3.396,1.976,.162,1.016,wood)
       box(u,y-.185,3.884,1.898,.085,.098,oak)
       for(const d of sides){
         g.rod(p(u+d*.693,y-1.566,2.994),p(u+d*.693,y-.983,3.823),.093,.079,wood,5)
         box(u+d*.884,y-.185,3.466,.093,.092,.872,wood)
         box(u+d*.884,y-.54,3.87,.124,.891,.123,oak)
         if(!low)g.ball(...p(u+d*.884,y-.08,3.87),.098,.131,.098,brass,7,4)
       }
       const bars=low?4:8
       for(let b=1;b<bars;b++){
         const sx=u+(b/bars-.5)*1.768
         box(sx,y-.534,3.866,.056,.728,.056,coal)
         if(!low)g.rod(p(sx,y-.616,3.866),p(sx,y-.415,3.866),.062,.023,brass,5)
       }
     }
     if((j+n)%3===1){
       box(u,y-.857,3.32,1.19,.25,.281,wood)
       for(let i=0;i<9;i+=low?2:1){
         const pt=p(u+.123*(i-4),y-.656+.063*cos(i),3.37)
         g.ball(...pt,.113,.136,.102,i%3?0x516930:0xe4583e,5,3)
       }
     }
   }
 }
 for(const d of sides){
   const r=w*.5+.32
   g.mode=19
   g.quad(p(-r,height,3.4*d),p(r,height,3.4*d),p(r,height+3.5),p(-r,height+3.5),roof,tone(roof,1.55))
   g.mode=0
   g.tri(p(d*(r-.25),height,-3.3),p(d*(r-.25),height,3.3),p(d*(r-.25),height+3.5),wood)
   g.rod(p(-r,height,3.4*d),p(r,height,3.4*d),.14,.135,wood,6)
   g.rod(p(d*r,height,3.4),p(d*r,height+3.5),.14,.14,wood,6)
 }
 // Glazed dormers interrupt the long tiled ridges. Vary their rhythm
 // along the square without creating additional meshes.
 for(const side of (n%2?pairDormers:singleDormer)){
   const u=side*1.59,y=height+.86
   box(u,y,2.03,1.386,1.431,1.763,wood)
   box(u,y,2.938,1.136,1.183,.071,night)
   g.mode=4;box(u,y,2.982,.866,.895,.038,0xffbb60);g.mode=0
   box(u,y,3.014,.079,1.084,.062,coal)
   box(u,y,3.014,1.066,.072,.062,coal)
   g.tri(p(u-.756,y+.664,2.941),p(u+.756,y+.664,2.941),p(u,y+1.482,2.941),plaster)
   for(const d of sides){
     g.mode=19
     g.quad(p(u+d*.948,y+.62,3.163),p(u,y+1.585,3.163),p(u,y+1.585,.948),p(u+d*.948,y+.62,.948),slate,verdigris)
     g.mode=0
     g.rod(p(u+d*.946,y+.626,3.164),p(u,y+1.578,3.164),.091,.081,oak,5)
     if(!low)box(u+d*.544,y-.144,3.041,.103,1.638,.138,oak)
   }
   if(!low){
     g.rod(p(u,y+1.436,3.05),p(u,y+1.912,3.05),.091,.019,brass,6)
     box(u,y-.614,3.025,1.52,.132,.276,oak)
   }
 }
 for(const d of sides){
   box(1.47+d*.184,height+5.046,-1.23,.27,.54,.35,brick)
   if(!low)box(1.47+d*.184,height+5.331,-1.23,.337,.137,.405,stone)
 }
 box(1.47,height+2.52,-1.23,.693,4.25,.84,brick)
 box(1.47,height+4.68,-1.23,.863,.3,1.19,coal)
}
function spire(g:Geo,x:number,z:number,y:number,r:number){
 g.mode=0
 g.tube(x,H-.1,z,r*1.06,r,y+.1,stone,12,1,0,ivory)
 for(const h of [.31,y*.32,y-.39,y])g.tube(x,H+h,z,r*1.151,r*1.149,.171,brick,12)
 for(let i=0;i<12;i++){
   const a=i*PI/6
   const pt=(u:number,h:number,d:number)=>vec(x+r*cos(u)*d,H+h,z+r*sin(u)*d)
   g.rod(pt(a,.1,1.022),pt(a,y,1.022),.093,.12,ivory,6)
   if(i%2!==0)continue
   g.mode=4
   g.quad(pt(a+.102,y-3.1,1.033),pt(a+.4,y-3.1,1.033),pt(a+.4,y-.92,1.033),pt(a+.102,y-.92,1.033),0xd17d37,0xffdfa1)
   g.mode=0
 }
 g.mode=19
 g.tube(x,H+y+.12,z,r*1.27,r*.716,r*.96,verdigris,12)
 g.tube(x,H+y+r*.96,z,r*.766,r*.146,r*2.9,verdigris,12)
 g.mode=12
 for(let i=0;i<12;i++){
   const u=i*tau/12
   g.rod([x+r*.762*cos(u),H+y+r*.96,z+r*.762*sin(u)],[x,H+y+r*4.32,z],.031,.024,brass,4)
 }
 g.ball(x,H+y+r*3.93,z,r*.29,r*.35,r*.29,brass,8,4)
 g.tube(x,H+y+r*3.91,z,.084,.013,r*1.617,trim,6)
 g.mode=0
}
function palace(g:Geo,low:boolean){
 const {box,arch,p}=front(g,123,-51,-PI/2)
 g.mode=0
 box(0,6,0,19,12,5.19,stone)
 box(0,9.5,0,9,13,6.1,ivory)
 for(const d of sides){
   spire(g,121,-51+d*6.1,14.61,1.72)
   spire(g,125,-51+d*11.7,10.81,1.25)
   for(let i=0;i<3;i++){
     const s=d*(2.5+.7*i)
     box(s,4.21,3.13,.45,8.48,.91,brick)
     box(s,4.21,3.67,.224,8.48,.18,ivory)
     box(s,8.31,3.21,.71,.38,1.1,ivory)
   }
   box(d*4.49,8.11,3.152,.43,16.3,.35,brick)
   for(let i=0;i<4;i++){
     const s=d*(.49+i)
     box(s,13,3.13,.714,2.53,.1,night)
     arch(s,14.21,3.23,.343,.14,brick)
     g.mode=4;box(s,12.92,3.2,.46,2.1,.048,0xe9a64e);g.mode=0
   }
   g.mode=13;box(3.43*d,6.88,3.91,1.08,4.361,.07,0x88222c)
   g.mode=12
   g.tri(p(3.43*d,7.58,4.02),p(3.12*d,6.79,4.02),p(3.43*d,5.87,4.02),trim)
   g.tri(p(3.43*d,7.58,4.02),p(3.74*d,6.79,4.02),p(3.43*d,5.87,4.02),brass)
   g.mode=0
 }
 for(const y of [.39,8.82,11.02,15.4,16])box(0,y,3.11,10.12,.296,.86,brick)
 box(0,2.54,3.09,4.52,5.13,.17,night)
 for(let i=0;i<15;i++)box(-2.082+i*.298,2.55,3.22,.28,5,.06,tone(wood,.91+.11*cos(i)))
 arch(0,5.14,3.41,2.34,.476,ivory)
 for(const y of [2.28,4.28])box(0,y,3.281,4.44,.108,.103,brass)
 // The palace sundial. A fan of glass above the entrance, a bronze
 // oculus and a stepped balustrade use the same local frame as the door.
 const disc=(i:number,r:number,h:number)=>p(r*cos(i),5.14+r*sin(i),h)
 for(let i=0;i<16;i++){
   const a=PI*i/16,b=PI*(i+1)/16
   g.mode=4
   g.quad(disc(a,.54,3.436),disc(b,.54,3.436),disc(b,2.226,3.436),disc(a,2.226,3.436),
     i%2?0x2d8192:0xb77837,i%2?0x183f5d:0x803123)
   g.mode=12
   g.rod(disc(a,.45,3.497),disc(a,2.31,3.497),.052,.035,brass,5)
   for(const r of [.556,1.904,2.286])g.rod(disc(a,r,3.491),disc(b,r,3.491),.051,.051,trim,5,false)
   if(!low){
     g.rod(disc(a,1.899,3.49),disc((a+b)*.5,1.328,3.49),.033,.033,trim,4)
     g.rod(disc((a+b)*.5,1.328,3.49),disc(b,1.899,3.49),.033,.033,trim,4)
   }
 }
 g.mode=0
 box(0,5.105,3.45,4.677,.176,.198,brass)
 for(const d of sides){
   box(d*.074,2.47,3.296,.086,4.95,.05,brass)
   g.ball(...p(d*.493,1.75,3.35),.112,.248,.248,brass,8,5)
   for(let j=0;j<12;j++){
     const a=tau*j/12,b=a+tau/12
     const ring=(u:number)=>p(d*.493+.205*cos(u),1.58+.205*sin(u),3.523)
     g.rod(ring(a),ring(b),.039,.039,trim,5,false)
   }
   for(const y of [.42,2.29,4.27]){
     box(1.139*d,y,3.362,2.164,.131,.106,coal)
     if(!low)for(let i=0;i<6;i++)g.ball(...p(d*(.297+i*.341),y,3.422),.04,.054,.054,brass,6,3)
   }
   for(let i=0;i<3;i++){
     const u=d*(2.5+.7*i)
     for(const y of [.26,.63,7.823,8.094]){
       box(u,y,3.59,.563,.141,.428,ivory)
       box(u,y+.112,3.608,.488,.077,.312,brass)
     }
   }
 }
 for(let i=-6;i<=6;i++){
   const u=i*.721
   box(u,9.87,3.627,.148,1.983,.226,brick)
   if(!low){
     box(u,9.316,3.663,.238,.126,.305,ivory)
     box(u,10.43,3.663,.238,.126,.305,ivory)
   }
   if(i<6)arch(u+.36,10.274,3.647,.292,.083,ivory)
 }
 box(0,9.018,3.666,9.854,.168,.42,ivory)
 box(0,10.859,3.664,9.854,.134,.433,trim)
 g.mode=12
 for(let j=0;j<24;j++){
   const a=tau*j/24,b=a+tau/24
   const dial=(u:number,r:number,h:number)=>p(r*cos(u),9.874+r*sin(u),h)
   g.tri(dial(a,1.491,3.962),dial(b,1.491,3.962),dial(0,0,3.962),night)
   g.rod(dial(a,1.412,3.984),dial(b,1.412,3.984),.099,.099,brass,6,false)
   g.tri(dial(a,.55,4.052),dial(b,.55,4.052),dial((a+b)*.5,j%2?1.22:.97,4.052),trim,brass,trim)
 }
 g.ball(...p(0,9.874,4.079),.309,.616,.616,brass,16,8)
 g.mode=0
 g.tube(123,H+16,-51,5.33,4.83,1.47,stone,20)
 g.mode=19;g.ball(123,H+17.46,-51,4.69,4.34,4.69,verdigris,24,12)
 g.mode=12
 for(let j=0;j<20;j++){
   const a=tau*j/20
   const top=(i:number)=>vec(123+4.69*cos(a)*cos(i*.196),H+17.46+4.36*sin(i*.196),-51+4.69*sin(a)*cos(i*.196))
   for(let i=0;i<8;i++)g.rod(top(i),top(i+1),.072,.053,brass,4)
 }
 g.tube(123,H+21.46,-51,.67,.23,1.94,brass,12)
 g.ball(123,H+23.47,-51,.421,.6,.421,trim,10,6)
 g.mode=0
}
function stall(g:Geo,x:number,z:number,i:number){
 const {p,box}=front(g,x,z,z< -51?0:PI),c=[0x972d26,0x2d6851,0x29496f,0x984629][i]
 g.mode=0;box(0,.49,0,4.3,.934,1.83,wood);box(0,1,0,4.68,.127,2.116,oak)
 for(const d of sides){
   for(const v of [-1.23,.943]){
     box(2.122*d,1.621,v,.146,3.26,.146,wood)
     box(2.122*d,3.37,v,.206,.28,.206,brass)
   }
   box(0,2.849,d*1.13,4.85,.126,.133,wood)
   box(0,.584,d*.96,4.31,.432,.083,c)
 }
 for(let j=0;j<13;j++){
   const a=(j-6.5)*.381,b=a+.381,col=j%2?ivory:c
   g.mode=13
   for(let k=0;k<8;k++){
     const at=(u:number,t:number)=>p(u,3.49-.74*t-.23*sin(t*PI)+.061*cos(u*16.49),-1.42+3.15*t)
     g.quad(at(a,k/8),at(b,k/8),at(b,(k+1)/8),at(a,(k+1)/8),col,tone(col,1.13))
   }
   g.quad(p(a,2.81,1.73),p(b,2.81,1.73),p(b,2.53,1.73),p(a,2.53,1.73),col)
   g.tri(p(a,2.54,1.73),p(b,2.54,1.73),p((a+b)*.5,2.39,1.74),col,col,trim)
 }
 g.mode=0
 for(let j=0;j<5;j++){
   const u=-1.52+j*.76
   if(i===0){
     g.mode=12
     const a=p(u,1.08,.77),b=p(u,1.92,-.261)
     g.rod(a,b,.037,.081,stone,5)
     g.rod(p(u-.22,1.31,.45),p(u+.22,1.31,.45),.049,.045,brass)
     g.rod(p(u,1.912,-.23),p(u,2.16,-.59),.078,.003,ivory)
   }else if(i===1){
     for(let k=0;k<4;k++){
       const t=u+k*.149-.24,h=1.26+.082*cos(j*3+k)
       g.mode=5;g.ball(...p(t,h,.61*sin(k*2)),.102,.141,.113,[0xb82132,0x87be49,0x2467ab,0xd57f31][k],7,4)
       g.mode=12;g.tube(...p(t,h+.106,.61*sin(k*2)),.05,.05,.106,brass,7)
     }
   }else if(i===2){
     for(let k=0;k<3;k++){
       g.mode=13
       g.rod(p(u,1.21+k*.284,-.714),p(u,1.21+k*.284,.445),.159,.163,facade[(j+k)%6],10)
       g.mode=12;g.rod(p(u,1.21+k*.284,.44),p(u,1.21+k*.284,.475),.163,.165,brass,10)
     }
   }else{
     box(u,1.163,0,.716,.221,1.431,wood)
     for(let k=0;k<15;k++)g.ball(...p(u-.229+.221*(k%3),1.351+.034*sin(k),-.48+.245*Math.floor(k/3)),.112,.101,.109,j%2?0xa82b1d:0xeaa130,6,3)
   }
   g.mode=0
 }
}
function lamp(g:Geo,x:number,z:number){
 g.mode=12
 g.tube(x,H,z,.214,.109,.493,coal,8)
 g.tube(x,H+.38,z,.081,.054,2.457,coal,8)
 for(const y of [1.32,2.21,2.58,2.78,3.51])g.tube(x,H+y,z,y>2.5?.295:.113,y>2.5?.296:.109,.073,brass,8)
 g.mode=4;g.tube(x,H+2.853,z,.18,.264,.665,0xffb654,6)
 g.mode=12;g.tube(x,H+3.51,z,.37,.056,.39,coal,6)
 for(let i=0;i<6;i++){
   const a=i*tau/6
   g.rod([x+.181*cos(a),H+2.813,z+.181*sin(a)],[x+.278*cos(a),H+3.51,z+.278*sin(a)],.028,.028,coal,4)
 }
 g.mode=0
}
function fountain(g:Geo){
 const x=105,z=-51
 for(const [r,y,h,c] of [[2.24,0,.15,brick],[2.12,.15,.348,stone],[2.217,.467,.121,ivory],[.515,.56,1.51,stone],[.728,1.55,.29,brick],[1.094,1.808,.124,ivory],[.196,1.92,.59,brass]]){
   g.tube(x,H+y,z,r,r,h,c,32)
 }
 g.mode=1;g.tube(x,H+.58,z,1.989,1.98,.026,water,32)
 g.mode=2
 for(let i=0;i<12;i++){
   const a=i*tau/12
   const pt=(t:number)=>vec(x+(.461+1.342*t)*cos(a),H+1.93+2.14*t-3.461*t*t,z+(.461+1.342*t)*sin(a))
   for(let k=0;k<9;k++)g.rod(pt(k/9),pt((k+1)/9),.026,.028,water,4)
   g.ball(...pt(1),.212,.087,.164,0xc2eaff,7,3)
 }
 g.mode=12;g.ball(x,H+2.65,z,.318,.318,.318,brass,16,8)
 for(let i=0;i<24;i++){
   const a=i*PI/12
   g.rod([x,H+2.65+.342*sin(a),z+.342*cos(a)],[x,H+2.65+.584*sin(a),z+.584*cos(a)],.049,.003,trim,5)
 }
 g.mode=0
}
export function cityScene(s:Scene,mat:ShaderMaterial,low:boolean){
 const g=new Geo(84000)
 g.mode=20
 for(let x=87;x<126;x+=3)for(let z=-72;z< -30;z+=3)g.quad([x,H,z],[x+3,H,z],[x+3,H,z+3],[x,H,z+3],0x8c8182,0xb6aaa0)
 g.mode=0
 for(let i=0;i<36;i++){
   const x=78+.25*i,h=ground(x,-51),k=ground(x+.25,-51)
   g.quad([x,h,-53.48],[x+.25,k,-53.48],[x+.25,k,-48.52],[x,h,-48.52],i%3?stone:brick)
   for(const d of sides){
     const z=-51+d*2.38
     g.rod([x,h+1,z],[x+.25,k+1,z],.093,.093,brass)
     if(i%3===0)g.tube(x,h-5,z,.197,.139,6.14,stone,6)
   }
 }
 for(const d of sides){
   spire(g,90,-51+d*4.6,9.6,1.53)
   for(let i=0;i<6;i++)if(d>0||i!==2&&i!==3)house(g,90.5+i*6.28,-51+d*17.64,d<0?0:PI,3,i+(d<0?0:1),low)
   for(const z of [-60,-42])house(g,d<0?88.1:123.9,z,d<0?PI/2:-PI/2,4,z===-42?4:5,low)
   for(const x of [99,111])lamp(g,x,-51+d*4.1)
   if(d===1)for(let j=0;j<2;j++){
     const x=96+j*18
     for(let i=0;i<28;i++){
       const at=(k:number)=>vec(x,H+5.25+1.88*(k/14-1)**2,-65+k)
       const a=at(i),b=at(i+1)
       g.mode=0;g.rod(a,b,.026,.026,wood,4)
       g.mode=13;g.tri(a,b,[x,H+4.56+1.88*((i+.5)/14-1)**2,-64.5+i],i%3===0?0x8f151f:i%3===1?ivory:0x225d68)
     }
   }
 }
 palace(g,low);fountain(g)
 for(const [x,z,i] of kiosks)stall(g,x,z,i)
 for(const [x,z] of trees){
   g.mode=0;g.tube(x,H,z,1.33,1.19,.45,brick,10)
   broadleaf(g,x,H+.22,z,7.12,z===-39||z===-63?0x729553:0xd68928,low)
 }
 const depth=bake(g,s,low?512:768,72,-120,43)
 const tiles=g.tiles('Аурелия',s,mat,10).map(m=>({m,b:m.getBoundingInfo().boundingSphere}))
 // The four routes stay in pedestrian lanes. Residents share armour buffers.
 const walkers:ReturnType<typeof hero>[]=[]
 const lanes=[[96,-47.4,1.35,1.12],[110,-40,4.2,.7],[105,-55,4,.63],[115,-49,1.6,4.6]]
 let time=0,last=0,ox=0,oz=0,previousQuality=low,active=false
 return (t:number,x:number,z:number,economy:boolean)=>{
   const dt=Math.min(.09,Math.max(0,t-time));time=t
   const near=z> -74&&z< -29&&x>68
   const reduced=low||economy
   if(near)mat.setTexture('clockDepth',depth)
   if(t>last||abs(x-ox)+abs(z-oz)>3.2||reduced!==previousQuality||near!==active){
     previousQuality=reduced;active=near
     for(const {m,b} of tiles){
       const visible=near&&(x-b.center.x)**2+(z-b.center.z)**2<(b.radius+(reduced?28:43))**2
       if(visible!==m.isEnabled())m.setEnabled(visible)
     }
     last=t+.245;ox=x;oz=z
   }
   for(let i=0;i<lanes.length;i++){
     const [a,b,w,h]=lanes[i],u=t*(.326+i*.028)+i*.81
     const px=a+w*sin(u),pz=b+h*cos(u)
     const show=near&&(!reduced||i%2===0)&&(px-x)**2+(pz-z)**2<(reduced?13:19)**2
     if(!show){walkers[i]?.visible(false);continue}
     const actor=walkers[i]??=hero(s,mat,i+1,0,7,false,63+i,0,0,false,0,false,low)
     actor.visible(true)
     actor.pose(px,pz,Math.atan2(w*cos(u),-h*sin(u)),0,1.27,t,dt,(px-x)**2+(pz-z)**2>101)
   }
 }
}
