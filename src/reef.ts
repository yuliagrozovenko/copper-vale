import {Geo,tau,PI,sin,cos,vec,type P} from './geo'
import {ground,block} from './land'
import {devices,pendingDevice} from '../shared/tide.mjs'
import type {Scene} from '@babylonjs/core/scene'
import type {ShaderMaterial} from '@babylonjs/core/Materials/shaderMaterial'

const indigo=0x182446,deep=0x114765,azure=0x2389a6,bronze=0xad6931,gold=0xfebe6a,cream=0xffefbf
const mint=0x6ffff1,rose=0xff7064,pink=0xffb0b0,coral=0xad2646,reef=0x233555
const sides=[-1,1]
const props=devices.filter(q=>q.quest===139||q.quest===141)
const beds=[[-160,12],[-148,12],[-161,19],[-147,19],[-171,23],[-137,23],[-171,39],[-137,39],[-165,30],[-143,30]]
const gates=[[17.9,5.75],[24.8,6.45]]
export function reefBounds(){
 for(const {x,z} of props)block(x,z,.44)
 for(const [x,z] of beds)block(x,z,.76)
 for(const [z,r] of gates)for(const d of sides)block(-154+d*r,z,.73)
}
function arc(g:Geo,pt:(a:number)=>P,n:number,w:number,c:number,end=tau){
 for(let j=0;j<n;j++)g.rod(pt(end*j/n),pt(end*(j+1)/n),w,w,c,5,false)
}
// Spiral limestone buttresses, tall windows and a fluted crown.
function tower(g:Geo,x:number,z:number,r:number,h:number,low:boolean){
 const n=low?8:12
 g.mode=0;g.tube(x,1,z,r*1.17,r*.9,h-1,indigo,n,1,0,azure)
 for(let i=0;i<n;i++){
   const a=tau*i/n
   const pt=(t:number,s=0)=>vec(x+(r*(1.17-.3*t)+s)*cos(a),1+t*(h-1),z+(r*(1.17-.3*t)+s)*sin(a))
   g.mode=12;g.rod(pt(.07),pt(.95),.11,.065,bronze,6,false)
   for(let j=0;j<3;j++){
     g.mode=4;g.rod(pt(.27+.24*j,.02),pt(.42+.24*j,.02),.088,.054,j===2?mint:cream,5)
   }
   const at=(t:number,f=0)=>{
     const q=a+f+1.62*t,u=r*(1-t*t)*(.93-.55*sin(PI*t))
     return vec(x+u*cos(q),h+9.1*t,z+u*sin(q))
   }
   g.mode=12
   for(let j=0;j<7;j++){
     const a=j/7,b=(j+1)/7
     g.quad(at(a),at(a,tau/n),at(b,tau/n),at(b),i%2?deep:azure,indigo)
     if(!low||i%2===0)g.rod(at(a),at(b),.071,.058,gold,5,false)
   }
 }
 for(const i of [.22,.49,.736,.951]){
   g.mode=12;g.tube(x,1+i*(h-1),z,r*(1.26-.29*i),r*(1.31-.29*i),.27,bronze,n,1,0,gold)
 }
 g.mode=4;g.ball(x,h+9,z,.19,.63,.19,mint,8,5)
}
function bed(g:Geo,x:number,z:number,k:number,low:boolean){
 const y=ground(x,z)
 g.mode=0;g.ball(x,y+.12,z,1.336,.696,1.21,reef,8,5,.16,deep,false,true)
 function branch(a:P,len:number,angle:number,depth:number,seed:number){
   const b=vec(a[0]+sin(angle)*len,a[1]+cos(angle)*len,a[2]+.32*sin(seed)*len)
   const w=len*.114
   g.mode=0;g.rod(a,b,w,.62*w,depth>2?coral:rose,5,false)
   if(depth){
     branch(b,len*(.69+.075*sin(seed)),angle+.44+.19*cos(seed),depth-1,seed*1.62)
     branch(b,len*.784,angle-.51+.29*sin(seed),depth-1,seed+7.13)
   }else{
     g.mode=4;g.ball(...b,.031,.045,.031,pink,5,3)
   }
 }
 branch([x,y+.39,z],.935+.32*sin(k),.3*cos(k),low?3:5,3.8*k+1)
 for(let j=0;j<(low?7:13);j++){
   const a=j*2.39+k,c=cos(a),s=sin(a),h=.67+.56*(1+sin(j*3.59))
   const at=(t:number,d:number)=>{
     const r=.61+.83*t+.32*sin(5*t+j),w=d*.145*sin(PI*t)
     return vec(x+c*r-w*s,y+.43+h*t,z+s*r+w*c)
   }
   g.mode=3
   for(let i=0;i<5;i++){
     g.quad(at(i/5,-1),at(i/5,1),at((i+1)/5,1),at((i+1)/5,-1),0x095450,i===4?0x92e197:0x168678)
   }
   if(j%2)continue
   const u=x+c,v=z+s
   g.mode=0;g.tube(u,y+.19,v,.162,.178,.43+h*.24,0x62194e,7,1,0,rose)
   g.mode=12;g.band(u,y+.62+h*.24,v,.188,.17,.047,gold,7)
   g.mode=4;g.ball(u,y+.68+h*.24,v,.13,.062,.13,0xffcb76,6,3)
 }
}
function gate(g:Geo,z:number,r:number,low:boolean){
 const y=ground(-154,z),h=y+5.1
 for(const d of sides){
   const x=-154+r*d
   g.mode=0;g.tube(x,y,z,.58,.383,5.1,indigo,10,1,0,azure)
   for(const v of [0,.45,4.52,4.79]){
     g.mode=12;g.tube(x,y+v,z,v?.611:.83,.606,v?.203:.43,bronze,10,1,0,gold)
   }
   for(let j=0;j<(low?3:5);j++){
     const at=(t:number)=>vec(x+.47*cos(t*1.72+j*2.5),y+.64+3.89*t,z+.47*sin(t*1.72+j*2.5))
     g.mode=j?12:4;arc(g,at,7,.044,j?gold:mint,1)
   }
   const at=(t:number,f=0)=>vec(-154+d*(r+f)*(1.-t*t),h+(4.5+f)*t,z+.29*sin(PI*t))
   for(let j=0;j<18;j++){
     const t=j/18,u=(j+1)/18
     g.mode=0;g.rod(at(t),at(u),.432,.421,j%2?deep:azure,7,false)
     g.mode=12
     for(const f of [-.39,.38])g.rod(at(t,f),at(u,f),.089,.091,gold,6,false)
     const [a,b,c]=at(t)
     if(j%2===0){
       g.rod([a,b,c],[a+d*.53*t,b+.63+t*.44,c],.16,.009,gold,6)
       g.mode=4;g.ball(a,b,c-.45,.079,.13,.069,mint,7,4)
     }
   }
 }
 g.mode=12;arc(g,t=>vec(-154+.6*sin(t),h+3.9+.9*cos(t),z-.24),22,.082,gold)
 g.mode=4;g.ball(-154,h+3.9,z-.24,.34,.58,.33,mint,9,7)
}
export function reefScene(scene:Scene,mat:ShaderMaterial,low:boolean){
 const g=new Geo(42000)
 for(let z=4;z<44;z++){
   const a=ground(-154,z)+.012,b=ground(-154,z+1)+.012
   g.mode=21;g.quad([-175,a,z],[-134,a,z],[-134,b,z+1],[-175,b,z+1],deep)
 }
 for(let x=-134;x< -126;x++){
   const a=ground(x,15),b=ground(x+1,15)
   g.mode=21;g.quad([x,a+.019,12.58],[x+1,b+.019,12.58],[x+1,b+.019,17.42],[x,a+.019,17.42],azure)
   for(const d of sides){
     const z=15+d*2.44
     g.mode=12;g.rod([x,a+.71,z],[x+1,b+.71,z],.07,.07,gold,6,false)
     g.mode=0;g.tube(x,a-2,z,.17,.125,2.88,deep,8)
     g.mode=4;g.ball(x,a+.96,z,.137,.229,.137,mint,7,5)
   }
 }
 for(const [z,r] of gates)gate(g,z,r,low)
 for(const [j,[x,z]] of beds.entries())bed(g,x,z,j,low)
 for(const d of sides){
   for(let j=0;j<5;j++)if(d<0||j>1)tower(g,-154+d*(22.7+1.52*cos(3*j)),10+j*7.8,2.48,15+4*sin(2.31*j),true)
   for(let j=0;j<4;j++)tower(g,-154+d*(5.6+5.73*j),45+3*sin(j),2.56,22-2*j+2.6*cos(j*4),low)
   for(let j=0;j<9;j++){
     const z=j*4+10
     if(d>0&&j<=2)continue
     const x=-154+d*21.73
     g.mode=0;g.ball(x,3.3,z,2.98,2.67+2.41*sin(j*4),3.49,indigo,8,5,.14,deep,false,true)
   }
 }
 for(const r of [2.26,3.83,4.11,4.67]){
   g.mode=12;arc(g,a=>vec(-154+r*sin(a),15.6+r*cos(a),44.3),low?24:48,r===3.83?.157:.071,gold)
 }
 for(let i=0;i<24;i++){
   const t=i*tau/24,pt=(a:number,r:number)=>vec(-154+r*sin(t+a),15.6+r*cos(t+a),44.3)
   g.mode=12;g.quad(pt(0,1.3),pt(-.109,2.88),pt(0,4.7),pt(.109,2.88),azure,i%2?mint:gold)
   g.mode=4;g.ball(...pt(0,3.96),.102,.102,.127,mint,6,4)
 }
 g.mode=4;g.ball(-154,15.6,44.3,1.22,1.22,1.22,cream,16,10)
 for(const [i,p] of props.entries()){
   const {x,z}=p,y=ground(x,z)
   g.mode=0;g.tube(x,y,z,.433,.266,1.01,indigo,8,1,0,azure)
   for(let j=-4;j<=4;j++){
     const a=.31*j
     g.mode=12;g.rod([x,y+.91,z],[x+.54*sin(a),y+1+.79*cos(a),z+.11],.036,.109,j%2?gold:cream,6)
   }
   g.mode=4;g.ball(x,y+1.34,z-.14,.22,.21,.21,[mint,mint,cream,rose,gold][i],8,6)
 }
 const tiles=g.tiles('Глубины Нерея',scene,mat,12,0)
 g.mode=4;g.ball(0,0,0,.138,.268,.138,mint,8,5)
 g.mode=12;arc(g,a=>vec(.36*sin(a),.36*cos(a),0),14,.022,gold)
 const marker=g.make('Жемчужный зов',scene,mat)
 // The shoal shares one mesh. Swim cycles and air bubbles are displaced
 // by the vertex shader, so no per-creature updates are needed here.
 for(let j=0;j<(low?45:127);j++){
   const x=-154+18*cos(9.79*j),z=12+26*(.5+.49*sin(j*8.46)),y=10.4+5.7*sin(j*1.32)**2
   g.mode=22+j%4
   const p=(u:number,v:number,w=0)=>vec(x+u,y+v,z+w)
   g.quad(p(-.29,0),p(.034,.12),p(.34,0),p(0,-.116),deep,j%2?gold:mint)
   g.tri(p(-.27,0),p(-.447,.146),p(-.424,-.131),azure,mint,gold)
 }
 for(let i=0;i<(low?80:240);i++){
   const x=-154+17*sin(i*2.13),z=9+31*(.5+.47*cos(9.16*i)),y=4.5+7*sin(i*3.71)**2
   g.mode=4;g.tri([x-.025,y,z],[x+.025,y,z],[x,y+.075,z],azure,mint,cream)
 }
 const shoal=g.make('Косяк рыб',scene,mat)
 let active=true
 return(t:number,x:number,z:number,tide?:{active:number,count:number,used:boolean})=>{
   const near=x< -119&&z>4&&z<46
   if(near!==active){for(const m of tiles)m.setEnabled(near);shoal.setEnabled(near);active=near}
   const q=near&&tide&&tide.active>=138&&tide.active<144&&pendingDevice({tide})
   marker.setEnabled(!!q)
   if(q){marker.position.set(q.x,ground(q.x,q.z)+2.25+.21*sin(2.8*t),q.z);marker.rotation.y=1.77*t}
 }
}
