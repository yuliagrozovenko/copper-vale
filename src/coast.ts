import {devices as allDevices,contracts} from '../shared/tide.mjs'
const devices=allDevices.filter(d=>d.quest<6)
import {Geo,tau,PI,sin,cos,r,vec,pick} from './geo'
import {block,ground} from './land'
import type {Scene} from '@babylonjs/core/scene'
import type {ShaderMaterial} from '@babylonjs/core/Materials/shaderMaterial'
const night=0x1d263d,copper=0xab572e,gold=0xffbe64,steel=0x48546a,jade=0x156c76,silk=0x07788d
const cyan=0x5efffc,flame=0xff580f,ivory=0xffedd2
const pylons=[[-31,22],[-31,31],[-49,30],[-49,12],[-36,39],[-46,39],[-55,16],[-55,26],[-57,37],[-77,37],[-77,19],[-77,11]]
// Leave the west bank open across the full width of the firefly bridge.
const towerAt=(side:number,i:number)=>side!==-1||(i!==1&&i!==2)
export function coastBounds(){
 for(const d of devices)block(d.x,d.z,.63)
 for(const [x,z] of pylons)block(x,z,.92)
 for(const x of [-52.6,-53.8])for(const z of [11.4,32.8,37.4])block(x,z,1.14,2.4)
 for(const d of [-1,1])for(let i=0;i<9;i++)if(towerAt(d,i))block(-67+d*11.88,10+i*3.65,1.63)
}
function pillar(g:Geo,x:number,z:number,hot:boolean,h=6.9){
 const y=ground(x,z),fire=hot?flame:cyan
 g.tube(x,y-.68,z,.82,.52,h+.68,hot?night:0x75717a,10,1,PI/10,hot?steel:ivory)
 g.mode=12
 for(const [a,w,b] of [[0,1.07,.3],[.31,.86,.27],[.58,.85,.07],[h-.72,.67,.11],[h-.31,.76,.31],[h,.92,.17]]){
   g.tube(x,y+a,z,w,w*.96,b,b<.2?gold:hot?copper:jade,10)
 }
 for(let i=0;i<5;i++){
   const a=tau*i/5
   g.rod([x+.83*sin(a),y+.79,z+.83*cos(a)],[x+.54*sin(a),y+h-.84,z+.54*cos(a)],.025,.016,gold,4)
   g.rod([x+.65*sin(a),y+h,z+.65*cos(a)],[x+.97*sin(a),y+h+1.62,z+.97*cos(a)],.166,.01,copper,4)
 }
 g.mode=4;g.tube(x,y+h+.13,z,.44,.28,.46,fire,8)
 g.mode=10;g.tube(x,y+h+.57,z,.31,0,1.24,fire,7,1,0,ivory);g.mode=0
}
function arch(g:Geo,x:number,z:number,w:number,y:number,hot=false){
 const at=(a:number,r:number)=>vec(x+w*r*cos(a),y+w*.81*r*sin(a),z)
 for(let i=0;i<20;i++){
   const a=PI*i/20,b=PI*(i+1)/20
   g.rod(at(a,1),at(b,1),.408,.408,hot?night:jade,8)
   g.mode=12
   for(const k of [.9,1.09])g.rod(at(a,k),at(b,k),.072,.072,gold,5)
   g.mode=4
   if(i%2===0)g.rod(at(a,1),at(a,.81),.148,.008,hot?flame:cyan,5)
   g.mode=0
 }
}
// A double-curved strip for the lateen sails. The cloth bows out from its spars.
function ship(g:Geo,x:number,z:number,size:number){
 const at=(i:number,j:number,k:number)=>vec(x+(i+.26*k)*size,j*size,z+k*size)
 for(let i=0;i<10;i++){
   const a=i/5-1,b=a+.2
   for(const d of [-1,1]){
     const hull=(a:number,h:number)=>at(a*6,.19+1.44*h+a*a*1.04,d*(1-a*a)*(.56+h*.82))
     g.quad(hull(a,0),hull(b,0),hull(b,1),hull(a,1),night,0x864531)
     g.rod(hull(a,1),hull(b,1),.105,.105,gold,4)
   }
 }
 for(const i of [-2.7,.58,3.54]){
   const h=i===.58?12.4:9.16
   g.rod(at(i,.24,0),at(i,h,0),.15,.048,night,6)
   for(const d of [-1,1])g.rod(at(i,h-.22,0),at(d*5.7,2.6,0),.012,.013,night,3)
   for(let j=0;j<3;j++){
     const y=h-1.11-j*2.52,w=(j*.19+1.03)*(i===.58?1.27:.94)
     const sail=(u:number,v:number)=>at(i+u*w*(1+v*.17),y-v*2.27+.26*u*u,-.15-.72*sin(PI*v)*(1-.31*u*u))
     g.rod(sail(-1,0),sail(1,0),.066,.046,copper,5)
     g.mode=6
     for(let q=0;q<7;q++)for(let n=0;n<6;n++){
       const u=(q-3.5)/3.5,v=n/6
       g.quad(sail(u,v),sail(u+2/7,v),sail(u+2/7,v+1/6),sail(u,v+1/6),n===5?gold:q===3||q===0||q===6?silk:ivory)
     }
     g.mode=0
   }
   g.mode=6;g.tri(at(i,h,0),at(i,h-.93,0),at(i+2.9,h-.9,-.21),0xd63e28);g.mode=0
 }
}
function mosaic(g:Geo,x:number,z:number,y:number,r:number,hot:boolean){
 const at=(i:number,d:number)=>vec(x+r*d*sin(i*tau/48),y,z+r*d*cos(i*tau/48))
 for(let i=0;i<48;i++){
   for(const k of [1,.93,.58,.29]){
     g.mode=12;g.quad(at(i,k),at(i,k-.017),at(i+1,k-.017),at(i+1,k),gold)
   }
   if(i%3===0){
     g.tri(at(i-1,.55),at(i,.89),at(i,.33),hot?copper:jade,gold,night)
     g.mode=4;g.tri(at(i+1,.55),at(i,.89),at(i,.33),hot?flame:cyan,ivory,hot?copper:silk)
   }
 }
 g.mode=0
}
function district(g:Geo){
 g.mode=1;g.quad([-99,0,6],[-48,0,6],[-48,0,28],[-99,0,28],jade)
 g.quad([-99,0,28],[-18,0,28],[-18,0,99],[-99,0,99],jade)
 g.mode=0
 // Stone foundations with inset paving and a shallow ramp between districts.
 for(let i=0;i<52;i++){
   const x=-80+i,h=ground(x,20),b=ground(x+1,20)
   const at=(side:number,z:number)=>vec(x+side,(side?b:h)+.009,z)
   g.mode=19
   for(let j=9;j<41;j++){
     const c=x< -53?pick([0x403949,0x473e4b,0x534350]):pick([0xb59a7d,0xaf927a,0xc0ad92])
     g.quad(at(0,j),at(1,j),at(1,j+1),at(0,j+1),c)
   }
   g.mode=0
   for(const z of [9,41]){
     g.quad([x,-1,z],[x+1,-1,z],at(1,z),at(0,z),night,steel)
     g.rod(at(0,z),at(1,z),.17,.17,gold,4)
   }
   for(const z of [18.5,23.5]){
     g.mode=12;g.quad(at(0,z),at(1,z),at(1,z+.13),at(0,z+.13),gold)
   }
 }
 g.mode=0
 for(let j=0;j<22;j++){
   const x=-29+.5*j,h=ground(x,17)
   for(const d of [-1,1]){
     const z=17+d*2.32
     g.rod([x,h+.55,z],[x+.5,ground(x+.5,17)+.55,z],.085,.077,copper,5)
     if(j%4===0)g.tube(x,-1,z,.36,.19,h+1.87,jade,7)
   }
   g.box(x+.25,h-.085,17,.493,.16,4.78,pick([0x935e42,0x704637,0x956650]))
 }
 for(const [x,z] of pylons)pillar(g,x,z,x< -53)
 for(const z of [11.4,32.8,37.4])g.box(-53.24,4.04,z,2.55,9.7,4.5,night)
 for(let i=0;i<13;i++){
   const x=-54.85,z=16+.78*i
   g.box(x,10.18+sin(i*PI/12)*2,z,1.25,1.43,.9,steel)
   g.mode=4;g.box(x+.65,10.15+sin(i*PI/12)*2,z,.06,.36,.47,flame);g.mode=0
 }
 arch(g,-41,39,5,ground(-41,39)+6.65)
 arch(g,-67,37,10,ground(-67,37)+6.45,true)
 mosaic(g,-41,32,ground(-41,32)+.031,7.38,false)
 mosaic(g,-67,34,ground(-67,34)+.031,7.21,true)
 ship(g,-86,54,1.47);ship(g,-18,42,.84);ship(g,-73,63,1.1)
 // Two beacon towers, pennants, mooring posts and chains over the water.
 for(const d of [-1,1]){
   const x=-41+11*d
   for(let i=0;i<5;i++){
     const w=2.76-.34*i,y=i*2.91
     g.tube(x,y,44,w,w-.22,2.9,i%2?jade:0xd9c699,12,1,0,ivory)
     g.tube(x,y+2.8,44,w+.11,w+.15,.23,copper,12)
   }
   g.mode=4;g.tube(x,14.6,44,1,1,2.35,cyan,8);g.mode=0;g.tube(x,16.9,44,1.99,.1,3.86,jade,12)
   for(let i=0;i<9;i++){
     const z=11+i*3.48
     g.tube(x,.1,z,.24,.155,3.1,night,6)
     g.tube(x,3.18,z,.178,.234,.13,gold,6)
     if(i%2===0){
       g.rod([x,3,z],[x,8,z],.067,.032,gold,4)
       g.mode=6;g.quad([x,7.9,z],[x-d*1.18,7.9,z],[x-d*1.18,5.4,z],[x,5,z],silk,0x49cfae);g.mode=0
     }
   }
 }
 for(const z of [12,26,34]){
   for(let i=0;i<26;i++){
     const u=(i:number)=>vec(-50+i*.76,9.3-2.22*sin(i/26*PI),z)
     g.rod(u(i),u(i+1),.025,.028,copper,3)
     if(i%2===0){
       const [x,y]=u(i)
       g.mode=4;g.tube(x,y-.53,z,.061,.161,.51,i%4?cyan:gold,5)
       g.mode=0;g.tube(x,y-.119,z,.21,0,.2,copper,6)
     }
   }
 }
 for(const x of [-30.3,-51.8])for(let i=0;i<9;i++){
   const z=11+3.46*i
   const post=(i:number)=>vec(x,3.16-.24*sin(i*PI/6),z+i*.578)
   for(let j=0;j<6;j++)if(!(x>-31&&i===1))g.rod(post(j),post(j+1),.029,.026,copper,4)
 }
 for(let i=0;i<6;i++)for(const d of [-1,1]){
   const x=-41+d*(9.3+.39*sin(i)),z=25+i*2.39
   for(let j=0;j<3;j++){
     const w=.41-.05*j,y=2.2+(j===2?.78:0),xx=x+(j-1)*.52
     g.tube(xx,y,z,w*.81,w,.42,0x714431,8)
     g.tube(xx,y+.42,z,w,w*.81,.38,0x824227,8)
     for(const a of [.05,.4,.7])g.tube(xx,y+a,z,w+.01,w+.01,.057,gold,8)
   }
 }
 // The forge vents into a submerged caldera.
 for(let i=0;i<45;i++){
   const x=-81+i*.695,z=43+r(0,4)
   const h=7+r(0,10)+Math.abs(x+67)*.57
   g.tube(x,-1,z,1.53,.81,h,night,6,1,i,steel)
   g.mode=10;g.tube(x,h-1,z,.776,.71,.29,flame,6,1,i);g.mode=0
 }
 for(const d of [-1,1])for(let i=0;i<9;i++){
   if(!towerAt(d,i))continue
   const x=-67+d*11.88,z=10+i*3.65
   g.tube(x,0,z,2.24,1.28,10+i%3*2.4,night,7)
   g.mode=10;g.tube(x,10+i%3*2.4,z,1.24,1.52,.81,flame,7);g.mode=0
   g.tube(x,10.8+i%3*2.4,z,1.96,.82,.66,copper,7)
 }
 for(let i=0;i<7;i++){
   const x=-67+(i-3)*2.1,h=15+sin(i*PI/6)*3
   g.mode=2;g.quad([x-.76,1,42],[x+.76,1,42],[x+.73,h,42.9],[x-.73,h,42.9],0xec260a,0xffb42e);g.mode=0
 }
}
function rotor(g:Geo,hot:boolean){
 for(let i=0;i<48;i++){
   const at=(i:number,r:number)=>vec(r*sin(i*tau/48),r*cos(i*tau/48),0)
   g.mode=12
   for(const r of [2.83,2.34])g.rod(at(i,r),at(i+1,r),.109,.109,hot?copper:gold,5)
   if(i%3===0){
     g.rod(at(i,2.12),at(i,3.31),.25,.148,gold,5)
     g.mode=4;g.tri(at(i-.51,2),at(i+.51,2),at(i,1.34),hot?flame:cyan,ivory)
   }
 }
 g.mode=4;g.ball(0,0,0,.68,.68,.68,hot?0xff6819:cyan,10,6,0,ivory);g.mode=0
}
export function tideScene(s:Scene,mat:ShaderMaterial){
 const g=new Geo(24000)
 district(g)
 for(const d of devices){
   const {x,z}=d,y=ground(x,z)
   g.mode=12;g.tube(x,y,z,.61,.421,.18,steel,8);g.tube(x,y+.17,z,.376,.24,.77,jade,10)
   for(const a of [.18,.87,1.05])g.tube(x,y+a,z,.44,.47,.093,gold,10)
   g.mode=4;g.tube(x,y+.94,z,.33,.31,.16,cyan,8)
   g.mode=0
 }
 const chunks=g.tiles('Побережье',s,mat,12)
 const markers=devices.map(d=>{
   g.mode=4
   for(let j=0;j<12;j++){
     const a=j*PI/6
     g.rod([cos(a)*.47,0,sin(a)*.47],[cos(a)*.36,j%3===0?1.56:.67,sin(a)*.36],.054,.003,cyan,4)
   }
   g.tube(0,.14,0,0,.24,.41,gold,6);g.tube(0,.55,0,.24,0,.41,cyan,6)
   g.mode=0
   const m=g.make(d.name,s,mat)
   m.position.set(d.x,ground(d.x,d.z)+1.23,d.z)
   return m
 })
 const wheels=[false,true].map(hot=>{
   rotor(g,hot)
   const m=g.make('Штурвал',s,mat)
   m.position.set(hot?-67:-41,hot?14.4:9.3,hot?38:37.5)
   return m
 })
 for(let i=0;i<158;i++){
   const x=r(-77,-57),y=r(4,17),z=r(12,40)
   g.mode=10;g.tri([x,y,z],[x+.052,y,z],[x,y+.155,z],flame,gold,ivory)
 }
 const sparks=g.make('Угольки',s,mat)
 let last=-1,ox=0,oz=0
 return (t:number,x:number,z:number,low:boolean,tide?:{active:number,count:number,used:boolean})=>{
   for(const [i,d] of devices.entries()){
     const m=markers[i]
     const active=tide?.active===d.quest&&!tide.used&&tide.count===contracts[d.quest].need&&x<-14&&z>0
     if(active!==m.isEnabled())m.setEnabled(active)
     if(active){m.rotation.y=t*1.86;m.position.y=ground(d.x,d.z)+1.26+.14*sin(t*3)}
   }
   if(t>last||Math.abs(x-ox)+Math.abs(z-oz)>6){
     for(const m of chunks){
       const b=m.getBoundingInfo().boundingSphere
       const show=x< -8&&z>0&&z<67&&(b.center.x-x)**2+(b.center.z-z)**2<(b.radius+(low?27:44))**2
       if(show!==m.isEnabled())m.setEnabled(show)
     }
     last=t+.28;ox=x;oz=z
   }
   wheels.forEach((m,i)=>{
     const visible=z>0&&z<59&&Math.abs(x-m.position.x)<32
     if(visible!==m.isEnabled())m.setEnabled(visible)
     if(visible)m.rotation.z=(i?-1:1)*t*.37
   })
   const forge=x< -43&&z>0&&z<55
   if(forge!==sparks.isEnabled())sparks.setEnabled(forge)
   if(forge)sparks.position.set(.56*sin(t),1.26*sin(.4*t),.42*cos(t))
 }
}
