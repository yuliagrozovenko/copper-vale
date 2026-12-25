import {prismBounds,prismScene} from './prism'
import {valBounds,valScene} from './valgard'
import {clockBounds,clockScene} from './clockwork'
import {abyssScene,abyssBounds} from './abyss'
import {tempestScene,tempestBounds} from './tempest'
import {groveBounds,groveScene} from './grove'
import {snowBounds,snowScene} from './snow'
import {oasisBounds,oasisScene} from './oasis'
import {astralBounds,astralScene} from './astral'
import {coastBounds,tideScene} from './coast'
import {dawnScenery,animateDawn} from './gardens'
import {temple} from './moon'
import {expanse} from './expanse'
import {Scene} from '@babylonjs/core/scene'
import {BoundingInfo} from '@babylonjs/core/Culling/boundingInfo'
import {Vector3} from '@babylonjs/core/Maths/math.vector'
import {Geo,bake,clamp,smooth,blend,tone,pick,sin,cos,r,max,min,abs,exp,hypot,PI,tau,vec,type P} from './geo'
import {earth,left,right,path,block,crystals} from './land'
import {buildings} from './architecture'
import {painter} from './paint'
const rock=0x8e8380
function terrain(g:Geo,low:boolean){
 g.mode=8
 function point(i:number,j:number){
  const x=(i+r(-.32,.32))*.57,z=(j+r(-.32,.32))*.57,y=earth(x,z)
  const bank=max(left(x)-z,z-right(x))
  const f=.5+.24*sin(x*.82+sin(z))+.21*sin(.53*z+.7*x)+.1*cos(2.2*z-1.6*x)
  let grass=blend(0x5d9748,0xb0c947,f)
  if(abs(x)>23&&z< -6){
   grass=x<0?blend(0x293d32,0x56704c,f):blend(0x99917d,0x79766c,f)
   if(x< -53)grass=0x3c3942
 }
  let d=abs(x-path(z))+.18*sin(2*z)-.22*sin(1.7*x)
  if(z<-8)d=min(d,abs(z+19+2.35*sin(x*.4)*smooth(26,12,abs(x)))+.5)
  if(z>10)d=min(d,abs(z-15-.67*sin(x*.6))+.92)
  let col=blend(grass,blend(0xc18951,0xffdb94,.28+f*.42),max(1-smooth(1.32,2.38,d),1-smooth(.5,1.8,bank)))
  if(x>29&&z>10){
    const road=min(abs(x-42),abs(z-15.5)+.46,abs(z-21)+.36)
    col=blend(blend(0x356757,0xa3b66b,f),0xe2bf98,1-smooth(1.45,2.4,road))
    if(z>24)col=blend(col,0x514967,smooth(24,28,z))
  }
  if(y<.1)col=0xb3a47e
  if(x< -54)col=0x464451
  return {p:vec(x,y,z),c:tone(col,r(.964,1.035))}
 }
 let prev:ReturnType<typeof point>[]=[]
 for(let i=-146;i<=107;i+=i<-48||i>48?2:1){
  // The riverbanks and central road retain the full grid on mobile.
  // Skip whole rows or columns elsewhere, preserving the random sequence
  // so all quality settings generate exactly the same tree collisions.
  const skip=low&&abs(i)>12&&abs(i)<=48&&i%2!==0
  const cur=[]
  for(let j=-69;j<=77;j++){
    if(skip||i< -54&&j>13||low&&abs(j)>24&&j%2!==0&&j!==-69&&j!==77){
      r();r();r()
      continue
    }
    const a=point(i,j),idx=cur.length
    if(idx>0&&idx<prev.length&&!(i< -52&&j>13)){
      const b=prev[idx],c=prev[idx-1],d=cur[idx-1]
      g.tri(c.p,b.p,a.p,c.c,b.c,a.c);g.tri(a.p,d.p,c.p,a.c,d.c,c.c)
    }
    cur.push(a)
  }
  if(!skip)prev=cur
 }
 g.mode=0
 for(let j=0;j<620;j++){
   let z=r(-32,27),x=path(z)+pick([-1,1])*r(.06,1.93)
   if(z>-6.7&&z<12.5)continue
   let rad=r(.034,.191)
   g.ball(x,earth(x,z)+.006,z,rad,.018+rad*.09,rad*r(.43,1.14),pick([0xc49366,0xe2b685,0xf2cf93,0xbd845a]),5,2,.19)
 }
}
function cliffs(g:Geo){
 function boulder(x:number,z:number,y:number,w:number,h:number,c:number,n=7){
   g.ball(x,y,z,w,h,w*.81,c,n,4,.19,tone(c,1.24))
 }
 for(let a=0;a<tau;a+=.115){
  let radius=r(61,95),x=sin(a)*radius*(sin(a)<0?2.46:1.94),z=cos(a)*radius
  if(x>12&&x<82&&z>41)continue
  if(z< -36&&abs(x)<55)z-=62
  if(x>0&&x<119&&z< -18&&z> -116)z=-116
  if(x>66&&z>0)x+=32
  if(x< -18&&z>10)z+=43
  // Keep the entire footprint of distant cliffs beyond the northern lake.
  if(x> -110&&x<15&&z>39)z=Math.max(z,129+7*cos(a*7))
  let h=r(14,32)+(abs(sin(a*3.1))*10),w=r(16,26)
  if(cos(a)>.92)h*=.66
  if(cos(a)>.79&&abs(sin(a))>.32)h+=7
  let col=pick([0x426ab0,0x467cb0,0x465984,0x646e94])
  let bottom=g.ring(x,-6,z,w*1.6,w*1.45,12,.2,.26)
  let ledge=g.ring(x,h*.58,z,w*.51,w*.47,12,.05,.38)
  let peak=g.ring(x+r(-6,6),h,z,w*.056,w*.045,12,0,.4)
  for(let p of ledge)p[1]+=r(-3,4)
  for(let p of peak)p[1]+=r(-1,1)
  g.join(bottom,ledge,col,tone(col,1.18),.15)
  g.join(ledge,peak,tone(col,1.07),0xeeeeff,.22)
  if(h>26)for(let i=0;i<12;i++){
    let j=(i+1)%12,k=r(.54,.91),a=ledge[i],b=peak[i]
    g.tri(peak[j],b,[a[0]*(1-k)+b[0]*k,a[1]*(1-k)+b[1]*k,a[2]*(1-k)+b[2]*k],0xd2e9fa)
  }
 }
 for(let a=0;a<tau;a+=.039){
   let x=sin(a)*34,z=cos(a)*39
   if(z>18&&x<15||x>23&&z> -8||x< -21&&z>6)continue
   if(z< -2&&z> -35)x=x<0?-91+sin(a*14)*3:113+sin(a*14)*3
   if(z<=-35)z-=64
   let h=r(5,14)
   for(let j=0;j<3;j++)boulder(x+r(-3,3),z+r(-3,3),h*j/3,r(3.2,6),h*.61,0x686780)
 }
 // Stepped outcrop above the falls.
 for(let i=0;i<8;i++){
   let x=13.12+i*.82, y=8+sin(x*.6)*.66
   g.tube(x,-1,11.06,.96,.93,y+1.12,0x776b6b,7,1.51,.19)
   g.tube(x,y,11.06,1.03,1,.28,0x65943d,7,1.55,.19)
   block(x,11.12,1.12,1.68)
 }
 
 for(let i=0;i<35;i++){
    const x=r(13.6,29),z=r(12.8,18),h=(z-10)*.9+5+sin(x)
    let w=r(1.8,3.8)
    g.tube(x,-1,z,w*1.13,w*.87,h,tone(rock,r(.73,1.03)),7,.9,i)
    g.tube(x,h-1,z,w*.93,w*.9,.4,0x708e42,7,.9,i)
    if(z<16.6)block(x,z,w*.87)
 }
 for(let j=0;j<150;j++){
   let x=r(-32,32),z=pick([left(x),right(x)])+r(-.6,.6)
   if(abs(x)<3.15||x>28)continue
   let w=r(.22,1.34)
   boulder(x,z,-.18,w,w*r(.58,1.29),tone(rock,r(.85,1.25)),6)
 }
 for(let j=0;j<108;j++){
   let x=r(-31,31),z=r(-30,29),w=r(.24,1.67)
   if(x< -17&&z>10||x>28&&z>10||abs(x)<4.4||abs(z-15)<3||abs(z+19)<4||abs(z)<8||crystals.some(([a,b])=>hypot(a-x,b-z)<w+2))continue
   boulder(x,z,earth(x,z)-.13,w,w*r(.63,1.15),tone(rock,r(.78,1.06)),6)
   if(w>.53)block(x,z,w*1.08)
 }
}
function woods(g:Geo){
 function pine(x:number,z:number,h:number,bg=false){
   if(abs(x-7)<3.3&&z< -28)return
   let y=earth(x,z)-.44
   if(abs(z+19)<2.86&&abs(x)>18||x< -16&&abs(z-17)<3)return
   if(!bg)block(x,z,h*.045+.28)
   g.tube(x,y,z,h*.04,h*.016,h*.8,0x794435,5)
   let c=pick([0x1d6050,0x236859,0x2a7660,0x205d4b,0x336d54])
   for(let j=0;j<4;j++){
    const t=j/4,w=h*(.239-.158*t)
    let a=g.ring(x,y+h*(.25+t*.68),z,w,w,7,j,.17)
    for(let p of a)p[1]+=r(-.055,.031)*h
    let b=g.ring(x,y+h*(.6+t*.61),z,w*.06,w*.06,7,j)
    g.join(a,b,tone(c,.57+j*.117),tone(c,1.45),.09)
   }
 }
 function maple(x:number,z:number,h:number,choice:number){
   const palette=[[0x552f26,0x99512a,0xe29d3c],[0x584529,0x99712e,0xd3a44b],[0x2f7150,0x83a635,0xbed64d],[0xab4356,0xf57d6a,0xffbf89]][choice]
   const y=earth(x,z)-.39
   g.rod([x,y,z],[x+.25,y+h*.7,z],h*.057,h*.022,0x59322b,8)
   block(x,z,.38+h*.047)
   g.mode=11
   for(let i=0;i<7;i++){
     let a=tau*i/7,bx=x+h*.253*sin(a),bz=z+h*.253*cos(a),by=y+h*r(.56,.82)
     let bend=vec(x+(bx-x)*.66,by-h*.19,z+(bz-z)*.64)
     g.rod([x+.12,y+h*r(.22,.45),z],bend,.16,.098,0x653630)
     g.rod(bend,[bx,by,bz],.098,.042,0x553435)
     for(let k=0;k<2;k++){
       let w=h*r(.142,.239)
       g.ball(bx+r(-.62,.62),by+k*.46,bz+r(-.53,.53),w,w*.7,w*.93,palette[0],7,4,.22,palette[k+1])
     }
   }
   for(let i=0;i<6;i++)g.ball(x+r(-1.25,1.25),y+h*r(.82,.98),z+r(-1.25,1.25),h*.238,h*.161,h*.203,palette[1],7,4,.24,palette[2])
   for(let i=0;i<310;i++){
     let a=r(0,tau),w=r(.32,.43)*h
     let xx=x+sin(a)*w,zz=z+cos(a)*w,yy=y+h*r(.62,.85)
     g.tri([xx,yy,zz],[xx+.26,yy-.07,zz+.14],[xx+.25,yy-.25,zz+.1],pick(palette))
   }
   g.mode=0
 }
 for(let i=0;i<146;i++){
   let a=tau*i/146,d=r(26,38),x=sin(a)*d,z=cos(a)*d
   if(z>15&&abs(x)<14||abs(z-3)<7||abs(x)>23&&z< -6)continue
   if(x>28&&z>10||x< -19&&z>8)continue
   pine(x,z,r(4.5,11),d>29)
 }
 for(let [x,z,h,c] of [[-6.1,-9.6,8.5,0],[7.06,-8.6,8.5,1],[9.8,-13.6,7.6,0],[-8,-17.5,7.3,1],[5.3,-22,6.6,3],[-13,-24,8,2],[-16.9,-14.5,6.3,0],[-7,12.5,6.5,1],[6.3,16.9,7.8,0],[-12.5,22,6.4,0],[15,26,8.3,1],[20,-14,9,1],[-19,11,8,0]])maple(x,z,h,c)
 for(let [x,z] of [[-7.6,-11.8],[7.32,-5.7],[-10,-7.7],[13,-7.7],[-12,-12],[-20,12],[12,11],[10.5,12],[-12,14],[-20,-16],[18,-12],[-15,-24],[13,-19],[-6,-26],[-11,25],[8,24],[-6,21]])pine(x,z,r(4.8,8.7))
}
function meadow(g:Geo,low:boolean){
 g.mode=3
 for(let i=0;i<(low?6700:11800);i++){
   let x=r(-24,24),z=r(-28,26)
   if(i<2200){x=r(-7,7);z=r(-21,-6)}
   if(x< -17&&z>13||abs(x-path(z))<r(1.55,2.5)||z<right(x)+1.2&&z>left(x)-1.2||z<-8&&abs(z+19+2.35*sin(x*.4))<1.1||abs(z-15-.67*sin(x*.6))<1.07)continue
   let y=earth(x,z)-.076
   let c=pick([0xa3bc3c,0x99c448,0x609e3b,0xc0c535,0x9db53d])
   let h=r(.153,.465)
   for(let j=-1;j<2;j++){
    let xx=x+j*.089,zz=z+.043*j
    g.tri([xx-.065,y,zz-.034],[xx+.071,y,zz+.035],[xx+j*.125,y+h*r(.7,1.03),zz+.06],0x447631,0x628731,c)
   }
   if(sin(x*1.8+z*.8)+cos(z*2.7-x*1.26)>.87&&r()<.65){
     let f=pick([0xffdb30,0xfffee4,0xff7048,0xc896ff,0xffffff])
     let a=vec(x,y,z),b=vec(x+.08,y+h+.09,z)
     g.tri(a,[x+.032,y,z],b,0x4c9228)
     const [px,py,pz]=b
     g.tri([px-.079,py+.058,pz-.04],[px,py-.05,pz],[px+.08,py+.048,pz+.03],f,0xeb9f40,f)
     g.tri([px-.04,py+.06,pz+.076],[px,py-.05,pz],[px+.047,py+.07,pz-.075],f,0xeb9f40,f)
   }
 }
 for(let i=0;i<290;i++){
   let x=r(-27,27),z=r(-27,29),w=r(.34,1.28)
   if(x< -17&&z>12||abs(x)<5||earth(x,z)<.38||abs(z-15)<2.1||abs(z+19)<3)continue
   g.ball(x,earth(x,z)-.14,z,w,w*.81,w*.86,0x276933,6,3,.29,pick([0x81b541,0x8aaa23,0xaac53d]))
 }
 g.mode=0
}
function water(g:Geo){
 g.mode=1;g.quad([-48,0,-12],[49,0,-12],[49,0,28],[-48,0,28],0x2299a1)
 g.mode=2
 const edge=(x:number,foot:boolean)=>vec(x,foot?0:8+sin(x*.6)*.66,9+.97*cos(x*.93)-(foot?1:0))
 for(let i=0;i<28;i++){
   let x=12.9+i*.225,z=x+.225
   const a=edge(x,false),b=edge(z,false)
   g.quad(edge(x,true),edge(z,true),b,a,0xdaffff,pick([0x56c2e0,0x7fdbde,0xc9f7fe]))
   g.quad(a,b,[z,b[1],15],[x,a[1],15],0xb4f5ff)
 }
 for(let j=0;j<37;j++){
   g.ball(r(12,20),r(.03,.46),r(6.72,8.6),.84,r(.27,.79),.65,0xa3ebe8,6,3,.17,0xeefcfe)
 }
 for(let i=0;i<120;i++){
    let x=r(-24,24),z=pick([left(x)+.16,right(x)-.19])
    g.ball(x,.012,z,r(.38,1.26),.032,r(.11,.47),0x8ce3d0,6,2,.26)
 }
 g.mode=0
}
export function world(scene:Scene,smallShadows=false){
 const g=new Geo(260000)
 terrain(g,smallShadows);cliffs(g);const {wheel,millY}=buildings(g);woods(g);expanse(g)
 const start=g.pos.length
 dawnScenery(g);coastBounds();astralBounds();oasisBounds();snowBounds();groveBounds();tempestBounds();abyssBounds();clockBounds();valBounds();prismBounds()
 const mat=painter(scene,bake(g,scene,smallShadows?1024:1536))
 const all=g.tiles('Долина',scene,mat,13,start)
 const tiles=all.filter(m=>!m.name.includes('rim'))
 const skyline=all.filter(m=>m.name.includes('rim'))
 meadow(g,smallShadows)
 const grass=g.tiles('Луг',scene,mat,10)
 water(g)
 g.make('Луг и вода',scene,mat).freezeWorldMatrix()
 g.mode=9;g.ball(0,0,0,200,200,200,0xffffff,16,10)
 g.make('Небо',scene,mat).freezeWorldMatrix()
 const sails=wheel.make('Мельница',scene,mat)
 sails.position.set(-15,millY+5.9,11.37)
 // Individual phases are encoded in the mode, so the flock and all
 // floating leaves need only one submission in the meadow.
 for(let j=0;j<6;j++){
   g.mode=26+j
   for(let d of [-1,1]){
    g.tri([0,0,0],[.32*d,.15,.1],[.25*d,.039,-.1],0x293d54)
    g.tri([.32*d,.15,.1],[.25*d,.039,-.1],[.81*d,.081,0],0x293d54)
   }
 }
 for(let i=0;i<4;i++){
   g.mode=22+i
   for(let j=0;j<65;j++){
    let x=r(-19,19),y=r(-1,10),z=r(-24,26),m=r(.015,.048)
    g.tri([x,y,z],[x-m,y+m*1.4,z+.01],[x+m,y+m*2,z+.02],pick([0xffcd39,0xff9729,0xffe682]))
   }
 }
 const meadowAir=g.make('Ласточки и лепестки',scene,mat)
 meadowAir.setBoundingInfo(new BoundingInfo(new Vector3(-21,-3,-26),new Vector3(21,19,43)))
 meadowAir.freezeWorldMatrix()
 let moon:ReturnType<typeof temple>|undefined,dawn:ReturnType<typeof animateDawn>|undefined
 let prism:ReturnType<typeof prismScene>|undefined
 let val:ReturnType<typeof valScene>|undefined
 let city:ReturnType<typeof clockScene>|undefined
 let abyss:ReturnType<typeof abyssScene>|undefined
 let tempest:ReturnType<typeof tempestScene>|undefined
 let grove:ReturnType<typeof groveScene>|undefined
 let snow:ReturnType<typeof snowScene>|undefined
 let oasis:ReturnType<typeof oasisScene>|undefined
 let stars:ReturnType<typeof astralScene>|undefined
 let coast:ReturnType<typeof tideScene>|undefined
 let last=0,lastX=0,lastZ=0
 return {mat,update(t:number,x=0,z=0,economy=false,progress?:{step:number,active:boolean,count:number,mask:number},tide?:{active:number,count:number,used:boolean},flag?:{x:number,z:number}){
   if(!prism&&z< -64&&(z< -70&&x< -21||abs(x+48)<5))prism=prismScene(scene,mat,smallShadows||economy)
   prism?.(t,x,z,economy,tide)
   if(!val&&z>45&&x< -60&&(x< -63||abs(z-63)<4))val=valScene(scene,mat,smallShadows||economy)
   val?.(t,x,z,economy,tide,flag)
   if(!coast&&x< -8&&x> -85&&z>3&&z<61&&(x> -64||z<45))coast=tideScene(scene,mat)
   coast?.(t,x,z,economy,tide)
   if(!city&&z>45&&x>55&&(x>64||abs(z-58)<8))city=clockScene(scene,mat,smallShadows||economy)
   city?.(t,x,z,economy,tide)
   if(!abyss&&z> -80&&z< -34&&x< -12&&(x< -22||abs(z+48)<8))abyss=abyssScene(scene,mat,smallShadows||economy)
   abyss?.(t,x,z,economy,tide)
   if(!tempest&&z< -34&&x>13&&(x>22||abs(z+51)<8))tempest=tempestScene(scene,mat,smallShadows||economy)
   tempest?.(t,x,z,economy,tide)
   if(!grove&&x< -12&&x> -76&&z>30)grove=groveScene(scene,mat,smallShadows||economy)
   grove?.(t,x,z,economy,tide)
   if(!snow&&z>31&&abs(x-42)<29)snow=snowScene(scene,mat,smallShadows||economy)
   snow?.(t,x,z,economy,tide)
   if(!oasis&&z> -75&&z< -25&&abs(x)<27)oasis=oasisScene(scene,mat,smallShadows||economy)
   oasis?.(t,x,z,economy,tide)
   if(!stars&&x>35&&z>5&&z<48)stars=astralScene(scene,mat)
   stars?.(t,x,z,economy,tide)
   if(!dawn&&x>12&&z> -30)dawn=animateDawn(scene,mat)
   dawn?.(t,x,z,progress)
   if(!moon&&x>24&&z<6&&z> -35)moon=temple(scene,mat)
   moon?.(t,z<5&&z> -35?x:0)
   if(t>=last||abs(lastX-x)+abs(lastZ-z)>7){
    const indoors=z< -70||x< -31&&z< -34||(x>69||x< -69)&&z>46
    for(const rim of skyline)if(rim.isEnabled()===indoors)rim.setEnabled(!indoors)
    for(const tile of tiles){
      const b=tile.getBoundingInfo().boundingSphere
      const garden=tile.name.includes('garden')
      const d=(garden?(economy?20:28):(economy?25:36))+b.radius
      const visible=!indoors&&(!garden||x>15||z>10)&&(b.center.x-x)**2+(b.center.z-z)**2<d*d
      if(tile.isEnabled()!==visible)tile.setEnabled(visible)
    }
    for(let patch of grass){
      const b=patch.getBoundingInfo().boundingSphere
      const d=(economy?8:15)+b.radius
      const visible=(b.center.x-x)**2+(b.center.z-z)**2<d*d
      if(patch.isEnabled()!==visible)patch.setEnabled(visible)
    }
    last=t+.27;lastX=x;lastZ=z
   }
   const center=x*x+z*z<40*40
   if(sails.isEnabled()!==center)sails.setEnabled(center)
   if(meadowAir.isEnabled()!==center)meadowAir.setEnabled(center)
   if(center)sails.rotation.z=t*.39
 }}
}
