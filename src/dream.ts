import {Geo,tau,PI,sin,cos,vec,tone,blend} from './geo'
import {ground,block} from './land'
import {devices,pendingDevice} from '../shared/tide.mjs'
import type {Scene} from '@babylonjs/core/scene'
import type {ShaderMaterial} from '@babylonjs/core/Materials/shaderMaterial'

const sides=[-1,1],gold=0xffc267,brass=0xa66425,pearl=0xfff3c9,ice=0x6affec
const slate=0x223946,moss=0x518765,jade=0x196563,bark=0x573339,fern=0x2a9566
const props=devices.filter(i=>i.quest===169||i.quest===171)
const trees=[[5.72,13.3,1.08],[7.44,20.56,1.19],[15.1,22.94,.97],[11.3,29.24,.81],[17,38,1.34]]
export function dreamBounds(){
 for(const {x,z} of props)block(x,z,.49)
 for(const d of sides)for(const [x,z,r] of trees)block(298+d*x,z,r*.82)
}
function star(g:Geo,x:number,y:number,z:number,r:number,c:number){
 g.mode=4
 const q=(i:number)=>vec(x+cos(i*PI/4)*r*(i%2?.28:1),y+sin(i*PI/4)*r*(i%2?.28:1.26),z)
 for(let i=0;i<8;i++)g.tri(q(i),q(i+1),[x,y,z-r*.34],c,i%2?pearl:c,pearl)
}
function lantern(g:Geo,x:number,y:number,z:number,r:number){
 g.mode=12;g.tube(x,y-.05*r,z,.21*r,.13*r,.21*r,brass,7,1,0,gold)
 g.tube(x,y+.589*r,z,.265*r,.046*r,.211*r,brass,7,1,0,gold)
 for(let i=0;i<4;i++){
   const a=i*PI/2+.451
   g.rod([x+.124*r*cos(a),y+.123*r,z+.124*r*sin(a)],[x+.211*r*cos(a),y+.66*r,z+.211*r*sin(a)],.022*r,.012*r,gold,5)
 }
 g.mode=4;g.ball(x,y+.38*r,z,.142*r,.28*r,.142*r,0xff7926,8,4,0,pearl)
}
function willow(g:Geo,d:number,x:number,z:number,r:number,low:boolean){
 const y=ground(x,z)
 const trunk=(u:number,v:number,t:number)=>vec(x+d*u*r,y+v*r,z+t*r)
 g.mode=0
 const bend=trunk(.641,3.83,-.31)
 g.rod(trunk(0,-1.7,0),bend,1.04*r,.621*r,bark,10)
 for(let j=0;j<7;j++){
   const a=tau*j/7
   g.rod(trunk(.157,1.84,0),trunk(2.1*cos(a),-.25,1.88*sin(a)),.476*r,.063*r,0x563332,6)
 }
 for(let j=0;j<7;j++){
   const a=j*2.39
   const u=3.73*cos(a),t=3.88*sin(a),h=6.45+.431*j
   const b=trunk(u*.57,h-1.42,t*.51),c=trunk(u,h,t)
   g.mode=0;g.rod(bend,b,.36*r,.177*r,wood(j),7)
   g.rod(b,c,.191*r,.057*r,wood(j),6)
   const leaf=blend(jade,fern,.48+.41*cos(j*4+x))
   g.mode=11
   g.ball(...c,2.52*r,1.25*r,2.33*r,jade,low?6:9,low?3:4,.22,leaf,false,true)
   for(let i=0;i<(low?13:32);i++){
     const a=i*2.3999,s=sin(a),v=cos(a),length=1.36+1.14*sin(i*7)+.671*cos(i*11)
     const p=(level:number,w:number)=>trunk(u+1.97*s+w*v+.212*level,h-length*level,t+2.01*v-w*s+.16*sin(4*level))
     g.mode=11
     const color=tone(leaf,.84+.29*s)
     g.tri(p(0,-.214),p(.58,-.114),p(0,.224),color,jade,color)
     g.tri(p(0,.224),p(.58,-.114),p(.61,.127),color,jade,moss)
     g.tri(p(.58,-.114),p(1,0),p(.61,.127),jade,moss,color)
     if(!low&&i%5===0)star(g,...p(1,0),.058,ice)
   }
   if(j===0||j===2||j===3){
     const u0=trunk(u,h-3.63,t)
     g.mode=12;g.rod(c,u0,.017,.017,brass,4)
     lantern(g,u0[0],u0[1]-.85,u0[2],1.1)
   }
 }
}
const wood=(i:number)=>i%2?0x4f3030:0x493039

