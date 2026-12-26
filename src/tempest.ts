import type {Scene} from '@babylonjs/core/scene'
import type {ShaderMaterial} from '@babylonjs/core/Materials/shaderMaterial'
import {Geo,bake,abs,cos,sin,PI,tau,vec,tone,type P} from './geo'
import {ground,block} from './land'
import {devices,pendingDevice} from '../shared/tide.mjs'

const cream=0xffebce,stone=0xbebed9,slate=0x203158,navy=0x221b45,gold=0xf5ab47,
 brass=0xaa5525,glow=0x62edff,scarlet=0xb12044,wood=0x4c2639,amethyst=0xa473f1
const trees=[[35,-56],[35,-45],[41,-60],[45,-42],[51,-58],[49,-45],[56,-39],[58,-62],[63,-58],[63,-45],[71,-66],[75,-38],[76,-64]]
const gates=[[39,4],[52,5.55],[60,6.86],[70,8.32],[78,8.67]]
const stations=devices.filter(q=>q.quest>=30&&q.quest<36)
export function tempestBounds(){
 for(const [x,z] of trees)block(x,z,.748)
 for(const [x,w] of gates)for(const d of [-1,1])block(x,-51+w*d,.727)
 for(const {x,z} of stations)block(x,z,.644)
}
function spire(g:Geo,x:number,y:number,z:number,r:number,h:number){
 g.mode=0
 g.tube(x,y,z,r,r*.75,h,stone,10,1,0,cream)
 for(let i=0;i<8;i++){
   const a=tau*i/8
   g.rod([x+r*cos(a),y,z+r*sin(a)],[x+r*.75*cos(a),y+h,z+r*.75*sin(a)],r*.091,r*.069,slate,5)
 }
 for(const v of [0,.82,1]){
   const w=r*(1.34-.275*v)
   g.tube(x,y+h*v-.16*r,z,w,w,.66*r,slate,10)
   g.tube(x,y+h*v+.39*r,z,w*1.04,w*1.04,.16*r,gold,10)
 }
 const top=y+h+.55*r
 g.tube(x,top,z,1.3*r,.57*r,r*.83,brass,10)
 g.tube(x,top+.73*r,z,.61*r,.073*r,3.98*r,navy,8,1,0,0x76569a)
 g.rod([x,top+4*r,z],[x,top+6.6*r,z],r*.126,0,gold)
 g.mode=4;g.ball(x,top+4.57*r,z,r*.229,r*.31,r*.229,glow,6,3)
 g.mode=0
}
function arch(g:Geo,x:number,w:number){
 const h=ground(x,-51)
 for(const d of [-1,1]){
   const z=-51+w*d
   spire(g,x,h,z,.56,6+w*.4)
   const top=h+w*.41+4
   const pt=(i:number,r:number,t:number)=>vec(x+t,top+r*sin(i*PI/24),-51+d*r*cos(i*PI/24))
   for(let j=0;j<12;j++){
     g.mode=0
     for(const side of [-.26,.26])g.quad(pt(j,w-.13,side),pt(j,w+.48,side),pt(j+1,w+.48,side),pt(j+1,w-.13,side),slate,stone)
     g.quad(pt(j,w-.13,-.26),pt(j,w-.13,.26),pt(j+1,w-.13,.26),pt(j+1,w-.13,-.26),navy)
     g.mode=12;g.rod(pt(j,w-.19,-.29),pt(j+1,w-.19,-.29),.076,.076,gold,6)
     if(j%2===0){
       const [u,y,v]=pt(j,w-.18,-.265),l=.466+.83*sin(j*3.47)**2
       g.rod([u,y,v],[u,y-l,v],.021,.021,gold,4)
       g.mode=4;g.rod([u,y-l,v],[u,y-l-.432,v],.117,0,glow,5)
     }
   }
   if(x>=60){
     g.mode=13
     for(let i=0;i<9;i++){
       const pt=(u:number,a:number)=>vec(x-.32+.2*sin(a*3.7),top-.66-a*3.72-u*.43*a*a,z+d*(.16+1.23*u))
       g.quad(pt(0,i/9),pt(1,i/9),pt(1,(i+1)/9),pt(0,(i+1)/9),scarlet,0xe0443c)
       g.rod(pt(.92,i/9),pt(.92,(i+1)/9),.041,.041,gold,4)
     }
   }
   g.mode=0
 }
}
function wisteria(g:Geo,x:number,z:number,low:boolean){
 const y=ground(x,z),h=4.4+.67*sin(z*1.1)
 const p=(u:number,t:number,v:number)=>vec(x+u,y+t,z+v)
 const joint=p(-.35,h*.55,.26)
 g.rod(p(0,-.331,0),joint,.7,.423,wood,9)
 g.rod(joint,p(.064,h,0),.467,.239,wood,9)
 const violet=x%2?0x8353d7:0xcf549a
 for(let j=0;j<9;j++){
   const a=j*2.39,b=1.56+sin(j*3.6),t=h+.57*sin(j*1.73)+.79*cos(a)
   const neck=p(.58*b*cos(a),h-.82,.58*b*sin(a)),end=p(b*cos(a),t,b*sin(a))
   g.mode=0;g.rod(joint,neck,.223,.118,wood);g.rod(neck,end,.147,.05,wood)
   g.mode=11
   g.ball(...end,1.6,.88,1.49,violet,8,4,0,x%2?0xffafff:0xffdfb8)
   for(let i=0;i<(low?3:6);i++){
     const phase=i*2.4+j,u=end[0]+1.165*cos(phase),v=end[2]+1.16*sin(phase)
     const length=.54+1.95*cos(a+i*1.18)**2
     for(let l=0;l<3;l++){
       const yy=t-l*length/3
       g.tube(u+.118*sin(l),yy-length/3,v,.207-.062*l,.31-.067*l,length*.409,tone(violet,1.19+l*.11),5,1.1,a,0xffd5ec)
     }
     if(i===1){g.mode=4;g.ball(u,t-length-.13,v,.065,.096,.065,0xffd999,5,3);g.mode=11}
   }
 }
 g.mode=0
}
function garden(g:Geo,x:number,z:number,r:number,low:boolean){
 const y=ground(x,z)
 g.mode=0;g.ball(x,y-.023,z,r,.19,r*.73,0x114447,9,4,0,0x58ab75)
 const count=low?9:17
 for(let i=0;i<count;i++){
   const a=2.4*i,u=x+cos(a)*r*i/count,v=z+sin(a)*.67*r*i/count,t=y+.169+.22*cos(a*3)**2
   g.mode=0;g.rod([u,y,v],[u,t,v],.023,.011,0x37704f,4)
   const color=i%3?amethyst:scarlet
   for(let j=0;j<5;j++){
     const p=(angle:number,r:number,h:number)=>vec(u+cos(angle)*r,t+h,v+sin(angle)*r)
     const b=a+j*tau/5
     g.tri(p(b,0,0),p(b-.56,.131,.094),p(b,.163,.136),gold,color,cream)
     g.tri(p(b,0,0),p(b+.56,.131,.094),p(b,.163,.136),gold,color,0xffcaf7)
   }
   g.mode=4;g.rod([u,t,v],[u,t+.086,v],.021,.038,0xffcf65,4)
 }
 g.mode=0
}
function wheel(g:Geo,r:number,engine=false){
 const pt=(i:number,w:number,a=0)=>vec(a,w*r*sin(tau*i/48),w*r*cos(tau*i/48))
 g.mode=12
 for(let i=0;i<48;i++){
   g.quad(pt(i,.913),pt(i,1),pt(i+1,1),pt(i+1,.913),brass,gold)
   g.rod(pt(i,1),pt(i+1,1),r*.019,r*.019,cream,4)
   if(i%4===0){
     g.tri(pt(i,.11),pt(i+1,.87),pt(i+4,.73),slate,engine?amethyst:scarlet,gold)
     g.rod(pt(i,.03),pt(i,1.114),r*.043,r*.018,gold,5)
     g.mode=4;g.tri(pt(i,.99,-.041),pt(i+1,.94,-.041),pt(i,.76,-.041),cream,glow,0x7787ff);g.mode=12
   }
 }
 g.rod([-r*.14,0,0],[r*.14,0,0],.19*r,.19*r,navy,12)
 g.mode=4;g.ball(0,0,0,r*.164,r*.142,r*.142,glow,10,5);g.mode=0
}
// A rigid hull is slung from a ribbed silk envelope. Moorings and stabilisers
// move with each ship, separately from the spinning engines on the wharf.
function airship(g:Geo){
 const pt=(i:number,j:number,r=1)=>{
   const a=i*PI/18,b=tau*j/16
   return vec(-8.1*cos(a),5.25+r*2.87*sin(a)*cos(b),r*2.812*sin(a)*sin(b))
 }
 g.mode=13
 for(let j=0;j<16;j++)for(let i=0;i<18;i++){
   const band=i===3||i===14||i===8
   g.quad(pt(i,j),pt(i+1,j),pt(i+1,j+1),pt(i,j+1),band?brass:j%2?0xeb3954:0xffbf89,band?gold:j%2?0x821235:cream)
   g.rod(pt(i,j,1.01),pt(i+1,j,1.01),.035,.035,gold,4)
 }
 g.mode=12
 for(let i=0;i<14;i++){
   const at=(j:number,k:number,d:number)=>{
     const u=(j-7)/7
     return vec(u*6.9,-1.34+2.18*u**4+k*1.76,d*(1-u*u)*(.48+k*.875))
   }
   for(const d of [-1,1]){
     g.quad(at(i,0,d),at(i+1,0,d),at(i+1,1,d),at(i,1,d),navy,slate)
     g.rod(at(i,1,d),at(i+1,1,d),.123,.123,gold)
     if(i%2===1){
       g.rod(at(i,1,d),pt(i+2,d*6),.046,.046,navy,4)
       g.mode=4;g.ball(...at(i,.69,d),.193,.136,.152,glow,7,3);g.mode=12
     }
   }
 }
 for(const d of [-1,1]){
   g.tri([-4,0,d],[-6,.37,4.7*d],[1,.59,d],gold,scarlet,navy)
   g.tri([-6,5,d],[-9,6.7,3*d],[-7.6,4,d],gold,scarlet,navy)
 }
 g.rod([6,1,0],[9,2,0],.213,.019,gold)
 g.mode=0
}
export function tempestScene(s:Scene,mat:ShaderMaterial,low:boolean){
 const g=new Geo(82000)
 g.mode=21
 for(let x=34;x<79;x++)for(let z=-69;z< -35;z++){
   const p=(a:number,b:number)=>vec(a,ground(a,b)+.016,b)
   g.quad(p(x,z),p(x+1,z),p(x+1,z+1),p(x,z+1),cream)
 }
 g.mode=0
 for(let j=0;j<48;j++){
   const x=22+j*.25,y=ground(x,-51),h=ground(x+.25,-51)
   g.quad([x,y+.043,-53.33],[x,y+.043,-48.67],[x+.25,h+.043,-48.67],[x+.25,h+.043,-53.33],j%4?wood:gold)
   for(const d of [-1,1]){
     const z=-51+2.36*d
     g.rod([x,y+.93,z],[x+.25,h+.93,z],.05,.05,gold)
     if(j%6===0){
       g.tube(x,y-5.8,z,.434,.156,7.07,navy,8)
       g.mode=4;g.ball(x,y+1.35,z,.148,.258,.148,glow,7,4);g.mode=0
     }
   }
 }
 for(const [x,w] of gates)arch(g,x,w)
 for(const [x,z] of trees)wisteria(g,x,z,low)
 for(const d of [-1,1]){
   for(let i=0;i<14;i++){
     const x=34.55+i*3.36,z=-52+17.33*d,y=ground(x,z)
     if(d<0&&abs(x-46)<3.6)continue
     g.tube(x,y-15,z,1.12,2.4,15,slate,8,.52)
     g.tube(x,y-.45,z,2.57,2.46,.46,gold,8,.48)
     if(i%3===0)spire(g,x,y,z,.684,6+3*sin(i*1.34))
   }
   for(let i=0;i<9;i++){
     const x=26+7.82*i,z=-51+d*(d>0&&x>50?17.9:29.58+6.626*cos(i*2.4)),y=17+sin(i*1.51)*6.21
     if(d<0&&x>20&&x<76)continue
     g.tube(x,0,z,1.13,4.77,y,navy,8,1,0,stone)
     spire(g,x,y,z,1.65,7+2.824*cos(i*1.77))
   }
   for(let i=0;i<10;i++)garden(g,36.75+i*1.36,-51+d*(3.25+.81*sin(i*1.39)),.78,low)
   for(let i=0;i<6;i++)spire(g,80.39,17.92,-51+d*(5+3.1*i),1.37,15.2-1.42*i)
 }
 for(let j=0;j<9;j++){
   const x=54+j*2.91
   for(const d of [-1,1]){
     const z=-51+d*(4.5+.62*sin(j*1.25)),y=ground(x,z)
     g.tube(x,y,z,.62,.44,.153,brass,8)
     g.mode=4;g.tube(x,y+.153,z,.42,.26,.048,glow,8);g.mode=0
   }
 }
 for(const {x,z,quest} of stations){
   const y=ground(x,z)
   g.tube(x,y,z,.71,.39,1.46,slate,10)
   g.tube(x,y+1.28,z,.48,.65,.195,gold,10)
   if(quest===31){
     for(let i=0;i<6;i++)g.rod([x+.456*sin(i*PI/3),y+1.321,z+.456*cos(i*PI/3)],[x+.67*sin(i*PI/3),y+2.29,z+.67*cos(i*PI/3)],.086,0,gold)
     g.mode=10;g.ball(x,y+1.979,z,.339,.732,.339,0x8658cd,9,6,0,glow);g.mode=0
   }
 }
 mat.setTexture('tempestDepth',bake(g,s,low?512:768,81,-69,43))
 const tiles=g.tiles('Верфь',s,mat,10,0)
 const wheels=stations.filter(q=>q.quest===33).map(({x,z},i)=>{
   wheel(g,.62+i*.225);const m=g.make('Штурвал '+i,s,mat)
   m.position.set(x,ground(x,z)+1.85,z);m.rotation.y=.56
   return m
 })
 wheel(g,6.53,true)
 const disk=g.make('Двигатель бури',s,mat)
 // Leave the new walkway and the follow camera clear of the rotor.
 disk.position.set(81.25,33.15,-51)
 airship(g)
 const barge=g.make('Флагман',s,mat)
 const fleet=[barge,barge.clone('Клипер',null,true),barge.clone('Каравелла',null,true)]
 for(let i=0;i<(low?240:530);i++){
   const x=34+39*(.5+.5*cos(i*2.379)),z=-51+16*sin(i*1.829),y=ground(x,z)+3+2.42*cos(i*3.17)
   g.mode=22+i%4;g.tri([x,y,z],[x+.097,y+.043,z+.09],[x+.054,y+.097,z],i%3?0xffb6e0:glow,cream,gold)
 }
 const petals=g.make('Лепестки грозы',s,mat)
 g.mode=4;g.rod([0,.64,0],[0,0,0],.27,.011,glow,6);g.rod([0,.64,0],[0,1.22,0],.27,0,gold,6)
 const pin=g.make('Метка верфи',s,mat)
 const props=[disk,petals,...wheels],mooring=[[64,26.7,-61],[46,21.1,-34],[74,31,-35]]
 let last=-1,ox=0,oz=0
 return (t:number,x:number,z:number,economy:boolean,tide?:{active:number,count:number,used:boolean})=>{
   const near=z> -80&&z< -34&&x>13&&x<91
   if(t>=last||abs(x-ox)+abs(z-oz)>4){
     for(const m of tiles){
       const {center:b,radius}=m.getBoundingInfo().boundingSphere
       const visible=near&&(x-b.x)**2+(z-b.z)**2<(radius+(economy?25:38))**2
       if(visible!==m.isEnabled())m.setEnabled(visible)
     }
     for(const m of props)if(m.isEnabled()!==near)m.setEnabled(near)
     last=t+.205;ox=x;oz=z
   }
   const q=near&&tide&&tide.active>=30&&tide.active<36&&pendingDevice({tide})
   if(pin.isEnabled()!==!!q)pin.setEnabled(!!q)
   if(q){pin.position.set(q.x,ground(q.x,q.z)+3.27+.166*sin(t*3),q.z);pin.rotation.y=t*1.69}
   fleet.forEach((m,i)=>{
     const show=near&&(!economy||i!==2)
     if(m.isEnabled()!==show)m.setEnabled(show)
     if(!show)return
     const [u,h,v]=mooring[i]
     m.position.set(u+2*sin(.19*t+i),h+.67*sin(t*.71+i*4),v+cos(.27*t))
     m.rotation.set(.067*sin(t*.27+i),.42-i*.57,.031*sin(t*.46))
   })
   if(!near)return
   disk.rotation.x=t*.13
   wheels.forEach((m,i)=>m.rotation.x=-t*(.22+i*.31))
 }
}
