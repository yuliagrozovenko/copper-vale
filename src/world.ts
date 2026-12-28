import {zephyrBounds,zephyrScene} from './skyport'
import {irisBounds,irisScene} from './iris'
import {dreamBounds,dreamScene} from './dream'
import {abbeyBounds,abbeyScene} from './abbey'
import {hanamiBounds,hanamiScene} from './hanami'
import {ravenBounds,ravenScene} from './raven'
import {wyvernBounds,wyvernScene} from './wyvern'
import {reefScene,reefBounds} from './reef'
import {solarCity,solarBounds} from './solara'
import {mistScene,mistBounds} from "./mist"
import {vesperScene,vesperBounds} from "./viarra"
import {fjordScene,fjordBounds} from "./fjord"
import {gardenScene,gardenBounds} from "./garden"
import {furnaceScene,furnaceBounds} from "./furnace"
import {lotusScene,lotusBounds} from "./lotus"
import {amberForest,amberBounds} from "./amber"
import {heights,heightsBounds} from './heights'
import {cathedral,cathedralBounds} from './cathedral'
import {portScene,portBounds} from './stormport'
import {seleneScene,seleneBounds} from './selene'
import {phoenixScene,phoenixBounds} from './phoenix'
import {cityScene,cityBounds} from './aurora'
import {wildflowers} from './wildflowers'
import {fir,broadleaf} from './trees'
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
import {dawnBounds,dawnScenery,animateDawn} from './gardens'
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
 // At most 176 rows of 147 points, two triangles per cell.
 const corners=new Uint16Array(176*147*6)
 let cursor=0,points=0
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
  return {p:vec(x,y,z),c:tone(col,r(.964,1.035)),id:points++}
 }
 let prev:ReturnType<typeof point>[]=[]
 for(let i=-146;i<=107;i+=i<-48||i>48?2:1){
  // The riverbanks and central road retain the full grid on mobile.
  // Skip whole rows or columns elsewhere, preserving the random sequence
  // so all quality settings generate exactly the same tree collisions.
  const skip=abs(i)<=48?abs(i)>(low?8:18)&&i%2!==0:
    i!==-146&&i!==107&&abs(i)>(low?60:74)&&abs(i)%4>=2
  const cur=[]
  for(let j=-69;j<=77;j++){
    if(skip||i< -54&&j>13||j!==-69&&j!==77&&(
      abs(j)>(low?18:28)&&j%2!==0||abs(j)>(low?38:47)&&j%4!==0)){
      r();r();r()
      continue
    }
    const a=point(i,j),idx=cur.length
    if(idx>0&&idx<prev.length&&!(i< -52&&j>13)){
      const b=prev[idx],c=prev[idx-1],d=cur[idx-1]
      corners[cursor++]=c.id;corners[cursor++]=b.id;corners[cursor++]=a.id
      corners[cursor++]=a.id;corners[cursor++]=d.id;corners[cursor++]=c.id
      g.tri(c.p,b.p,a.p,c.c,b.c,a.c);g.tri(a.p,d.p,c.p,a.c,d.c,c.c)
    }
    cur.push(a)
  }
  if(!skip)prev=cur
 }
 g.smoothGrid(corners.subarray(0,cursor),points)
 g.mode=0
 for(let j=0;j<620;j++){
   let z=r(-32,27),x=path(z)+pick([-1,1])*r(.06,1.93)
   if(z>-6.7&&z<12.5)continue
   let rad=r(.034,.191)
   // Half-buried cobbles need only the upper fan. Keep the RNG sequence
   // of the discarded faces so rocks, trees and collisions do not move.
   const width=rad*r(.43,1.14),color=pick([0xc49366,0xe2b685,0xf2cf93,0xbd845a])
   g.ball(x,earth(x,z)-.003,z,rad,.023+rad*.09,width,color,5,2,.19,color,true,true)
 }
}
function cliffs(g:Geo,low:boolean){
 function boulder(x:number,z:number,y:number,w:number,h:number,c:number,n=7){
   // The lowest fan is buried in the bank. Retain its RNG samples and
   // the ring above it to avoid gaps along slopes.
   g.ball(x,y,z,w,h,w*.81,c,n,4,.19,tone(c,1.24),true,true)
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
   // Background outcrops only need two latitude bands. Keep the
   // original RNG budget so the near rocks and woods land in the same
   // places on both clients. A jittered ball takes 4*n*m samples.
   const sides=low?5:6,bands=2
   for(let j=0;j<3;j++){
     const u=x+r(-3,3),v=z+r(-3,3),w=r(3.2,6)
     g.ball(u,h*j/3,v,w,h*.61,w*.81,0x686780,sides,bands,.19,tone(0x686780,1.24),j===0,true)
     for(let k=4*sides*bands;k<4*7*4;k++)r()
   }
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
function woods(g:Geo,low:boolean){
 function pine(x:number,z:number,h:number,bg=false){
   if(abs(x-7)<3.3&&z< -28)return
   let y=earth(x,z)-.44
   if(abs(z+19)<2.86&&abs(x)>18||x< -16&&abs(z-17)<3)return
   if(!bg)block(x,z,h*.045+.28)
   g.band(x,y,z,h*.04,h*.016,h*.8,0x794435,5)
   let c=pick([0x1d6050,0x236859,0x2a7660,0x205d4b,0x336d54])
   fir(g,x,y,z,h,c,bg||low)
 }
 function maple(x:number,z:number,h:number,choice:number){
   block(x,z,.38+h*.047)
   broadleaf(g,x,earth(x,z)-.39,z,h,[0xc87a29,0xd19332,0x709445,0xca6855][choice],low)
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
 for(let i=0;i<(low?5600:11800);i++){
   let x=r(-24,24),z=r(-28,26)
   if(i<2200){x=r(-7,7);z=r(-21,-6)}
   if(x< -17&&z>13||abs(x-path(z))<r(1.55,2.5)||z<right(x)+1.2&&z>left(x)-1.2||z<-8&&abs(z+19+2.35*sin(x*.4))<1.1||abs(z-15-.67*sin(x*.6))<1.07)continue
   let y=earth(x,z)-.076
   let c=pick([0x9cb849,0x8eac45,0x689845,0xc6bc56,0xa0be56])
   const h=r(.17,.43)*(.88+.21*sin(x*.74-z))
   // Keep flower density and the deterministic positions. Use smaller
   // tufts away from the river path.
   const verge=abs(x)>5||z>6||z< -22
   // Preserve the flowers and the near edge of the path. Long grass
   // along the outer bank uses wider tufts with fewer intersecting cards.
   const blades=abs(x)>10?(low?+(i%6===0):+(i%2===0)):verge?(low?+(i%4!==0):1):(low?2:3)
   for(let j=0;j<blades;j++){
     const a=i*2.39+j*1.91,s=sin(a),v=cos(a),w=(verge?.054:.031)+.007*v
     const xx=x+s*.094,zz=z+v*.094
     const tip=vec(xx+s*h*.36+.057,y+h*(.8+.21*cos(i+j)),zz+v*h*.28)
     g.plant([xx-v*w,y,zz+s*w],[xx+v*w,y,zz-s*w],tip,0x263e22,0x475f2c,c,0,0,2)
     if(j===0&&i%13===0)g.plant(tip,[tip[0]+.018,tip[1],tip[2]],[tip[0]+.046,tip[1]+.125,tip[2]+.02],0xb0a050,0xc0ad57,0xffdb94)
   }
   if(sin(x*1.8+z*.8)+cos(z*2.7-x*1.26)>.87&&r()<.65){
     let f=pick([0xffdb30,0xfffee4,0xff7048,0xc896ff,0xffffff])
     let a=vec(x,y,z),b=vec(x+.08,y+h+.09,z)
     g.plant(a,[x+.032,y,z],b,0x385521,0x385521,0x7ab637,0,0,2)
     const [px,py,pz]=b
     const petals=abs(x)>8?(low?2:3):(low?3:5)
     for(let j=0;j<petals;j++){
       const a=j*(2*PI/petals)+i,u=sin(a)*.06,v=cos(a)*.06
       g.plant([px+u-v*.54,py+.04,pz+v+u*.54],b,[px+u+v*.54,py+.032,pz+v-u*.54],f,0xec9228,f)
     }
   }
 }
 wildflowers(g,low)
 g.mode=11
 for(let i=0;i<290;i++){
   let x=r(-27,27),z=r(-27,29),w=r(.34,1.28)
   if(x< -17&&z>12||abs(x)<5||earth(x,z)<.38||abs(z-15)<2.1||abs(z+19)<3)continue
   g.ball(x,earth(x,z)-.14,z,w,w*.81,w*.86,0x276933,low?5:6,low?2:3,.29,pick([0x81b541,0x8aaa23,0xaac53d]),true,true)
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
   g.ball(r(12,20),r(.03,.46),r(6.72,8.6),.84,r(.27,.79),.65,0xa3ebe8,6,3,.17,0xeefcfe,false,true)
 }
 for(let i=0;i<120;i++){
    let x=r(-24,24),z=pick([left(x)+.16,right(x)-.19])
    // Only the crest rises above the surface. Keep the RNG sequence
    // for the waterfall and the rest of the world unchanged.
    g.ball(x,.012,z,r(.38,1.26),.032,r(.11,.47),0x8ce3d0,6,2,.26,0x8ce3d0,true,true)
 }
 g.mode=0
}
export function world(scene:Scene,smallShadows=false){
 const g=new Geo(smallShadows?139000:236000)
 terrain(g,smallShadows);cliffs(g,smallShadows);const {wheel,millY}=buildings(g);woods(g,smallShadows);expanse(g)
 dawnBounds();coastBounds();astralBounds();oasisBounds();snowBounds();groveBounds();tempestBounds();abyssBounds();clockBounds();valBounds();prismBounds();cityBounds();phoenixBounds();seleneBounds();portBounds();cathedralBounds();heightsBounds();amberBounds();lotusBounds();furnaceBounds();gardenBounds();fjordBounds();vesperBounds();mistBounds();solarBounds();reefBounds();wyvernBounds();ravenBounds();hanamiBounds();abbeyBounds();dreamBounds();irisBounds();zephyrBounds()
 const valleyDepth={}
 const shadows=(layer:Geo)=>bake(layer,scene,smallShadows?896:1408,144,12,-6,valleyDepth)
 const {mat,selectLandscape}=painter(scene,shadows(g))
 const all=g.tiles('Долина',scene,mat,14)
 // Horizontal distance to the actual footprint avoids counting the height
 // of a tree or spire as extra view distance. Cache immutable bounds.
 function patch(m:typeof all[number]){
   const {minimum,maximum}=m.getBoundingInfo().boundingBox
   return {m,garden:m.name.includes('garden'),near(x:number,z:number,r:number){
     const u=max(0,minimum.x-x,x-maximum.x),v=max(0,minimum.z-z,z-maximum.z)
     return u*u+v*v<=r*r
   }}
 }
 const tiles=all.filter(m=>!m.name.includes('rim')).map(patch)
 const skyline=all.filter(m=>m.name.includes('rim'))
 meadow(g,smallShadows)
 // Keep both verges beside the starting path in one central column.
 const grass=g.tiles('Луг',scene,mat,smallShadows?13:11,Infinity,smallShadows).map(patch)
 water(g)
 g.make('Вода и пена',scene,mat).freezeWorldMatrix()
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
 // Butterfly wings share the existing air batch. Each group has a fixed
 // centre packed in Z and a local coordinate along the wing in X.
 g.mode=25
 for(let j=0;j<(smallShadows?6:14);j++){
   const tint=[0xff932d,0x71bfff,0xffd340,0xf67964][j%4]
   for(const side of [-1,1]){
     const p=(u:number,v:number)=>vec(u*side,0,-300-j+v)
     g.tri(p(0,-.03),p(.102,.054),p(.074,.109),0x352843,tint,0xffe6aa)
     g.tri(p(0,-.03),p(.074,.109),p(0,.055),0x332640,tint,0x362134)
     g.tri(p(0,-.03),p(.084,-.074),p(.102,.054),0x352843,0x512455,tint)
     g.tri(p(.074,.109),p(.111,.058),p(.102,.054),0x482039,0x241d35,0x2b2140)
   }
 }
 const meadowAir=g.make('Ласточки и лепестки',scene,mat)
 meadowAir.setBoundingInfo(new BoundingInfo(new Vector3(-21,-3,-26),new Vector3(21,19,43)))
 meadowAir.freezeWorldMatrix()
 let moon:ReturnType<typeof temple>|undefined,dawn:ReturnType<typeof animateDawn>|undefined
 let aurora:ReturnType<typeof cityScene>|undefined
 let zephyr:ReturnType<typeof zephyrScene>|undefined
 let iris:ReturnType<typeof irisScene>|undefined
 let dream:ReturnType<typeof dreamScene>|undefined
 let abbey:ReturnType<typeof abbeyScene>|undefined
 let hanami:ReturnType<typeof hanamiScene>|undefined
 let raven:ReturnType<typeof ravenScene>|undefined
 let wyvern:ReturnType<typeof wyvernScene>|undefined
 let reef:ReturnType<typeof reefScene>|undefined
 let solara:ReturnType<typeof solarCity>|undefined
 let lanterns:ReturnType<typeof mistScene>|undefined
 let palace:ReturnType<typeof vesperScene>|undefined
 let fjord:ReturnType<typeof fjordScene>|undefined
 let terrace:ReturnType<typeof gardenScene>|undefined
 let forgeHall:ReturnType<typeof furnaceScene>|undefined
 let gardenCity:ReturnType<typeof lotusScene>|undefined
 let forest:ReturnType<typeof amberForest>|undefined
 let sky:ReturnType<typeof heights>|undefined
 let choir:ReturnType<typeof cathedral>|undefined
 let port:ReturnType<typeof portScene>|undefined
 let selene:ReturnType<typeof seleneScene>|undefined
 let phoenix:ReturnType<typeof phoenixScene>|undefined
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
 let last=0,lastX=0,lastZ=0,lastEconomy=false
 return {mat,update(t:number,x=0,z=0,economy=false,progress?:{step:number,active:boolean,count:number,mask:number},tide?:{active:number,count:number,used:boolean},flag?:{x:number,z:number}){
   selectLandscape(x,z,all[0])
   if(!port&&x< -73&&z< -29&&z> -74)port=portScene(scene,mat,smallShadows||economy)
   port?.(t,x,z,economy,tide)
   if(!selene&&z< -65&&abs(x)<19&&(z<=-80||abs(x)<7))selene=seleneScene(scene,mat,smallShadows||economy)
   selene?.(t,x,z,economy,tide)
   if(!phoenix&&z< -62&&x>18&&x<74&&(z<= -74||abs(x-46)<7))phoenix=phoenixScene(scene,mat,smallShadows||economy)
   phoenix?.(t,x,z,economy,tide)
   if(!aurora&&z> -74&&z< -29&&x>68)aurora=cityScene(scene,mat,smallShadows||economy)
   aurora?.(t,x,z,economy)
   if(!choir&&z< -64&&x>78)choir=cathedral(scene,mat,smallShadows||economy)
   choir?.(t,x,z,economy,tide)
   if(!sky&&z< -64&&x< -80)sky=heights(scene,mat,smallShadows||economy)
   sky?.(t,x,z,economy,tide)
   if(!prism&&z< -64&&x> -79&&(z< -70&&x< -21||abs(x+48)<5))prism=prismScene(scene,mat,smallShadows||economy)
   prism?.(t,x,z,economy,tide)
   if(!val&&z>45&&z<97&&(z<=84||x< -80)&&x< -60&&(x< -63||abs(z-63)<4))val=valScene(scene,mat,smallShadows||economy)
   val?.(t,x,z,economy,tide,flag)
   if(!coast&&x< -8&&x> -85&&z>3&&z<61&&(x> -64||z<45))coast=tideScene(scene,mat)
   coast?.(t,x,z,economy,tide)
   if(!city&&z>45&&z<97&&x>55&&(x>64||abs(z-58)<8))city=clockScene(scene,mat,smallShadows||economy)
   city?.(t,x,z,economy,tide)
   if(!gardenCity&&z>77&&x< -80)gardenCity=lotusScene(scene,mat,smallShadows||economy)
   gardenCity?.(t,x,z,economy,tide)
   if(!forest&&z>76&&x>80)forest=amberForest(scene,mat,smallShadows||economy)
   forest?.(t,x,z,economy,tide)
   if(!abyss&&x> -98&&z> -80&&z< -34&&x< -12&&(x< -22||abs(z+48)<8))abyss=abyssScene(scene,mat,smallShadows||economy)
   abyss?.(t,x,z,economy,tide)
   if(!tempest&&z> -80&&z< -34&&x<91&&x>13&&(x>22||abs(z+51)<8))tempest=tempestScene(scene,mat,smallShadows||economy)
   tempest?.(t,x,z,economy,tide)
   if(!forgeHall&&z>76&&x>=-75&&x< -32)forgeHall=furnaceScene(scene,mat,smallShadows||economy)
   forgeHall?.(t,x,z,economy,tide)
   if(!grove&&x< -12&&x> -76&&z>30&&z<95)grove=groveScene(scene,mat,smallShadows||economy)
   grove?.(t,x,z,economy,tide)
   if(!iris&&x< -263&&z>4&&z<46)iris=irisScene(scene,mat,smallShadows||economy)
   iris?.(t,x,z,tide)
   if(!abbey&&x< -215&&x> -286&&z>4&&z<46)abbey=abbeyScene(scene,mat,smallShadows||economy)
   abbey?.(t,x,z,tide)
   if(!raven&&x< -167&&x> -238&&z>4&&z<46)raven=ravenScene(scene,mat,smallShadows||economy)
   raven?.(t,x,z,tide)
   if(!reef&&x< -119&&x> -190&&z>4&&z<46)reef=reefScene(scene,mat,smallShadows||economy)
   reef?.(t,x,z,tide)
   if(!zephyr&&x>310&&z>4&&z<46)zephyr=zephyrScene(scene,mat,smallShadows||economy)
   zephyr?.(t,x,z,tide)
   if(!dream&&x>263&&x<334&&z>4&&z<46)dream=dreamScene(scene,mat,smallShadows||economy)
   dream?.(t,x,z,tide)
   if(!hanami&&x>215&&x<286&&z>4&&z<46)hanami=hanamiScene(scene,mat,smallShadows||economy)
   hanami?.(t,x,z,tide)
   if(!wyvern&&x>167&&x<238&&z>4&&z<46)wyvern=wyvernScene(scene,mat,smallShadows||economy)
   wyvern?.(t,x,z,tide)
   if(!solara&&x>119&&x<190&&z>4&&z<46)solara=solarCity(scene,mat,smallShadows||economy)
   solara?.(t,x,z,economy,tide)
   if(!lanterns&&x< -72&&x> -142&&z>4&&z<46)lanterns=mistScene(scene,mat,smallShadows||economy)
   if(!palace&&x>=89&&x<142&&z>4&&z<46)palace=vesperScene(scene,mat,smallShadows||economy)
   lanterns?.(t,x,z,economy,tide)
   palace?.(t,x,z,economy,tide)
   if(!fjord&&z>76&&abs(x+7)<24)fjord=fjordScene(scene,mat,smallShadows||economy)
   fjord?.(t,x,z,economy,tide)
   if(!terrace&&z>76&&abs(x-42)<24)terrace=gardenScene(scene,mat,smallShadows||economy)
   terrace?.(t,x,z,economy,tide)
   if(!snow&&z>31&&z<96&&abs(x-42)<29)snow=snowScene(scene,mat,smallShadows||economy)
   snow?.(t,x,z,economy,tide)
   if(!oasis&&z> -87&&z< -25&&abs(x)<27)oasis=oasisScene(scene,mat,smallShadows||economy)
   oasis?.(t,x,z,economy,tide)
   if(!stars&&x>35&&x<105&&z>5&&z<48)stars=astralScene(scene,mat)
   stars?.(t,x,z,economy,tide)
   if(!dawn&&(x>12||z>9)&&x<69&&x> -11&&z> -30&&z<49){
     const east=new Geo(42000)
     dawnScenery(east);shadows(east)
     tiles.push(...east.tiles('Долина',scene,mat,13,0).map(patch))
     dawn=animateDawn(scene,mat)
     last=0
   }
   dawn?.(t,x,z,progress)
   if(!moon&&x<80&&x>24&&z<6&&z> -35)moon=temple(scene,mat)
   moon?.(t,x<80&&z<5&&z> -35?x:0)
   // Static patches depend only on the footprint and quality preset.
   const travel=abs(lastX-x)+abs(lastZ-z)
   if(!last||lastEconomy!==economy||travel>7||t>=last&&travel>.45){
    const indoors=(x>100||x< -121)&&z>6||z>85||x>=85&&z< -29||z< -70||x< -31&&z< -34||(x>69||x< -69)&&z>46
    for(const rim of skyline)if(rim.isEnabled()===indoors)rim.setEnabled(!indoors)
    const low=economy||smallShadows
    for(const tile of tiles){
      const {m,garden}=tile
      const visible=!indoors&&(!garden||x>15||z>10)&&tile.near(x,z,garden?(low?21:28):(low?24:33))
      if(m.isEnabled()!==visible)m.setEnabled(visible)
    }
    for(const grassTile of grass){
      const {m}=grassTile,visible=!indoors&&grassTile.near(x,z,low?6:9)
      if(m.isEnabled()!==visible)m.setEnabled(visible)
    }
    last=t+.27;lastX=x;lastZ=z;lastEconomy=economy
   }
   const center=x*x+z*z<40*40
   if(sails.isEnabled()!==center)sails.setEnabled(center)
   if(meadowAir.isEnabled()!==center)meadowAir.setEnabled(center)
   if(center)sails.rotation.z=t*.39+.074*sin(t*.71)+.011*sin(t*1.56)
 }}
}
