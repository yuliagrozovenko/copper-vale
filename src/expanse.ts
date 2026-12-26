import {Geo,tau,cos,sin,pick,abs,r,PI,vec,tone} from './geo'
import {block,earth} from './land'
import {camps,npcs} from '../shared/rules.mjs'

// A continuous western road runs down through a vault, below the tree line.
export function expanse(g:Geo){
 const oak=0x493631,bronze=0xad814b,rock=0x404550
 function torch(x:number,y:number,z:number,blue=false){
   g.rod([x,y,z],[x,y+1.65,z],.085,.06,oak)
   g.tube(x,y+1.46,z,.1,.24,.21,bronze,6)
   g.mode=10
   for(let i=0;i<6;i++)g.rod([x+.09*sin(i),y+1.68,z+.09*cos(i)],[x+r(-.15,.15),y+r(1.9,2.4),z+r(-.15,.15)],.092,0,blue?0x55dafa:0xff9f40,4)
   g.mode=0
 }
 // Arcades, bronze braziers and the reliquary
 const floor=-2.4
 g.box(-68,floor+9,-19,23,1.3,18,0x151925)
 for(let s of [-1,1]){
   const z=-19+s*7.7
   g.box(-68,floor+3,z,22,12,1,rock)
   g.box(-57,floor+4,-19+s*5.6,4.2,17,6.1,rock)
   for(let j=0;j<16;j++){
     let zz=-19+s*(4+j*.72)
     g.ball(-56,2,zz,2.7,r(5.5,10),2,0x302e3a,6,4,.21,0x706151)
   }
   for(let x=-60;x>-78;x-=5){
    let zz=-19+5.6*s
    g.tube(x,floor,zz,.58,.41,5,0x4c4852,8)
    block(x,zz,.76)
    for(let b of [.08,.44,3.8,4.3])g.tube(x,floor+b,zz,.78,.67,.29,b===3.8?bronze:0x716773,8)
    torch(x,floor,zz-s*.85,x%2===0)
    for(let j=0;j<8;j++){
      const point=(k:number)=>vec(x,floor+4.5+3.45*sin(k*PI/16),-19+5.6*s*cos(k*PI/16))
      g.rod(point(j),point(j+1),.47,.47,0x5a5360,6)
    }
   }
   for(let x of [-53.8,-57.7]){
     let y=earth(x,-19)
     g.box(x,y+2.35,-19+s*3,.97,9.3,.9,0x635858)
     torch(x+1,y,-19+s*2.35)
   }
 }
 g.box(-78,floor+3,-19,1,13,17,rock)
 g.box(-56,9,-19,5,4,8,rock)
 for(let j=0;j<20;j++){
   let a=tau*j/20,b=tau*(j+1)/20
   g.rod([-77,floor+3.9+3.3*sin(a),-19+3.3*cos(a)],[-77,floor+3.9+3.3*sin(b),-19+3.3*cos(b)],.18,.18,bronze)
   if(j%2===0){
    g.mode=10;g.rod([-76.9,floor+3.9+3.1*sin(a),-19+3.1*cos(a)],[-76.9,floor+3.9+2.35*sin(a),-19+2.35*cos(a)],.097,.01,0xff7830);g.mode=0
   }
 }
 // Fir forest with long drooping boughs, jagged slate and scattered wisps.
 for(let i=0;i<136;i++){
   const x=r(-54,-24),z=r(-36,-4),y=earth(x,z)-.35,h=r(6.6,14.4)
   if(abs(z+19)<2.05||npcs.some(b=>Math.hypot(b.x-x,b.z-z)<2)||camps.some(([,a,b])=>Math.hypot(a-x,b-z)<1.9))continue
   g.tube(x,y,z,.38,.049,h,0x44332f,7)
   block(x,z,.49)
   for(let j=0;j<36;j++){
     const a=j*2.4,v=j/36,w=h*(1-v)*r(.095,.234)
     const yy=y+h*(.38+.58*v)
     const X=x+cos(a)*w,Z=z+sin(a)*w
     const f=(t:number)=>vec(X-t*sin(a)*w,yy-.24*w,Z+t*cos(a)*w)
     g.mode=11
     g.tri(f(-.41),[x,yy+h*.21,z],f(.45),0x152729,0x213e39,0x35635b)
     g.tri([x,yy+.27,z],f(.43),f(-.32),0x153031,0x274947,0x112427)
     g.mode=0
   }
 }
 for(let i=0;i<410;i++){
   let x=r(-54,-23),z=r(-31,-7)
   if(abs(z+19)<1.83)continue
   let y=earth(x,z)
   if(i%11===0){
    g.mode=10;g.ball(x,y+r(.68,2.18),z,.024,.044,.024,0x60f9f9,4,2);g.mode=0
   }else if(i%4===0)g.ball(x,y,z,.53,.44,.47,0x273337,6,3,.28,0x425c45)
   else for(let j=0;j<8;j++){
     g.tri([x-.056,y-.1,z],[x+.062,y-.063,z],[x+.42*cos(j*2.4),y+r(.11,.7),z+.42*sin(j*2.4)],0x1d2c2e,0x25332c,0x61806f)
   }
 }
 for(let x of [-24,-32,-41,-49,23,29,39,47])for(let s of [-1,1]){
   let z=-19+s*2.68
   torch(x,earth(x,z),z,x<0)
 }
 // Eastern market, stalls with two-tone canvas, casks, a well and strings of lanterns.
 for(let x of [30,37.5,46.5])for(let d of [-1,1]){
   let z=-19+d*4.85,y=earth(x,z)
   const cloth=pick([0x9b442f,0x255456,0xb47c43])
   block(x,z,2.1,1.3)
   for(let i of [-1,1])for(let j of [-1,1])g.box(x+i*1.77,y+1.05,z+j,.11,3.8,.11,oak)
   g.box(x,y+.31,z,3.6,1.04,1.69,oak)
   g.box(x,y+.89,z,3.93,.11,1.78,0x97633d)
   for(let j=0;j<10;j++){
     let X=x-2+j*.4,c=j%2?cloth:0xe9c594
     g.quad([X,y+2.38,z-d*1.45],[X+.4,y+2.38,z-d*1.45],[X+.4,y+3.37,z+d*1.26],[X,y+3.37,z+d*1.26],c)
     g.box(X+.2,y+2.24,z-d*1.45,.39,.33,.06,c)
     for(let k=0;k<4;k++)g.ball(X+.22,y+1,z-.53+k*.36,.16,.17,.16,j<4?0xb13722:0xd19c44,5,3)
   }
 }
 for(const x of [29,37,44]){
   const point=(j:number)=>vec(x,7.56+1.06*(j/7-1)**2,-25+12*j/14)
   for(let j=0;j<14;j++){
     g.rod(point(j),point(j+1),.019,.019,oak,3)
     if(j%2)continue
     let [a,y,z]=point(j)
     g.mode=10;g.tube(a,y-.41,z,.098,.15,.41,0xffbd63,6);g.mode=0
     g.tube(a,y,z,.178,.035,.15,bronze,6)
   }
 }
 for(let x of [26,35,48])for(let z of [-24,-13]){
   const h=earth(x,z)
   g.tube(x,h-.41,z,.46,.51,1.45,0x895033,10)
   for(let y of [0,.82])g.tube(x,h+y,z,.526,.526,.1,rock,10)
   block(x,z,.67)
 }
}
