import {Geo,tau,cos,sin,abs,vec,type P} from './geo'
import {ground,block} from './land'
import {devices,pendingDevice} from '../shared/tide.mjs'
import type {Scene} from '@babylonjs/core/scene'
import type {ShaderMaterial} from '@babylonjs/core/Materials/shaderMaterial'

const stone=0xe6bb95,marble=0xffecd3,roof=0x2d345d,ink=0x1b183c,bronze=0xad5836,gold=0xffbd4e,light=0xffe6a3
const sides=[-1,1]
const props=devices.filter(q=>q.quest===121||q.quest===123)
const pots=[[109,11],[119,11],[107,21],[121,21],[103,38],[125,38],[105,40],[123,40]]
export function vesperBounds(){
 for(const [x,z] of pots)block(x,z,.69)
 for(const q of props)block(q.x,q.z,.49)
 for(const d of sides)for(const z of [14,20,25])block(114+5.25*d,z,.4)
}
// A ribbed copper cupola above a lighted drum.
function tower(g:Geo,x:number,z:number,y:number,r:number,h:number,n:number){
 g.mode=0;g.tube(x,y,z,r,r*.89,h,stone,n,1,0,marble)
 g.tube(x,y+h-.29,z,r*1.08,r*1.18,.34,bronze,n,1,0,gold)
 const at=(a:number,s:number,v:number)=>vec(x+s*r*cos(a),y+h+v*r,z+s*r*sin(a))
 for(let i=0;i<n;i++){
   const a=tau*i/n,b=a+tau/n
   g.mode=0
   g.rod(at(a,.87,0),at(a,.87,1.3),.105*r,.065*r,marble,6,false)
   g.mode=4
   g.quad(at(a,.74,.12),at(b,.74,.12),at(b,.74,1.1),at(a,.74,1.1),0xff8446,light)
   for(let j=0;j<5;j++){
     const dome=(u:number,v:number)=>at(u,1.02*cos(v*tau/20),1.25+1.24*sin(v*tau/20))
     g.mode=0;g.quad(dome(a,j),dome(b,j),dome(b,j+1),dome(a,j+1),roof,j>2?0xa65468:0x575485)
     if(i%2===0){g.mode=12;g.rod(dome(a,j),dome(a,j+1),.027*r,.021*r,gold,4,false)}
   }
 }
 g.mode=12;g.tube(x,y+h+r*1.2,z,1.12*r,1.09*r,.17*r,gold,n)
 g.tube(x,y+h+2.42*r,z,.21*r,.018*r,1.15*r,gold,7)
 g.mode=4;g.ball(x,y+h+3*r,z,r*.146,r*.21,r*.146,light,6,3)
 g.mode=0
}
function arch(g:Geo,x:number,y:number,z:number,r:number,h:number,side=false){
 const at=(u:number,v:number,w=0)=>side?vec(x+w,y+v,z+u):vec(x+u,y+v,z+w)
 for(const d of sides){
   const [px,,pz]=at(d*r,0)
   g.mode=0;g.tube(px,y,pz,.345,.258,h,stone,9,1,0,marble)
   for(const v of [0,.28,h-.46,h-.21]){
     g.mode=12;g.tube(px,y+v,pz,.422,.465,.17,bronze,8,1,0,gold)
   }
 }
 const arc=(j:number,w:number)=>at(w*r*cos(j*tau/32),h+w*r*sin(j*tau/32))
 for(let i=0;i<16;i++){
   g.mode=0;g.rod(arc(i,1),arc(i+1,1),.32,.32,stone,7,false)
   g.mode=12;g.rod(arc(i,.88),arc(i+1,.88),.071,.071,gold,5,false)
   if(i%2===0){
     g.mode=4;g.rod(arc(i,.87),arc(i+.5,.806),.078,.01,light,5,false)
     g.rod(arc(i+.5,.806),arc(i+1,.87),.01,.078,light,5,false)
   }
 }
 g.mode=0
}
function rose(g:Geo,x:number,y:number,z:number,low:boolean){
 g.mode=0;g.tube(x,y,z,.48,.7,.84,roof,9,1,0,0x793f5b)
 g.mode=12;g.tube(x,y+.81,z,.74,.711,.125,gold,10)
 for(let j=0;j<10;j++){
   const a=j*2.39,b=vec(x+1.13*cos(a),y+2.1+.77*sin(3*a),z+1.13*sin(a))
   g.mode=0;g.rod([x,y+.77,z],b,.093,.027,0x52293d,5,false)
   g.mode=11;g.ball(...b,.8,.69,.78,0x1d3430,low?6:9,4,.082,0x74324a)
   for(let i=0;i<(low?18:47);i++){
     const ang=i*2.396,f=.45+.21*cos(i*2.31)
     const tip=vec(b[0]+1.25*f*cos(ang),b[1]+.306+.322*sin(i),b[2]+1.25*f*sin(ang))
     g.tri([tip[0]-.24,tip[1],tip[2]],[tip[0]+.21,tip[1],tip[2]+.16],[tip[0],tip[1]+.22,tip[2]-.155],0x632044,0xdc3451,i%2?0xffc674:0xff7790)
   }
 }
 g.mode=0
}
export function vesperScene(s:Scene,mat:ShaderMaterial,low:boolean){
 const g=new Geo(44000)
 g.mode=21
 // Terrace continues under the entrance camera, tapering to a balustrade.
 for(let j=2;j<10;j++){
   const h=9.314
   g.mode=21;g.quad([101.96,h,j],[126.04,h,j],[126.04,h,j+1],[101.96,h,j+1],marble)
 }
 for(let j=0;j<=16;j++){
   const x=102+1.5*j
   if(abs(x-114)<3)continue
   g.mode=0;g.tube(x,9.3,9.7,.189,.132,.702,stone,7)
   g.mode=12;g.ball(x,10.22,9.7,.165,.193,.165,gold,7,4)
 }
 g.mode=0;for(const d of sides)g.box(114+7.58*d,10.06,9.7,9.15,.163,.35,marble)
 g.mode=21
 for(let j=10;j<42;j++){
   const a=ground(114,j)+.014,b=ground(114,j+1)+.014
   g.quad([101.96,a,j],[126.04,a,j],[126.04,b,j+1],[101.96,b,j+1],marble)
 }
 for(let x=96;x<102;x++){
   const a=ground(x,15)+.014,b=ground(x+1,15)+.014
   g.mode=21;g.quad([x,a,12.6],[x+1,b,12.6],[x+1,b,17.4],[x,a,17.4],stone)
   for(const d of sides){
     const z=15+2.44*d
     g.mode=0;g.tube(x,a,z,.099,.085,.93,stone,7)
     g.mode=12;g.rod([x,a+.86,z],[x+1,b+.86,z],.085,.085,gold,6)
   }
 }
 for(const d of sides){
   for(let j=0;j<6;j++){
     const z=13+5.29*j
     if(j>1)arch(g,114+12.37*d,ground(114,z)-.35,z,2.65,5.75,true)
     if(d<0)tower(g,114+d*(17+3.1*cos(j)),z,3,1.6+.5*sin(j),11+3.43*sin(j*2.9+d),low?8:12)
   }
   for(const z of [14,20,25]){
     const x=114+d*5.25,y=ground(x,z)
     g.mode=0;g.tube(x,y,z,.384,.243,3.8,roof,8)
     g.mode=12;g.tube(x,y+3.51,z,.49,.59,.27,gold,10)
     g.mode=4;g.ball(x,y+4.18,z,.383,.63,.383,0xff7841,9,6,0,light)
     g.mode=12;g.tube(x,y+4.58,z,.5,.006,.967,bronze,7,1,0,gold)
     g.mode=13;g.quad([x,y+1.01,z],[x+d*1.45,y+1.44,z],[x+d*1.45,y+3.47,z],[x,y+3.47,z],0x661348,0xdd3869)
     g.mode=12
     for(const side of sides){
       const a=vec(x+d*.71,y+1.66,z-.032),b=vec(a[0]+side*.427,y+2.447,z-.032)
       g.rod(a,b,.032,.066,gold,4);g.rod(b,[a[0],y+3.22,z-.032],.066,.018,gold,4)
     }
   }
   for(let i=1;i<=3;i++)tower(g,114+d*i*5.42,43+1.68*i,5.5,2.2-.172*i,12+2*(i%2),low?8:14)
 }
 tower(g,114,49,6,4.7,14,low?12:20)
 arch(g,114,10.96,41.9,5.16,6.21)
 for(const [x,z] of pots)rose(g,x,ground(x,z),z,low)
 for(const [i,{x,z}] of props.entries()){
   const y=ground(x,z)
   g.mode=0;g.tube(x,y,z,.51,.37,1.08,roof,7)
   g.mode=12;g.tube(x,y+1.04,z,.423,.542,.13,gold,8)
   g.mode=4;g.ball(x,y+1.52,z,.31,.327,.16,[0x57fff0,0xff79ad,0x936af4,0xffffbd,0xff8e43][i],8,5)
   for(let j=0;j<14;j++){
     const ring=(a:number)=>vec(x+.55*cos(a*tau/14),y+1.64+.55*sin(a*tau/14),z)
     g.mode=12;g.rod(ring(j),ring(j+1),.044,.044,gold,4,false)
   }
 }
 const tiles=g.tiles('Галерея Виарры',s,mat,13,0)
 for(let i=0;i<(low?102:407);i++){
   const x=114+10*cos(2.396*i),z=25+13*sin(3.43*i),y=ground(x,z)+3+1.6*sin(i)
   g.mode=22+i%4;g.tri([x-.056,y,z],[x+.059,y+.025,z],[x,y+.09,z+.026],0xe03c6a,0xffccd0,light)
 }
 const petals=g.make('Лепестки Виарры',s,mat)
 g.mode=4;g.tube(0,0,0,.01,.183,.31,0x85ffff,6);g.tube(0,.31,0,.183,.01,.31,light,6)
 const marker=g.make('Знак аркана',s,mat)
 let active=true
 return(t:number,x:number,z:number,economy:boolean,tide?:{active:number,count:number,used:boolean})=>{
   const near=x>=89&&x<142&&z>4&&z<46
   if(near!==active){for(const m of tiles)m.setEnabled(near);petals.setEnabled(near);active=near}
   const q=near&&tide&&tide.active>=120&&tide.active<126&&pendingDevice({tide})
   if(marker.isEnabled()!==!!q)marker.setEnabled(!!q)
   if(q){marker.position.set(q.x,ground(q.x,q.z)+2.59+.14*sin(3*t),q.z);marker.rotation.y=t*1.4}
 }
}
