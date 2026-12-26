import type {Scene} from '@babylonjs/core/scene'
import type {ShaderMaterial} from '@babylonjs/core/Materials/shaderMaterial'
import {Geo,abs,cos,sin,PI,tau,vec,tone,blend,type P} from './geo'
import {ground,block} from './land'
import {devices,pendingDevice} from '../shared/tide.mjs'

const indigo=0x241d50,deep=0x150e34,jade=0x009bae,opal=0x53ffed,cream=0xffefb8,
 violet=0x8c36ed,plum=0x782775,rose=0xff6288,ember=0xff9642,gold=0xd87722
const fungi=[[-43,-83,3.8],[-53,-83,4.4],[-60,-97,4.6],[-37,-96,4],[-29,-90,5.4],[-68,-84,5.1],
 [-56,-94,2.4],[-40,-92,2.6],[-68,-100,4.9],[-27,-99,3.4],[-68,-119,2.2]]
const crystals=[[-25,-88],[-65,-99],[-37,-84],[-70,-95],[-53,-100],[-43,-100],[-69,-116],[-45,-107],[-26,-111],[-55,-114],[-39,-117],[-65,-120]]
const instruments=devices.filter(q=>q.quest>=54&&q.quest<60)
const sides=[-1,1]
export function prismBounds(){
 for(const [x,z,r] of fungi)block(x,z,.49*r)
 for(const [x,z] of crystals)block(x,z,.94)
 for(const {x,z} of instruments)block(x,z,.59)
 for(const d of sides)for(const z of [-88,-96,-104,-113])block(-48+d*(z< -100?8:5.7),z,.54)
}