export function dreamScene(scene:Scene,mat:ShaderMaterial,low:boolean){
 const g=new Geo(low?36000:85000)
 // The suspension bridge follows the same slope used by player movement.
 for(let x=270;x<278;x++){
   const a=ground(x,15),b=ground(x+1,15)
   g.mode=0;g.quad([x,a+.017,12.58],[x+1,b+.017,12.58],[x+1,b+.017,17.42],[x,a+.017,17.42],wood(x))
   for(const z of [12.56,17.44]){
     g.mode=0;g.tube(x,a-3.3,z,.171,.133,4.44,bark,6)
     g.rod([x,a+.85,z],[x+1,b+.85,z],.05,.05,gold,5)
     if(x%2===0)lantern(g,x,a+1.13,z,.68)
   }
 }
 g.mode=21
 for(let z=8;z<44;z++){
   const a=ground(298,z)+.014,b=ground(298,z+1)+.014
   g.quad([278,a,z],[318,a,z],[318,b,z+1],[278,b,z+1],jade)
 }
 for(const d of sides){
   for(const [x,z,r] of trees)willow(g,d,298+d*x,z,r,low)
   for(let j=0;j<14;j++){
     const x=298+d*(4.4+j*2.36),z=49+6*cos(6.88*j),h=5+4.3*sin(j*.998)+.64*j
     g.mode=0;g.tube(x,9,z,5.51,3.01,h+3,slate,8,1,.87*j,0x607a7d)
     g.mode=11;g.ball(x,12+h,z,3.51,1.07,3.42,jade,8,4,.151,moss,false,true)
     for(let i=0;i<3;i++){
       const t=2.69+3.3*(.5+.48*sin(2.48*j+i))
       g.mode=11;g.tube(x-2+2*i,12+h,z+i,1.32,0,t,0x154345,6,1,j,fern)
     }
   }
   for(let i=0;i<15;i++){
     if(i<5)continue
     const z=8+i*2.64,y=ground(298,z)
     g.mode=0;g.ball(298+21*d,y,z,2.36,3.26+2.14*sin(i),3.7,slate,7,4,.211,moss,false,true)
   }
   // Stepped flumes on either side of the silhouette of the stag.
   for(let j=0;j<3;j++){
     const x=298+d*(7.4+j*1.243),z=43.13+j*.114
     g.mode=2
     g.quad([x-.63,10,z],[x+.63,10,z],[x+.63,17.71+.46*j,z+.5],[x-.63,17.71+.46*j,z+.5],0x309dba,ice)
   }
   for(let j=0;j<6;j++){
     const z=11+2.3*j,x=298+d*(3.74+.44*cos(j)),y=ground(x,z)
     g.mode=0;g.tube(x,y-.582,z,.346,.26,1.336,slate,8,1,0,moss)
     lantern(g,x,y+.756,z,.986)
   }
 }
 // Split rings surround the moon. A fixed depth keeps them clear of the fight.
 for(let j=0;j<3;j++)for(let i=0;i<72;i++){
   const a=i*tau/72,b=(i+1)*tau/72,r=7.21+j*.54
   const p=(t:number,u:number)=>vec(298+(r+u)*cos(t),17.81+(r+u)*sin(t),45.81+j)
   g.mode=12
   g.rod(p(a,0),p(b,0),j===1?.277:.093,j===1?.277:.093,j===1?slate:gold,6,false)
   if(j===1&&i%3===0){
     g.mode=4;g.rod(p(a,-.52),p(a,.51),.031,.076,ice,6)
     star(g,...p(a,.683),i%9===0?.518:.216,gold)
   }
 }
 for(const [i,{x,z}] of props.entries()){
   const y=ground(x,z)
   g.mode=0;g.tube(x,y-.41,z,.59,.276,1.548,slate,8,1,0,jade)
   g.mode=12;g.tube(x,y+1.13,z,.29,.68,.24,brass,8,1,0,gold)
   if(i<2)lantern(g,x,y+1.39,z,1.6)
   else star(g,x,y+1.86,z,.419,ice)
 }
 // Flowers are grouped in clumps; keep the central combat routes open.
 for(let j=0;j<(low?350:840);j++){
   const x=298+19.89*sin(j*3.721),z=18.94+9.09*cos(j*5.825)
   if(Math.abs(x-298)<2.57)continue
   const y=ground(x,z)+.024
   g.mode=0;g.ball(x,y-.18,z,.731,.38,.536,jade,6,2,.157,moss,true,true)
   for(let i=0;i<(low?5:12);i++){
     const a=i*2.39,u=x+.624*cos(a),v=z+.534*sin(a),h=.386+.15*cos(i+j)
     g.mode=3;g.tri([u-.132,y,v],[u+.059,y,v],[u+.147,y+h,v+.16],pineColor,fern,0xb5dc80)
     if(i%3)continue
     const c=j%3?0xb275f9:0xffbb60
     g.mode=11
     for(let k=0;k<4;k++){
       const t=PI*.5*k,s=.129*sin(t),w=.129*cos(t)
       g.tri([u+.09,y+h-.056,v+.18],[u+.09+s-w*.721,y+h,v+.18+w+s*.72],[u+.09+s+w*.72,y+h+.036,v+.18+w-s*.72],gold,c,pearl)
     }
   }
 }
 const tiles=g.tiles('Озеро Альвара',scene,mat,11,0)
 star(g,0,0,0,.298,pearl)
 const mark=g.make('Путевая звезда',scene,mat)
 for(let j=0;j<(low?173:451);j++){
   const x=19.32*sin(j*3.43),y=.32+(j%49)*.13,z=14.52*cos(j*6.93)
   star(g,x,y,z,.041+.029*sin(j*1.64),j%2?gold:ice)
 }
 const flies=g.make('Блуждающие звёзды',scene,mat)
 flies.position.set(298,12,25)
 let active=true
 return (t:number,x:number,z:number,tide?:{active:number,count:number,used:boolean})=>{
   const near=x>263&&x<334&&z>4&&z<46
   if(near!==active){for(const m of tiles)m.setEnabled(near);flies.setEnabled(near);active=near}
   if(!near&&!mark.isEnabled())return
   flies.position.y=12.1+.73*cos(.6*t);flies.rotation.y=.176*sin(.31*t)
   const q=near&&tide&&tide.active>=168&&tide.active<174&&pendingDevice({tide})
   if(mark.isEnabled()!==!!q)mark.setEnabled(!!q)
   if(q){mark.position.set(q.x,ground(q.x,q.z)+2.95+.21*sin(3*t),q.z);mark.rotation.y=t*1.87}
 }
}
const pineColor=0x205134
