import type {Scene} from '@babylonjs/core/scene'
import type {ShaderMaterial} from '@babylonjs/core/Materials/shaderMaterial'
import {Geo,bake,abs,cos,sin,PI,tau,vec,tone,type P} from './geo'
import {ground,block} from './land'
import {broadleaf} from './trees'
import {devices,pendingDevice} from '../shared/tide.mjs'

const sides=[-1,1],red=0xb22217,lacquer=0x631722,beam=0x33172a,slate=0x12353e,teal=0x357672,
 stone=0x96847a,sand=0xdfbc8f,gold=0xd98c2f,light=0xffdf8b,paper=0xffc767,coal=0x201c2b
const maples=[[40,-84],[53,-84],[35,-90],[57,-91],[37,-99],[54,-96],[26,-93],[67,-95],
 [24,-105],[68,-112],[35,-109],[56,-110],[25,-121],[66,-122],[35,-123],[56,-124]]
const pagodas=[[27,-83,3],[66,-83,3],[24,-101,4],[68,-101,4],[27,-115,5],[65,-117,5]]
const gates=[[-86,4.4],[-102,5.6],[-108,6.1]]
const shrines=devices.filter(q=>q.quest>=60&&q.quest<66)
const lamps=[-82,-90,-94,-99,-104,-111]
export function phoenixBounds(){
 for(const [x,z] of maples)block(x,z,.59)
 for(const [x,z] of pagodas)block(x,z,2.38,2.38,ground(x,z)+27)
 for(const [z,r] of gates)for(const d of sides)block(46+d*r,z,.61)
 for(const z of lamps)for(const d of sides)block(46+3.33*d,z,.4)
 for(const {x,z} of shrines)block(x,z,.55)
}