// Curved stems and fluted, luminous gills under the caps.
function cap(g:Geo,x:number,y:number,z:number,r:number,c:number,low:boolean){
 const n=r<1?8:low?12:20,rot=x*.71
 const pt=(a:number,h:number,w:number)=>vec(x+r*(w*cos(a)+.082*h),y+r*(h+.074*sin(a*3+rot)*w),z+r*(w*sin(a)-.064*h))
 const rings=[[0,.22],[1.51,.121],[1.85,.32],[2.12,1],[2.33,.87],[2.62,.514],[2.71,0]]
 for(let j=1;j<rings.length;j++){
   const [u,s]=rings[j-1],[v,t]=rings[j]
   for(let i=0;i<n;i++){
     const a=i*tau/n,b=(i+1)*tau/n
     const top=j===3?cream:j===4?rose:j<3?0xeead76:blend(c,0xffad6b,.22)
     const bottom=j===3?ember:j===4?c:j<3?0x4b305a:tone(c,.72)
     g.mode=j===3?4:0
     g.quad(pt(a,u,s),pt(b,u,s),pt(b,v,t),pt(a,v,t),i%2?tone(bottom,.87):bottom,top)
     if(j===3){
       g.rod(pt(a,u,s),pt(a,v,.993),r*.025,r*.011,0xff9d47,4)
       g.rod(pt(a,v,1),pt(b,v,1),.012*r,.012*r,cream,4)
     }
   }
 }
 if(r<1){g.mode=0;return}
 for(let i=0;i<(low?13:31);i++){
   const a=i*2.39,h=2.16+.42*(.5+.5*cos(i*4.8)),w=h<2.33?1-(h-2.12)*.62:.87-(h-2.33)*1.23
   g.mode=4
   g.ball(...pt(a,h,w),r*.041,r*.027,.041*r,i%3?cream:0xff8664,5,3)
   if(i%3===0){
     const u=pt(a,2.09,.92),v=pt(a,1.24+.616*sin(i*7),.934)
     g.mode=0;g.rod(u,v,.019,.012,jade,4)
     g.mode=4;g.rod(v,[v[0],v[1]-.59,v[2]],.115,0,opal,5)
   }
 }
 g.mode=0
}
function village(g:Geo,x:number,z:number,r:number,j:number,low:boolean){
 const y=ground(x,z)
 cap(g,x,y,z,r,j%2?0xa51f72:0xd64732,low)
 g.mode=0;g.tube(x,y-.47,z,.36*r,.298*r,1.05*r,plum,12,1,.4,indigo)
 g.tube(x,y+.51*r,z,.456*r,.193*r,.591*r,indigo,12,1,.31,0xc35065)
 for(let i=0;i<9;i++){
   const a=i*tau/9
   const pt=(u:number,v:number,t=0)=>vec(x+r*(cos(a)*(.357-v*.048+t)+u*sin(a)),y+v*r,z+r*(sin(a)*(.357-v*.048+t)-u*cos(a)))
   g.mode=4;g.quad(pt(-.058,.136),pt(.058,.136),pt(.058,.371),pt(-.058,.371),ember,cream)
   g.tri(pt(-.058,.371),pt(.058,.371),pt(0,.433),cream)
   g.mode=0
   g.rod(pt(-.084,.291,.01),pt(.084,.291,.01),.025,.019,deep,4)
   g.rod(pt(0,.135,.009),pt(0,.422,.009),.023,.022,deep,4)
 }
 for(let i=0;i<(low?2:5);i++){
   const a=2.4*i+x
   cap(g,x+r*.45*cos(a),y,z+r*.45*sin(a),.24+.21*(1+sin(a*4)),i%2?rose:violet,true)
 }
}
export function crystal(g:Geo,x:number,y:number,z:number,r:number,h:number,dx:number,dz:number,c:number){
 const p=(a:number,k:number,w:number)=>vec(x+dx*k+w*r*cos(a),y+h*k,z+dz*k+r*w*sin(a))
 for(let i=0;i<6;i++){
   const u=i*PI/3,v=u+PI/3,tone1=i%2?c:tone(c,.66)
   g.mode=5;g.quad(p(u,0,1),p(v,0,1),p(v,.74,.92),p(u,.74,.92),deep,tone1)
   g.mode=4;g.tri(p(u,.74,.92),p(v,.74,.92),p(0,1,0),tone1,c,i%2?cream:opal)
   if(i%2)g.rod(p(u,.19,1),p(u,.74,.92),.012,.013,c,3)
 }
 g.mode=0
}
function lantern(g:Geo,x:number,z:number,h:number,color:number){
 const y=ground(x,z)
 g.mode=0;g.tube(x,y-.38,z,.43,.187,h+.38,indigo,7)
 for(const v of [.296,h-.31,h])g.tube(x,y+v,z,.362,.471,.106,gold,7)
 crystal(g,x,y+h,z,.32,1.14,0,0,color)
 g.mode=12
 for(let i=0;i<6;i++){
   const a=i*PI/3
   g.rod([x+.326*cos(a),y+h,z+.326*sin(a)],[x+.491*cos(a),y+h+.66,z+.491*sin(a)],.074,0,0xd99051,5)
 }
 g.mode=0
}
function gate(g:Geo){
 const pt=(a:number,r:number,z=0)=>vec(-48+r*cos(a),11+r*sin(a),-125.8+z)
 for(let i=0;i<96;i++){
   const a=i*tau/96,b=(i+1)*tau/96
   g.mode=0;g.quad(pt(a,11),pt(b,11),pt(b,9.69),pt(a,9.69),indigo,0x985aaa)
   g.mode=4
   for(const r of [6.8,8.86,9.67,10.96])g.quad(pt(a,r),pt(b,r),pt(b,r+.059),pt(a,r+.059),r<9?opal:cream)
   if(i%4===0){
     const v=i%8?.22:.06
     g.tri(pt(a-v,9.62),pt(a+v,9.62),pt(a,i%8?8.3:6.44),0x6520ed,0x9c51db,opal)
     g.rod(pt(a,8.85,.32),pt(a+2.0944,8.85,.32),.041,.033,0x9a83ff,4)
     g.rod(pt(a,10.11,.031),pt(a+.09,10.49,.031),.103,.091,cream,5)
     g.rod(pt(a+.09,10.49,.031),pt(a+.16,9.96,.031),.104,.057,cream,5)
   }
 }
 g.mode=0
 for(const d of sides)for(let j=0;j<4;j++){
   const x=-48+(11+j*3)*d,h=12+j*4
   crystal(g,x,0,-125,2.63,h,d*4,1,j%2?violet:jade)
   crystal(g,x,0,-126,1.06,5+2*j,-2*d,3,opal)
 }
}
export function prismScene(s:Scene,mat:ShaderMaterial,low:boolean){
 const g=new Geo(44000)
 g.mode=21
 for(let x=-74;x< -22;x+=2)for(let z=-126;z< -80;z++){
   const pt=(u:number,v:number)=>vec(u,ground(u,v)+.016,v)
   g.quad(pt(x,z),pt(x+2,z),pt(x+2,z+1),pt(x,z+1),indigo)
 }
 for(let i=0;i<36;i++){
   const z=-68-i/3,v=z-1/3,h=ground(-48,z),k=ground(-48,v)
   g.mode=0;g.quad([-50.45,h+.035,z],[-45.55,h+.035,z],[-45.55,k+.035,v],[-50.45,k+.035,v],i%4?indigo:jade)
   for(const d of sides){
     const x=-48+d*2.46
     g.rod([x,h+.85,z],[x,k+.85,v],.055,.052,gold,6)
     if(i%5===0)g.tube(x,h-6,z,.41,.178,7,deep,6)
   }
 }
 // Far formations form a vaulted skyline, with a clear entrance to the north.
 for(let j=0;j<61;j++){
   const a=j*tau/61,x=-48+34*cos(a),z=-102+31*sin(a)
   if(z> -80&&abs(x+48)<8)continue
   const y=19+9*sin(17*a)
   g.mode=0;g.tube(x,-9,z,5.67,1.65,y+13,deep,7,1,a,0x3f2479)
   g.tube(x,17+6*cos(9*a),z,.058,5.93,23,indigo,7,1,a,deep)
   crystal(g,x,-3,z,3.76,10+11*(1+sin(j*3.47)),-4*cos(a),-4*sin(a),j%3?violet:jade)
 }
 gate(g)
 fungi.forEach(([x,z,r],i)=>village(g,x,z,r,i,low))
 for(const [x,z] of crystals)for(let j=0;j<(low?4:8);j++){
   const u=2.4*j
   crystal(g,x+.42*cos(u),ground(x,z)-.23,z+.45*sin(u),.42,1.78+.54*j,1.36*cos(u),.91*sin(u),j%2?opal:violet)
 }
 for(const d of sides)for(const z of [-88,-96,-104,-113])lantern(g,-48+d*(z< -100?8:5.7),z,1.77,z< -100?violet:opal)
 instruments.forEach(({x,z},j)=>lantern(g,x,z,1.12,[opal,rose,jade,violet,ember][j]))
 for(let j=0;j<(low?96:331);j++){
   const a=2.4*j,x=-48+(4+19*(.5+.5*cos(j*1.14)))*cos(a),z=-102+21*sin(a)
   for(let i=0;i<4;i++){
     const y=ground(x,z),w=.155+.293*abs(cos(i+j)),u=2.17*i
     g.mode=0;g.tri([x-.083,y,z],[x+.083,y,z],[x+w*sin(u),y+w,z+w*cos(u)],deep,jade,opal)
     g.mode=4;g.tri([x-.078,y+w,z],[x,y+w-.056,z-.09],[x+.052,y+w+.082,z],j%2?opal:rose)
   }
 }
 const tiles=g.tiles('Грань',s,mat,11,0).map(m=>({m,b:m.getBoundingInfo().boundingSphere}))
 for(let i=0;i<(low?282:680);i++){
   const x=-48+22*cos(i*2.71),z=-103+20*sin(i*3.21),y=4.5+3*sin(i*.655)
   g.mode=22+i%4;g.tri([x-.027,y,z],[x+.034,y,z],[x,y+.068,z+.014],i%2?opal:cream)
 }
 const dust=g.make('Светляки',s,mat)
 for(let i=0;i<8;i++){
   const a=i*PI/4
   g.mode=4;g.rod([.551*cos(a),0,.551*sin(a)],[0,-.8,0],.083,.028,cream,5)
 }
 const pin=g.make('Камертон',s,mat)
 let last=-1,ox=0,oz=0
 return (t:number,x:number,z:number,economy:boolean,tide?:{active:number,count:number,used:boolean})=>{
   const near=z< -62&&x< -21&&x> -79
   if(t>=last||abs(x-ox)+abs(z-oz)>4){
     for(const {m,b:{center:c,radius:r}} of tiles){
       const show=near&&(c.z< -122||(x-c.x)**2+(z-c.z)**2<(r+(economy?25:38))**2)
       if(show!==m.isEnabled())m.setEnabled(show)
     }
     if(dust.isEnabled()!==near)dust.setEnabled(near)
     last=t+.245;ox=x;oz=z
   }
   const q=near&&tide&&tide.active>=54&&tide.active<60&&pendingDevice({tide})
   if(pin.isEnabled()!==!!q)pin.setEnabled(!!q)
   if(q){pin.position.set(q.x,ground(q.x,q.z)+3.71+.23*sin(t*3),q.z);pin.rotation.y=1.6*t}
 }
}
