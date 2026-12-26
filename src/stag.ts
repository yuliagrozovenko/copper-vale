import {Geo,tau,PI,sin,cos,vec,blend,type P} from './geo'
import type {Scene} from '@babylonjs/core/scene'
import type {ShaderMaterial} from '@babylonjs/core/Materials/shaderMaterial'
import type {TransformNode} from '@babylonjs/core/Meshes/transformNode'

const signs=[-1,1],bone=0xffefcb,ink=0x141629,wood=0x4c2631,gold=0xfac26d,bronze=0xad6030
const ice=0x88ffff,mint=0x66ffad,pine=0x0c493e,fern=0x219576,amethyst=0xb489ff
// A raised midrib separates the bright and dark halves of a leaf.
function leaf(g:Geo,a:P,b:P,w:number,c:number,tip:number){
 const dx=b[0]-a[0],dy=b[1]-a[1],s=w/(Math.hypot(dx,dy)||1)
 const p=(u:number,h:number,lift=0)=>vec(a[0]+u*dx+s*h*dy,a[1]+u*dy-s*h*dx,a[2]+u*(b[2]-a[2])+w*lift)
 const m=p(.48,0,.54)
 for(const d of signs){
   const left=p(.35,d),right=p(.71,d*.72),shade=blend(c,tip,d<0?.21:.51)
   g.tri(a,left,m,c,shade,tip);g.tri(left,right,m,shade,c,tip);g.tri(m,right,b,tip,shade,tip)
 }
}
export function antlers(g:Geo,x:number,y:number,z:number,r:number,c:number){
 for(const d of signs){
   const f=(u:number,v:number,t=0)=>vec(x+d*r*u,y+r*v,z+t*r)
   const line=(a:P,b:P,u:number,v:number,color:number)=>g.rod(a,b,u*r,v*r,color,7,false)
   const branch=[f(.21,.02),f(.46,.29,-.19),f(.74,.37,-.35),f(1.05,.64,-.42),f(1.21,.96,-.54),f(1.07,1.3,-.56)]
   g.mode=12
   for(let j=0;j<5;j++){
     const w=.095-.016*j
     line(branch[j],branch[j+1],w,j===4?0:w-.012,blend(bronze,bone,j/4))
     if(j===0)continue
     const root=branch[j],a=f(.186+j*.216,.566+j*.136,-.08*j),b=f(.08+j*.2,.654+j*.171,-.135*j)
     line(root,a,w*.81,w*.45,gold);line(a,b,w*.45,0,bone)
     if(j===2||j===3)line(a,f(.31+j*.22,.79+j*.156,-.47),w*.45,0,gold)
     g.mode=4
     g.ball(b[0],b[1],b[2],.026*r,.041*r,.026*r,c,6,3)
     g.mode=12
   }
   line(branch[1],f(.49,.54,.31),.057,.029,gold)
   line(f(.49,.54,.31),f(.376,.74,.34),.029,0,bone)
 }
 g.mode=0
}
export function groveCrown(g:Geo,c:number){
 antlers(g,0,.215,-.029,.177,c)
 g.mode=12
 for(const d of signs){
   for(let j=0;j<8;j++){
     const f=(i:number,h:number)=>vec(d*.143*sin(i*.22),.177+.049*sin(i*.237)+h,.161*cos(i*.22))
     g.quad(f(j,0),f(j+1,0),f(j+1,.014),f(j,.014),bronze,gold)
   }
   for(let k=0;k<4;k++)leaf(g,[d*.104,.194-.013*k,.083],[d*(.235-.012*k),.284-.034*k,.026],.022,fern,gold)
 }
 g.mode=4;g.ball(0,.189,.162,.015,.029,.012,c,7,4);g.mode=0
}
export function grovePlate(g:Geo,d:number,c:number){
 g.mode=12
 for(let k=0;k<5;k++){
   const a=k*.636+.274
   const pt=(t:number,u:number)=>vec(d*(.028+.168*t),.091-.097*t+.053*sin(a),.128*cos(a)+u)
   leaf(g,pt(0,0),pt(1.22+.26*sin(a),.031*cos(a)),.067,k%2?pine:fern,gold)
   g.rod(pt(.12,.026),pt(1.31,.048*cos(a)),.009,.003,k===2?c:gold,5)
 }
 g.mode=4;g.ball(.139*d,.085,.093,.027,.039,.023,c,7,4);g.mode=0
}
export function dreamWeapon(g:Geo,orb:boolean,c:number){
 g.mode=12
 g.rod([0,-.23,0],[0,.31,0],.025,.036,wood,10)
 for(let j=0;j<10;j++)g.band(0,-.2+.051*j,0,.034,.038,.019,j%3?bronze:gold,10)
 if(orb){
   for(let j=0;j<3;j++)for(let i=0;i<32;i++){
     const t=tau*j/3
     const pos=(k:number)=>vec(.261*cos(k*PI/16)*cos(t),.586+.27*sin(k*PI/16),.253*cos(k*PI/16)*sin(t))
     g.rod(pos(i),pos(i+1),.012,.011,j?gold:bone,5,false)
     if(i%8===0){
       const p=pos(i);g.mode=4;g.ball(...p,.029,.046,.029,c,7,3);g.mode=12
     }
   }
   g.ball(0,.59,0,.148,.156,.148,0x402495,16,10,0,c)
   g.mode=4
   for(let i=0;i<8;i++){
     const a=tau*i/8
     g.rod([.13*cos(a),.59+.13*sin(a),0],[.22*cos(a),.59+.22*sin(a),0],.031,0,i%2?c:bone,6)
   }
 }else{
   const edge=(t:number,v:number,h=0)=>{
     const a=t*3.82-1.23,r=.288+v*.083*(1-t*t)
     return vec(h,.613+r*sin(a),-.13+r*cos(a))
   }
   for(const d of signs)for(let j=0;j<28;j++){
     const a=j/28,b=(j+1)/28
     const f=(t:number)=>edge(t,0,.03*d*(1-t))
     g.quad(edge(a,-1),f(a),f(b),edge(b,-1),pine,fern)
     g.quad(f(a),edge(a,1),edge(b,1),f(b),0x51b2a1,bone)
     if(d>0){
       g.rod(edge(a,-1),edge(b,-1),.014,.011,gold,5,false)
       g.mode=4;g.rod(edge(a,1),edge(b,1),.007,.006,c,4,false);g.mode=12
     }
   }
 }
 for(const d of signs)leaf(g,[0,.184,0],[d*.124,.382,.021],.038,fern,bone)
 g.mode=4;g.ball(0,.28,.044,.032,.052,.04,c,8,4);g.mode=0
}
export function stagGlow(g:Geo){
 g.mode=4
 for(let j=0;j<27;j++){
   const a=j*2.39,x=.28*cos(a),z=.28*sin(a),y=.14+.032*j
   g.rod([x,y,z],[x*.74,y+.129,z*.74],.015,0,j%2?mint:bone,4)
 }
}
export function dreamEnemy(g:Geo,k:number,s:Scene,mat:ShaderMaterial,root:TransformNode,parts:TransformNode[]){
 function part(name:string,x:number,y:number,z:number){
   const m=g.make(name,s,mat)
   m.parent=root;m.position.set(x,y,z);parts.push(m);g.mode=0
 }
 const stag=k===185,hedgehog=k===180,cat=k===184
 const fur=stag?0x9caab7:cat?0x5d3450:hedgehog?0x684236:0x10434d
 const coat=stag?0xfff9df:cat?0xf9a560:hedgehog?0xebb977:0x70c7a6
 if(k===181||k===183){
   const moth=k===181
   for(const d of signs){
     for(let j=0;j<5;j++){
       const end=vec(d*(1.17-.104*j),.645-.255*j,-.16*j)
       g.mode=12;leaf(g,[0,0,0],end,.183,moth?pine:0x4b2583,j%2?ice:bone)
       g.mode=4;g.rod([0,0,.061],end,.014,.006,j%2?ice:gold,5)
     }
     part('Звёздное крыло',.094*d,.26,0)
   }
   for(let j=0;j<6;j++){
     g.mode=12;g.ball(0,.16-.06*j,-.157*j,.238-j*.024,.24-j*.025,.28,j%2?gold:ink,9,5,0,moth?fern:amethyst)
   }
   for(const d of signs){
     g.rod([d*.092,.294,.18],[d*.4,.66,.23],.021,.009,gold,6)
     g.mode=4;g.ball(.14*d,.206,.179,.077,.102,.069,ice,9,6)
   }
   if(!moth)antlers(g,0,.321,-.084,.51,amethyst)
   g.mode=0;return
 }
 const h=hedgehog?.271:stag?1.52:1.04
 // Front knees bend forwards and the hocks point back. Hooves have a
 // separate fetlock, heel, and a tapered toe that stays level at rest.
 for(const leg of signs)for(const d of signs){
   const front=leg===1
   const elbow=vec(.04*d,-h*.343,front?-.043:.14)
   const hock=vec(.035*d,-h*.684,front?.034:-.125)
   const ankle=vec(.041*d,-h*.915,.016)
   const width=hedgehog?.059:stag?.131:.176
   g.rod([0,0,0],elbow,width*1.63,width,fur,9)
   g.ball(...elbow,width,width*1.32,width*1.066,fur,9,5,0,coat)
   g.rod(elbow,hock,width*.98,width*.534,coat,9)
   g.rod(hock,ankle,width*.618,width*.387,fur,8)
   g.mode=12;g.rod([ankle[0],-h*.82,.011],ankle,width*.57,width*.623,gold,9)
   g.ball(ankle[0],-h*.948,.068,width*.77,h*.059,width*1.12,ink,9,5,0,wood)
   part('Лапа',d*(hedgehog?.21:.295),h,leg*(hedgehog?.24:.648))
 }
 if(hedgehog){
   g.ball(0,.418,0,.462,.43,.577,fur,13,9,0,coat)
   for(let j=0;j<78;j++){
     const a=j*2.4,v=j/78,r=Math.sqrt(1-v*v)
     const p=(t:number)=>vec(r*t*cos(a),.436+v*t,-.11+r*t*sin(a)-.27*t)
     g.rod(p(.33),p(.65+.13*sin(j*8)),.092,0,j%4?pine:mint,5)
   }
   g.ball(0,.358,.497,.322,.24,.307,fur,10,7,0,coat)
   g.ball(0,.315,.802,.065,.044,.069,ink,8,4)
   for(const d of signs)g.ball(.147*d,.411,.727,.043,.05,.05,ink,7,5)
   return
 }
 const neck=stag?.971:.364
 const face=vec(0,h+neck,1.187)
 if(stag||cat)antlers(g,0,.276,-.145,stag?1.36:.52,stag?mint:amethyst)
 g.ball(0,.084,.013,.35,.404,.47,fur,14,9,0,coat)
 g.rod([0,.034,.188],[0,-.172,.739],.295,.145,coat,12)
 g.ball(0,-.176,.728,.166,.133,.16,fur,10,6,0,coat)
 g.ball(0,-.133,.819,.142,.077,.102,ink,10,6)
 for(const d of signs){
   leaf(g,[.171*d,.23,-.083],[d*.608,.69,-.216],.14,fur,coat)
   leaf(g,[.219*d,.263,-.024],[d*.538,.602,-.134],.083,wood,gold)
   g.ball(.23*d,.114,.322,.086,.093,.056,ink,9,6)
   g.mode=4;g.ball(.245*d,.13,.36,.046,.046,.043,stag?ice:gold,9,5)
   g.mode=12
   g.rod([.31*d,.282,.237],[0,.163,.479],.059,.028,gold,8)
   for(let j=0;j<5;j++)leaf(g,[.26*d,.105-.051*j,.146],[d*(.47-.029*j),-.204-.047*j,-.12],.083,fur,coat)
 }
 g.mode=4;g.ball(0,.226,.474,.048,.095,.042,mint,8,5)
 part(stag?'Корона Альвара':'Голова зверя',...face)
 g.ball(0,h+.062,0,.48,.562,1.14,fur,16,9,0,coat)
 for(const d of signs)g.ball(0,h+.032,d*.655,.504,.612,.576,fur,14,9,0,coat)
 g.rod([0,h+.129,.633],face,.425,.252,coat,14)
 for(const d of signs)for(let j=0;j<9;j++){
   const y=h-.369+.093*j
   leaf(g,[.076*d,y,1.182],[d*(.482-.009*j),y-.293,.977],.102,fur,j%4?coat:gold)
   if(j===0)g.rod([.492*d,h+.11,.571],[.413*d,h-.257,.63],.021,.014,gold,6)
 }
 g.rod([0,h+.267,-.922],[0,h+(stag?.52:.136),-1.536],.189,.031,coat,11)
 g.mode=4
 for(const d of signs)for(let j=0;j<23;j++){
   const a=j*2.399
   g.ball(d*.466,h+.246+.143*sin(a),.62*cos(a),.032,.024,.036,j%3?mint:gold,5,2)
 }
 g.mode=0
}
