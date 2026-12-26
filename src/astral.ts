import {Geo,PI,tau,cos,sin,vec,tone,r,pick,type P} from './geo'
import {block,ground} from './land'
import {devices,pendingDevice} from '../shared/tide.mjs'
import type {Scene} from '@babylonjs/core/scene'
import type {ShaderMaterial} from '@babylonjs/core/Materials/shaderMaterial'

const indigo=0x141736,stone=0x41456c,brass=0xc08757,gold=0xffdb94,blue=0x5df4ff,rose=0xff92cc,lavender=0xc79dff
const stars=devices.filter(q=>q.quest>=6&&q.quest<12)
const trees=[[56,38,7],[64,39,9],[63,33,7],[55.6,26,8],[66,21,6],[56,13,9],[73,13,8],[71,33,5],[74,39,7],[95,13,7],[81,40,6]]
const columns=[[75,18],[75,26],[77,39],[95,39],[96,20],[81,26],[91,32],[79,33],[85,12],[93,18],[82,17],[95,31]]
export function astralBounds(){
 for(const [x,z] of [...trees,...columns])block(x,z,.83)
 for(const d of stars)block(d.x,d.z,.58)
}
function spire(g:Geo,x:number,z:number,y:number,h:number,w:number){
 g.mode=0;g.tube(x,y,z,.77*w,.51*w,h,indigo,10,1,0,stone)
 for(let i=0;i<5;i++){
   const a=tau*i/5
   g.rod([x+.69*w*cos(a),y,z+.69*w*sin(a)],[x+.46*w*cos(a),y+h,z+.46*w*sin(a)],.064*w,.042*w,brass,4)
 }
 g.mode=12
 for(const u of [0,.054,.83,.97])g.tube(x,y+u*h,z,(.95-.22*u)*w,(.91-.22*u)*w,.18*w,brass,10,1,0,gold)
 g.mode=4;g.tube(x,y+h*.89,z,.562*w,.595*w,.24*w,blue,10)
 g.mode=12;g.tube(x,y+h,z,w*.82,0,h*.53,0x243b59,10,1,0,gold)
 g.mode=4;g.ball(x,y+1.51*h,z,.092*w,.25*w,.092*w,gold,6,3)
 g.mode=0
}
function arch(g:Geo,x:number,z:number,y:number,radius:number,side=false){
 for(const d of [-1,1]){
   const at=(u:number,h:number,w=0)=>vec(x+(side?0:1)*d*(radius*(1-u*u)+w),y+radius*(2*u-u*u*.73),z+(side?1:0)*d*(radius*(1-u*u)+w))
   for(let j=0;j<12;j++){
     const a=j/12,b=a+1/12
     g.rod(at(a,0),at(b,0),.355,.35,stone,6)
     g.mode=12;g.rod(at(a,0,-.34),at(b,0,-.34),.079,.078,gold,5)
     g.mode=4;g.rod(at(a,0,-.45),at(b,0,-.45),.026,.028,lavender,3);g.mode=0
     if(j%3===2){
       const [px,py,pz]=at(b,0,-.49)
       g.rod([px,py,pz],[px,py-.69,pz],.024,.02,brass,4)
       g.mode=4;g.ball(px,py-.74,pz,.093,.231,.093,gold,6,3);g.mode=0
     }
   }
 }
}
function tree(g:Geo,x:number,z:number,h:number){
 const y=ground(x,z)
 g.rod([x,y-.16,z],[x+.2,y+h*.62,z],h*.078,h*.028,0x221b36,8)
 for(let i=0;i<8;i++){
   const a=i*2.39,b=h*(.18+.08*sin(i)),v=y+h*(.97-.057*i)
   const tip=vec(x+b*cos(a),v,z+b*sin(a)),node=vec(x+b*.54*cos(a),v-h*.12,z+b*.42*sin(a))
   g.rod([x+.09,v-h*.365,z],node,h*.03,h*.019,0x482f48,5);g.rod(node,tip,h*.02,.028,brass,5)
   g.mode=11
   const c=pick([0x6a489a,0x9f4ab5,0xca639c,0x628ac6])
   g.ball(...tip,h*.182,h*.13,h*.175,tone(c,.4),7,4,.21,c)
   for(let j=0;j<14;j++){
     const xx=tip[0]+r(-.146,.146)*h,zz=tip[2]+r(-.146,.146)*h,vv=v+r(-.06,.08)*h
     const end=vv-r(.06,.32)*h
     g.tri([xx-.174,vv,zz],[xx+.17,vv+.05,zz],[xx+.054,end,zz+.19],c,lavender,rose)
     if(j%4===0){
       g.mode=4;g.tri([xx-.041,end,zz],[xx+.041,end,zz],[xx,end-.16,zz],blue);g.mode=11
     }
   }
   g.mode=0
 }
}
function seal(g:Geo,x:number,y:number,z:number,R:number){
 const at=(a:number,l:number)=>vec(x+cos(a)*l,y,z+sin(a)*l)
 for(const scale of [.52,.62,.94,1]){
   for(let j=0;j<72;j++){
     const a=tau*j/72,b=a+tau/72,L=R*scale
     g.mode=scale===.94?4:12
     g.quad(at(a,L),at(b,L),at(b,L+.069),at(a,L+.069),scale===.94?lavender:gold)
     if(j%3===0)g.tri(at(a-.063,L),at(a+.063,L),at(a,L+(scale===.62?.63:-.27)),brass,gold,blue)
   }
 }
 g.mode=0
}
export function zodiac(g:Geo,R:number,c:number){
 const p=(a:number,r:number)=>vec(cos(a)*r,sin(a)*r,0)
 for(let j=0;j<72;j++){
   const a=tau*j/72,b=a+tau/72
   g.mode=12;g.quad(p(a,R),p(a,R*.949),p(b,R*.949),p(b,R),brass,gold)
   g.mode=4;g.quad(p(a,R*.91),p(a,R*.896),p(b,R*.896),p(b,R*.91),c)
   if(!(j%6)){
     g.tri(p(a-.084,R),p(a+.084,R),p(a,R*1.17),gold,brass,c)
     g.tri(p(a-.043,R*.92),p(a+.043,R*.92),p(a,R*.76),gold,gold,c)
   }
 }
 g.mode=0
}
export function astralScene(s:Scene,mat:ShaderMaterial){
 const g=new Geo(44000)
 g.mode=20
 for(let x=52;x<97;x+=.5){
   const z=x<55?29.7:10,v=x<55?34.3:42
   const a=ground(x,z)+.035,b=ground(x+.5,z)+.035
   g.quad([x,a,z],[x,a,v],[x+.5,b,v],[x+.5,b,z],x<75?0x353c61:0x502e51)
 }
 g.mode=0
 for(const [x,z,h] of trees)tree(g,x,z,h)
 for(const [x,z] of columns)spire(g,x,z,ground(x,z),5+.9*sin(z),.96)
 for(const d of [-1,1]){
   g.box(53.5,5.27,32+d*2.21,3,.23,.15,brass)
   for(let i=0;i<6;i++)spire(g,86+d*(4.9+i*2.8),43+i%2,0,16+4*cos(i*2),1.83)
   if(d===1)for(let i=0;i<5;i++)if(i!==1)spire(g,98,10+6*i,0,19+3*cos(i*2),1.7)
   for(const z of [10.6,41.5]){
     g.box(64,5.26,z,19,.35,.32,brass);g.box(87,7.77,z,21,.35,.32,brass)
   }
 }
 arch(g,75,22,10.5,4,true);arch(g,86,42.7,15.9,4.9)
 arch(g,86,42.5,14.4,4.6)
 for(let i=0;i<5;i++)arch(g,98,13+i*6,18,3,true)
 for(let j=0;j<22;j++){
   const x=54+j*2
   spire(g,x,49+cos(j),-3,13+sin(j*3)*6,2.1)
 }
 for(const [x,z,R] of [[86,35,6.27],[66,35,4.84],[63,22,4.72],[84,22,3.8]])seal(g,x,ground(x,z)+.055,z,R)
 for(let j=0;j<620;j++){
   const x=r(55,73),z=r(11,41)
   if(Math.abs(z-22)<1.9||Math.abs(x-63)<1.48||z>31&&z<34)continue
   const y=ground(x,z)+.03,c=pick([lavender,rose,blue])
   g.mode=3
   for(let i=0;i<5;i++)g.tri([x-.049,y,z],[x+.058,y,z],[x+r(-.32,.32),y+r(.097,.36),z+r(-.3,.3)],indigo,0x208791,c)
   if(j%3===0){g.mode=4;g.ball(x,y+.21,z,.065,.09,.062,c,4,2)}
 }
 for(const d of stars){
   const y=ground(d.x,d.z)
   g.mode=12
   for(let j=0;j<3;j++)g.tube(d.x,y+j*.19,d.z,.64-.125*j,.59-.11*j,.19,stone,8,1,0,gold)
   g.tube(d.x,y+.56,d.z,.29,.12,.95,indigo,8,1,0,lavender)
   g.mode=4;g.ball(d.x,y+1.63,d.z,.143,.32,.143,blue,6,4)
 }
 g.mode=0
 const chunks=g.tiles('Предел',s,mat,12,0)
 const halos=[6.23,4.84,3.45].map((radius,i)=>{
   zodiac(g,radius,i%2?rose:blue)
   const m=g.make('Астролябия',s,mat);m.position.set(86,15.2,42-i*.32);return m
 })
 g.mode=4
 for(let j=0;j<460;j++){
   const x=r(55,96),z=r(11,41),y=ground(x,z)+r(.78,9),w=r(.019,.061)
   g.tri([x-w,y,z],[x+w,y,z],[x,y+2*w,z],pick([blue,rose,gold]))
 }
 const motes=g.make('Звёздная пыль',s,mat)
 zodiac(g,.74,gold)
 const guide=g.make('Звёздный обелиск',s,mat)
 let last=-1,ox=0,oz=0
 return (t:number,x:number,z:number,low:boolean,tide?:{active:number,count:number,used:boolean})=>{
   const near=x>32&&x<105&&z>0&&z<60
   if(t>last||Math.abs(x-ox)+Math.abs(z-oz)>4){
     for(const m of chunks){
       const {center:b,radius}=m.getBoundingInfo().boundingSphere
       const visible=near&&(x-b.x)**2+(z-b.z)**2<(radius+(low?19:31))**2
       if(visible!==m.isEnabled())m.setEnabled(visible)
     }
     last=t+.25;ox=x;oz=z
   }
   for(const [i,m] of halos.entries()){
     const visible=near&&x>51
     if(m.isEnabled()!==visible)m.setEnabled(visible)
     if(visible){m.rotation.z=t*(i%2?.13:-.09);m.rotation.y=.27*sin(t*.4+i)}
   }
   if(motes.isEnabled()!==near)motes.setEnabled(near)
   if(near)motes.position.set(.4*cos(t),.67*sin(t*.72),.41*cos(.8*t))
   const d=near&&tide&&tide.active>=6&&tide.active<12&&pendingDevice({tide})
   if(guide.isEnabled()!==!!d)guide.setEnabled(!!d)
   if(d){guide.position.set(d.x,ground(d.x,d.z)+1.62,d.z);guide.rotation.y=t;guide.rotation.z=t*.4}
 }
}
