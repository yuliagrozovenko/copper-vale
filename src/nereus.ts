import {Geo,tau,PI,sin,cos,vec,type P,blend} from './geo'
import type {Scene} from '@babylonjs/core/scene'
import type {ShaderMaterial} from '@babylonjs/core/Materials/shaderMaterial'
import type {TransformNode} from '@babylonjs/core/Meshes/transformNode'
const sides=[-1,1],deep=0x101833,blue=0x21507a,sea=0x097f84,coral=0xd44353,mint=0x86fff9,royal=0x513b94
const ivory=0xffefc6,bronze=0xad5a35,gold=0xffc15b,silver=0xdef5ff
function line(g:Geo,pt:(t:number)=>P,n:number,w:number,c:number,end=1){
 for(let j=0;j<n;j++)g.rod(pt(j*end/n),pt((j+1)*end/n),w,w,c,5,false)
}
// Two curved facets meet along the ridge of each scale.
function scale(g:Geo,a:P,b:P,w:number,c:number,edge:number){
 const x=b[0]-a[0],y=b[1]-a[1],l=Math.hypot(x,y)||1
 const at=(t:number,d:number,h=0)=>vec(a[0]+x*t+w*d*y/l,a[1]+y*t-w*d*x/l,a[2]+(b[2]-a[2])*t+w*h)
 const mid=at(.43,0,.81)
 for(const d of sides){
   const f=at(.291,d*.86),k=at(.589,d)
   g.tri(a,f,mid,deep,c,edge);g.tri(f,k,mid,c,edge,edge);g.tri(k,b,mid,c,ivory,c)
   g.rod(k,b,.078*w,.031*w,gold,4,false)
 }
}
export function reefCrown(g:Geo,jewel:number){
 for(const d of sides){
   const pt=(x:number,y:number,z:number)=>vec(d*x,y,z)
   g.mode=12
   for(let j=0;j<7;j++){
     const a=j*.209
     const f=pt(.127*sin(a),.177+.031*sin(a*2),.148*cos(a))
     const t=pt(.288*sin(a),.392-.162*sin(a),.12*cos(a)-.107*sin(a))
     scale(g,f,t,.037,j%2?sea:blue,j%2?gold:silver)
     g.rod(f,pt(.132*sin(a+.21),.181+.031*sin((a+.21)*2),.148*cos(a+.21)),.012,.013,gold,5)
     g.ball(...f,.009,.009,.009,silver,6,4)
   }
   for(let j=0;j<3;j++)scale(g,pt(.117,.14-.032*j,.057),pt(.205+.021*j,.253-.061*j,-.092),.03,blue,mint)
 }
 g.mode=12;g.ball(0,.202,.152,.04,.061,.027,gold,10,7)
 g.mode=4;g.ball(0,.205,.168,.026,.043,.018,jewel,10,7)
}
export function reefArmor(g:Geo,d:number,c:number){
 const p=(x:number,y:number,z:number)=>vec(x*d,y,z)
 g.mode=12
 for(let j=0;j<3;j++){
   const h=-.087+j*.077
   g.ball(.048*d,h,0,.154,.086,.173,j%2?blue:deep,14,7,0,sea)
   g.band(.048*d,h-.039,0,.147,.162,.015,gold,16,1.08)
   for(let i=0;i<5;i++){
     const a=i*.458
     scale(g,p(.05+.141*sin(a),h+.043,.156*cos(a)),p(.087+.146*sin(a),h-.066,.173*cos(a)),.044,blue,j===2?silver:sea)
   }
 }
 for(let j=0;j<5;j++){
   const h=j*.073
   scale(g,p(.065,.065,.132-h),p(.21+.025*j,.26+.085*sin(.8*j),.068-h),.056,sea,silver)
 }
 g.mode=12;g.ball(.101*d,.059,.174,.059,.069,.021,gold,9,6)
 g.mode=4;g.ball(.101*d,.061,.183,.043,.054,.021,c,10,7)
}
export function reefWeapon(g:Geo,conch:boolean,c:number){
 g.mode=12;g.tube(0,-.339,0,.036,.03,1.265,deep,10)
 for(let i=0;i<10;i++)g.band(0,-.293+i*.103,0,.038,.038,.018,gold,9)
 for(const d of sides)line(g,t=>vec(d*.063*sin(t*9),.201+.684*t,.056*d*cos(t*9)),14,.013,ivory)
 g.ball(0,-.353,0,.07,.092,.073,bronze,9,6,0,gold)
 if(conch){
   for(let j=-7;j<=7;j++){
     const a=j*.147
     scale(g,[.07*sin(a),.682,.023],[.438*sin(a),.787+.616*cos(a),-.102],.082,j%2?royal:coral,ivory)
     const pt=(t:number)=>vec(.433*sin(a)*t,.66+.748*t*cos(a),-.07*t+.096*sin(PI*t))
     line(g,pt,7,.009,gold)
     g.ball(...pt(1),.023,.024,.021,mint,7,4)
   }
   g.ball(0,.939,.031,.199,.184,.146,bronze,14,8,0,gold)
   g.mode=4;g.ball(0,.956,.102,.136,.136,.116,c,14,8)
   line(g,t=>vec(.215*sin(t),.947+.224*cos(t),.157),28,.009,mint,tau)
 }else{
   for(const d of sides){
     const u=(t:number,z=0)=>vec(d*.446*t,.775+.368*t*t,z)
     for(let j=0;j<10;j++){
       const t=j/10,v=t+.1
       g.rod(u(t),u(v),.107-.069*t,.107-.069*v,j%2?blue:sea,8,false)
       g.rod(u(t,.093-.051*t),u(v,.093-.051*v),.014,.016,gold,5,false)
     }
     scale(g,[.331*d,.94,.068],[.505*d,1.353,-.031],.133,blue,silver)
     scale(g,[0,.77,.127],[.119*d,1.133,.118],.059,sea,gold)
     g.mode=4;g.rod([.333*d,.953,.111],[.501*d,1.336,.008],.018,.006,c,6)
     g.mode=12
   }
   line(g,t=>vec(.109*sin(t),1.201+.109*cos(t),.006),18,.027,gold,tau)
   g.ball(0,.81,.079,.114,.146,.1,bronze,11,7,0,gold)
   g.mode=4;g.ball(0,.82,.133,.079,.093,.076,c,9,7)
 }
}
export function reefLight(g:Geo){
 g.mode=4
 for(let i=0;i<3;i++){
   const at=(t:number)=>vec(.288*sin(t*5+i*2.09),.35+t*.89,.288*cos(t*5+i*2.09))
   line(g,at,13,.006,mint)
   for(let j=0;j<5;j++)g.ball(...at(.2*j),.019,.025,.02,j%2?ivory:mint,6,4)
 }
}
export function reefCreature(g:Geo,k:number,s:Scene,mat:ShaderMaterial,root:TransformNode,parts:TransformNode[]){
 function limb(name:string,x:number,y:number,z:number){
   const m=g.make(name,s,mat)
   m.parent=root;m.position.set(x,y,z);parts.push(m);g.mode=0
 }
 if(k===155){
   // Manta fins follow curved sections. Both edges taper toward the
   // wingtip. Each fin has an independent shoulder and flexible tail.
   for(const d of sides){
     const pt=(u:number,v:number,h=0)=>vec(d*3.13*u,.34*sin(u*5.)+.16*sin(v*PI)+h,
        (1-u)*(1.08-2.27*v)-.58*u*u-.533*v*(1-u)**4)
     for(let i=0;i<21;i++)for(let j=0;j<11;j++){
       const u=i/21,v=j/11,e=(i+1)/21,f=(j+1)/11
       const c=blend(deep,sea,.11+.42*sin(PI*u)+.2*sin(v*PI))
       g.mode=12;g.quad(pt(u,v),pt(u,f),pt(e,f),pt(e,v),c,blend(c,royal,.27))
       if(!j||j===10)g.rod(pt(u,j?1:0),pt(e,j?1:0),.044,.023,gold,5,false)
       if(j===1||j===8){
         g.mode=4;g.rod(pt(u,v,.008),pt(e,v,.008),.021,.014,i%4?mint:ivory,5,false)
       }
       if(j>2&&j<7&&(i+j)%3===0){g.mode=4;g.ball(...pt(u,v),.032,.048,.036,mint,5,4)}
     }
     limb('Плавник Нерея',d*.32,0,-.16)
   }
   for(const d of sides){
     const u=(t:number)=>vec(d*(.54+.33*t+.31*sin(t*5)),.158-.79*t+.188*sin(t*8),-.83-3.42*t)
     line(g,u,21,.037,mint);limb('Шлейф Нерея',0,0,0)
   }
   g.mode=0;g.ball(0,0,0,.841,.502,1.64,ivory,22,12,0,blue)
   for(const d of sides){
     const pt=(x:number,y:number,z:number)=>vec(x*d,y,z)
     for(let j=0;j<7;j++){
       const t=j/6
       g.mode=12;scale(g,pt(.082+.49*t,.15,1.45-.29*t),pt(.247+1.11*t,1.28-.67*t,.46-.48*t),.17,blue,j%2?mint:gold)
     }
     const horn=(t:number)=>pt(.53+.33*sin(t*3),-.01-.32*sin(4*t),.81+1.26*t)
     g.mode=12
     for(let j=0;j<12;j++)g.rod(horn(j/12),horn((j+1)/12),.191-.013*j,.178-.013*j,j%4?sea:gold,8,false)
     for(let j=0;j<5;j++)g.rod(pt(.059,-.236,.97-.21*j),pt(.62,-.191,.611-.22*j),.055,.019,blue,7)
     g.ball(.437*d,.013,1.287,.171,.144,.161,deep,12,8)
     g.mode=4;g.ball(.436*d,.027,1.398,.086,.071,.074,ivory,10,6)
     g.mode=0;g.ball(.438*d,.024,1.463,.027,.059,.022,deep,7,5)
     g.mode=12;g.rod(pt(.256,.108,1.505),pt(.672,.231,1.024),.063,.073,gold,6)
   }
   g.mode=12;g.ball(0,.297,1.323,.191,.291,.153,gold,12,8)
   g.mode=4;g.ball(0,.297,1.442,.12,.19,.098,mint,12,9)
 }else if(k===150||k===152){
   for(const d of sides){
     const pt=(x:number,y:number,z:number)=>vec(d*x,y,z)
     g.mode=12;g.rod([0,0,0],pt(.36,.162,.243),.135,.098,bronze,7)
     g.ball(.44*d,.265,.334,.241,.234,.178,coral,10,6,0,0xff8167)
     for(const a of sides)g.rod(pt(.434+a*.139,.356,.41),pt(.365+a*.093,.589,.59),.097,.017,ivory,7)
     limb('Клешня',.387*d,.51,.159)
   }
   for(let j=0;j<3;j++)for(const d of sides){
     const mid=vec(.432*d,.159,.05)
     g.rod([0,0,0],mid,.066,.094,coral);g.rod(mid,[.597*d,-.42,.09],.093,.012,bronze)
     limb('Лапка',.279*d,.418,.214-j*.239)
   }
   g.ball(0,.537,0,.571,.294,.451,bronze,14,7,0,coral)
   if(k===152){
     g.mode=12;g.tube(0,.698,-.057,.51,.22,.511,gold,12,1,0,bronze)
     g.band(0,.68,-.057,.52,.52,.079,ivory,12)
     for(let i=0;i<10;i++)scale(g,[0,.83,0],[.7*sin(i*2.39),1.194+.16*sin(i),.54*cos(i*2.39)],.11,deep,sea)
     g.ball(0,1.182,-.056,.139,.111,.154,mint,9,6)
   }else{
     g.ball(0,.868,-.152,.404,.51,.428,coral,12,8,0,ivory)
     line(g,t=>vec(.421*t*sin(12*t),.897+.448*t*cos(12*t),-.589+.232*t*t),32,.049,bronze)
   }
   for(const d of sides){
     g.mode=0;g.rod([.18*d,.638,.26],[.218*d,.883,.482],.058,.061,deep,8)
     g.mode=4;g.ball(.218*d,.883,.482,.065,.082,.084,mint,7,5)
   }
 }else if(k===151||k===154){
   const color=k===151?royal:blue
   for(let i=0;i<10;i++){
     const t=tau*i/10
     g.mode=i%2?4:12
     line(g,v=>vec(.073*sin(v*7+t),-v*(.897+.284*sin(5*i)),.12*cos(t+5*v)),12,.019,i%2?mint:gold)
     limb('Нить',.331*sin(t),0,.331*cos(t))
   }
   g.mode=12;g.ball(0,.14,0,.574,.443,.57,color,16,9,0,k===151?0xff86d3:sea)
   for(let j=0;j<16;j++){
     const a=tau*j/16
     g.mode=4;g.ball(.526*sin(a),.058,.526*cos(a),.055,.083,.061,j%2?mint:ivory,7,4)
     if(k===154){g.mode=12;scale(g,[.48*sin(a),.243,.48*cos(a)],[.66*sin(a),.973,.74*cos(a)],.108,deep,gold)}
   }
   g.mode=4;g.ball(0,-.129,0,.25,.23,.25,ivory,10,6)
 }else{
   for(let j=0;j<9;j++){
     g.mode=12;g.ball(0,0,0,.336-j*.025,.344-j*.025,.44,j%2?blue:deep,9,6,0,sea)
     scale(g,[0,0,0],[0,.524,.27],.114,royal,mint)
     limb('Хребет',0,.23*cos(j*.64),-.33*j)
   }
   g.mode=0;g.ball(0,.241,.287,.4,.356,.62,deep,14,8,0,sea)
   g.ball(0,.012,.531,.322,.127,.459,bronze,9,5,0,ivory)
   for(const d of sides){
     g.mode=4;g.ball(.221*d,.319,.758,.082,.04,.057,mint,8,5)
     g.mode=12;g.rod([.154*d,.292,.82],[.416*d,.496,.29],.047,.084,gold,6)
   }
 }
}
