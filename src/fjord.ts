import {Geo,tau,cos,sin,abs,vec,type P} from './geo'
import {ground,block} from './land'
import {devices,pendingDevice} from '../shared/tide.mjs'
import type {Scene} from '@babylonjs/core/scene'
import type {ShaderMaterial} from '@babylonjs/core/Materials/shaderMaterial'

const snow=0xddfaff,coal=0x14283b,rust=0x883b29,wood=0x482d2b,slate=0x395875,
 copper=0xad6030,brass=0xffb151,shine=0xffb33e,glow=0x51fff3,ice=0x98e9fa,sides=[-1,1]
const props=devices.filter(q=>q.quest===115||q.quest===117)
const pines=[[-16,91],[-23,102],[2,91],[10,100],[-22,116],[11,112],[-18,123],[6,124],[-24,122],[9,121]]
export function fjordBounds(){
 for(const [x,z] of pines)block(x,z,.63)
 for(const q of props)block(q.x,q.z,.61)
 for(const d of sides){
   block(-7+6*d,114.4,.72)
   for(const z of [94,101,108])block(-7+4.84*d,z,.4)
 }
}
function pine(g:Geo,x:number,z:number,h:number,low:boolean){
 const y=ground(x,z)
 g.mode=0;g.tube(x,y,z,.297,.036,h,wood,7)
 for(let i=0;i<8;i++){
   const r=h*(.239-.026*i),b=y+h*(.19+.105*i)
   const tip=vec(x,b+.311*h,z),n=low?7:13
   const pt=(j:number,w:number,u:number)=>{
     const a=j*tau/n+i*2.39
     return vec(x+w*r*cos(a),b+r*(u+.152*sin(9*a)),z+w*r*sin(a))
   }
   for(let j=0;j<n;j++){
     g.mode=11
     g.tri(pt(j,.71,.12),pt(j+.5,1.11,-.245),pt(j+1,.71,.12),0x153839,0x17434b,0x236b68)
     g.tri(pt(j,.73,.11),pt(j+1,.733,.115),tip,coal,0x366865,0x649694)
     g.tri(pt(j,.737,.186),pt(j+.5,1.01,-.111),tip,ice,snow,snow)
     g.tri(pt(j+1,.737,.186),pt(j+.5,1.01,-.111),tip,snow,0xa7c3d7,snow)
   }
 }
 g.mode=0
}
function lodge(g:Geo,x:number,y:number,z:number,d:number,h:number,scale:number){
 const p=(u:number,v:number,w:number)=>vec(x+d*w*scale,y+v*scale,z+u*scale)
 const rod=(a:P,b:P,w:number,c:number)=>g.rod(a,b,w*scale,w*scale,c,6,false)
 for(const j of sides){
   g.mode=0
   g.quad(p(-3,0,j*3),p(-3,h,j*3),p(3,h,j*3),p(3,0,j*3),wood,rust)
   g.quad(p(3*j,0,-3),p(3*j,h,-3),p(3*j,h,3),p(3*j,0,3),wood,slate)
   g.tri(p(3*j,h,-3),p(3*j,h,3),p(3*j,h+4,0),coal,wood,copper)
   g.quad(p(-3.87,h-.65,j*3.93),p(-3.87,h+4,0),p(3.87,h+4,0),p(3.87,h-.65,j*3.93),slate,snow)
   for(let i=-9;i<10;i++)rod(p(.409*i,h-.65,j*3.93),p(.409*i,h+4,0),.186,i%5?snow:0xb1cce0)
   for(const s of sides){
     rod(p(3.93*j,h-.73,s*4),p(3.93*j,h+4.79,-.67*s),.219,copper)
     rod(p(3.93*j,h-.55,s*4),p(3.93*j,h+4.91,-.57*s),.101,brass)
     rod(p(3*j,0,s*3),p(3*j,h,s*3),.279,coal)
     rod(p(j*3.92,h+3.99,0),p(j*4.68,h+5.23,s*.53),.134,brass)
   }
   for(let i=-2;i<=2;i++)for(let v=1;v<h-1;v+=2){
     const a=i*1.07
     g.mode=4
     g.quad(p(a-.39,v,3.027*j),p(a-.39,v+1.23,3.027*j),p(a+.39,v+1.23,3.027*j),p(a+.39,v,3.027*j),0xff8c32,0xffdc7c)
     g.mode=0
     rod(p(a,v,3.061*j),p(a,v+1.23,3.061*j),.051,wood)
     rod(p(a-.39,v+.621,3.061*j),p(a+.39,v+.621,3.061*j),.061,wood)
     rod(p(a-.53,0,3.061*j),p(a-.53,h,3.061*j),.092,copper)
   }
   for(let v=.4;v<h;v+=2)rod(p(-3.1,v,3.096*j),p(3.1,v,3.096*j),.148,slate)
 }
}
function rune(g:Geo,x:number,z:number,h:number,c:number){
 const y=ground(x,z)
 g.mode=0;g.tube(x,y,z,.646,.44,h,slate,6,1,0,coal)
 g.mode=12;g.tube(x,y+h,z,.482,.065,1.18,brass,6)
 for(let i=0;i<4;i++)g.band(x,y+h*i/4,z,.67-i*.056,.67-i*.056,.112,copper,6)
 g.mode=4
 for(const d of sides)for(const e of sides){
   g.rod([x,y+.51*h,z+e*.513],[x+d*.32,y+.713*h,z+e*.416],.034,.041,c,6)
   g.rod([x,y+.9*h,z+e*.451],[x+d*.32,y+.713*h,z+e*.416],.034,.041,c,6)
   g.rod([x,y+.51*h,z+e*.513],[x,y+.162*h,z+e*.584],.051,.042,c,6)
 }
 g.ball(x,y+h+.413,z,.434,.41,.437,c,9,6)
 g.mode=0
}
// Bow, stern, clinker planking, shields and a square striped sail.
function ship(g:Geo,x:number,y:number,z:number,d:number){
 const p=(u:number,h:number,v:number)=>vec(x+u*d,y+h,z+v)
 for(let i=-10;i<10;i++){
   const row=(j:number,b:number)=>p((.54+.33*b)*(1-j*j*.0098),.371*b+.63*(j*.1)**4,j*.483)
   for(let j=0;j<4;j++)g.quad(row(i,j),row(i,j+1),row(i+1,j+1),row(i+1,j),j%2?rust:wood,copper)
   g.rod(row(i,4),row(i+1,4),.072,.075,brass,6,false)
   if(i%3===0){
     const [a,b,c]=row(i,3)
     g.rod([a,b,c],[a+.15*d,b,c],.487,.484,i%2?slate:rust,12)
     g.rod([a+.15*d,b,c],[a+.284*d,b,c],.183,.123,brass,9)
   }
 }
 for(const s of sides){
   g.rod(p(0,1.83,s*4.83),p(0,3.62,s*5.36),.29,.201,wood,8)
   g.rod(p(0,3.62,s*5.36),p(0,3.31,s*5.97),.307,.109,copper,7)
 }
 g.rod(p(0,.154,0),p(0,10.48,0),.23,.081,wood,9)
 g.rod(p(0,9,-3.38),p(0,9,3.38),.104,.104,brass,7)
 const sail=(j:number,i:number)=>p(.36+1.19*sin(i*.393),9-i*.726+.25*cos(j*.51),.52*j)
 for(let i=0;i<8;i++)for(let j=-6;j<6;j++)g.quad(sail(j,i),sail(j+1,i),sail(j+1,i+1),sail(j,i+1),j%2?rust:snow,j%2?0xbf4321:0xffe6bb)
}
export function fjordScene(s:Scene,mat:ShaderMaterial,low:boolean){
 const g=new Geo(44000)
 g.mode=21;g.quad([-21.55,8.29,82.01],[-21.55,8.322,90],[14,8.322,90],[14,8.29,82.01],ice)
 for(const x of [-18,-12,1,7])pine(g,x,85.3,6.52+sin(x),low)
 for(let j=82;j<126;j++){
   const x=j<90?-24:-7,r=j<90?2.45:21
   const pt=(u:number,v:number)=>vec(x+u,ground(x,v)+.021,v)
   g.mode=21;g.quad(pt(-r,j),pt(r,j),pt(r,j+1),pt(-r,j+1),ice)
 }
 g.mode=0
 for(const d of sides){
   for(let j=0;j<8;j++){
     const x=-24+2.42*d,z=82+j,y=ground(x,z)
     g.rod([x,y+.802,z],[x,ground(x,z+1)+.802,z+1],.113,.113,copper,7,false)
     g.tube(x,y,z,.113,.113,1.07,wood,8)
   }
   for(const z of [94,101,108]){
     const x=-7+d*4.84,y=ground(x,z)
     g.tube(x,y,z,.315,.16,3.68,wood,8)
     g.tube(x,y+3.31,z,.255,.273,.34,brass,8)
     g.rod([x,y+3.344,z],[x-d*1.058,y+3.17,z],.081,.072,copper,6)
     g.rod([x-d*.991,y+3.17,z],[x-d*.991,y+2.61,z],.028,.028,coal,5)
     g.mode=4;g.ball(x-d*.991,y+2.512,z,.161,.273,.161,shine,9,5);g.mode=0
     for(const side of sides)g.rod([x-d*.991+.133*side,y+2.717,z-.1],[x-d*.991+.133*side,y+2.273,z-.1],.017,.012,wood,5)
     g.tube(x-d*.991,y+2.21,z,.107,.174,.081,copper,7)
     g.tube(x-d*.991,y+2.734,z,.263,.083,.167,coal,8)
     g.quad([x,y+3.324,z],[x,y+.716,z],[x+1.42*d,y+1.127,z],[x+1.42*d,y+3.324,z],rust,0xc9472b)
     for(const s of sides){
       const knot=(u:number,v:number)=>vec(x+d*(.71+s*u),y+v,z-.039)
       g.mode=12
       g.rod(knot(0,1.31),knot(.42,2.66),.027,.049,brass,5)
       g.rod(knot(.42,2.66),knot(0,2.21),.029,.026,brass,5)
       g.rod(knot(.126,1.93),knot(.378,2.003),.028,.027,brass,5)
       g.rod(knot(.378,2.003),knot(.322,2.461),.026,.018,brass,5)
       g.mode=4;g.rod(knot(.197,2.474),knot(0,2.954),.012,.027,shine,5);g.mode=0
     }
   }
   rune(g,-7+6*d,114.4,3.47,glow)
   for(let i=0;i<3;i++)lodge(g,-7+d*23.58,ground(-7,97+i*9)-.18,96+i*9,d,4.6+2*(i%2),1.01)
   lodge(g,-7+d*9.17,ground(-7,122)-.1,130.3,d,5,1.04)
   ship(g,-7+21.48*d,ground(-7,120)-.41,120,-d)
   // Layered ridges beyond the village. Each crest breaks into scree below the snow line.
   for(let j=0;j<9;j++){
     const x=-7+d*(8+j*4.85),z=147+9*cos(j*2.83+d),h=10+8*sin(j*2.31)+.53*j
     const peak=vec(x+4.19*cos(j*8.01),8+h,z)
     const point=(i:number,u:number)=>{
       const a=tau*i/13,r=1.1*(1-u)*(10.1+3*sin(i*7.52+j))
       return vec(peak[0]+r*cos(a),1+(peak[1]-1)*u+1.97*cos(i*2.54),z+r*sin(a))
     }
     for(let i=0;i<13;i++){
       g.quad(point(i,.0),point(i+1,0),point(i+1,.63),point(i,.63),coal,slate)
       g.tri(point(i,.63),peak,point(i+1,.63),slate,snow,ice)
       g.tri(point(i,.63),peak,point(i+1,.46),snow,snow,slate)
     }
   }
   for(let i=0;i<6;i++)rune(g,-7+d*(1.67+i*1.19),126,6.85-.827*i,i%2?glow:ice)
 }
 for(const [x,z] of pines)pine(g,x,z,5.5+2.2*sin(x*3.7),low)
 for(const {x,z,quest} of props){
   const y=ground(x,z)
   g.tube(x,y,z,.642,.431,1.23,slate,8)
   g.mode=12;g.tube(x,y+1.23,z,.51,.692,.324,brass,8)
   if(quest===115){
     g.mode=4;g.ball(x,y+1.8,z,.371,.72,.371,shine,10,6,0,snow)
     g.mode=0;g.tube(x,y+2.35,z,.615,.029,.613,coal,8)
   }else{
     g.tube(x,y+1.53,z,.57,.321,.547,copper,11)
     g.ball(x,y+2,z,.33,.31,.33,brass,11,5)
   }
   g.mode=0
 }
 const tiles=g.tiles('Фьорд',s,mat,11,0).map(m=>({m,b:m.getBoundingInfo().boundingSphere}))
 for(let i=0;i<(low?221:712);i++){
   const x=-7+.25*Math.round(74*sin(2.61*i)),z=108+.25*Math.round(68*cos(4.34*i)),y=.25*Math.round((ground(x,z)+3.6+1.51*sin(2.1*i))*4)
   g.mode=22+i%4;g.tri([x-.024,y,z],[x+.024,y,z],[x,y+.063,z+.014],ice,snow,snow)
 }
 const flakes=g.make('Снег над фьордом',s,mat)
 g.mode=4;g.tube(0,0,0,.012,.193,.31,glow,6);g.tube(0,.31,0,.193,.012,.31,snow,6)
 const marker=g.make('Камертон фьорда',s,mat)
 let active=false,until=-1,ox=0,oz=0
 return(t:number,x:number,z:number,economy:boolean,tide?:{active:number,count:number,used:boolean})=>{
   const near=z>76&&abs(x+7)<24
   if(near!==active||near&&(t>until||abs(x-ox)+abs(z-oz)>4)){
     for(const {m,b} of tiles){
       const show=near&&(x-b.center.x)**2+(z-b.center.z)**2<(b.radius+(economy||low?39:58))**2
       if(m.isEnabled()!==show)m.setEnabled(show)
     }
     flakes.setEnabled(near);active=near;until=t+.27;ox=x;oz=z
   }
   if(!near){if(marker.isEnabled())marker.setEnabled(false);return}
   const q=tide&&tide.active>=114&&tide.active<120&&pendingDevice({tide})
   if(marker.isEnabled()!==!!q)marker.setEnabled(!!q)
   if(q){marker.position.set(q.x,ground(q.x,q.z)+(q.quest===115?3.22:2.68)+.14*sin(3*t),q.z);marker.rotation.y=t*1.4}
 }
}
