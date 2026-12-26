import {Geo,tau,PI,sin,cos,vec,blend,tone,type P} from './geo'
import type {Scene} from '@babylonjs/core/scene'
import type {ShaderMaterial} from '@babylonjs/core/Materials/shaderMaterial'
import type {TransformNode} from '@babylonjs/core/Meshes/transformNode'

const signs=[-1,1]
const blue=0x203557,black=0x101833,silver=0x9ebccd,wax=0xffeed3,gold=0xffcb71,bronze=0xad662d
const red=0x962939,ice=0x4fffff,azure=0x1183ac

// Split the vane along a raised shaft so it catches two different highlights.
function feather(g:Geo,from:P,end:P,w:number,plume:number){
 const dx=end[0]-from[0],dy=end[1]-from[1],l=Math.hypot(dx,dy)||1
 const f=(t:number,u:number)=>{
   const v=w*(.3*sin(PI*t)+u*(1-t*t)*(.46+.54*sin(3.21*t)))
   return vec(from[0]+dx*t-dy*v/l,from[1]+dy*t+dx*v/l,from[2]+t*(end[2]-from[2])-.58*w*Math.abs(u)+.46*w*sin(t*PI))
 }
 g.mode=12
 for(let j=0;j<5;j++)for(const d of signs){
   const t=j/5,b=t+.2,c=blend(blue,plume,.18+.18*j)
   g.quad(f(t,0),f(t,d),f(b,d),f(b,0),tone(c,d<0?.77:1),j===4?gold:blend(c,wax,.21))
 }
 g.rod(f(0,0),f(1,0),w*.119,w*.01,gold,4,false)
}
function halo(g:Geo,x:number,y:number,z:number,r:number,n:number){
 for(let j=0;j<n;j++){
   const a=tau*j/n,b=a+tau/n
   const pt=(t:number,q:number)=>vec(x+r*q*cos(t),y+r*q*sin(t),z)
   g.mode=12;g.rod(pt(a,1),pt(b,1),.035*r,.035*r,gold,5,false)
   g.mode=4;g.rod(pt(a,.891),pt(b,.891),.012*r,.012*r,wax,4,false)
   if(!((j+1)%2)){
     g.mode=12;g.rod(pt(a,.94),pt(a,j%4===1?1.19:1.32),r*.059,0,gold,5,false)
   }
 }
}
export function reliquary(g:Geo,c:number){
 halo(g,0,.203,-.106,.227,32)
 for(const d of signs){
   for(let j=0;j<4;j++)feather(g,[.102*d,.16,.104],[d*(.232-.022*j),.234+.047*j,-.078+.024*j],.032,j===2?gold:silver)
   g.mode=12;g.rod([0,.209,.154],[d*.13,.186,.078],.014,.026,gold,6)
   for(let i=0;i<5;i++){
     const x=.119*d,y=.065-.017*i
     g.ball(x,y,.063,.005,.009,.006,i%2?c:gold,5,4)
   }
   g.mode=4;g.ball(.119*d,-.026,.061,.012,.021,.01,c,6,4)
 }
 g.mode=12;g.rod([0,.154,.144],[0,.331,.17],.026,0,gold)
 g.mode=4;g.ball(0,.202,.17,.017,.025,.014,c,8,5);g.mode=0
}
export function wingPlate(g:Geo,d:number,c:number){
 g.mode=12
 g.ball(.024*d,.012,0,.17,.109,.177,blue,14,7,0,silver)
 for(let j=0;j<3;j++){
   const y=-j*.071-.068
   g.tube(.026*d,y,0,.165,.135,.066,j%2?blue:black,12,1.08,0,silver)
   g.tube(.026*d,y-.012,0,.166,.167,.018,bronze,12,1.09,0,gold)
 }
 for(let j=0;j<7;j++){
   const t=j/6
   feather(g,[.016*d,-.022,.182],[d*(.184+.107*sin(t*PI)),.272-.39*t,.035-.203*t],.049,j%3===0?gold:silver)
 }
 g.mode=12;g.ball(.037*d,.016,.174,.059,.067,.039,gold,8,5)
 g.mode=4;g.ball(.037*d,.016,.194,.036,.048,.03,c,9,5);g.mode=0
}
export function abbeyWeapon(g:Geo,lyre:boolean,c:number){
 g.mode=12
 if(lyre){
   for(const d of signs){
     const f=(t:number)=>vec(d*(.047+.329*sin(t*2.39)+.164*sin(t*6.28)),.02+.724*t,.03*sin(5.2*t))
     for(let j=0;j<16;j++){
       const a=j/16
       g.rod(f(a),f(a+.0625),.041,.039,j%3?gold:bronze,7,false)
     }
     for(let k=0;k<4;k++)feather(g,[d*.229,.303,.01],[d*(.462-.026*k),.492+.136*k,-.05],.039,silver)
     g.mode=12;g.rod([.026*d,.024,0],[.212*d,.143,.032],.073,.088,blue,8)
   }
   g.rod([-.294,.679,0],[.294,.679,0],.026,.026,gold,9)
   for(let i=-4;i<=4;i++){
     g.mode=4;g.rod([i*.043,.127,.013],[i*.047,.693,.013],.005,.004,i%2?c:wax,4,false)
     g.mode=12;g.ball(i*.047,.702,.012,.018,.024,.021,gold,6,4)
   }
   g.ball(0,.115,0,.219,.087,.069,blue,13,6,0,bronze)
   g.mode=4;g.ball(0,.112,.058,.049,.061,.033,c,9,6)
 }else{
   g.rod([0,-.846,0],[0,1.177,0],.034,.041,black,10)
   for(let i=0;i<14;i++){
     const y=-.82+i*.139
     g.tube(0,y,0,.044,.044,.023,i%3===0?gold:bronze,9)
   }
   g.tube(0,1.138,0,.085,0,.492,silver,6,1,0.3,wax)
   g.tube(0,-.966,0,0,.059,.143,bronze,6,1,0,gold)
   for(const d of signs){
     const f=(u:number,k:number,h:number)=>vec((.041+(.349+.133*cos(PI*u))*k)*d,.934+.358*u,h)
     for(let j=0;j<16;j++){
       const u=(j-8)/8,v=u+.125
       for(const side of signs){
         g.mode=12
         g.quad(f(u,0,.04*side),f(u,.84,.021*side),f(v,.84,.021*side),f(v,0,.04*side),blue,bronze)
         g.quad(f(u,.84,.021*side),f(u,1,0),f(v,1,0),f(v,.84,.021*side),silver,wax)
         g.mode=4;g.rod(f(u,.76,.026*side),f(v,.76,.026*side),.008,.007,c,4,false)
       }
     }
     for(let j=-2;j<3;j++)feather(g,[0,.928,.059],[d*.227,.93+j*.139,.039],.041,j===0?c:gold)
     g.mode=12;g.ball(0,.928,d*.06,.097,.132,.047,gold,9,7)
     g.mode=4;g.ball(0,.928,d*.096,.067,.096,.031,c,9,6)
   }
 }
 g.mode=0
}
export function choirGlow(g:Geo){
 for(let i=0;i<13;i++){
   const a=i*2.4,x=.218*cos(a),z=.218*sin(a),h=.077*i
   g.mode=12;g.tube(x,h,z,.016,.024,.154,gold,6)
   g.mode=4;g.rod([x,h+.154,z],[x,h+.314,z],.017,0,wax,5,false)
 }
 g.mode=0
}

