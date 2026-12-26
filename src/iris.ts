import {Geo,tau,PI,sin,cos,vec,tone,blend} from './geo'
import {ground,block} from './land'
import {devices,pendingDevice} from '../shared/tide.mjs'
import type {Scene} from '@babylonjs/core/scene'
import type {ShaderMaterial} from '@babylonjs/core/Materials/shaderMaterial'

const doors=devices.filter(i=>i.quest===175||i.quest===177)
const west=-298,sides=[-1,1],ivory=0xffe6bc,rose=0xb36a59,shade=0x663946
const gold=0xffcf77,brass=0xb16937,lapis=0x184665,sage=0x4b7053
const trees=[[4.64,13.3,1],[9.2,19.5,1.36],[15.4,21.5,1.04],[11.27,29.3,.82],[17,39,1.41]]
export function irisBounds(){
 for(const {x,z} of doors)block(x,z,.41)
 for(const d of sides)for(const [x,z,r] of trees)block(west+x*d,z,.53*r)
}
function diamond(g:Geo,x:number,y:number,z:number,r:number,c:number){
 g.mode=4
 const vertex=(i:number)=>vec(x+r*.51*cos(PI*.5*i),y+r*sin(PI*.5*i),z)
 for(let i=0;i<4;i++)g.tri(vertex(i),vertex(i+1),[x,y,z-r*.53],gold,c,0xfffcde)
}
function column(g:Geo,x:number,y:number,z:number,h:number,w:number){
 g.mode=0
 g.tube(x,y,z,w*1.52,w*1.52,w*.7,shade,8,1,PI/8,ivory)
 g.tube(x,y+w*.7,z,w*1.33,w,w*.52,rose,12,1,0,ivory)
 g.tube(x,y+w*1.22,z,w,w*.772,h-2.34*w,0xb4847a,12,1,0,ivory)
 g.tube(x,y+h-w*1.12,z,w*.77,w*1.38,w*.74,rose,12,1,0,ivory)
 g.mode=12
 for(const [dy,r] of [[1.14,1.071],[1.55,1.01],[h/w-1.13,.862],[h/w-.46,1.431]]){
   g.tube(x,y+w*dy,z,w*r,w*r,w*.155,brass,12,1,0,gold,false)
 }
}
function dome(g:Geo,x:number,y:number,z:number,r:number){
 g.mode=0;g.tube(x,y-r*.61,z,r*.97,r*.97,r*.62,rose,14,1,0,ivory)
 g.mode=12
 const ring=(t:number)=>g.ring(x,y+r*sin(t)*1.24,z,r*cos(t),r*cos(t),14)
 let prev=ring(0)
 for(let j=1;j<=6;j++){
   const next=ring(j*PI/12)
   g.join(prev,next,blend(lapis,0x337999,j*.134),0x357277)
   for(let i=0;i<14;i+=2)g.rod(prev[i],next[i],.021*r,.018*r,gold,4,false)
   prev=next
 }
 g.tube(x,y-.07*r,z,r*1.06,r*1.06,r*.115,gold,14)
 g.rod([x,y+r*1.23,z],[x,y+r*1.99,z],r*.094,0,brass,7)
 diamond(g,x,y+r*1.65,z,r*.17,ivory)
}
function arch(g:Geo,x:number,y:number,z:number,r:number){
 const pos=(i:number,w:number,off:number)=>vec(x+r*w*cos(i*PI/18),y+r*w*sin(i*PI/18),z+r*off)
 g.mode=0
 for(let i=0;i<18;i++){
   const a=pos(i,.895,-.141),b=pos(i+1,.895,-.141)
   g.quad(a,b,pos(i+1,1.162,-.141),pos(i,1.162,-.141),i%2?rose:0xc78766,ivory)
   g.quad(a,b,pos(i+1,.895,.141),pos(i,.895,.141),shade,rose)
   g.rod(a,b,r*.021,r*.021,brass,4,false)
 }
}
function cypress(g:Geo,x:number,y:number,z:number,h:number,low:boolean){
 g.mode=0;g.tube(x,y-.3,z,h*.045,h*.024,h*.35,0x34212d,7,1,0,0x7d4839)
 g.mode=11
 for(let i=0;i<4;i++){
   const o=i*.176,t=h*(.12-.017*i)
   g.ball(x,y+h*(.286+o),z,t,h*.21,t,0x102f39,8,5,.12,sage,false,true)
   for(let j=0;j<(low?4:9);j++){
     const a=j*2.39+i,l=.61*t
     g.tube(x+l*cos(a),y+h*(.13+o+.058*sin(a*7)),z+l*sin(a),.518*t,0,h*.36,0x12322a,5,1,a,tone(sage,1+.28*cos(a*47)))
   }
 }
}
export function irisScene(scene:Scene,mat:ShaderMaterial,low:boolean){
 const g=new Geo(low?49000:94000)
 for(let x=-278;x< -270;x++){
   const y=ground(x,15),b=ground(x+1,15)
   g.mode=0;g.quad([x,y+.016,12.58],[x+1,b+.016,12.58],[x+1,b+.016,17.42],[x,y+.016,17.42],x%2?rose:ivory)
   for(const z of [12.5,17.5]){
     column(g,x,y-2,z,3,.18)
     g.rod([x,y+1,z],[x+1,b+1,z],.086,.086,brass,6)
     diamond(g,x,y+1.32,z,.29,x%2?0xef6194:0x72ffff)
   }
 }
 g.mode=21
 for(let z=8;z<44;z++){
   const a=ground(west,z)+.014,b=ground(west,z+1)+.014
   g.quad([-318,a,z],[-278,a,z],[-278,b,z+1],[-318,b,z+1],ivory)
 }
 // Twin belvederes frame the stage. Open arcades let the sun through.
 for(let i=-5;i<=5;i++){
   const x=west+6*i,z=47-i*i*.127
   arch(g,x,11.44,z,3)
   column(g,x-3,3,z,8.44,.55)
   g.mode=0
   g.box(x,15,z,6.11,.94,1.24,rose)
   g.box(x,15.51,z,6.19,.175,1.46,ivory)
   for(const d of sides){
     g.mode=6
     const u=x+d*2.22
     g.quad([u-.34,11.47,z-.67],[u+.34,11.47,z-.67],[u+.34,7.36,z-.67],[u-.34,7.36,z-.67],0x59203f,0xcd335c)
     g.tri([u-.34,7.36,z-.67],[u+.34,7.36,z-.67],[u,6.69,z-.67],gold)
   }
   if(Math.abs(i)>1)dome(g,x,16.71,z,2.25)
 }
 for(const d of sides){
   for(let j=0;j<4;j++){
     const x=west+d*(10.3+4.9*j),z=49.3+6.3*j,y=18+3.46*cos(4.4*j)+4.2*sin(1.3*j)
     g.mode=0;g.tube(x,0,z,2.835,2.398,y,shade,10,1,0,ivory)
     for(let k=0;k<8;k++)column(g,x+cos(k*PI/4)*2.12,y,z+sin(k*PI/4)*2.12,3,.21)
     dome(g,x,y+4.1,z,2.85)
   }
   for(let i=0;i<10;i++){
     if(d>0&&i>=1&&i<=3)continue
     const x=west+d*21,z=8+i*4
     column(g,x,2.2,z,11,.62)
     g.mode=0;g.box(x,13.42,z,1.7,.74,4.14,ivory)
     if(i%3===0)dome(g,x,14.44,z,1.49)
     cypress(g,x+2.2*d,3.8,z,8+cos(i*13.4)*3.1,true)
   }
   for(const [u,z,r] of trees)cypress(g,west+d*u,ground(west,z),z,r*6.84,low)
   for(let i=0;i<6;i++){
     const x=west+3.22*d,z=9.8+i*2.61,y=ground(x,z)
     column(g,x,y-.38,z,1.22,.202)
     diamond(g,x,y+1.194,z,.38,0xff9a32)
   }
 }
 // The rose window has two layers of gilded tracery around a clear centre.
 for(let j=0;j<72;j++){
   const pt=(i:number,r:number)=>vec(west+r*cos(i*tau/72),16.6+r*sin(i*tau/72),46.12)
   const arc=(i:number)=>6.34+.85*cos(i*PI/3)
   g.mode=12;g.rod(pt(j,7.44),pt(j+1,7.44),.17,.17,brass,7,false)
   g.rod(pt(j,arc(j)),pt(j+1,arc(j+1)),.072,.072,gold,5,false)
   g.mode=4
   g.quad(pt(j,7.35),pt(j+1,7.35),pt(j+1,arc(j+1)),pt(j,arc(j)),j%3?0xee5277:0xffc344,0x45235c)
   if(j%6===0)g.rod(pt(j,7.44),pt(j,5.13),.154,0,gold,5,false)
 }
 for(const [i,{x,z}] of doors.entries()){
   const y=ground(x,z)
   column(g,x,y-.3,z,1.43,.322)
   if(i<2){
     arch(g,x,y+2.52,z,.89)
     for(const d of sides)column(g,x+d*.89,y,z,2.52,.109)
     diamond(g,x,y+2.26,z,.971,i?0xffdd66:0xee5983)
   }else{
     g.mode=0;g.tube(x,y,z,.73,.77,.42,rose,14,1,0,ivory)
     g.mode=4
     for(let j=0;j<8;j++){
       const point=(t:number)=>vec(x+.634*t*cos(j*PI/4),y+1.41+.636*t-1.58*t*t,z+.634*t*sin(j*PI/4))
       for(let k=0;k<7;k++)g.rod(point(k/7),point((k+1)/7),.027,.023,0x76ecff,4,false)
     }
   }
 }
 // Iris beds and sword-shaped leaves, low enough to keep the lanes clear.
 for(let i=0;i<(low?430:1040);i++){
   const x=west+(i%2?1:-1)*(2.37+3.95*(.5+.5*cos(i*4.44))+11*(i%5===0?1:0)),z=8.5+17.1*(.5+.5*sin(i*8.6))
   const y=ground(x,z)+.017,h=.263+.27*(.5+.5*sin(i*6.55))
   g.mode=11
   for(const d of sides)g.tri([x-.056,y,z],[x+.065,y,z+.031],[x+.246*d,y+h*.94,z+.094*d],0x194331,sage,0xa7ab62)
   const c=i%4?0x7032a9:0xcc315b
   for(let k=0;k<3;k++){
     const a=k*tau/3+i,b=.138*cos(a),v=.138*sin(a)
     g.tri([x,y+h-.107,z],[x+b-v*.47,y+h+.063,z+v+b*.47],[x+b+v*.47,y+h+.023,z+v-b*.47],gold,c,0xffaecb)
   }
 }
 const tiles=g.tiles('Сады Витры',scene,mat,12,0)
 diamond(g,0,0,0,.4,0x6fffff)
 const mark=g.make('Нота Витры',scene,mat)
 for(let i=0;i<(low?124:308);i++){
   const x=sin(i*2.687)*17.2,y=.68+3.11*(1+sin(8.271*i)),z=cos(i*3.175)*15
   g.mode=6;g.tri([x,y,z],[x+.136,y+.014,z+.036],[x+.07,y+.096,z-.011],0xff637c,0xffdf98,0xffabbd)
 }
 const petals=g.make('Лепестки ирисов',scene,mat)
 petals.position.set(west,5,24)
 let active=true
 return (t:number,x:number,z:number,tide?:{active:number,count:number,used:boolean})=>{
   const near=x< -263&&z>4&&z<46
   if(near!==active){for(const m of tiles)m.setEnabled(near);petals.setEnabled(near);active=near}
   if(!near&&!mark.isEnabled())return
   petals.position.y=5.81+.86*cos(t*.85);petals.rotation.y=.173*t
   const q=near&&tide&&tide.active>=174&&tide.active<180&&pendingDevice({tide})
   if(mark.isEnabled()!==!!q)mark.setEnabled(!!q)
   if(q){mark.position.set(q.x,ground(q.x,q.z)+4+.185*sin(3*t),q.z);mark.rotation.y=t*1.89}
 }
}
