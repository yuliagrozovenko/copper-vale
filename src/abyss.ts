import type {Scene} from '@babylonjs/core/scene'
import type {ShaderMaterial} from '@babylonjs/core/Materials/shaderMaterial'
import {Geo,bake,abs,cos,sin,PI,tau,vec,tone,blend,type P} from './geo'
import {ground,block} from './land'
import {devices,pendingDevice} from '../shared/tide.mjs'

const ink=0x100e28,slate=0x1e3463,jade=0x036678,pearl=0xffe6c6,gold=0xf5ab47,
 teal=0x3cffe2,pink=0xff5d9c,ice=0x88ddff,violet=0x8646ec
const stations=devices.filter(q=>q.quest>=36&&q.quest<42)
const arches=[[-39,-48,4.52],[-46,-48,6.41],[-54,-50,5.91],[-60,-51,7.23],[-68,-51,7.92],[-77,-51,9.23]]
const gardens=[[-35,-53],[-36,-43],[-45,-59],[-42,-38],[-51,-58],[-53,-44],[-61,-58],[-65,-45],[-71,-64],[-74,-37],[-77,-66]]
export function abyssBounds(){
 for(const {x,z} of stations)block(x,z,.63)
 for(const [x,z,r] of arches)for(const d of [-1,1])block(x,z+d*r,.88)
 for(const [x,z] of gardens)block(x,z,.734)
}
function column(g:Geo,x:number,z:number,r:number,h:number,y=ground(x,z)){
 g.mode=0
 g.tube(x,y-.15,z,r,r*.79,h+.15,ink,9,1,0,slate)
 for(let i=0;i<8;i++){
   const p=(u:number)=>vec(x+cos(i*PI/4)*r*(.94-u*.19),y+u*h,z+sin(i*PI/4)*r*(.94-u*.19))
   g.rod(p(0),p(1),r*.176,r*.112,jade,5)
 }
 for(const v of [0,.16,.9,1]){
   const w=r*(1.39-.23*v),b=y+h*v
   g.mode=12;g.tube(x,b,z,w,w*.89,r*.224,gold,10)
   g.mode=0;g.tube(x,b+.2*r,z,w*.94,w,r*.421,slate,10)
   g.mode=4;g.tube(x,b+.54*r,z,w*1.013,w*1.013,r*.069,teal,10)
 }
 g.mode=0
}
// Articulated scallop shells with raised ribs and a gilt lip.
function shell(g:Geo,x:number,y:number,z:number,r:number,side:number){
 const pt=(j:number,t:number,pad=0)=>{
   const a=(j-14)*.098,l=t*(1+.04*cos(j*PI))
   return vec(x+side*r*(.38*t*t+.068*cos(j*PI)*t+pad),y+r*l*(cos(a)+.21),z+r*l*sin(a))
 }
 g.mode=12
 for(let j=0;j<28;j++){
   for(let i=0;i<4;i++){
     const a=i/4,b=(i+1)/4
     g.quad(pt(j,a),pt(j+1,a),pt(j+1,b),pt(j,b),blend(0x282057,0xeca5c4,a),blend(violet,pearl,b))
     if(j%2===0)g.rod(pt(j,a,.006),pt(j,b,.006),r*.01,r*.009,gold,5)
   }
   g.rod(pt(j,1),pt(j+1,1),r*.019,r*.018,pearl,6)
 }
 g.mode=4
 g.ball(x+.29*r*side,y+.53*r,z,.143*r,.153*r,.143*r,0xa643cc,13,8,0,0xfffcff)
 g.mode=0
}
function arch(g:Geo,x:number,z:number,w:number){
 const y=ground(x,z),palace=x< -52
 for(const d of [-1,1]){
   const base=z+d*w,top=y+3.16+.19*w
   column(g,x,base,.601,top-y)
   const arc=(i:number,r:number,off=0)=>vec(x+off,top+(1.17*w+.27*r)*sin(i*PI/28),z+d*(w+r)*cos(i*PI/28))
   for(let i=0;i<14;i++){
     g.mode=0
     for(const a of [-.314,.314])g.quad(arc(i,-.21,a),arc(i+.997,-.21,a),arc(i+.997,.67,a),arc(i,.67,a),i%2?jade:slate,0x416499)
     g.quad(arc(i,-.21,-.314),arc(i,-.21,.314),arc(i+1,-.21,.314),arc(i+1,-.21,-.314),ink)
     g.mode=12;g.rod(arc(i,-.14,.35),arc(i+1,-.14,.35),.068,.068,gold,6)
     g.mode=4;g.rod(arc(i,.337,.35),arc(i+1,.337,.35),.036,.036,teal,5)
     if(i%3===0){
       const [a,b,c]=arc(i,-.1,.35),p=vec(a,b-1.11-.83*cos(4*i),c)
       g.mode=12;g.rod([a,b,c],p,.018,.02,gold,5)
       g.mode=4;g.rod(p,[a,p[1]-.72,c],.125,0,palace?pink:ice,6)
     }
   }
   if(palace&&x> -68)for(let i=0;i<5;i++){
     const a=arc(i*2,.596)
     g.mode=12;g.rod(a,[a[0],a[1]+1.7+.24*i,a[2]+1.63*d],.266,.008,gold,6)
   }
 }
 g.mode=0
 if(palace)shell(g,x+.46,y+2.56+1.23*w,z,2.52,1)
}
function bed(g:Geo,x:number,z:number,size:number,low:boolean){
 const y=ground(x,z)
 g.mode=0
 g.ball(x,y-.214,z,size,.646*size,.891*size,ink,8,4,0,jade)
 for(let j=0;j<(low?7:13);j++){
   const a=j*2.39,b=size*(.32+.51*sin(19*j)),h=size*(1.53+sin(j*3.97+x)),u=x+b*cos(a),v=z+b*sin(a)
   const at=(d:number,s:number)=>vec(u+d*.37*h*cos(a)+s*sin(a),y+d*h,v+d*.37*h*sin(a)-s*cos(a))
   g.mode=0
   const c=j%3===0?pink:j%3===1?teal:0x9e7bff
   for(let i=0;i<5;i++){
     const d=i*.2
     g.rod(at(d,0),at(d+.2,0),.098-.063*d,.086-.063*d,blend(jade,c,d),5)
     if(i>0){
       const f=i%2?1:-1
       g.rod(at(d,0),at(d+.121,.32*f),.059,.028,c,5)
       g.mode=4;g.rod(at(d+.121,.32*f),at(d+.316,.337*f),.032,.003,c,5);g.mode=0
     }
   }
   g.mode=4;g.ball(...at(1,0),.068,.133,.071,c,6,3,0,pearl)
 }
 g.mode=0
}
function flowers(g:Geo,x:number,z:number){
 const y=ground(x,z)
 for(let i=0;i<5;i++){
   const u=x+.61*sin(i*3.12+z),v=z+.49*cos(i*4.29+x),r=.068+.127*cos(i*2.71)**2
   g.mode=0;g.ball(u,y+.065,v,r*1.35,.094,r*1.35,jade,7,3)
   g.mode=4
   for(let j=0;j<7;j++){
     const p=(a:number,h:number,w:number)=>vec(u+r*sin(a)*w,y+.132+h*r,v+r*cos(a)*w)
     g.tri(p(0,0,0),p(.9*j-.61,.5,.71),p(.9*j,1.21,.927),0xff6481,0xff56b1,pearl)
     g.tri(p(0,0,0),p(.9*j+.61,.5,.71),p(.9*j,1.21,.927),violet,pink,pearl)
   }
   g.ball(u,y+.114+r*.726,v,r*.367,.09,r*.367,gold,5,3,0,pearl)
 }
 g.mode=0
}
export function jelly(g:Geo){
 const pt=(a:number,t:number)=>vec(sin(a)*sin(t*1.68),.086+.85*cos(t*1.91)+.076*sin(8*a)*t,cos(a)*sin(t*1.68))
 for(let i=0;i<24;i++){
   const a=i*tau/24,b=(i+1)*tau/24
   for(let j=0;j<5;j++){
     const h=j/5
     g.mode=4;g.quad(pt(a,h),pt(b,h),pt(b,h+.2),pt(a,h+.2),blend(teal,0x5720b5,h),blend(0xb4ffff,0x551088,h+.2))
     if(i%3===0)g.rod(pt(a,h),pt(a,h+.2),.017,.017,0x93f6ff,4)
   }
   const tendril=(u:number)=>vec(.87*sin(a)+.16*sin(u*8+a),-.11-(2.18+.65*sin(i*3.51))*u,.87*cos(a)+.16*cos(u*8+a))
   g.rod(pt(a,1),pt(b,1),.044,.044,pink,5)
   if(i%2===0)for(let j=0;j<6;j++)g.rod(tendril(j/6),tendril((j+1)/6),.04-j*.006,.035-j*.006,blend(pink,ice,j/6),4)
 }
 g.ball(0,-.213,0,.47,.39,.47,0xff6cd1,9,5,0,pearl);g.mode=0
}
export function abyssScene(s:Scene,mat:ShaderMaterial,low:boolean){
 const g=new Geo(81000)
 g.mode=21
 for(let x=-80;x< -34;x++)for(let z=-70;z< -34;z++){
   const pt=(a:number,b:number)=>vec(a,ground(a,b)+.013,b)
   g.quad(pt(x,z),pt(x+1,z),pt(x+1,z+1),pt(x,z+1),ice)
 }
 g.mode=0
 for(let i=0;i<36;i++){
   const x=-22-i/3,y=ground(x,-48),b=ground(x-1/3,-48)
   g.quad([x,y+.033,-50.32],[x,y+.033,-45.68],[x-1/3,b+.033,-45.68],[x-1/3,b+.033,-50.32],i%3?slate:jade)
   for(const d of [-1,1]){
     const z=-48+d*2.34
     g.rod([x,y+.86,z],[x-1/3,b+.86,z],.05,.05,gold,6)
     if(i%6===0){
       g.tube(x,y-5,z,.46,.181,6,ink,8)
       g.mode=4;g.ball(x,y+1.17,z,.152,.27,.15,teal,7,4);g.mode=0
     }
   }
 }
 for(const [x,z,w] of arches)arch(g,x,z,w)
 for(const [x,z] of gardens)bed(g,x,z,1.17,low)
 for(const d of [-1,1]){
   for(let i=0;i<17;i++){
     const x=-33.3-i*2.97,z=-52+d*20.1,y=ground(x,z)
     if(d<0&&abs(x+48)<7.1)continue
     const h=7.65+3.94*cos(i*1.4+d)
     g.mode=0;g.ball(x,y,z,4.68,h,3.8,ink,7,5,0,slate)
     g.tube(x,y+12,z,0,3.33,9.46-h*.48,slate,7)
     for(let j=0;j<3;j++){
       const p=vec(x+1.65*sin(j*4.34),y+h*.29,z-1.88*d)
       g.rod(p,[p[0]+sin(j),p[1]+h*.73,p[2]-1.77*d],.688,0,j%2?jade:0x533bb1,5)
     }
   }
   for(let i=0;i<12;i++){
     const x=-35-i*1.15,z=-48+d*(2.84+.5*sin(i*1.88))
     flowers(g,x,z)
   }
   for(let j=0;j<6;j++){
     const z=-51+d*(3.28+3.52*j)
     column(g,-80.9,z,1.47,13+4*cos(j*.65),2)
     g.tube(-81,18+4*cos(j*.65),z,1.726,0,7,slate,8)
   }
 }
 // The scallop throne frames the moving pearl behind the sea serpent.
 shell(g,-85,14,-51,9.81,1)
 for(let i=0;i<24;i++){
   const p=(j:number)=>vec(-80.6,14.53+6.46*sin(j*tau/24),-51+6.46*cos(j*tau/24))
   g.mode=12;g.rod(p(i),p(i+1),.155,.155,gold,7)
   g.mode=4;g.ball(...p(i),.138,.152,.154,teal,6,4)
 }
 for(const {x,z,quest} of stations){
   const y=ground(x,z)
   column(g,x,z,.413,1.27)
   if(quest===39){
     for(const d of [-1,1]){
       g.mode=12;g.rod([x,y+1.3,z],[x,y+3.4,z+d*.853],.155,.067,gold,8)
       for(let i=1;i<5;i++)g.rod([x,y+1.51+i*.38,z],[x,y+1.51+i*.38,z+d*i*.18],.019,.019,pearl,4)
     }
   }else shell(g,x,y+1.52,z,1.31,1)
 }
 mat.setTexture('abyssDepth',bake(g,s,low?512:768,74,52,48))
 const tiles=g.tiles('Глубины',s,mat,10,0)
 jelly(g)
 const mother=g.make('Медуза грота',s,mat)
 const school=[mother,...Array.from({length:5},(_,i)=>mother.clone('Медуза '+i,null,true))]
 const currents=[[-44,10,-41],[-55,13,-56],[-70,14,-58],[-48,8,-53],[-62,10,-42],[-38,11,-54]]
 for(let i=0;i<(low?269:628);i++){
   const x=-36-40*(.5+.5*cos(i*2.39)),z=-52+16*sin(i*3.56),y=ground(x,z)+3.6+3.37*cos(i*1.34)
   g.mode=22+i%4
   g.tri([x-.025,y,z],[x+.021,y+.038,z+.03],[x+.011,y+.077,z-.056],i%3?ice:pink)
 }
 const motes=g.make('Искры бездны',s,mat)
 g.mode=4
 for(let j=0;j<8;j++){
   const a=tau*j/8
   g.rod([.247*cos(a),0,.247*sin(a)],[0,.84,0],.083,0,j%2?teal:pearl,5)
 }
 const guide=g.make('Нота',s,mat)
 let last=-1,ox=0,oz=0
 return (t:number,x:number,z:number,economy:boolean,tide?:{active:number,count:number,used:boolean})=>{
   const near=z< -34&&z> -88&&x< -12&&x> -98
   if(t>=last||abs(x-ox)+abs(z-oz)>4){
     for(const m of tiles){
       const {center:b,radius}=m.getBoundingInfo().boundingSphere
       const visible=near&&(x-b.x)**2+(z-b.z)**2<(radius+(economy?24:37))**2
       if(visible!==m.isEnabled())m.setEnabled(visible)
     }
     last=t+.216;ox=x;oz=z
   }
   if(motes.isEnabled()!==near)motes.setEnabled(near)
   const q=near&&tide&&tide.active>=36&&tide.active<42&&pendingDevice({tide})
   if(guide.isEnabled()!==!!q)guide.setEnabled(!!q)
   if(q){guide.position.set(q.x,ground(q.x,q.z)+3.46+.158*sin(t*3),q.z);guide.rotation.y=t*1.74}
   for(let i=0;i<school.length;i++){
     const m=school[i],[u,h,v]=currents[i],show=near&&(!economy||i<3)&&(u-x)**2+(v-z)**2<(economy?680:1380)
     if(m.isEnabled()!==show)m.setEnabled(show)
     if(!show)continue
     const phase=t*.94+i*4.16,a=1.216+.391*sin(i*2.58),pulse=.106*cos(phase*2)
     m.position.set(u+sin(phase*.56),h+.67*sin(phase),v+cos(phase*.48))
     m.scaling.set(a-pulse,a+pulse,a-pulse);m.rotation.set(.16*cos(phase),phase*.21,.074*sin(phase))
   }
 }
}
