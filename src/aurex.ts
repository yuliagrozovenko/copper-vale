import {Geo,tau,PI,sin,cos,vec,blend,type P} from './geo'
import type {Scene} from '@babylonjs/core/scene'
import type {ShaderMaterial} from '@babylonjs/core/Materials/shaderMaterial'
import type {TransformNode} from '@babylonjs/core/Meshes/transformNode'
const gold=0xffbc53,bronze=0xad5424,silver=0xfff3d9,black=0x1d152c,purple=0x6a2057,wing=0x4c263f,sides=[-1,1]
// Vanes carry their own central keel. The back edge splits into fine barbs.
function feather(g:Geo,a:P,b:P,w:number,base:number,c:number){
 const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1
 const at=(t:number,d:number,r=0)=>vec(a[0]+t*dx+w*d*dy/l,a[1]+t*dy-w*d*dx/l,a[2]+t*(b[2]-a[2])+r*w)
 for(const d of sides){
   const f=at(.34,d),j=at(.68,.76*d),k=at(.54,0,.316)
   g.tri(a,f,k,base,base,c);g.tri(f,j,k,base,c,c);g.tri(j,k,b,c,c,silver)
   g.tri(at(.31,0,.42),at(.68,d*.76,.096),at(.59,d*.812,.06),c,base,c)
 }
 g.tri(at(0,-.071,.41),at(0,.071,.41),at(.93,0,.15),gold,silver,silver)
}
export function tiara(g:Geo,c:number){
 g.mode=12
 for(const d of sides){
   const pt=(x:number,y:number,z:number)=>vec(d*x,y,z)
   for(let j=0;j<5;j++)feather(g,pt(.101,.168,.084),pt(.146+.031*j,.376-.042*j,-.076-.024*j),.032,bronze,j%2?gold:silver)
   g.rod(pt(0,.197,.133),pt(.128,.17,.073),.008,.014,gold,6)
   g.rod(pt(0,.217,.132),pt(.122,.173,.077),.005,.014,silver,5)
   g.rod(pt(.112,.131,.071),pt(.119,.041,.09),.008,.004,gold,5)
   g.ball(...pt(.119,.034,.09),.014,.029,.012,c,7,3)
 }
 feather(g,[0,.184,.128],[0,.292,.147],.041,bronze,gold)
 g.mode=4;g.ball(0,.201,.141,.02,.031,.011,c,7,4);g.mode=0
}
export function wingPlate(g:Geo,d:number,c:number){
 g.mode=12
 const pt=(x:number,y:number,z:number)=>vec(d*x,y,z)
 for(let i=0;i<4;i++){
   const h=-.131+.066*i,r=.145+.006*i,x=d*(.079-.013*i)
   g.tube(x,h,0,r,r-.016,.077,i%2?0x522237:0x372740,10,1.04,0,bronze,false)
   g.band(x,h,0,r+.007,r,.016,gold,10)
 }
 g.ball(d*.055,.102,0,.153,.082,.177,bronze,11,5,0,gold,true)
 for(let i=0;i<7;i++){
   const h=.313-.061*i
   feather(g,pt(.053,.081-i*.015,.166),pt(.313+.042*sin(i*.88),h,-.142),.049,0x883123,i%3?silver:gold)
 }
 for(let i=0;i<3;i++)feather(g,pt(.058,.04,.173),pt(.213-.019*i,.203-i*.058,.151),.031,bronze,gold)
 g.mode=4;g.ball(...pt(.072,.048,.173),.033,.052,.022,c,8,4);g.mode=0
}
export function viarraWeapon(g:Geo,cards:boolean,c:number){
 g.mode=12
 if(cards){
   g.rod([0,-.091,0],[0,.379,0],.027,.023,gold,7)
   for(let i=-3;i<=3;i++){
     const a=i*.341,pt=(x:number,y:number,z=0)=>vec(y*sin(a)+x*cos(a),y*cos(a)-x*sin(a),.008*i+z)
     for(const [w,h,b,t] of [[.139,.471,0,gold],[.128,.46,.002,black],[.115,.446,.004,i%2?0x512363:0x921e44]]){
       g.quad(pt(-w,.535-h/2,b),pt(w,.535-h/2,b),pt(w,.535+h/2,b),pt(-w,.535+h/2,b),t)
     }
     g.mode=4;g.quad(pt(0,.403,.016),pt(.079,.544,.016),pt(0,.68,.016),pt(-.079,.544,.016),c,silver)
     g.mode=12;g.ball(...pt(0,.734,.019),.023,.022,.025,gold,6,3)
   }
   for(const d of sides)feather(g,[0,.13,.051],[d*.436,.239,.071],.068,bronze,gold)
 }else{
   g.tube(0,-.65,0,.024,.031,1.82,black,8)
   for(let j=-5;j<=10;j++)g.band(0,j*.104,0,.034,.033,.026,j%3?bronze:gold,8)
   g.tube(0,-.804,0,.001,.056,.182,gold,7)
   g.tube(0,.826,0,.082,.046,.289,gold,8)
   for(const d of sides){
     const root=vec(0,.973,d*.066),pt=(x:number,y:number)=>vec(x,y,0)
     for(const [a,b] of [[pt(.126,1.19),pt(.392,1.334)],[pt(.392,1.334),pt(.537,.91)],[pt(.537,.91),pt(.356,.616)],[pt(.356,.616),pt(.185,.913)],[pt(.185,.913),pt(.022,.94)],[pt(-.065,1.19),pt(-.382,1.256)],[pt(-.382,1.256),pt(-.065,.968)]]){
       g.tri(a,root,b,silver,0x762451,gold)
       g.rod(a,b,.022,.01,silver,5,false)
     }
     g.tri(pt(-.109,1.178),pt(.109,1.178),pt(0,1.731),gold,silver,silver)
     g.tri(root,pt(.093,1.178),pt(0,1.731),bronze,gold,silver)
     g.mode=4;g.rod(root,pt(0,1.581),.023,.002,c,5)
     g.ball(...root,.063,.078,.031,c,8,4);g.mode=12
   }
 }
 g.mode=0
}
export function lilies(g:Geo){
 g.mode=4
 for(let i=0;i<8;i++){
   const x=.164*cos(i*2.39),y=.203+.104*i,z=.164*sin(i*2.39)
   for(let j=0;j<5;j++){
     const pt=(a:number,r:number)=>vec(x+r*cos(a),y+r*sin(a),z+.34*r)
     const a=j*tau/5
     g.tri(pt(a-.89,.022),pt(a,.077),pt(a+.89,.022),0xff619b,silver,gold)
   }
 }
 g.mode=0
}
export function courtCreature(g:Geo,k:number,s:Scene,mat:ShaderMaterial,root:TransformNode,parts:TransformNode[]){
 function limb(name:string,x:number,y:number,z:number){
   const m=g.make(name,s,mat)
   m.parent=root;m.position.set(x,y,z);parts.push(m);g.mode=0
 }
 const king=k===137,horse=k===134
 if(king||horse){
   const fur=king?0xb46731:0x874526
   for(const f of [1,-1])for(const d of sides){
     const joint=vec(0,-.52,f>0?.054:.272),heel=vec(0,-.914,f>0?-.086:-.102),paw=vec(0,-1.23,.011)
     g.mode=horse?12:0
     g.rod([0,0,0],joint,.226,.139,fur,9)
     g.ball(0,-.136,0,.246,.428,.297,fur,11,6,0,king?gold:bronze)
     g.rod(joint,heel,.148,.073,king&&f>0?gold:fur,9)
     g.ball(...joint,.16,.198,.16,bronze,8,5)
     g.rod(heel,paw,.075,.105,bronze,8)
     g.mode=12;g.band(0,-1.07,-.021,.127,.114,.117,gold,9)
     g.ball(...paw,.152,.129,.19,black,8,4)
     if(king)for(let i=-1;i<=1;i++)g.rod([i*.096,-1.219,.126],[i*.12,-1.329,.312],.059,.007,silver,6)
     limb('Лапа',d*.296,1.36,f*.61)
   }
   g.rod([0,0,0],[0,.648,.314],.431,.284,king?silver:bronze,13)
   g.ball(0,.703,.369,.38,.406,.435,king?0xf9dfb0:bronze,16,10,0,king?silver:gold)
   if(king){
     for(const d of sides){
       feather(g,[d*.207,.78,.712],[d*.598,1.026,.452],.129,bronze,gold)
       for(let j=0;j<5;j++)feather(g,[d*.25,.724,.511-j*.078],[d*(.712-j*.042),.893-j*.124,.234-j*.086],.103,0x853724,silver)
     }
     g.rod([0,.652,.608],[0,.582,.996],.225,.112,gold,10)
     g.rod([0,.582,.995],[0,.386,.957],.115,.007,bronze,9)
     for(let j=0;j<28;j++){
       const a=j*2.399,b=vec(.26*cos(a),.712-.018*j,.311+.183*sin(a))
       feather(g,b,[.559*cos(a),b[1]-.577,.152+.477*sin(a)],.133,0xac6938,silver)
     }
   }else{
     g.ball(0,.392,.715,.231,.284,.297,0x652e25,12,6,0,bronze)
     g.mode=12;g.rod([0,.438,.408],[0,.401,.894],.214,.172,gold,10)
     for(let j=0;j<9;j++)feather(g,[0,.92-.094*j,.25-.041*j],[.046,1.24-.12*j,-.189-.046*j],.129,purple,0xe56451)
   }
   for(const d of sides){
     g.mode=12;g.rod([d*.186,.947,.275],[d*.313,1.264,.124],.132,.008,gold,8)
     g.ball(d*.244,.754,.649,.111,.071,.071,black,9,5)
     g.mode=4;g.ball(d*.25,.745,.681,.068,.035,.056,0x85ffff,9,5)
     g.mode=12;g.rod([d*.103,.788,.794],[d*.386,.907,.423],.057,.029,bronze,7)
   }
   g.mode=12;g.tube(0,1.018,.341,.229,.278,.171,gold,12)
   for(let j=0;j<7;j++)g.tube(.24*cos(j*tau/7),1.11,.341+.24*sin(j*tau/7),.079,.008,.276,gold,6)
   limb('Венец',0,1.558,.623)
   if(king)for(const d of sides){
     g.mode=0
     for(let i=0;i<15;i++){
       const t=i/14
       const origin=vec(d*(.225+1.89*t),.046+1.19*t,-.231*t)
       const end=vec(d*(.585+2.691*t),-1.063+1.972*t+.569*t*t,-.845-.303*t)
       feather(g,origin,end,.165,0x281535,i%3?0x954535:gold)
       g.tri(origin,[end[0]-.143*d,end[1]+.152,end[2]],end,0x421832,0xa05132,0xffcb74)
     }
     for(let j=0;j<16;j++){
       const t=j/15
       feather(g,[d*(.235+1.24*t),.067+.668*t,-.134*t],[d*(.471+2.622*t),-.735+2.595*t,-.839+.294*t],.212,wing,j%3?0xa66653:gold)
     }
     for(let j=0;j<13;j++){
       const t=j/12
       feather(g,[d*(.094+1.173*t),.416*t,.022],[d*(.305+1.93*t),-.49+1.777*t,-.403],.195,0x602638,j%2?0xd28346:silver)
     }
     g.mode=12;g.rod([0,0,0],[d*1.35,.722,-.162],.186,.104,gold,10)
     g.rod([d*1.35,.722,-.162],[d*2.94,1.753,-.438],.125,.009,silver,10)
     limb('Крыло Аурекса',d*.283,1.692,.228)
   }
   g.ball(0,1.34,-.077,.476,.554,1.023,fur,15,8,0,gold)
   g.ball(0,1.46,.481,.533,.612,.62,bronze,14,9,0,silver)
   g.mode=12;g.tube(0,1.411,.152,.518,.65,.234,0x783044,14,1.42,0,gold)
   g.mode=4;g.ball(0,1.47,1.096,.119,.149,.092,0x96ffff,9,6)
 }else if(k===136){
   g.mode=12
   for(let i=0;i<6;i++){
     const a=i*tau/6
     g.box(.388*cos(a),.148,.388*sin(a),.267,.289,.236,gold,a)
   }
   limb('Зубцы ладьи',0,1.339,0)
   g.tube(0,0,0,.566,.384,.23,black,10)
   g.tube(0,.225,0,.432,.279,.903,black,10,1,0,purple)
   g.tube(0,1.12,0,.368,.56,.24,bronze,10,1,0,gold)
   for(let i=0;i<4;i++)g.band(0,i*.298+.13,0,.49-i*.041,.44-i*.039,.06,gold,10)
   g.mode=4;g.ball(0,.953,.295,.118,.052,.046,0xff3c23,8,4)
 }else{
   for(const d of sides){
     for(let i=0;i<8;i++){
       const a=i/7
       feather(g,[0,.03,.01],[d*(1.164-.528*a),.404-.851*a,-.377*a],.154,wing,k===133?0xff7c9f:k===132?gold:0xda84fa)
     }
     limb('Крылышко',d*.162,k===132?.404:k===133?.95:0,0)
   }
   if(k===132){
     g.mode=12;g.ball(0,.284,0,.419,.31,.535,0x105975,11,6,0,gold)
     g.ball(0,.221,.419,.271,.194,.217,black,10,5)
     for(const d of sides)for(let i=0;i<3;i++)g.rod([0,.289,0],[d*.652,.017,(i-1)*.517],.054,.024,gold)
   }else if(k===133){
     g.ball(0,.918,0,.31,.33,.567,0x991935,10,6,0,0xff9ab3)
     for(const d of sides)g.rod([.14*d,.01,0],[.111*d,.779,.124],.022,.045,0xca653e)
     for(let j=0;j<11;j++){
       const pt=(i:number)=>vec(0,1+i*.086,.389+.123*sin(i*.58))
       g.rod(pt(j),pt(j+1),.093,.091,0xff6d82,7,false)
     }
     g.ball(0,1.934,.425,.158,.155,.187,0xff8a94,9,5)
     g.rod([0,1.899,.51],[0,1.749,.824],.107,.018,black,8)
   }else{
     g.mode=12;g.box(0,0,0,.869,1.22,.11,gold);g.box(0,0,0,.792,1.14,.122,purple)
     g.mode=4;g.quad([0,-.453,.066],[.247,0,.066],[0,.453,.066],[-.247,0,.066],0xff4bbf,0xffdb94)
   }
 }
 g.mode=0
}
