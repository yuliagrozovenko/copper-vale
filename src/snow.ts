import type {Scene} from '@babylonjs/core/scene'
import type {ShaderMaterial} from '@babylonjs/core/Materials/shaderMaterial'
import {Geo,bake,abs,cos,sin,PI,tau,blend,vec,tone,type P} from './geo'
import {ground,block} from './land'
import {devices,pendingDevice} from '../shared/tide.mjs'

const ink=0x171933,tile=0x223653,wood=0x441d27,red=0xc22922,gold=0xfdb44d,silk=0xffefb8,
 ice=0xcddeff,snow=0xfffaff,plum=0xc14064,shadow=0x6a7599
const shrines=devices.filter(q=>q.quest>=18&&q.quest<24)
const houses=[[32,50.9,2.1,2],[49,51,2,2],[61,62.8,2.25,2],[24,56,2.71,3],[34,68,1.64,1],[50,68,1.64,1],[23,76,2,3],[61,78,2.12,3]]
const trees=[[38,52],[46,53.8],[34,55.7],[29,60],[55,56.2],[61,53],[51.8,64],[32,63],[23,62],[26,71],[36,73],[48,73],[56.6,70],[58,79],[31,80],[21,69],[62,69]]
const gates=[[42,55,3.55],[42,65,4.16],[42,70.5,4.85]]
export function snowBounds(){
 for(const [x,z,r,h] of houses)block(x,z,r+.863,r+.863,ground(x,z)+h*(r+1.63)+.91)
 for(const [x,z] of trees)block(x,z,.58)
 for(const [x,z,w] of gates)for(const d of [-1,1])block(x+d*w,z,.61)
 for(const q of shrines)block(q.x,q.z,.65)
}
function lantern(g:Geo,x:number,y:number,z:number,r=.24){
 g.mode=0
 g.tube(x,y-r*1.25,z,.94*r,r,.137,wood,8)
 g.mode=4;g.ball(x,y,z,r,1.32*r,r,0xff5418,8,5,0,silk)
 g.mode=0
 // Open bands, no caps inside the paper lantern.
 for(let j=0;j<4;j++){
   const height=y+r*(j*.51-.75)
   g.join(g.ring(x,height,z,r,r,8),g.ring(x,height+.024,z,r,r,8),red)
 }
 g.tube(x,y+r,z,r*1.22,r*.34,.56*r,ink,8)
 g.rod([x,y-r,z],[x,y-r*2.39,z],.017,.047,red,4)
}
// A square swept roof with rising corners, three layers of tiles and
// separate eaves. Adjacent spans share the same endpoints.
function roof(g:Geo,x:number,z:number,y:number,w:number){
 for(let f=0;f<4;f++){
   const a=f*PI/2
   const pt=(u:number,v:number,h=0)=>{
     const r=w*(.352+v*.648)
     return vec(x+r*(u*cos(a)+sin(a)),y+h+w*(.51*(1-v)**2+.185*v*u**4),z+r*(cos(a)-u*sin(a)))
   }
   for(let j=-6;j<6;j++){
     const l=j/6,b=(j+1)/6
     for(let q=0;q<4;q++){
       const v=q*.25
       g.quad(pt(l,v),pt(b,v),pt(b,v+.25),pt(l,v+.25),q<3?ice:tile,q<2?snow:tile)
       if(q===3)g.quad(pt(l,v,.041),pt(l+.021,v,.041),pt(l+.021,1,.041),pt(l,1,.041),ink)
     }
     g.quad(pt(l,1),pt(b,1),pt(b,1,-.241),pt(l,1,-.241),wood,red)
     g.quad(pt(l,1.006,-.03),pt(b,1.006,-.03),pt(b,1.006,-.09),pt(l,1.006,-.09),gold)
   }
   const peak=pt(1,1)
   g.rod(peak,[peak[0],peak[1]+.528,peak[2]],.12,0,gold,6)
 }
}
function pavilion(g:Geo,x:number,z:number,w:number,count:number){
 let y=ground(x,z)-.13
 g.box(x,y+.284,z,w*2.2,.751,w*2.2,tile)
 y+=.65
 for(let j=0;j<count;j++){
   const h=w*.63+1.02
   g.box(x,y+h/2,z,w*2,h,w*2,wood)
   for(const d of [-1,1]){
     g.mode=4
     g.box(x,y+h*.556,z+d*w,w*1.799,h*.54,.054,0xffb351)
     g.box(x+d*w,y+h*.556,z,.054,h*.54,w*1.799,0xff9f3c)
     g.mode=0
     // The wall occludes the backs of the muntins.
     for(const side of [0,1]){
       const pt=(u:number,v:number,t:number)=>vec(x+(side?d*(w+t):u),y+h*v,z+(side?u:d*(w+t)))
       for(let k=-6;k<=6;k++){
         const t=k*w*.152,c=k%3?wood:red,b=k%3?.021:.071
         g.quad(pt(t-b,0,.056),pt(t+b,0,.056),pt(t+b,1,.056),pt(t-b,1,.056),c)
       }
       for(const u of [.31,.56,.81])g.quad(pt(-w,u,.074),pt(w,u,.074),pt(w,u+.026,.074),pt(-w,u+.026,.074),wood)
     }
     if(d>0)g.box(x,y+.04,z,w*2.3,.142,w*2.3,ink)
     for(const f of [-1,1]){
       g.box(x+d*w,y+h/2,z+f*w,.184,h,.184,red)
       lantern(g,x+d*w*1.086,y+h-.58,z+f*w*1.145,.199)
     }
   }
   y+=h;roof(g,x,z,y,w*1.34);y+=.72*w;w*=.79
 }
 g.tube(x,y-.51,z,w*.54,w*.24,.78,ink,8)
 g.rod([x,y,z],[x,y+2.42,z],.12,0,gold,6)
 for(let j=0;j<5;j++)g.tube(x,y+.28+j*.296,z,.361-j*.042,.134,.143,gold,8)
}
function gate(g:Geo,x:number,z:number,r:number){
 const y=ground(x,z),h=r*1.62
 for(const d of [-1,1]){
   const u=x+d*r
   g.tube(u,y-.12,z,.327,.228,h+.23,red,12)
   for(const j of [0,.16,.768,.928]){
     g.tube(u,y+j*h,z,.395,.362,.258,ink,10)
     g.tube(u,y+j*h+.218,z,.397,.376,.064,gold,10)
   }
   g.rod([u,y+.89,z],[u,y+.89,z+d*.68],.096,.092,red)
   lantern(g,u-d*.84,y+h*.741-.546,z,.316)
 }
 g.box(x,y+.798*h,z,2.367*r,.279,.291,red)
 for(let j=-12;j<12;j++){
   const pt=(k:number,v:number)=>vec(x+k*r*.121,y+h+.138*r*(k/12)**4+v,z)
   for(const [height,radius,c] of [[0,.241,red],[.24,.249,ink],[.396,.123,ice]])g.rod(pt(j,height),pt(j+1,height),radius,radius,c,6)
 }
 g.box(x,y+.897*h,z,r*.333,h*.244,.424,gold)
 g.box(x,y+.897*h,z,r*.287,h*.213,.456,ink)
 g.mode=4
 for(let j=-1;j<2;j++)g.box(x,y+.897*h+j*.315,z,.147,.147,.468,gold,.04)
 g.mode=0
}
function plumTree(g:Geo,x:number,z:number,h:number){
 const y=ground(x,z),trunk=vec(x+.47,y+h*.58,z-.17)
 g.rod([x,y,z],trunk,.39,.17,wood,8)
 for(let j=0;j<10;j++){
   const a=j*2.4+x,b=h*(.47+.081*sin(j*6.86)),u=trunk[0]+b*cos(a),w=z+b*sin(a)
   const tip=vec(u,y+h*(.677+.289*sin(a*3.012)),w)
   g.rod(trunk,tip,.143,.044,wood,6)
   for(let i=0;i<5;i++){
     const v=vec(u+.914*cos(i*2.395),tip[1]+.514*sin(i*3.67),w+.884*sin(i*2.395))
     g.rod(tip,v,.059,.009,wood,4)
     g.mode=11
     const c=j%3?plum:0xef7186
     g.ball(...v,.87,.544,.81,c,6,3,0,0xffcdce)
     const rim=g.ring(v[0],v[1]+.36,v[2],.757,.677,6)
     const peak=vec(v[0],v[1]+.667,v[2])
     for(let k=0;k<6;k++)g.tri(rim[k],peak,rim[(k+1)%6],ice,snow,ice)
     g.mode=0
   }
 }
}
function cedar(g:Geo,x:number,z:number,h:number){
 const y=ground(x,z)
 g.rod([x,y,z],[x,y+h,z],.193,.02,wood,7)
 for(let j=0;j<6;j++){
   const v=y+h*(.16+.127*j),r=h*(.23-.028*j)
   g.tube(x,v,z,r,0,h*.265,0x163245,8,1,j*.75,shadow)
   g.tube(x,v+h*.047,z,r*.933,0,h*.242,0x8097cb,8,1,j*.75,snow)
 }
}
export function snowScene(s:Scene,mat:ShaderMaterial,low=false){
 const g=new Geo(64000)
 g.mode=21
 for(let z=50;z<90;z++)for(let x=14;x<64;x++){
   if(z>=82&&x>=39&&x<45)continue
   const a=(u:number,v:number)=>vec(u,ground(u,v)+.014,v)
   g.quad(a(x,z),a(x+1,z),a(x+1,z+1),a(x,z+1),snow)
 }
 g.mode=0
 for(let i=0;i<38;i++){
   const z=40.5+i*.25,y=ground(42,z),a=ground(42,z+.25)
   for(const d of [-1,1]){
     const x=42+d*2.5
     if(i%4===0){
       g.rod([x,y-.21,z],[x,y+1.17,z],.136,.11,red,8)
       g.ball(x,y+1.18,z,.154,.172,.154,gold,6,3)
     }
     for(const h of [.46,.971])g.rod([x,y+h,z],[x,a+h,z+.25],.066,.066,red)
   }
   g.quad([39.49,y+.04,z],[44.51,y+.04,z],[44.51,a+.04,z+.25],[39.49,a+.04,z+.25],i%3?wood:0x824138)
 }
 for(let i=0;i<31;i++){
   const a=i/30*PI*1.48-.74*PI,x=42+39*sin(a),z=69+34*cos(a),h=19+11*cos(1.71*i)
   if(x>62&&z>40&&z<96||z>86&&abs(x-42)<31)continue
   const foot=g.ring(x,-3,z,18,16,10,i),rim=g.ring(x-2,h*.75,z,7,6,10,i),peak=g.ring(x+3,h+8,z,1.2,1.2,10,i)
   for(let j=0;j<10;j++)rim[j][1]+=3.29*sin(7.14*j+3.75*i)
   g.join(foot,rim,0x132745,shadow);g.join(rim,peak,ice,snow)
 }
 for(const [x,z,r,k] of houses)pavilion(g,x,z,r,k)
 for(const [x,z,r] of gates)gate(g,x,z,r)
 for(const [i,[x,z]] of trees.entries()){
   if(i%3===2)cedar(g,x,z,5.1+sin(i))
   else plumTree(g,x,z,4.45+.632*cos(x))
 }
 for(const d of [-1,1]){
   for(let j=0;j<12;j++)if(d<0||j<1||j>4)cedar(g,42+d*(24+.73*sin(j*4)),51+3*j,6.51+2.411*cos(j*2.15))
   for(let j=0;j<8;j++){
     const z=51.2+j*3.85,x=42+d*3.1,y=ground(x,z)
     g.tube(x,y,z,.325,.167,.86,ink,7)
     lantern(g,x,y+1.1,z,.282)
   }
   pavilion(g,42+d*9,85.4,3.27,5)
 }
 gate(g,42,84.6,6.04)
 for(const q of shrines){
   const {x,z}=q,y=ground(x,z)
   g.tube(x,y,z,.627,.428,.52,tile,8)
   if(q.quest===19){
     g.tube(x,y+.51,z,.289,.73,.604,gold,10)
     g.mode=4
     for(let j=0;j<9;j++)g.rod([x+.251*sin(j*3),y+1.12,z+.242*cos(j*3)],[x,y+1.867+.336*sin(j),z],.196,0,0x8efdff)
   }else{
     for(const d of [-1,1])g.box(x+d*.621,y+1.05,z,.144,2.1,.236,red)
     g.box(x,y+2.1,z,1.89,.243,.432,ink)
     g.mode=12;g.tube(x,y+.86,z,.5,.288,.943,gold,12)
     g.tube(x,y+.819,z,.558,.511,.163,red,12)
     g.rod([x,y+.627,z],[x,y+2.17,z],.074,.12,gold)
   }
   g.mode=0
 }
 mat.setTexture('snowDepth',bake(g,s,low?512:768,74,-49,-67))
 const tiles=g.tiles('Перевал',s,mat,12,0)
 g.mode=4
 for(let i=0;i<980;i++){
   const x=42+23*sin(i*14.197),z=66+17*sin(i*34.77),y=ground(x,z)+5.9+5.88*cos(i*2.732),w=.012+.014*(1+sin(i*567))
   g.tri([x-w,y,z],[x+w,y,z],[x,y+w*1.27,z+w],i%9?ice:0xff9f9e)
 }
 const dust=g.make('Снег и лепестки',s,mat)
 for(let j=0;j<12;j++){
   const a=j*tau/12
   g.rod([0,.045,0],[.57*cos(a),.342,.57*sin(a)],.108,.008,j%2?silk:0xf57686)
 }
 const guide=g.make('Зимний лотос',s,mat)
 let last=-1,ox=0,oz=0
 return (t:number,x:number,z:number,economy:boolean,tide?:{active:number,count:number,used:boolean} )=>{
   const near=z>31&&z<96&&abs(x-42)<36
   if(t>last||abs(x-ox)+abs(z-oz)>4){
     for(const m of tiles){
       const {center:b,radius}=m.getBoundingInfo().boundingSphere
       const visible=near&&(x-b.x)**2+(z-b.z)**2<(radius+(economy?25:38))**2
       if(visible!==m.isEnabled())m.setEnabled(visible)
     }
     last=t+.245;ox=x;oz=z
   }
   if(dust.isEnabled()!==near)dust.setEnabled(near)
   if(near)dust.position.set(1.437*sin(t*.71),2.63-(t*1.17)%5.76,.86*cos(t*.72))
   const q=near&&tide&&tide.active>=18&&tide.active<24&&pendingDevice({tide})
   if(guide.isEnabled()!==!!q)guide.setEnabled(!!q)
   if(q){guide.position.set(q.x,ground(q.x,q.z)+2.611+.12*sin(t*3),q.z);guide.rotation.y=t*1.41}
 }
}