// Each roof has a concave slope and a lifted corner. Its ridge follows the
// same profile as the tiles so that distant eaves keep their silhouette.
function roof(g:Geo,x:number,y:number,z:number,r:number,low:boolean){
 const n=low?8:14
 for(let d=0;d<4;d++){
   const a=d*PI*.5,c=cos(a),s=sin(a)
   const tile=(u:number,v:number,t=0):P=>{
     const h=r*(.17+.83*v)
     return [x+h*(u*c-s),y+r*(.61*(1-v)**2+.21*u**4*v**3)+t,z+h*(u*s+c)]
   }
   for(let j=0;j<n;j++){
     const u=j*2/n-1,v=(j+1)*2/n-1
     g.mode=0
     for(let i=0;i<4;i++){
       const t=i*.25
       g.quad(tile(u,t),tile(v,t),tile(v,t+.25),tile(u,t+.25),tone(slate,.84+.24*(j%2)),teal)
       if(!low||j%2===0)g.rod(tile(u,t),tile(u,t+.25),.044,.05,j===0?gold:slate,4)
     }
     g.quad(tile(u,1,-.25),tile(v,1,-.25),tile(v,1),tile(u,1),beam,lacquer)
     g.rod(tile(u,1),tile(v,1),.064,.064,gold,5)
     g.rod(tile(u,1,-.19),tile(u,.46,-.61),.065,.118,red,4)
   }
   const tip=tile(-1.06,1.08,.44)
   g.mode=12;g.rod(tile(-1,1),tip,.157,.007,gold,6)
   g.mode=4;g.ball(...tile(-.91,.956,-.52),.134,.236,.134,paper,6,3)
 }
 g.mode=0
}
function pagoda(g:Geo,x:number,y:number,z:number,floors:number,low:boolean,scale=1){
 const box=(h:number,r:number,t:number,c:number)=>g.box(x,y+h*scale,z,2*r*scale,t*scale,2*r*scale,c)
 box(.14,2.47,.65,stone);box(.54,2.32,.19,sand)
 for(let f=0;f<floors;f++){
   const r=2.18-.17*f,h=.61+f*2.9
   box(h+1.33,r,2.78,beam)
   box(h+.23,r+.24,.32,lacquer);box(h+.46,r+.26,.12,gold)
   for(let k=0;k<4;k++){
     const a=PI*k/2
     const p=(u:number,v:number,t:number)=>vec(x+scale*(u*cos(a)+t*sin(a)),y+scale*(h+v),z+scale*(t*cos(a)-u*sin(a)))
     g.mode=4;g.quad(p(-r,.68,r+.01),p(r,.68,r+.01),p(r,2.24,r+.01),p(-r,2.24,r+.01),0xe85216,paper)
     g.mode=0
     for(let i=-5;i<=5;i++){
       const post=i%5===0,w=scale*(post?.126:.033)
       g.rod(p(r*i/5,.41,r+.05),p(r*i/5,2.54,r+.05),w,w,post?red:beam,5)
     }
     for(const v of [.67,1.43,2.2])g.rod(p(-r,v,r+.05),p(r,v,r+.05),.06,.06,beam,4)
   }
   roof(g,x,y+scale*(h+2.42),z,(r+1.07)*scale,low)
 }
 const spire=y+scale*(.44+floors*2.9)
 g.mode=12;g.tube(x,spire,z,.33,.02,3.8*scale,gold,8)
 for(let i=0;i<6;i++)g.tube(x,spire+(.84+.34*i)*scale,z,(.76-.1*i)*scale,.09,.19*scale,gold,8)
 g.mode=4;g.ball(x,spire+3.2*scale,z,.145,.176,.145,light,8,4);g.mode=0
}
function lantern(g:Geo,x:number,y:number,z:number){
 g.mode=0;g.tube(x,y,z,.393,.26,.41,stone,8);g.tube(x,y+.4,z,.15,.111,1.48,red,8)
 g.tube(x,y+1.78,z,.414,.423,.127,beam,8)
 g.mode=4;g.tube(x,y+1.91,z,.308,.32,.686,0xff6821,8,1,0,light)
 g.mode=0;g.tube(x,y+2.58,z,.63,.123,.36,slate,8);g.tube(x,y+2.96,z,.089,.009,.29,gold,6)
 for(let j=0;j<4;j++){
   const a=j*PI*.5+PI*.25
   g.tube(x+.314*cos(a),y+1.89,z+.314*sin(a),.035,.035,.732,beam,4)
 }
}
function gate(g:Geo,z:number,r:number){
 const h=ground(46,z),y=h+r*1.52
 for(const d of sides){
   const x=46+r*d
   g.mode=0;g.tube(x,h-.16,z,.646,.516,.79,stone,10);g.tube(x,h+.42,z,.446,.357,y-h,red,12)
   for(const v of [h+.67,h+1.1,y-1.6,y-.43])g.tube(x,v,z,.484,.485,.166,gold,12)
   g.mode=13;g.quad([x-.63,h+2.39,z+.425],[x+.63,h+2.39,z+.425],[x+.63,y-1.58,z+.425],[x-.63,y-1.58,z+.425],lacquer,red)
   g.mode=12;g.ball(x,h+3.8,z+.453,.414,.414,.036,gold,12,5)
 }
 g.mode=0;g.box(46,y-1.16,z,r*2.46,.38,.48,red)
 g.box(46,y-.73,z,1.41,2.12,.716,gold);g.box(46,y-.73,z,1.21,1.91,.764,slate)
 g.mode=4
 for(let j=0;j<4;j++)g.rod([45.64,y-.37*j,z+.4],[46.37,y-.2-.37*j,z+.4],.047,.015,light)
 g.mode=0
 for(let k=0;k<24;k++){
   const p=(i:number,t:number)=>vec(46+r*1.4*(i-12)/12,y+t+1.07*((i-12)/12)**4,z)
   for(const [u,w,c] of [[0,.362,red],[.395,.146,gold],[.584,.495,slate]])g.rod(p(k,u),p(k+1,u),w,w,c,6)
 }
}
function bowls(g:Geo){
 for(const [i,{x,z}] of shrines.entries()){
   const h=ground(x,z)
   g.mode=0;g.tube(x,h,z,.56,.47,.29,stone);g.tube(x,h+.29,z,.33,.257,.8,beam)
   g.mode=12;g.tube(x,h+1,z,.34,.795,.32,gold,12)
   g.mode=4;g.tube(x,h+1.32,z,.7,.69,.041,i<2?0xff7c31:0x61ffdd,12)
   if(i<2){
     g.mode=0;for(const d of sides)g.tube(x+.49*d,h+1,z,.083,.061,2.48,red,7)
     g.box(x,h+3.34,z,1.63,.193,.193,slate)
     g.mode=12;g.tube(x,h+2.12,z,.453,.251,.814,gold,12)
     g.tube(x,h+2.86,z,.244,.079,.451,light,8)
   }
 }
}
export function phoenixScene(s:Scene,mat:ShaderMaterial,low:boolean){
 const g=new Geo(84000)
 g.mode=21
 for(let x=22;x<70;x+=2)for(let z=-124;z< -80;z++){
   const at=(u:number,v:number)=>vec(u,ground(u,v),v)
   g.quad(at(x,z),at(x+2,z),at(x+2,z+1),at(x,z+1),stone)
 }
 for(let i=0;i<48;i++){
   const z=-68-.25*i,y=ground(46,z),h=ground(46,z-.25)
   g.mode=0;g.quad([43.52,y,z],[48.48,y,z],[48.48,h,z-.25],[43.52,h,z-.25],i%4?red:lacquer)
   for(const d of sides){
     const x=46+2.43*d
     g.rod([x,y+.98,z],[x,h+.98,z-.25],.09,.09,gold,5)
     if(i%4===0)g.tube(x,y-4,z,.152,.173,5.24,red,7)
   }
 }
 for(const [x,z,r] of pagodas)pagoda(g,x,ground(x,z),z,r,low)
 pagoda(g,46,ground(46,-124),-129,5,low,1.85)
 for(const [z,r] of gates)gate(g,z,r)
 for(const z of lamps)for(const d of sides)lantern(g,46+3.33*d,ground(46,z),z)
 bowls(g)
 maples.forEach(([x,z],i)=>broadleaf(g,x,ground(x,z)-.33,z,6.47+2.2*sin(4*i)**2,[0xd7391a,0xe7831e,0xc2180f,0xee7051][i%4],low))
 // Layered basalt needles and waterfalls below the balustrades.
 for(const d of sides){
   for(let j=0;j<15;j++){
     const z=-80-4.1*j,x=46+d*(29+9*sin(1.48*j)**2),y=8+19*cos(j*2.6)**2
     g.mode=0;g.tube(x,-21,z,5.84,2.48,y+21,0x214054,7,.98,j,0x738281)
     g.tube(x,y-.31,z,2.54,2.48,.61,0x4b4529,7)
     if(j%3===0)pagoda(g,x,y,z,2,true,.78)
     else if(j%3===1){
       g.mode=2
       for(let i=0;i<6;i++){
         const k=x-d*(2.44+.057*i)
         g.quad([k,-16,z+i*.21],[k,-16,z+.26+i*.21],[k,y,z+.25+i*.21],[k,y,z+.21*i],0x277591,0xc1fffd)
       }
     }
   }
   for(let j=0;j<44;j++){
     const z=-80-j,x=46+23.95*d,h=ground(x,z)
     g.mode=0;g.tube(x,h-19,z,.812,.77,19,stone,6)
     if(j%2===0)g.tube(x,h,z,.169,.158,1.09,red,6)
     g.rod([x,h+.89,z],[x,ground(x,z-1)+.89,z-1],.091,.091,red,5)
   }
 }
 g.mode=1;g.quad([-6,-5,-158],[98,-5,-158],[98,-5,-69],[-6,-5,-69],teal)
 const depth=bake(g,s,low?512:768,74,-57,110)
 const tiles=g.tiles('Феникс',s,mat,11,0).map(m=>({m,b:m.getBoundingInfo().boundingSphere}))
 g.mode=4
 for(let i=0;i<(low?140:422);i++){
   const x=46+22*sin(i*2.36),z=-102+21*cos(i*4.77),h=ground(x,z)+1.4+4.4*sin(i*.87)**2
   g.mode=22+i%4;g.tri([x-.097,h,z],[x+.086,h,z],[x,h+.113,z+.051],i%2?0xff6d21:0xffca41)
 }
 const leaves=g.make('Кленопад',s,mat)
 g.mode=4
 for(let j=0;j<6;j++){
   const t=j*PI/3
   g.rod([.467*cos(t),.1,.467*sin(t)],[0,-.7,0],.086,.024,0x83ffeb)
 }
 const pin=g.make('Перо храма',s,mat)
 let last=-1,ox=0,oz=0
 return (t:number,x:number,z:number,economy:boolean,tide?:{active:number,count:number,used:boolean})=>{
   const near=z< -62&&x>18&&x<74&&(z<= -74||abs(x-46)<7)
   if(near)mat.setTexture('clockDepth',depth)
   if(t>last||abs(x-ox)+abs(z-oz)>3){
     for(const {m,b:{center:c,radius:r}} of tiles){
       const visible=near&&(c.z< -124||((x-c.x)**2+(z-c.z)**2<(r+(economy||low?28:41))**2))
       if(visible!==m.isEnabled())m.setEnabled(visible)
     }
     if(leaves.isEnabled()!==near)leaves.setEnabled(near)
     last=t+.25;ox=x;oz=z
   }
   const q=near&&tide&&tide.active>=60&&tide.active<66&&pendingDevice({tide})
   if(pin.isEnabled()!==!!q)pin.setEnabled(!!q)
   if(q){pin.position.set(q.x,ground(q.x,q.z)+4.22+.24*sin(t*3),q.z);pin.rotation.y=1.86*t}
 }
}
