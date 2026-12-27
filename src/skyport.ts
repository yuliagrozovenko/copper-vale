import {Geo,tau,PI,sin,cos,vec,tone} from './geo'
import {ground,block} from './land'
import {devices,pendingDevice} from '../shared/tide.mjs'
import type {Scene} from '@babylonjs/core/scene'
import type {ShaderMaterial} from '@babylonjs/core/Materials/shaderMaterial'

const devicesHere=devices.filter(i=>i.quest===181||i.quest===183)
const core=346,brass=0xce8745,honey=0xffd686,teal=0x185677,ink=0x172b44,mint=0x69fff8,cloth=0xfeebbd,red=0xc4372c
const sides=[-1,1]
export function zephyrBounds(){
 for(const {x,z} of devicesHere)block(x,z,.38)
 for(const d of sides)for(let i=0;i<4;i++)block(core+d*4.29,12+3.46*i,.337)
}

// A bulbous, ribbed silk envelope, catenary net and wicker gondola.
function balloon(g:Geo,r:number,c:number,low:boolean){
 const n=low?20:32,m=low?9:15
 const pt=(i:number,j:number,pad=0)=>{
   const a=tau*i/n,t=j*PI/m,w=r*(.931-.197*cos(t))*(.966+.034*cos(a*8))*sin(t)+pad
   return vec(w*cos(a),-1.29*r*cos(t),w*sin(a))
 }
 g.mode=13
 for(let j=0;j<m;j++)for(let i=0;i<n;i++){
   const k=Math.floor(16*i/n)
   const silk=(k%2?c:cloth),h=(j+.5)/m
   const color=j===1||j===m-2?honey:h<.21||h>.85?ink:silk
   g.quad(pt(i,j),pt(i+1,j),pt(i+1,j+1),pt(i,j+1),tone(color,.73+.19*h),color)
   if(i%4===0&&!low)g.rod(pt(i,j,.041),pt(i,j+1,.041),.026,.025,brass,4,false)
 }
 for(let i=0;i<8;i++){
   const a=i*PI/4
   g.rod(pt(i*n/8,m*.327),[r*.245*cos(a),-r*1.63,r*.245*sin(a)],.023,.022,ink,4,false)
 }
 g.mode=12
 for(const y of [-1.12,-1.69])g.tube(0,r*y,0,r*.219,r*.25,.269*r,brass,12,1,0,honey)
 g.mode=4;g.ball(0,-1.317*r,0,.131*r,.24*r,.131*r,0xff6820,8,5,0,0xffeb9c)
 g.mode=0
}
function mast(g:Geo,x:number,y:number,z:number,r:number){
 g.mode=12
 g.tube(x,y,z,.317*r,.153*r,2.4*r,ink,9,1,0,teal)
 for(const j of [0,.38,1.96,2.3])g.tube(x,y+j*r,z,(.375-j*.061)*r,(.37-j*.061)*r,.101*r,brass,10,1,0,honey)
 for(const d of sides){
   g.rod([x,y+r*2.15,z],[x+d*.354*r,y+r*2.64,z],.081*r,.042*r,brass)
   g.rod([x+d*.354*r,y+r*2.64,z],[x,y+r*3.47,z],.052*r,.008*r,honey)
 }
 g.mode=4;g.ball(x,y+2.72*r,z,.143*r,.39*r,.143*r,mint,8,4,0,cloth)
 g.mode=0
}
function rotor(g:Geo,r:number){
 g.mode=12
 for(let i=0;i<6;i++){
   const point=(d:number,offset:number,z=0)=>vec(r*d*cos(i*PI/3+offset),r*d*sin(i*PI/3+offset),r*z)
   g.quad(point(.19,0),point(.98,.194),point(.92,.44,-.06),point(.23,.289,-.09),teal,cloth)
   g.rod(point(.19,0),point(.98,.194),r*.033,r*.016,honey,5,false)
 }
 g.ball(0,0,0,.25*r,.25*r,.23*r,brass,9,5,0,honey)
 g.mode=4;g.ball(0,0,.17*r,.148*r,.148*r,.132*r,mint,8,4);g.mode=0
}
export function zephyrScene(scene:Scene,mat:ShaderMaterial,low:boolean){
 const g=new Geo(low?47000:94000)
 for(let i=318;i<326;i++){
   const a=ground(i,15),b=ground(i+1,15)
   g.quad([i,a,12.44],[i+1,b,12.44],[i+1,b,17.56],[i,a,17.56],0x835044,0xb36a43)
   for(const z of [12.49,17.51]){
     if(i%2===0)g.tube(i,a,z,.099,.085,.99,ink)
     g.rod([i,a+.91,z],[i+1,b+.91,z],.051,.051,brass,5,false)
   }
 }
 g.mode=21
 for(let z=9;z<42;z++){
   const a=ground(core,z)+.014,b=ground(core,z+1)+.014
   g.quad([326,a,z],[366,a,z],[366,b,z+1],[326,b,z+1],teal)
 }
 g.mode=0
 // Towers are outside the arena. Boiler bands and window lights use a single tile.
 for(let i=-5;i<=5;i++){
   if(Math.abs(i)<2)continue
   const x=core+i*4.71,y=18.11+1.64*Math.abs(i)+2.57*cos(i*6.66),z=49-.281*i*i
   g.tube(x,1,z,3.8,1.96,y-1,ink,12,1,0,teal)
   for(let j=0;j<4;j++)g.tube(x,y-2.85+j*.93,z,2.26,2.16,.19,brass,12)
   g.tube(x,y,z,1.71,1.71,3.1,teal,12)
   for(let j=0;j<12;j++){
     const a=j*PI/6
     g.mode=4;g.tube(x+1.68*cos(a),y+.86,z+1.68*sin(a),.12,.12,1.41,cloth,4)
   }
   g.mode=12;g.tube(x,y+2.98,z,2.35,.61,1.5,brass,12,1,0,honey)
   g.tube(x,y+4.4,z,.51,.017,4.35,ink,9)
   g.mode=0
 }
 for(const d of sides){
   for(let i=0;i<4;i++){
     const x=core+d*4.29,z=12+3.46*i,y=ground(x,z)
     mast(g,x,y,z,1)
     if(i<3){
       const point=(t:number)=>vec(x,y+2.1-.52*sin(PI*t),z+3.46*t)
       for(let j=0;j<8;j++){
         g.rod(point(j/8),point((j+1)/8),.025,.025,ink,4,false)
         const [u,h,w]=point((j+.51)/8)
         g.mode=13;g.tri(point(j/8),point((j+1)/8),[u-.22*d,h-.63,w+.24],j%2?red:teal,cloth,honey);g.mode=0
       }
     }
   }
   for(let i=0;i<10;i++){
     const x=core+d*21,z=10+i*3.55
     if(d<0&&i<3)continue
     const y=ground(core,z)
     g.tube(x,0,z,2.43,1.93,y+.18,ink,8,1,0,0x68442d)
     mast(g,x,y,z,i%3?1.38:2.24)
   }
   for(let j=0;j<4;j++){
     const x=core+d*(6.47+j*6.84),y=18.2+2.41*sin(j),z=52.6+j*2
     g.ball(x,y,z,6,6+j,4,0x423e62,7,5,.313,0xa67e76,false,true)
     g.ball(x,y+6+j,z,5,1.1,3.4,0x24485b,7,5,.112,0x64b29e,true,true)
   }
 }
 // A copper astrolabe frames the storm ray.
 for(let k=0;k<2;k++)for(let i=0;i<64;i++){
   const p=(j:number,t=0)=>vec(core+(6.29+.46*k+t)*cos(j*PI/32),22.43+(6.29+.46*k+t)*sin(j*PI/32),46.15)
   g.mode=12
   g.rod(p(i),p(i+1),.072,.081,honey,5,false)
   if(k&&i%2===0){
     g.tri(p(i-.73),p(i+.73),p(i,i%8?1.04:2.1),brass,honey,red)
     g.mode=4;g.ball(...p(i,-.23),.103,.103,.101,mint,6,3)
   }
 }
 g.mode=0
 for(const q of devicesHere)mast(g,q.x,ground(q.x,q.z),q.z,q.quest===181?1.23:.82)
 for(let i=0;i<(low?300:790);i++){
   const d=i%2?1:-1,x=core+d*(3.28+1.25*(1+sin(i*4.348))+(i%3?0:10.3)),z=10+12.6*(.5+.5*cos(i*7.61)),y=ground(x,z)
   const h=.29+.21*cos(i*7.32)
   const bend=.2*cos(i*2.7),v=.16*sin(i*1.3)
   g.mode=3
   g.tri([x-.059,y,z],[x+.049,y,z],[x+bend,y+h,z+v],0x153439,0x427656,0x8cbe67)
   g.tri([x,y,z-.053],[x,y,z+.041],[x-bend,y+h*.83,z-v],0x1d483c,0x527755,0xc0c857)
   if(i%4===0)continue
   const color=i%3?0xff653e:0xffcb53
   for(let j=0;j<4;j++){
     const a=j*PI/2+i,u=cos(a)*.093,w=sin(a)*.093
     g.tri([x,y+h*.64,z],[x+u-.63*w,y+h,z+w+.63*u],[x+u+.63*w,y+h+.056,z+w-.63*u],0xba3223,color,cloth)
   }
 }
 const tiles=g.tiles('Порт Керна',scene,mat,12,0)
 const ships=[[338,24.52,25.8,3.12,red],[353.3,25.1,31,2.61,teal],[344,29.24,49,2.9,red],[330,26.24,37.4,4.1,teal],[361,28,44,3.87,red],[329,25,11,2.5,red],[365,26.88,16.3,3.4,teal]]
 const moving=ships.slice(0,low?4:7).map(([x,y,z,r,c],j)=>{
   balloon(g,r,c,low||j>2)
   const m=g.make('Караван',scene,mat)
   m.position.set(x,y,z)
   return m
 })
 const engines=devicesHere.slice(2).map(q=>{
   rotor(g,.87)
   const m=g.make('Турбина причала',scene,mat)
   m.position.set(q.x,ground(q.x,q.z)+1.15,q.z-.42)
   return m
 })
 g.mode=4;g.ball(0,0,0,.28,.46,.28,0xff8a30,6,4,0,cloth)
 const mark=g.make('Фонарь каравана',scene,mat)
 const all=[...tiles,...moving,...engines]
 let active=true
 return (t:number,x:number,z:number,tide?:{active:number,count:number,used:boolean})=>{
   const near=x>310&&z>4&&z<46
   if(near!==active){for(const m of all)m.setEnabled(near);active=near}
   if(!near){if(mark.isEnabled())mark.setEnabled(false);return}
   for(let i=0;i<moving.length;i++){
     const m=moving[i],b=ships[i]
     m.position.x=b[0]+1.21*sin(i+t*.24);m.position.y=b[1]+.67*cos(t*.62+i*2.47)
     m.rotation.z=.057*sin(t*.71+i*7)
   }
   for(const m of engines)m.rotation.z=1.44*t
   const q=tide&&tide.active>=180&&tide.active<186&&pendingDevice({tide})
   if(mark.isEnabled()!==!!q)mark.setEnabled(!!q)
   if(q){mark.position.set(q.x,ground(q.x,q.z)+4.82+.19*sin(3*t),q.z);mark.rotation.y=t*1.87}
 }
}
