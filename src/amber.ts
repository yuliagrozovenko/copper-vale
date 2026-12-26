import type {Scene} from '@babylonjs/core/scene'
import type {ShaderMaterial} from '@babylonjs/core/Materials/shaderMaterial'
import {Geo,bake,tau,PI,sin,cos,abs,vec,tone,type P} from './geo'
import {ground,block} from './land'
import {devices,pendingDevice} from '../shared/tide.mjs'
import {broadleaf} from './trees'

const bronze=0x875024,gold=0xffbe47,fire=0xffd364,oak=0x492c28,bark=0x693732,
 slate=0x495048,moss=0x69802d,fern=0x427135,jade=0x1d493f,cream=0xffefbb,light=0x92ffbd
const autumn=[0xd04e1c,0xf79315,0xffbd18,0xc03314,0xcf6721,0xc27809]
const oaks=[[95,92],[115,92],[88,103],[122,102],[93,112],[122,123],[89,123],[98,125],[112,125]]
const sides=[-1,1]
const marks=devices.filter(q=>q.quest===91||q.quest===93)
export function amberBounds(){
 for(const [x,z] of oaks)block(x,z,.85)
 for(const q of marks)block(q.x,q.z,.49)
 for(const d of sides){
   for(const z of [98,113])block(105+5.9*d,z,.87)
   for(const z of [91,103,120])block(105+4.3*d,z,.34)
 }
}
function lamp(g:Geo,x:number,z:number){
 const y=ground(x,z)
 g.tube(x,y,z,.33,.23,.27,slate,8)
 g.tube(x,y+.27,z,.161,.071,1.42,jade,7)
 for(const v of [.36,1.42,1.62,2.13])g.tube(x,y+v,z,.21,.176,.085,gold,8)
 g.mode=4;g.ball(x,y+1.89,z,.192,.294,.192,fire,8,5,0,cream)
 g.mode=0;g.tube(x,y+2.17,z,.33,.017,.26,bronze,8)
 for(let j=0;j<4;j++)g.rod([x,y+1.53,z],[x+.28*sin(.5*PI*j),y+2.31,z+.28*cos(.5*PI*j)],.05,.011,gold,5)
}
function arch(g:Geo,z:number,low:boolean){
 const y=ground(105,z)
 for(const d of sides){
   const x=105+d*5.9
   for(const [h,r,w,c] of [[0,1.09,.45,slate],[.45,.94,.18,bronze],[.63,.8,4.79,jade],[5.42,.91,.23,gold],[5.65,1.02,.437,slate]]){
     g.tube(x,y+h,z,r,r*.93,w,c,10)
   }
   for(let j=0;j<8;j++){
     const a=j*PI/4
     g.rod([x+.797*cos(a),y+.69,z+.797*sin(a)],[x+.74*cos(a),y+5.42,z+.74*sin(a)],.064,.05,bronze,5)
   }
   for(let i=0;i<12;i++){
     const p=(n:number,v:number)=>vec(105+5.89*d*cos(n*PI/24),y+6.01+4.1*sin(n*PI/24)+v,z)
     g.rod(p(i,0),p(i+1,0),.53,.54,i%2?0x566655:slate,8,false)
     g.rod(p(i,-.49),p(i+1,-.49),.145,.144,gold,6,false)
     if(!low||i%2){
       const [a,b]=p(i,.46)
       g.mode=11;g.ball(a,b,z,.88,.48,.76,fern,6,3,.18,moss);g.mode=0
       const h=.88+1.29*abs(sin(i*11))
       g.rod([a,b,z-.65],[a,b-h,z-.735],.046,.009,fern,4)
       for(let j=0;j<4;j++)g.tri([a,b-h*j/4,z-.67],[a+(j%2?.276:-.227),b-.22-h*j/4,z-.73],[a,b-.44-h*j/4,z-.79],moss,fern,0xecc126)
     }
   }
 }
 // Sun medallion suspended from the keystone.
 for(let i=0;i<24;i++){
   const p=(n:number,r:number)=>vec(105+cos(n*PI/12)*r,y+8.64+sin(n*PI/12)*r,z-.26)
   g.rod(p(i,1.07),p(i+1,1.07),.077,.077,gold,5,false)
   g.mode=4;g.tri(p(i,.4),p(i+1,.4),p(i+.5,i%2?.75:1.04),gold,fire,cream);g.mode=0
 }
 g.mode=4;g.ball(105,y+8.64,z-.26,.38,.38,.38,fire,9,5);g.mode=0
}
function sanctuary(g:Geo,low:boolean){
 const y=ground(105,124)
 // A split ancient trunk frames the northern sky behind the stag.
 for(const side of sides){
   const pt=(h:number,r:number,z=131)=>vec(105+side*r,y+h,z)
   const knot=pt(9,4.3)
   g.rod(pt(-6,2.28),knot,5.2,2.36,oak,12)
   for(let j=0;j<10;j++){
     const foot=pt(-.37,2+j*1.52,123.8+1.4*sin(j))
     const bend=pt(2.5,2+j*.64,126+.5*cos(j))
     g.rod(foot,bend,.13,.688,bark,7)
     g.rod(bend,pt(8,4,129),.68,1.115,oak,7)
     const end=pt(13+4*sin(j*2.7),1+j*1.8,130+4.8*cos(j*2.4))
     g.rod(knot,end,1.4,.31,oak,8)
     g.mode=11;g.ball(...end,4.44,2.91,4.27,0xaf4218,low?7:10,5,.24,autumn[j%6]);g.mode=0
   }
   for(let i=0;i<14;i++){
     const a=i/14,b=(i+1)/14
     const arc=(t:number)=>pt(7.5+3.45*cos(PI*t),3.45*sin(PI*t),124.92)
     g.mode=4;g.rod(arc(a),arc(b),.071,.071,fire,6,false);g.mode=0
   }
 }
}
export function amberForest(s:Scene,mat:ShaderMaterial,low:boolean){
 const g=new Geo(low?31000:79000)
 g.mode=21
 for(let z=82;z<125;z++){
   const w=z<90?2.36:20
   for(let i=0;i<8;i++){
     const p=(j:number,k:number)=>{const a=105+w*(j*.25-1);return vec(a,ground(a,k)+.021,k)}
     g.quad(p(i,z),p(i,z+1),p(i+1,z+1),p(i+1,z),moss)
   }
 }
 g.mode=0
 for(const d of sides){
   const u=105+d*2.35
   for(let z=82;z<90;z++){
     g.rod([u,ground(u,z)+.68,z],[u,ground(u,z+1)+.68,z+1],.088,.082,gold,6)
     if(z%2===0)g.tube(u,ground(u,z)-5,z,.28,.14,5.9,jade,7)
   }
   for(const z of [91,103,120])lamp(g,105+4.3*d,z)
   for(let i=0;i<12;i++){
     const x=105+d*(21+2*sin(7*i)),z=90+3*i,y=ground(x,z)
     g.ball(x+d*2.46,y-.73,z,4.12,3.8,3.76,slate,7,4,.22,moss)
     if(i%2===0)broadleaf(g,x+3*d,y,z,13+7*cos(i*4),autumn[i/2],true)
   }
 }
 for(const [i,[x,z]] of oaks.entries())broadleaf(g,x,ground(x,z),z,9.43+3*cos(i*4.3),autumn[i%6],low)
 for(const z of [98,113])arch(g,z,low)
 sanctuary(g,low)
 for(const {x,z,quest} of marks){
   const y=ground(x,z)
   g.tube(x,y,z,.553,.372,.58,slate,8)
   g.tube(x,y+.58,z,.34,.63,.24,bronze,8)
   if(quest===91){
     for(let i=0;i<8;i++){
       const r=.543-.0054*i*i
       g.tube(x,y+.82+.133*i,z,r,r-.022,.122,gold,10)
     }
     g.ball(x,y+1.145,z-.496,.143,.119,.096,oak)
   }else{
     for(let i=0;i<8;i++){
       const a=i*PI/4
       g.rod([x,y+.77,z],[x+.561*cos(a),y+1.37,z+.562*sin(a)],.184,.026,fern,5)
     }
     g.mode=4;g.ball(x,y+1.32,z,.296,.36,.296,light);g.mode=0
   }
 }
 // Individual leaf litter and grass clumps, one static batch per tile.
 for(let i=0;i<(low?950:2900);i++){
   const x=105+19.8*sin(i*1.349),z=107.5+17.37*cos(i*.635),y=ground(x,z)+.043
   if(abs(x-105)>3.6&&i%3){
     g.mode=3
     for(let k=0;k<4;k++){
       const a=i+k*2.4,h=.276+.189*cos(i*2)
       g.tri([x-.094,y,z],[x+.09,y,z+.08],[x+.29*cos(a),y+h,z+.31*sin(a)],fern,0x40581b,0xafd451)
     }
   }else{
     g.mode=0
     g.tri([x-.13,y,z],[x,y+.031,z-.08],[x+.157,y+.03,z+.054],autumn[i%6],0xc74e19,gold)
   }
 }
 const depth=bake(g,s,low?512:768,74,117,112)
 const tiles=g.tiles('Дубрава',s,mat,11,0).map(m=>({m,b:m.getBoundingInfo().boundingSphere}))
 for(let j=0;j<(low?119:346);j++){
   const x=105+19*cos(j*3.71),z=107+17*sin(j*1.83),y=ground(x,z)+3.6+sin(j*2.71)*2
   g.mode=22+j%4;g.tri([x,y,z],[x+.123,y+.028,z-.08],[x+.038,y+.163,z],autumn[j%6],fire,0xf87508)
 }
 const leaves=g.make('Осенний ветер',s,mat)
 g.mode=4
 g.tube(0,0,0,.014,.284,.45,fire,6)
 g.tube(0,.45,0,.285,.014,.35,cream,6)
 const pin=g.make('Пыльца дубравы',s,mat)
 let last=-1,ox=0,oz=0,was=false
 return(t:number,x:number,z:number,economy:boolean,tide?:{active:number,count:number,used:boolean})=>{
   const near=z>76&&x>80
   if(near&&z>85)mat.setTexture('clockDepth',depth)
   if(was!==near||t>=last||abs(x-ox)+abs(z-oz)>4){
     for(const {m,b} of tiles){
       const show=near&&(b.center.z>124||(x-b.center.x)**2+(z-b.center.z)**2<(b.radius+(economy||low?31:50))**2)
       if(m.isEnabled()!==show)m.setEnabled(show)
     }
     leaves.setEnabled(near);last=t+.24;ox=x;oz=z;was=near
   }
   const q=near&&tide&&tide.active>=90&&tide.active<96&&pendingDevice({tide})
   if(pin.isEnabled()!==!!q)pin.setEnabled(!!q)
   if(q){pin.position.set(q.x,ground(q.x,q.z)+2.4+.12*sin(3*t),q.z);pin.rotation.y=1.6*t}
 }
}
