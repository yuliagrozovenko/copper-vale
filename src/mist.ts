import {Geo,tau,PI,sin,cos,abs,vec,tone,type P} from './geo'
import {ground,block} from './land'
import {devices,pendingDevice} from '../shared/tide.mjs'
import type {Scene} from '@babylonjs/core/scene'
import type {ShaderMaterial} from '@babylonjs/core/Materials/shaderMaterial'

const bark=0x422c2a,cork=0x835337,leaf=0x649b39,pine=0x125751,lime=0xbee753
const night=0x153844,bronze=0xad653a,gold=0xfab359,fire=0xffee8c,aqua=0x7affda
const props=devices.filter(p=>p.quest===127||p.quest===129)
const trunks=[[-117,11],[-95,11],[-124,22],[-88,22],[-115,21],[-97,21],[-123,32],[-89,32],[-118,40],[-94,40]]
export function mistBounds(){
 for(const [x,z] of trunks)block(x,z,1.15)
 for(const q of props)block(q.x,q.z,.45)
}
function lantern(g:Geo,x:number,y:number,z:number,chain:number){
 g.mode=12;g.tube(x,y+.58,z,.018,.018,chain,bronze,4)
 g.tube(x,y-.07,z,.087,.27,.15,bronze,6,1,0,gold)
 g.tube(x,y+.53,z,.37,.075,.22,bronze,6,1,0,gold)
 g.mode=4;g.tube(x,y+.08,z,.211,.242,.46,0xff8829,6,1,0,fire)
 for(let i=0;i<6;i++){
   const a=tau*i/6
   g.mode=12;g.rod([x+.224*cos(a),y+.08,z+.224*sin(a)],[x+.26*cos(a),y+.54,z+.26*sin(a)],.019,.02,gold,4,false)
 }
 g.mode=4;g.ball(x,y-.16,z,.056,.145,.056,fire,5,3)
}
function elder(g:Geo,x:number,z:number,y:number,h:number,low:boolean){
 const r=h*.113
 const pt=(a:number,s:number,v:number)=>vec(x+r*s*cos(a),y+h*v,z+r*s*sin(a))
 // Twist fluted bark from the exposed roots to the first fork.
 g.mode=0
 let row:P[]=[]
 const n=low?10:17
 for(const [v,w] of [[-.037,1.55],[.093,1],[.39,.67],[.74,.54],[.98,.26]]){
   const ring:P[]=[]
   for(let j=0;j<n;j++){
     const a=j*tau/n+.52*v
     ring.push(pt(a,w*(1+.18*sin(12.32*j+v*5)),v))
   }
   if(row.length)g.join(row,ring,bark,v>.7?pine:cork)
   row=ring
 }
 for(let j=0;j<(low?4:6);j++){
   const a=j*2.4+x,b=pt(a+.09,1.18,.74+.21*cos(j)),tip=pt(a,2.63,1.04+.192*sin(j*1.35))
   g.mode=0;g.rod(pt(a,.18,.43),b,.46*r,.32*r,cork,7,false);g.rod(b,tip,.335*r,.071*r,bark,6,false)
   g.rod(pt(a,.6,.23),pt(a,2.13,-.014),.31*r,.104*r,bark,6,false)
   g.mode=11
   const c=j%3===0?0x388b57:0x236347
   g.ball(...tip,r*2.6,r*1.37,r*2.19,pine,low?6:9,4,.21,c,false,true)
   for(let l=0;l<(low?2:6);l++){
     const u=l*2.39
     g.ball(tip[0]+r*2*cos(u),tip[1]+r*.98*sin(l),tip[2]+r*2*sin(u),1.26*r,.83*r,r,c,6,3,.24,j%2?leaf:0x8dbd48,false,true)
   }
   if(j%2===0){
     const u=pt(a,2.2,.88)
     for(let l=0;l<(low?4:9);l++){
       const f=1.6+1.67*cos(l*2.12+a),xx=u[0]+.13*l,zz=u[2]+.83*sin(l)
       g.mode=11;g.tri([xx-.165,u[1],zz],[xx+.165,u[1],zz],[xx-.17,u[1]-f-1,zz+.136],pine,leaf,0xe3ed72)
     }
     lantern(g,u[0],u[1]-3.4,u[2],3.1)
   }
 }
}
function flower(g:Geo,x:number,y:number,z:number,size:number){
 g.mode=4
 const point=(a:number,r:number,h:number)=>vec(x+r*size*cos(a),y+h*size,z+r*size*sin(a))
 for(let i=0;i<9;i++){
   const a=i*tau/9,h=.45+.21*sin(i*1.4)
   const tip=point(a,1,h),center=point(a,.61,.163)
   for(const d of [-1,1]){
     const p=point(a+d*.31,.53,.26)
     g.tri([x,y,z],p,center,0x189883,aqua,0x50cdb9)
     g.tri(center,p,tip,0x50cdb9,0x8dffee,0xe1ffff)
   }
 }
 g.ball(x,y+.236*size,z,.235*size,.19*size,.235*size,fire,8,4)
}
function cascade(g:Geo,x:number,z:number,y:number,height:number){
 // Foreground foam breaks up the water ribbons between the ledges.
 for(let i=-6;i<=6;i++){
   const a=x+i*.371
   g.mode=6
   g.quad([a,y,z+.92],[a+.49,y,z+1],[a+.49,y+height,z],[a,y+height,z],aqua,i%2?0x20667a:0x3aa4a5)
   g.mode=0;g.ball(a,y+height-.45,z-1.6,1.3,1.03,1.72,night,7,4,.18,pine,false,true)
   g.mode=4;g.ball(a,y+.3*sin(i),z+1.11,.61,.46,.54,0x51958d,6,3,.3,0xcefff9)
 }
}
export function mistScene(s:Scene,mat:ShaderMaterial,low:boolean){
 const g=new Geo(33000)
 let seed=127
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 for(let j=3;j<43;j++){
   const a=ground(-106,j)+.014,b=ground(-106,j+1)+.014
   g.mode=21;g.quad([-126.1,a,j],[-85.95,a,j],[-85.95,b,j+1],[-126.1,b,j+1],leaf)
 }
 for(let i=-86;i<-79;i++){
   const a=ground(i,15),b=ground(i+1,15)
   g.mode=0
   for(let j=0;j<4;j++)g.box(i+j*.25+.125,a+(b-a)*(.125+.25*j)-.048,15,.239,.11,4.87,cork)
   for(const d of [-1,1]){
     const z=15+2.42*d
     g.rod([i,a+.89,z],[i+1,b+.89,z],.05,.05,bark,6,false)
     g.tube(i,a,z,.099,.098,1,bark,7)
     if(i%3===0)lantern(g,i,a+1.16,z,.14)
     g.mode=0
   }
 }
 for(const [x,z] of trunks)elder(g,x,z,ground(x,z),8.2+rnd()*3.5,low)
 for(let i=0;i<13;i++){
   const x=-126+i*3.43,z=46+3*cos(i)
   if(i%3!==1)elder(g,x,z,5,13+6*rnd(),low)
   g.mode=0;g.ball(x,7,z,3.98,3.2+rnd()*6,3.48,night,9,5,.24,pine,false,true)
 }
 for(const d of [-1,1]){
   const x=-106+d*10.4
   cascade(g,x,42.4,7.56,6.45)
   for(let i=0;i<10;i++){
     const xx=-106+d*(20.9+1.1*cos(i)),z=10+i*3.66
     if(i===1||d<0&&i<3)continue
     g.mode=0;g.ball(xx,ground(-106,z),z,1.9,1.98+3*rnd(),2.69,night,8,4,.19,pine,false,true)
   }
   for(const z of [14,22,32]){
     const xx=-106+d*(z===32?7:5.7),h=ground(xx,z)
     if(z===32){flower(g,xx,h+.051,z,.96);continue}
     // Thin, swept boughs form a tunnel and meet at the suspended light.
     const pt=(a:number)=>vec(-106+d*5.7*cos(a),h+5.9*sin(a),z+.34*cos(a))
     for(let j=0;j<10;j++){
       const a=j*PI/20
       g.mode=0;g.rod(pt(a),pt(a+PI/20),.32-.021*j,.304-.021*j,bark,7,false)
       const [u,v,w]=pt(a)
       g.mode=11
       for(let l=0;l<(low?5:12);l++){
         const xx=u+.27*cos(l*2.39),yy=v+.36*sin(l*2.39),zz=w+.25*cos(l*3)
         const side=sin(j*3.1+l*4.3)
         g.tri([xx,yy,zz],[xx+.26*side,yy+.018,zz+.19],[xx+.69*side,yy+.46*cos(l*3.82),zz+.07],pine,leaf,l%3?lime:0xf9aa41)
       }
       if(j>=4){
         const h=.63+.223*(j%3)+.49*cos(j*2.1+d)
         g.mode=0;g.rod([u,v,w],[u+.04,v-h,w],.024,.016,bronze,4,false)
         for(let l=0;l<7;l++){
           const yy=v-l*.136*h,dx=l%2?.177:-.151
           g.mode=11;g.tri([u,yy,w],[u+dx,yy-.1,w+.098],[u+dx*.7,yy-.324,w-.048],pine,leaf,lime)
         }
         if(j%3===0){g.mode=4;g.ball(u+.04,v-h,w,.052,.11,.053,fire,6,4)}
       }
     }
     if(d===1)lantern(g,-106,h+4.18,z,1.22)
   }
 }
 for(const [i,p] of props.entries()){
   const {x,z}=p,y=ground(x,z)
   g.mode=0;g.tube(x,y,z,.51,.35,1.1,night,7,1,0,0x76a09b)
   g.mode=12;g.tube(x,y+1,z,.46,.41,.13,gold,8)
   if(i<2)lantern(g,x,y+1.28,z,.19)
   else flower(g,x,y+1.16,z,.64)
 }
 const tiles=g.tiles('Лес фонарей',s,mat,12,0)
 // The dense undergrowth uses separate cells and a shorter view distance.
 for(let i=0;i<(low?264:720);i++){
   const x=-125+38*rnd(),z=8+rnd()*33,y=ground(x,z)
   if(abs(x+106)<2.57+sin(z*.53)||z>28&&abs(x+106)<10||abs(z-15)<1.9)continue
   const h=.12+.34*rnd()
   g.mode=3
   for(let j=0;j<7;j++){
     const a=j*2.394+i
     const u=vec(x+h*.45*cos(a),y+h*.69,z+h*.45*sin(a)),leafTip=vec(x+h*cos(a),y+h*(.4+rnd()*.6),z+h*sin(a))
     for(const d of [-1,1]){
       const m=vec(u[0]+d*h*.17*sin(a),u[1]-.041,u[2]-d*h*.17*cos(a))
       g.tri([x,y,z],m,u,pine,leaf,0x88af32);g.tri(u,m,leafTip,leaf,pine,lime)
     }
   }
   if(i%4===0){
     g.mode=0;g.tube(x,y,z,.014,.009,h+.16,leaf,4)
     flower(g,x,y+h+.14,z,.135+.099*rnd())
   }
 }
 const plants=g.tiles('Папоротники',s,mat,8,0)
 for(let j=0;j<(low?84:280);j++){
   const x=-106+18.47*cos(j*2.414),z=25+14*sin(j*4.43),y=ground(x,z)+1.85+1.66*sin(j*1.74)
   g.mode=22+j%4;g.tri([x-.04,y,z],[x+.044,y+.012,z],[x,y+.082,z+.013],fire,aqua,fire)
 }
 const swarm=g.make('Огни чащи',s,mat)
 flower(g,0,0,0,.32)
 const marker=g.make('Путеводный цветок',s,mat)
 const patches=plants.map(m=>({m,c:m.getBoundingInfo().boundingSphere.centerWorld}))
 let active=true,px=-999,pz=-999,lastLow=low
 return(t:number,x:number,z:number,economy:boolean,tide?:{active:number,count:number,used:boolean})=>{
   const near=x< -72&&x> -142&&z>4&&z<46
   if(near!==active){for(const m of tiles)m.setEnabled(near);swarm.setEnabled(near);active=near;px=-999}
   if(abs(px-x)+abs(pz-z)>1.3||economy!==lastLow){
     px=x;pz=z;lastLow=economy
     const range=low||economy?13:21
     for(const {m,c} of patches)m.setEnabled(near&&(x-c.x)**2+(z-c.z)**2<range*range)
   }
   const q=near&&tide&&tide.active>=126&&tide.active<132&&pendingDevice({tide})
   if(marker.isEnabled()!==!!q)marker.setEnabled(!!q)
   if(q){marker.position.set(q.x,ground(q.x,q.z)+2.46+.15*sin(t*3),q.z);marker.rotation.y=t*1.3}
 }
}
