import {Geo,tau,PI,sin,cos,vec,tone,type P} from './geo'
import type {Scene} from '@babylonjs/core/scene'
import type {ShaderMaterial} from '@babylonjs/core/Materials/shaderMaterial'
import type {TransformNode} from '@babylonjs/core/Meshes/transformNode'
const sides=[-1,1],gold=0xffc763,brass=0xb36937,pearl=0xfff3d9,navy=0x143359,
 jade=0x156c87,water=0x1689b6,mint=0x54faff,dark=0x151736,peach=0xff7657,white=0xfaffff

function plume(g:Geo,root:P,d:number,span:number,rise:number,back:number,width:number,c:number){
 const at=(t:number,u:number)=>vec(root[0]+d*(span*t+u*rise),root[1]+rise*t-u*span+.13*sin(t*PI)*rise,root[2]-t*back)
 for(let j=0;j<4;j++){
   const a=j*.25,b=a+.25,w=width*(.43+.64*sin(PI*a)),v=j===3?0:width*(.43+.64*sin(PI*b))
   g.quad(at(a,-w),at(b,-v),at(b,0),at(a,0),tone(c,.66),white)
   g.quad(at(a,0),at(b,0),at(b,v),at(a,w),c,pearl)
 }
}
export function wingCrown(g:Geo){
 g.mode=12
 for(let j=0;j<20;j++){
   const pt=(i:number,u:number)=>vec(.169*sin(i*tau/20),.235+u-.04*cos(i*tau/20),.182*cos(i*tau/20)+.012)
   g.quad(pt(j,-.031),pt(j+1,-.031),pt(j+1,.023),pt(j,.023),gold,white)
   if(j%2===0)g.tri(pt(j-1,0),pt(j+1,0),pt(j,.1),navy,gold,white)
 }
 for(const d of sides){
   for(let j=0;j<5;j++)plume(g,[d*.149,.137+.017*j,.101],d,.115+.012*j,.294-.025*j,.044+j*.056,.132,j%2?mint:pearl)
   g.rod([d*.122,.209,.139],[0,.144,.207],.011,.016,gold,5)
 }
 g.mode=4;g.ball(0,.176,.208,.031,.061,.027,mint,8,4,0,white);g.mode=0
}
export function skyMantle(g:Geo,d:number){
 g.mode=12
 for(let j=0;j<3;j++){
   const x=d*(.012+j*.02),y=.04-j*.064
   g.tube(x,y,0,.196-j*.009,.161-j*.012,.076,navy,12,.92,0,water)
   g.tube(x,y,0,.199-j*.009,.197-j*.009,.015,gold,12,.92)
 }
 for(let j=0;j<6;j++)plume(g,[.123*d,.094,.1-.038*j],d,.113+.015*j,.199-.024*j,.17,.136,j%2?mint:pearl)
 g.mode=4;g.ball(.119*d,.044,.129,.034,.054,.037,mint,8,4);g.mode=0
}
export function skyWeapon(g:Geo,shield:boolean,color:number){
 if(shield){
   const rim=(i:number,r:number):P=>{
     const a=tau*i/32
     return vec(sin(a)*.429*r,cos(a)*(.585+.166*Math.max(0,-cos(a))**4)*r+.078,.267-.163*r*r)
   }
   g.mode=12
   for(let i=0;i<32;i++){
     for(const [a,b,c] of [[.06,.53,i%2?water:navy],[.53,.584,gold],[.584,.88,navy],[.88,.93,pearl],[.93,1,gold]]){
       g.quad(rim(i,a),rim(i+1,a),rim(i+1,b),rim(i,b),tone(c,.64),c)
     }
     if(i%2===0)g.tri(rim(i-1,.61),rim(i+1,.61),rim(i,.868),gold,pearl,color)
   }
   for(const d of sides)for(let i=0;i<6;i++)plume(g,[.041*d,.085-i*.033,.271],d,.35-i*.034,.452-i*.046,.083,.086,i%2?gold:pearl)
   g.ball(0,.063,.272,.098,.159,.05,gold,10,5)
   g.mode=4;g.ball(0,.063,.295,.073,.131,.054,color,10,5,0,white)
 }else{
   g.rod([0,-.255,0],[0,1.33,0],.024,.016,brass,8)
   for(const y of [-.24,.23,1.22])g.tube(0,y,0,.055,.046,.078,gold,10)
   const tip=(i:number,r:number)=>vec(r*.79*sin(i*PI/8),1.25-.268*r*r-.054*r,r*.79*cos(i*PI/8))
   for(let j=0;j<16;j++){
     g.mode=13
     const c=j%4<2?color:tone(color,.54)
     for(const [a,b] of [[0,.4],[.4,.74],[.74,.94],[.94,1]])g.quad(tip(j,a),tip(j+1,a),tip(j+1,b),tip(j,b),a===.94?gold:c,a===.74?pearl:c)
     g.mode=12
     for(let k=0;k<4;k++)g.rod(tip(j,k/4),tip(j,(k+1)/4),.011,.008,brass,4,false)
     g.rod([0,.6,0],tip(j,.68),.009,.007,gold,4,false)
     const [a,y,z]=tip(j,1)
     if(j%2===0){
       g.rod([a,y,z],[a,y-.16,z],.005,.006,gold,4)
       g.mode=4;g.ball(a,y-.176,z,.022,.052,.022,gold,6,3)
     }
   }
   g.mode=4;g.ball(0,1.37,0,.067,.137,.067,color,8,5,0,pearl)
 }
 g.mode=0
}
// Elliptical sections run along Z, the local forward axis. The tail
// and both pectoral fins pivot independently of the spine.
function whale(g:Geo){
 const rings=[[1.28,.034,.065,.037],[1.22,.354,.217,.022],[1.09,.591,.36,.025],[.84,.77,.524,.043],[.47,.878,.625,.034],[.04,.91,.676,0],[-.44,.814,.65,-.04],[-.94,.684,.559,-.064],[-1.39,.476,.39,-.06],[-1.79,.265,.223,.019],[-2.16,.154,.147,.094]]
 const point=(j:number,i:number,e=0)=>{
   const [z,w,h,y]=rings[j],a=i*tau/36
   return vec((w+e)*sin(a),y+(h+e)*cos(a),z)
 }
 const strip=(j:number,i:number)=>{
   const a=point(j,i,.013),b=point(j+1,i,.013)
   return vec(a[0]+(b[0]-a[0])*.19,a[1]+(b[1]-a[1])*.19,a[2]+(b[2]-a[2])*.19)
 }
 for(let j=0;j<rings.length-1;j++)for(let i=0;i<36;i++){
   const k=i>=18?35-i:i
   const c=k<5?navy:k<10?water:k<11?dark:pearl
   g.quad(point(j,i),point(j,i+1),point(j+1,i+1),point(j+1,i),tone(c,.82+.16*cos(.61*j)),c)
   if(k>=11&&j<7)g.rod(point(j,i,.004),point(j+1,i,.004),.008,.005,0x927c78,4,false)
   if(k===10&&j<6)g.rod(point(j,i,.006),point(j+1,i,.006),.022,.026,dark,5)
   if(k===6||j===6&&k<10||j===8&&k<10){
     g.mode=12
     g.quad(point(j,i,.013),point(j,i+1,.013),strip(j,i+1),strip(j,i),gold,brass)
     g.mode=0
   }
   if((j+2*i)%4===0&&k<9&&j>1){
     g.mode=4;g.ball(...point(j,i,.014),.018,.017,.024,mint,5,3);g.mode=0
   }
 }
 for(const d of sides){
   g.mode=12;g.ball(d*.613,.056,.996,.154,.144,.137,brass,12,6,0,gold)
   g.mode=0;g.ball(d*.645,.072,1.026,.127,.126,.118,dark,12,6)
   g.mode=4;g.ball(d*.658,.091,1.113,.065,.073,.061,mint,10,5,0,white)
   for(let j=0;j<6;j++)plume(g,[.578*d,.285,.812-j*.125],d,.37+j*.054,.31+.025*j,.6+j*.116,.089,water)
   g.mode=12
   for(let j=0;j<8;j++){
     const horn=(k:number)=>vec(d*(.338+.268*sin(k*.287)),.361+.137*k,.636-.119*k)
     g.rod(horn(j),horn(j+1),.115-j*.014,.101-j*.014,gold,8)
   }
 }
 g.mode=4
 g.ball(0,.328,1.116,.122,.157,.148,mint,10,6,0,white)
 g.mode=0
}
export function skyCreature(g:Geo,k:number,s:Scene,mat:ShaderMaterial,root:TransformNode,parts:TransformNode[]){
 function limb(name:string,x:number,y:number,z:number){
   const m=g.make(name,s,mat)
   m.parent=root;m.position.set(x,y,z);parts.push(m);g.mode=0
 }
 const big=k===101,bird=k===99
 if(big||k===96||bird){
   for(const d of sides){
     const wing=(u:number,v:number)=>vec(d*u*(big?1.87:1.04),.27*sin(PI*u)-u*.14-.08*v,(1-u)*(.39-.96*v)-u*u*(big?1.37:.51))
     for(let j=0;j<9;j++){
       const t=j/9,b=(j+1)/9
       g.quad(wing(t,0),wing(t,.93),wing(b,.93),wing(b,0),bird?peach:navy,bird?gold:water)
       g.rod(wing(t,0),wing(b,0),.049,.026,gold,5,false)
       if(bird||big)plume(g,wing(t,.75),d,.39,.065,.95-.48*t,.19,bird?peach:mint)
     }
     limb('Крыло потока',d*(big?.648:.215),big?-.061:0,.14)
   }
   if(big){
     g.rod([0,0,0],[0,.337,-1.34],.193,.081,water,12)
     for(const d of sides)for(let i=0;i<8;i++){
       const pt=(j:number,v:number)=>vec(d*j*.174,.35+j*.024+.077*sin(j*.64),-1.42-.62*v+.52*sin(j*.44)*(1-v))
       g.quad(pt(i,0),pt(i+1,0),pt(i+1,1),pt(i,1),water,mint)
     }
     limb('Хвост Ориона',0,.073,-2.02)
     whale(g)
   }else{
     g.ball(0,0,0,.35,bird?.31:.144,.633,bird?peach:navy,12,7,0,bird?gold:water)
     if(bird){
       g.ball(0,.211,.49,.231,.224,.252,peach,10,6,0,gold)
       g.rod([0,.148,.617],[0,.106,.932],.121,.003,gold,6)
     }
     for(const d of sides){
       g.mode=4;g.ball(.147*d,bird?.24:.066,bird?.634:.491,.054,.056,.052,mint,7,4)
       for(let j=0;j<4;j++)plume(g,[0,-.043,-.446],d,.024+j*.092,.034+j*.038,1.31-.23*j,.13,bird?peach:mint)
     }
   }
 }else if(k===97){
   const pt=(i:number)=>vec(.33*sin(i*.323),-.078*i,.39-.86*sin(i*.196))
   for(let j=0;j<21;j++){
     g.rod(pt(j),pt(j+1),.227-j*.01,.217-j*.01,j%3?jade:gold,8)
     g.rod(pt(j),vec(pt(j)[0],pt(j)[1]+.28,pt(j)[2]-.361),.063,.002,mint,6)
   }
   g.ball(0,0,.523,.296,.26,.418,water,11,6)
   for(const d of sides){
     g.mode=4;g.ball(.191*d,.081,.773,.063,.044,.071,gold,7,4)
     g.rod([.13*d,.1,.464],[.473*d,.533,-.24],.064,.004,pearl,6)
   }
 }else{
   const titan=k===98
   for(const d of sides){
     g.mode=12
     g.ball(0,0,0,.328,.295,.336,navy,8,4,0,gold)
     g.rod([0,0,0],[0,-.71,.14],.21,.154,brass,7)
     for(let j=0;j<3;j++)g.tube(0,-.83+j*.16,.151,.22,.247,.155,j%2?gold:water,8)
     g.ball(0,-.856,.213,.231,.256,.219,navy,8,5)
     if(!titan)g.rod([0,-1.43,.44],[0,.97,.44],.057,.024,gold)
     limb('Длань шлюза',d*.524,1.51,0)
   }
   g.mode=12
   g.tube(0,.41,0,.216,.55,1.125,titan?water:navy,12,1,0,navy)
   for(let i=0;i<3;i++)g.tube(0,.68+i*.261,0,.358+.067*i,.48+.073*i,.126,gold,10)
   g.ball(0,1.802,0,.285,.338,.301,navy,10,6)
   g.mode=4;g.box(0,1.853,.269,.328,.082,.084,mint)
   g.ball(0,1.371,.479,.146,.204,.122,mint,8,5,0,white)
   for(const d of sides)for(let j=0;j<5;j++)plume(g,[.144*d,1.915,.09-j*.043],d,.31+.062*j,.666-j*.081,.42,.082,titan?gold:peach)
 }
 g.mode=0
}
