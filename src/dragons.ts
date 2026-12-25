import type {Scene} from '@babylonjs/core/scene'
import type {ShaderMaterial} from '@babylonjs/core/Materials/shaderMaterial'
import type {TransformNode} from '@babylonjs/core/Meshes/transformNode'
import {Geo,sin,cos,tau,vec,tone,type P} from './geo'

const gold=0xefab4a,cream=0xffe6af,ink=0x171831,red=0xad1b2b,fire=0xff6419,ice=0x54f3ff,white=0xf5faff
export function winterWeapon(g:Geo,fan:boolean,color:number){
 g.mode=12
 g.tube(0,-.235,0,.026,.027,.41,ink,8)
 for(let i=0;i<9;i++)g.tube(0,-.232+.041*i,0,.028,.028,.012,i%2?red:gold,8)
 if(fan){
   // Folded silk, an enamelled frame and a gilded rising sun.
   function pt(i:number,r:number){
     const a=(i-9)*.135
     return vec(sin(a)*r,.015+cos(a)*r,(i%2?.059:-.037)*r)
   }
   for(let i=0;i<18;i++){
     g.mode=13;g.quad(pt(i,.21),pt(i+1,.21),pt(i+1,.633),pt(i,.633),red,i%2?0xffd5b9:cream)
     g.mode=12;g.quad(pt(i,.633),pt(i+1,.633),pt(i+1,.658),pt(i,.658),gold,cream)
     g.rod(pt(i,0),pt(i,.569),.012,.004,i%2?ink:gold,4)
     g.mode=4;g.tri(pt(i,.61),pt(i+1,.61),pt(i,.471),color,cream,red)
   }
   g.mode=12;g.rod(pt(18,0),pt(18,.66),.016,.01,gold)
   g.ball(0,.395,0,.114,.11,.041,gold,10,5)
   g.mode=4;g.ball(0,.395,0,.094,.09,.052,color,10,5)
 }else{
   g.tube(0,.134,0,.109,.114,.021,gold,16,.73)
   g.tube(0,.155,0,.05,.038,.083,gold,8,.53)
   const pt=(i:number,d:number,f=0)=>vec(.161*(i/16)**2+.043*d*(i===16?0:1),.19+.078*i,.016*f)
   for(let i=0;i<16;i++){
     g.mode=12
     for(const f of [-1,1])for(const d of [-1,1])g.quad(pt(i,0,f),pt(i,d),pt(i+1,d),pt(i+1,0,f),d<0?white:0x365283,d<0?0xc1dbff:0x657da5)
     g.mode=4;g.rod(pt(i,-1),pt(i+1,-1),.009,.008,color,4)
   }
 }
 g.mode=0
}
function wing(g:Geo,d:number){
 const a=vec(d*.93,1.51,-.14),b=vec(d*2.15,2.25,-.61)
 const tips:P[]=[[4.48,1.09,-1.62],[3.77,-.26,-1.79],[2.67,-.89,-1.82],[1.44,-1.09,-1.52],[.26,-.98,-.53]]
 const tip=(i:number)=>vec(tips[i][0]*d,tips[i][1],tips[i][2])
 g.mode=12
 g.rod([0,0,0],a,.214,.107,ink,9);g.rod(a,b,.123,.114,red,9)
 g.rod(a,[d*1.04,2.17,.071],.114,0,cream)
 g.rod(b,[d*2.31,2.79,-.56],.114,0,gold)
 g.quad([0,0,0],a,b,tip(4),0x571839,red)
 for(let i=0;i<5;i++){
   const end=tip(i),mid=vec((b[0]+end[0])*.5+.197*d,(b[1]+end[1])*.5+.224,(b[2]+end[2])*.5)
   g.mode=12;g.rod(b,mid,.096,.054,i?gold:ink);g.rod(mid,end,.056,.003,cream)
   if(i===4)continue
   const c=tip(i+1)
   function edge(j:number){
     const t=j/9,w=.175*sin(t*3.1416),m=(k:number)=>(end[k]*(1-t)+c[k]*t)*(1-w)+b[k]*w
     return vec(m(0),m(1),m(2))
   }
   for(let j=0;j<9;j++){
     g.mode=0;g.tri(b,edge(j),edge(j+1),0x461029,tone(0xd41b24,.76+.2*sin(j*.91)),fire)
     g.mode=4;g.rod(edge(j),edge(j+1),.017,.014,fire,3)
     if(j%3===1)g.tri(edge(j),edge(j+1),[(2*edge(j)[0]+b[0])/3,(2*edge(j)[1]+b[1])/3,edge(j)[2]+.32],gold,fire,red)
   }
 }
}
function dragon(g:Geo){
 g.mode=0
 g.ball(0,1.29,-.29,.94,.87,1.42,0x561329,16,9,0,red)
 g.rod([0,1.14,-1],[0,.49,-2.61],.68,.37,red,10)
 g.rod([0,.49,-2.61],[1.62,.31,-3.39],.386,.18,red,10)
 g.rod([1.62,.31,-3.39],[2.74,.61,-3.17],.196,0,gold)
 for(let j=0;j<10;j++){
   const u=j/9,y=1.28+u*1.6,z=.51+.88*u,r=.715-.29*u
   g.mode=0;g.ball(0,y,z,r,r*.79,r,red,10,5,0,0xdd4a19)
   g.mode=12;g.ball(0,y,z+r*.74,r*.67,.121,.19,j%2?gold:0xc57132,10,4)
   g.rod([0,y,z-r*.79],[0,y+.53,z-r-.43],.158,.006,ink,6)
 }
 g.ball(0,2.97,1.61,.643,.506,.691,red,14,7,0,0xde4a20)
 g.ball(0,2.755,2.13,.436,.257,.635,red,12,6,0,0xc93b1a)
 g.ball(0,2.589,2.041,.371,.086,.636,ink)
 for(const d of [-1,1]){
   const p=(x:number,y:number,z:number)=>vec(x*d,y,z)
   for(const h of [-1,1]){
     g.mode=0;g.ball(d*.69,1.08,h*.767,.46,.59,.592,ink,9,6,0,red)
     g.rod(p(.69,1.16,h*.77),p(.93,.229,h*.831+.31),.35,.221,red,8)
     g.mode=12;g.ball(d*.938,.21,h*.831+.36,.338,.211,.412,red)
     for(const i of [-1,0,1])g.rod(p(.936+i*.182,.169,h*.831+.62),p(.936+i*.278,.038,h*.831+.94),.108,.008,cream)
   }
   for(let i=0;i<6;i++){
     const y=2.53+i*.124,z=1.79-.051*i
     g.rod(p(.44,y,z),p(1.09+.18*sin(i),y-.33+i*.139,.92),.137,.006,i%2?red:gold)
     g.rod(p(.91,1.29,.72-i*.19),p(1.38,1.93,.31-i*.199),.16,.009,i%2?ink:gold)
     g.rod(p(.322,2.641,1.878+i*.126),p(.29,2.382+.087*(i%3),1.983+i*.12),.071,.003,white)
   }
   g.rod(p(.41,3.239,1.32),p(.97,3.844,.86),.207,.128,ink,9)
   g.rod(p(.97,3.844,.86),p(.857,4.421,.61),.129,.003,gold,9)
   g.rod(p(.84,3.711,1.02),p(1.34,4.093,.924),.12,.002,cream)
   g.rod(p(.164,3.013,2.281),p(.823,3.401,1.74),.085,.137,ink)
   g.rod(p(.823,3.401,1.74),p(1.135,3.652,1.27),.139,0,gold)
   g.ball(d*.2,2.818,2.674,.071,.061,.084,ink)
   g.mode=4;g.rod(p(.226,2.956,2.219),p(.511,3.112,2.045),.039,.078,0xffed51)
   for(let j=0;j<14;j++){
     const at=(i:number)=>p(.32+.111*i,2.72-.37*sin(.322*i),2.52-.004*i*i)
     g.rod(at(j),at(j+1),.034-.002*j,.032-.002*j,gold,4)
   }
   g.mode=12
 }
 g.rod([0,3.19,1.94],[0,3.9,1.63],.131,.006,gold)
 g.mode=4;g.ball(0,3.24,2.076,.103,.155,.066,fire)
}
export function winterBeast(g:Geo,k:number,s:Scene,mat:ShaderMaterial,root:TransformNode,limbs:TransformNode[]){
 function add(name:string,x:number,y:number,z:number){
   const limb=g.make(name,s,mat);limb.parent=root;limb.position.set(x,y,z);limbs.push(limb)
 }
 if(k===35){
   for(const d of [-1,1]){wing(g,d);add('Багряное крыло',.48*d,1.94,-.32)}
   g.mode=12;g.ball(0,0,.461,.366,.138,.652,red,12,5)
   g.mode=4;g.ball(0,.099,.472,.321,.079,.593,fire,12,4)
   for(const d of [-1,1])g.rod([d*.289,.03,.795],[d*.328,.341,.86],.078,0,cream)
   add('Пасть',0,2.392,1.553);dragon(g)
 }else if(k===30||k===32){
   const fur=k===32?0x536dc9:0x91aace
   for(const h of [-1,1])for(const d of [-1,1]){
     g.ball(0,-.116,0,.139,.23,.166,fur)
     g.rod([0,-.16,0],[0,-.6,h*.117],.103,.059,white)
     g.ball(0,-.634,h*.117+.045,.093,.076,.146,ink)
     add('Лапа',d*.191,.713,h*.416)
   }
   g.ball(0,.773,0,.31,.334,.742,fur,11,6,0,white)
   g.rod([0,.723,.39],[0,1.163,.742],.37,.247,fur,9)
   g.rod([0,.87,-.57],[0,.43,-1.14],.189,.123,fur)
   g.rod([0,.43,-1.14],[0,.4,-1.45],.129,0,white)
   g.ball(0,1.123,.712,.281,.247,.346,white)
   g.rod([0,1.08,.853],[0,1.026,1.21],.158,.078,white)
   g.ball(0,1.04,1.207,.087,.063,.071,ink)
   for(const d of [-1,1]){
     g.rod([.16*d,1.22,.651],[d*.199,1.557,.546],.12,.004,fur,4)
     for(let j=0;j<6;j++)g.rod([.227*d,1.16-.06*j,.593],[.412*d,1.32-.093*j,.151-.064*j],.11,.004,j%2?fur:white,5)
     g.rod([.104*d,.998,1.115],[.083*d,.842,1.093],.044,0,cream)
     g.ball(.162*d,1.153,.973,.068,.041,.045,ink)
     g.mode=4;g.ball(.163*d,1.159,.997,.042,.024,.038,ice)
     if(k===32)for(let i=0;i<8;i++)g.rod([.15*d,1,.41-.124*i],[d*.31,1.538-.041*i,.137-.129*i],.101,.002,ice,5)
     g.mode=0
   }
 }else if(k===31||k===33){
   const blue=k===33
   g.mode=4;g.ball(0,1.279,0,.359,.471,.359,blue?ice:0xff9b32,12,7,0,cream)
   g.mode=12
   for(let i=0;i<10;i++){
     const a=i*tau/10,x=.367*cos(a),z=.367*sin(a)
     for(const d of [-1,1])g.rod([x,1.28,z],[x*.61,1.28+d*.424,z*.61],.02,.024,ink,4)
     g.rod([x*.57,.875,z*.57],[x*.81,.259,z*.81],.064,.003,blue?0x438deb:red,4)
     if(blue)g.rod([x,1.26,z],[x*2.4,1.44+.32*(i%2),z*2.4],.114,.002,white,5)
   }
   for(const y of [.786,1.623]){
     g.tube(0,y,0,.33,.31,.123,ink,10);g.tube(0,y+.031,0,.337,.334,.024,gold,10)
   }
   g.tube(0,1.707,0,.463,.081,.226,blue?0x315389:red,10)
   g.ball(0,1.96,0,.083,.086,.083,gold)
 }else{
   for(const d of [-1,1]){
     g.rod([0,0,0],[.12*d,-.673,.168],.217,.129,red)
     g.ball(.12*d,-.674,.174,.159,.18,.154,ink)
     if(d>0){
       g.rod([.11,-.831,.153],[.24,.391,.61],.067,.135,ink)
       for(let j=0;j<5;j++)for(const f of [-1,1])g.rod([.2,-.188+.137*j,.39+.054*j],[.2+.244*f,-.134+.137*j,.39+.054*j],.09,.003,gold)
     }
     add('Булава',d*.413,1.506,0)
   }
   for(const d of [-1,1]){
     g.rod([.19*d,.971,0],[.238*d,.11,0],.195,.132,ink)
     g.ball(.24*d,.096,.076,.16,.117,.259,red)
     g.ball(.396*d,1.544,0,.263,.205,.251,gold)
     g.rod([.171*d,2.021,0],[.298*d,2.474,.167],.11,.004,cream)
     g.mode=4;g.rod([.05*d,1.918,.314],[.207*d,1.999,.233],.028,.051,fire);g.mode=0
     g.rod([.14*d,1.722,.237],[.173*d,1.903,.342],.071,0,cream)
   }
   g.tube(0,.721,0,.449,.309,.39,red,10);g.tube(0,.942,0,.329,.33,.14,gold,10)
   g.tube(0,1,0,.293,.48,.626,ink,10)
   g.ball(0,1.913,0,.297,.346,.305,red,12,6)
 }
 g.mode=0
}
