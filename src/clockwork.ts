import type {Scene} from '@babylonjs/core/scene'
import type {ShaderMaterial} from '@babylonjs/core/Materials/shaderMaterial'
import {Geo,bake,abs,cos,sin,PI,tau,vec,tone,blend,type P} from './geo'
import {ground,block} from './land'
import {devices,pendingDevice} from '../shared/tide.mjs'

const ink=0x171632,stone=0xc89981,brass=0xb45523,gold=0xffb644,light=0xffebad,
 copper=0xc34225,roof=0x123a4a,green=0x117d77,glow=0x69fcff,wine=0x771837
const stations=devices.filter(q=>q.quest>=42&&q.quest<48)
const gates=[[81,58,4.54],[97,63.4,6.53],[108,64,7.88]]
const beds=[[78,62],[82,69],[88,67],[94,55],[94,78],[102,73],[111,57],[113,72]]
export function clockBounds(){
 for(const {x,z} of stations)block(x,z,.6)
 for(const [x,z,r] of gates)for(const d of [-1,1])block(x,z+d*r,.86)
 for(const [x,z] of beds)block(x,z,.88)
}

// Wheel in the YZ plane. Moving parts have local coordinates and a common pivot.
export function cog(g:Geo,x:number,y:number,z:number,r:number,n=16,base=brass){
 const point=(i:number,b:number,h=0)=>vec(x+h*r,y+b*r*sin(i*tau/n),z+b*r*cos(i*tau/n))
 g.mode=12
 for(let i=0;i<n;i++){
   for(const h of [-.068,.068]){
     g.quad(point(i,.697,h),point(i+1,.697,h),point(i+1,.91,h),point(i,.91,h),base,gold)
     g.quad(point(i+.21,.906,h),point(i+.79,.906,h),point(i+.73,1.04,h),point(i+.27,1.04,h),gold,base)
   }
   for(const b of [.697,.91])g.quad(point(i,b,-.068),point(i,b,.068),point(i+1,b,.068),point(i+1,b,-.068),base)
   g.quad(point(i+.27,1.04,-.068),point(i+.27,1.04,.068),point(i+.73,1.04,.068),point(i+.73,1.04,-.068),gold)
   if(!(i%3))g.rod([x,y,z],point(i,.78),.12*r,.033*r,base,6)
 }
 g.rod([x-r*.14,y,z],[x+r*.14,y,z],r*.209,r*.209,gold,9)
 g.mode=0
}
function band(g:Geo,x:number,y:number,z:number,r:number,w:number,c:number,n=48){
 for(let j=0;j<n;j++){
   const at=(i:number,b:number)=>vec(x,y+b*sin(tau*i/n),z+b*cos(tau*i/n))
   g.quad(at(j,r),at(j+1,r),at(j+1,r+w),at(j,r+w),c)
 }
}
function lancet(g:Geo,x:number,y:number,z:number,w:number,h:number,c:number,dir=1){
 const pt=(t:number,d:number,f=0)=>vec(x+dir*d*w,y+h*t,z+(1-dir)*d*w+f)
 const a=pt(0,-1),b=pt(0,1),p=pt(.76,1),q=pt(.76,-1),u=pt(1,0)
 g.mode=4;g.quad(a,b,p,q,0xff842d,c);g.tri(p,q,u,c,c,light)
 g.mode=0
 for(const [v,t] of [[a,b],[b,p],[p,u],[u,q],[q,a],[pt(0,0),u],[pt(.51,-1),pt(.51,1)]]){
   g.rod(v,t,w*.076,w*.076,ink,4)
 }
}
function spire(g:Geo,x:number,z:number,r:number,y:number,h:number,detail:boolean){
 g.mode=0
 g.tube(x,y,z,r,r*.973,h,stone,8,1,PI/8,0x765161)
 for(const d of [.12,.61,.89,1]){
   const u=y+d*h
   g.tube(x,u,z,r*1.04,r*1.13,.176,ink,8,1,PI/8)
   g.mode=12;g.tube(x,u+.164,z,r*1.14,r*1.12,.102,gold,8,1,PI/8);g.mode=0
 }
 const top=y+h+.2
 g.tube(x,top,z,r*1.28,r*.83,1.2*r,roof,8,1,PI/8,green)
 g.tube(x,top+1.15*r,z,r*.927,.031,r*2.39,roof,8,1,PI/8,green)
 for(let j=0;j<8;j++){
   const a=tau*(j+.5)/8
   const pt=(rad:number,f:number)=>vec(x+cos(a)*r*rad,top+r*f,z+sin(a)*r*rad)
   g.rod(pt(1.283,0),pt(.83,1.19),.05,.036,brass,4)
   g.rod(pt(.927,1.15),pt(.028,3.54),.046,.009,gold,4)
   if(detail)g.rod(pt(1.014,-h/r),pt(1.024,.1),.124,.126,ink,6)
 }
 if(detail){
   for(const d of [-1,1]){
     lancet(g,x-r*.96,y+h*.632,z+d*.195*r,r*.126,h*.23,light,0)
     lancet(g,x,y+h*.631,z+d*r*.96,r*.174,h*.242,glow)
   }
 }
 g.mode=4;g.ball(x,top+3.5*r,z,.143*r,.223*r,.143*r,light,7,4);g.mode=0
 g.rod([x,top+3.56*r,z],[x,top+4.49*r,z],r*.063,0,gold,5)
}
function town(g:Geo,x:number,z:number,dir:number,h:number,n:number){
 const y=ground(x,z)-1,f=z+dir*2.23
 g.mode=0;g.box(x,y+h/2,z,5.45,h,4.38,n%2?stone:0x924d41)
 const top=y+h
 for(let i=0;i<3;i++){
   const v=y+1.37+i*h*.299
   g.box(x,v-.165,f,5.434,.226,.261,ink)
   for(let j=-1;j<2;j++)lancet(g,x+j*1.52,v,f,.414,h*.211,(i+j+n)%3?light:0x82e2de)
 }
 for(const d of [-1,1])g.box(x+d*2.55,y+h/2,f,.284,h,.341,brass)
 for(const d of [-1,1]){
   g.quad([x-3,top,z+2.66*d],[x+3,top,z+2.66*d],[x+2.63,top+3,z],[x-2.63,top+3,z],roof,green)
   g.tri([x+2.65*d,top,z-2.57],[x+2.65*d,top,z+2.57],[x+2.65*d,top+3,z],ink,ink,copper)
   g.rod([x-3,top,z+2.66*d],[x+3,top,z+2.66*d],.099,.099,gold,6)
 }
 g.box(x,top+2.99,z,5.63,.213,.25,gold)
 g.box(x+1.63,top+2.7,z+.5,.813,3,.814,ink)
}
function gateway(g:Geo,x:number,z:number,r:number){
 const y=ground(x,z)
 for(const d of [-1,1]){
   const h=r*.57+2.49,v=z+d*r
   g.tube(x,y-.1,v,.79,.63,h+.16,roof,9)
   for(const f of [0,.16,.82,1]){
     g.mode=12;g.tube(x,y+f*h,v,.893,.84,.21,gold,10)
     g.mode=0;g.tube(x,y+f*h+.21,v,.82,.777,.26,brass,10)
   }
   for(let j=0;j<10;j++){
     const a=j*tau/10
     const at=(u:number)=>vec(x+.732*cos(a),y+u*h,v+.73*sin(a))
     g.rod(at(.16),at(.91),.067,.056,stone,5)
   }
   const arc=(i:number,w:number,a=0)=>vec(x+a,y+h+(r+w)*sin(PI*i/32),z+d*(r+w)*cos(PI*i/32))
   for(let i=0;i<16;i++){
     g.mode=0
     for(const a of [-.354,.354])g.quad(arc(i,-.27,a),arc(i+.992,-.27,a),arc(i+.992,.74,a),arc(i,.74,a),i%2?roof:ink,stone)
     g.quad(arc(i,-.27,-.354),arc(i,-.27,.354),arc(i+1,-.27,.354),arc(i+1,-.27,-.354),brass)
     g.mode=12;g.rod(arc(i,-.17,-.41),arc(i+1,-.17,-.41),.072,.072,gold,6)
     g.mode=4;g.rod(arc(i,.29,-.4),arc(i+1,.29,-.4),.05,.05,light,5)
     if(!(i%3)){
       g.mode=12;g.rod(arc(i,.681),arc(i,1.716),.142,0,gold,6)
       g.mode=4;g.ball(...arc(i,.04,-.42),.134,.134,.134,glow,6,3)
     }
   }
   g.mode=0
   for(const j of [0,1]){
     const at=(t:number,w:number)=>vec(x-.59+.197*sin(6*t+j),y+h-2.3*t-.58*t*w,z+d*(r-.59-.83*j-.797*w))
     for(let i=0;i<8;i++){
       g.quad(at(i/8,0),at((i+1)/8,0),at((i+1)/8,1),at(i/8,1),j?roof:wine)
       g.rod(at(i/8,0),at((i+1)/8,0),.032,.032,gold,4)
     }
     g.rod(at(.55,.48),at(.69,.48),.17,.003,light,5)
   }
 }
}
function lamp(g:Geo,x:number,z:number,low:boolean){
 const y=ground(x,z)
 g.mode=0;g.tube(x,y,z,1.03,1.14,.596,roof,10)
 g.mode=12;g.tube(x,y+.561,z,1.14,1.16,.101,gold,10)
 g.tube(x,y+.61,z,.197,.082,3.3,ink,8)
 for(const d of [-1,1]){
   const at=(i:number)=>vec(x,y+3.74+.621*sin(i*PI/12),z+d*(.631-.594*cos(i*PI/12)))
   for(let i=0;i<12;i++)g.rod(at(i),at(i+1),.058,.056,gold,5)
   const v=z+1.21*d
   g.tube(x,y+2.63,v,.477,0,.794,roof,8)
   g.mode=4;g.ball(x,y+2.59,v,.336,.51,.334,0xff7621,9,5,0,light)
   g.mode=12;g.tube(x,y+2.11,v,.134,.36,.15,gold,8)
 }
 g.mode=0
 for(let i=0;i<(low?24:49);i++){
   const a=i*2.4,b=.981*(.53+.47*sin(i*2.13)),u=x+cos(a)*b,v=z+sin(a)*b,h=y+.892+.18*cos(i*6.37)
   g.rod([u,y+.62,v],[u,h,v],.042,.016,green,4)
   for(let j=0;j<5;j++){
     const pt=(f:number,r:number)=>vec(u+.141*r*cos(a+f),h+.102*r,v+.141*r*sin(a+f))
     g.tri([u,h,v],pt(j*tau/5,1),pt(j*tau/5+.657,.925),gold,i%2?light:0xff2545,i%2?0xffd5cd:0xbd1127)
   }
 }
}
export function clockScene(s:Scene,mat:ShaderMaterial,low:boolean){
 const g=new Geo(81000)
 g.mode=21
 for(let z=48;z<85;z++)for(let x=76;x<124;x++){
   if(z>=82&&x>=103&&x<107)continue
   const p=(a:number,b:number)=>vec(a,ground(a,b)+.016,b)
   g.quad(p(x,z),p(x+1,z),p(x+1,z+1),p(x,z+1),stone)
 }
 g.mode=0
 for(let j=0;j<36;j++){
   const x=64+j/3,u=x+1/3,y=ground(x,58),h=ground(u,58)
   g.quad([x,y+.03,55.55],[u,h+.03,55.55],[u,h+.03,60.45],[x,y+.03,60.45],j%4?brass:ink)
   for(const d of [-1,1]){
     const v=58+d*2.43
     g.rod([x,y+.87,v],[u,h+.87,v],.068,.068,gold,5)
     if(!(j%4))g.tube(x,y-8,v,.386,.092,9.26,roof,7)
   }
 }
 for(const [x,z,r] of gates)gateway(g,x,z,r)
 for(const [x,z] of beds)lamp(g,x,z,low)
 for(const d of [-1,1]){
   for(let j=0;j<9;j++){
     const x=76+5.545*j,z=66+d*20
     if(d>0&&(j===5||j===6))continue
     town(g,x,z,-d,8+2.38*sin(j*4+d),j)
     if(!low||j%2)spire(g,x,z+d*5,2.117,9,14+4.24*sin(j*3.2+d),false)
   }
   for(let j=0;j<4;j++)spire(g,124,64+d*(7.21+j*4.313),1.94,12,16+6.46*cos(2.331*j),true)
 }
 // The gilded dial is visible from the first avenue. Its hands keep moving
 // even during combat. The main wheel sits above the Archon's silhouette.
 const center=vec(122.43,28.17,64)
 g.box(126,21,64,5.321,20,13.55,ink)
 spire(g,126,64,5.65,28,5.5,true)
 g.mode=12;g.rod(center,[124,28.17,64],6.97,7.05,roof,48)
 for(const [r,w,c] of [[6.51,.293,gold],[5.117,.179,light],[4.3,.069,gold],[3.93,.041,glow],[2.46,.112,brass]]){
   g.mode=c===glow?4:12;band(g,122.36,28.17,64,r,w,c,60)
 }
 for(let j=0;j<60;j++){
   const pt=(r:number,a=j)=>vec(122.29,28.17+r*cos(a*tau/60),64+r*sin(a*tau/60))
   g.mode=4;g.rod(pt(j%5?5.897:5.25),pt(6.34),j%5?.038:.098,.043,light,5)
   if(j%5===0){
     g.rod(pt(4.79),pt(4.01),.132,.003,glow,6)
     g.mode=12;g.rod(pt(2.36),pt(4.198,j+2),.054,.031,gold,5)
     g.rod(pt(2.36),pt(4.198,j-2),.054,.031,gold,5)
   }
 }
 for(const {x,z} of stations){
   const y=ground(x,z)
   g.mode=0;g.tube(x,y,z,.581,.389,1.713,ink,9)
   g.mode=12;g.tube(x,y+1.21,z,.452,.493,.244,gold,9)
   g.mode=4;g.ball(x,y+2.03,z,.431,.461,.431,glow,8,5)
 }
 const depth=bake(g,s,low?512:768,74,-109,-73)
 const tiles=g.tiles('Город часов',s,mat,11,0)
 const hands=[5.62,3.59].map((r,i)=>{
   g.mode=12;g.rod([0,-1.426,0],[0,r,0],.142,.032,gold,7)
   for(const d of [-1,1]){
     g.mode=4;g.tri([0,r,0],[0,.682*r,d*.316],[0,1.658,0],light,i?glow:gold,light)
   }
   const m=g.make('Стрелка',s,mat)
   m.position.set(121.99-.14*i,center[1],64);return m
 })
 const pivots=[[121.88,28.17,64,2.23],[121.75,20.78,57.43,3.78],[121.75,20.78,70.54,3.78],...gates.map(([x,z,r])=>[x-.681,ground(x,z)+1.57*r+2.63,z,1.38]),...stations.map(({x,z})=>[x,ground(x,z)+2.05,z,.925])]
 cog(g,0,0,0,1,24)
 const proto=g.make('Шестерёнка',s,mat)
 const wheels=pivots.map(([x,y,z,r],i)=>{
   const m=i?proto.clone('Колесо '+i,null,true):proto
   m.position.set(x,y,z);m.scaling.setAll(r);return m
 })
 g.mode=4
 for(let i=0;i<(low?251:637);i++){
   const x=78+41*(.5+.5*cos(i*2.97)),z=66+15.5*sin(i*4.88),y=ground(x,z)+3.327+3.15*cos(i*2.42)
   g.mode=22+i%4;g.tri([x,y,z],[x+.036,y+.059,z],[x-.027,y+.088,z+.069],i%3?gold:light)
 }
 const dust=g.make('Искры печей',s,mat)
 g.mode=4
 for(let j=0;j<6;j++)g.rod([cos(j*tau/6)*.298,0,sin(j*tau/6)*.298],[0,.913,0],.096,0,glow,5)
 const pin=g.make('Ключ времени',s,mat)
 let last=-1,ox=0,oz=0
 return (t:number,x:number,z:number,economy:boolean,tide?:{active:number,count:number,used:boolean})=>{
   const near=z>45&&z<97&&x>55
   if(near&&z<=85)mat.setTexture('clockDepth',depth)
   if(t>=last||abs(ox-x)+abs(oz-z)>4){
     for(const m of tiles){
       const {center:b,radius}=m.getBoundingInfo().boundingSphere
       const show=near&&(b.x>119||(x-b.x)**2+(z-b.z)**2<(radius+(economy?25:38))**2)
       if(m.isEnabled()!==show)m.setEnabled(show)
     }
     for(const m of [...hands,...wheels,dust]){
       const show=near&&(m===dust||m.position.x>120||(x-m.position.x)**2+(z-m.position.z)**2<1050)
       if(m.isEnabled()!==show)m.setEnabled(show)
     }
     last=t+.218;ox=x;oz=z
   }
   const q=near&&tide&&tide.active>=42&&tide.active<48&&pendingDevice({tide})
   if(pin.isEnabled()!==!!q)pin.setEnabled(!!q)
   if(q){pin.position.set(q.x,ground(q.x,q.z)+3.336+.17*sin(t*3),q.z);pin.rotation.y=t*1.69}
   if(!near)return
   hands[0].rotation.x=-t*.314;hands[1].rotation.x=-t*.02618+2.148
   for(let i=0;i<wheels.length;i++)if(wheels[i].isEnabled())wheels[i].rotation.x=(i%2?1:-1)*t*(i<3?.22+i*.056:.54+.12*i)
 }
}