export function abbeyEnemy(g:Geo,k:number,s:Scene,mat:ShaderMaterial,root:TransformNode,parts:TransformNode[]){
 function limb(name:string,x:number,y:number,z:number){
   const m=g.make(name,s,mat)
   m.parent=root;m.position.set(x,y,z);parts.push(m);g.mode=0
 }
 const big=k===179
 if(k===174){
   for(const d of signs){
     g.rod([0,0,0],[d*.39,.14,.196],.154,.121,red,8)
     g.ball(d*.413,.18,.263,.188,.161,.195,red,10,6,0,0xf78e4f)
     for(const v of signs)g.rod([d*.422,.218+.097*v,.336],[d*.39,.351+.071*v,.571],.096,0,wax,6)
     limb('Клешня',d*.39,.354,.342)
   }
   for(const d of signs)for(let i=0;i<4;i++){
     const knee=vec(d*(.81+.121*sin(i)),.529,.243-.191*i)
     g.rod([.312*d,.286,.22-.17*i],knee,.099,.063,red,6)
     g.rod(knee,[1.02*d,.004,.377-.293*i],.076,0,bronze,6)
   }
   g.ball(0,.45,0,.642,.317,.532,red,12,6,.053,0xe89c67)
   for(const d of signs){
     g.mode=12;g.rod([.187*d,.466,.256],[.28*d,.778,.479],.07,.043,bronze,7)
     g.mode=4;g.ball(.28*d,.778,.479,.054,.072,.062,ice,7,4)
   }
   g.mode=0;return
 }
 if(k===175){
   for(const d of signs){
     const p=(u:number,y:number)=>vec(u*d,y,-.379*u)
     for(let i=0;i<7;i++){
       const a=i/7,b=(i+1)/7
       const edge=(t:number)=>p(.171+1.42*t,1.57*t*t-.57)
       g.mode=12;g.rod(p(0,0),edge(a),.045,.013,gold,5,false)
       g.mode=4;g.tri(p(0,0),edge(a),edge(b),azure,i%2?ice:gold,blue)
       g.rod(edge(a),edge(b),.032,.023,0xffb436,4,false)
     }
     limb('Крыло из стекла',d*.117,.04,0)
   }
   g.ball(0,0,0,.218,.36,.25,blue,9,6,0,azure)
   for(const d of signs){
     g.rod([d*.12,.213,0],[d*.253,.578,.022],.12,0,black,6)
     g.mode=4;g.ball(d*.089,.157,.207,.04,.034,.051,gold,6,4);g.mode=0
   }
   return
 }
 const winged=k===178||big,hood=k===177,c=big?gold:hood?ice:0x79c6ed
 for(const d of signs){
   g.mode=12;g.ball(0,0,0,.25,.21,.23,blue,10,6,0,gold)
   g.rod([0,0,0],[d*.176,-.439,0],.167,.116,bronze,8)
   g.rod([d*.176,-.439,0],[d*.156,-.714,.211],.152,.104,blue,8)
   for(let i=0;i<4;i++){
     const y=-.31+i*.113
     g.tube(.107*d,y,.01,.198,.155,.132,0x425475,8,1,0,silver)
   }
   g.ball(.151*d,-.731,.219,.119,.118,.123,bronze,7,5)
   if(!hood){
     const x=.161*d
     g.rod([x,-.74,-.135],[x,-.74,1.37],.044,.023,gold,6)
     g.rod([x,-.945,.361],[x,-.531,.361],.046,.044,bronze,6)
     for(const v of signs)g.tri([x,-.74,1.643],[x,-.72+.123*v,.387],[x+.062*v,-.74,.321],wax,azure,silver)
   }
   limb('Перчатка хора',d*.38,1.541,.03)
 }
 if(winged)for(let layer=0;layer<(big?3:1);layer++)for(const d of signs){
   for(let i=0;i<12;i++){
     const a=.621-layer*.729+.652*i/11
     const r=(1.34+.986*i/11+.294*sin(i*2.85)+.146*cos(i*4.02))*(big?1:.79)
     feather(g,[0,0,0],[d*(r*cos(a)+.371),r*sin(a),-.85+.091*i],.171,i%4===0?gold:layer===1?silver:wax)
     feather(g,[0,0,.033],[d*(.737*r*cos(a)+.198),.74*r*sin(a),.054+.048*i],.119,i%3?azure:gold)
   }
   limb('Крыло Ауреля',d*.171,1.48-.193*layer,-.271)
 }
 g.mode=0;g.tube(0,.017,0,.532,.259,1.077,hood?black:blue,14,.7,0,0x425475)
 g.mode=12;g.tube(0,.97,0,.285,.431,.671,blue,12,.722,0,silver)
 for(let i=0;i<6;i++)g.tube(0,.79+i*.11,0,.327+i*.024,.301+i*.024,.064,i%2?gold:bronze,12,.75)
 for(const d of signs)for(let i=0;i<6;i++){
   feather(g,[0,1.21,.318],[d*(.396-.031*i),1.324+.087*i,.101],.073,i%2?silver:gold)
   g.rod([d*.081,1.01,.176],[d*(.136+.059*i),.086,.352-.037*i],.039,.016,i%2?blue:gold,6)
 }
 if(winged){
   // Scalloped breastplate and a filigree mask over the visor.
   for(const d of signs){
     for(let j=0;j<7;j++){
       const t=j/6
       feather(g,[.043*d,1.024+t*.243,.294],[d*(.383+.217*t),1.173+t*.566,.163],.064,j%2?gold:silver)
       g.rod([.024*d,2.035,.243],[d*(.121+t*.212),2.251+.249*t,.237-.193*t],.023,.004,j%2?bronze:gold,5)
     }
     for(let i=0;i<5;i++){
       const p=(u:number,z:number)=>vec(d*(.041+.071*i)*u,1.04-.84*u,z)
       g.rod(p(.39,.248),p(1,.389-.056*i),.024,.012,gold,5)
     }
     g.mode=4;g.rod([d*.096,1.203,.313],[d*.231,1.464,.288],.019,.008,ice,6);g.mode=12
   }
 }
 g.ball(0,1.916,0,.264,.321,.251,hood?black:blue,14,8,0,hood?azure:silver)
 for(const d of signs){
   g.mode=4;g.rod([d*.019,1.89,.262],[d*.197,1.962,.187],.021,.009,c,6)
   g.mode=12
   for(let j=0;j<5;j++)g.rod([d*(.021+.042*j),1.86,.241-.018*j],[d*(.026+.017*j),1.61,.192],.025,.01,gold,5)
   g.rod([d*.198,2,.157],[d*.411,2.52,.083],.089,.001,gold,7)
 }
 if(big||hood)halo(g,0,2.11,-.429,big?.814:.579,36)
 g.mode=4;g.ball(0,1.49,.327,.099,.152,.106,c,8,4)
 g.mode=0
}
