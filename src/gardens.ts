import type {Scene} from '@babylonjs/core/scene'
import type {ShaderMaterial} from '@babylonjs/core/Materials/shaderMaterial'
import {Geo,PI,tau,cos,sin,r,pick,tone,vec,type P} from './geo'
import {block,ground,lanternBridge,terrace} from './land'
import {dials,lenses} from '../shared/dawn.mjs'

const bronze=0x9e5e37,gold=0xf6be61,teal=0x164249,jade=0x408482,ivory=0xffe6bc
const stone=0x8c7378,indigo=0x242843,ink=0x18152c,aqua=0x74fff3
function lamp(g:Geo,x:number,y:number,z:number){
 g.mode=12;g.tube(x,y,z,.22,.13,.15,bronze,6)
 g.mode=4;g.tube(x,y+.13,z,.128,.21,.43,0xff8a30,6,1,0,0xfff1a2)
 g.mode=12;g.tube(x,y+.56,z,.266,.055,.23,teal,6)
 g.tube(x,y+.76,z,.063,0,.24,gold,6)
 for(let i=0;i<3;i++){
   const a=tau*i/3
   g.rod([x+.13*cos(a),y+.11,z+.13*sin(a)],[x+.21*cos(a),y+.6,z+.21*sin(a)],.019,.021,bronze,3)
 }
 g.mode=0
}
function pier(g:Geo,x:number,y:number,z:number,h:number,w:number){
 g.tube(x,y-.54,z,w*.78,w*.63,h+.54,stone,10,1,0,ivory)
 for(const [k,d,r,c] of [[-.25,.52,1,indigo],[.26,.24,.92,bronze],[.51,.1,.79,gold],[h-.51,.122,.78,gold],[h-.37,.28,.84,teal],[h-.09,.25,1,bronze]]){
   g.tube(x,y+k,z,r*w,r*w,d,c,8)
 }
}
// Bands fan out from a centre. Each point in the two radii is shared in angle.
function band(g:Geo,x:number,y:number,z:number,radius:number,width:number,color:number,n=48){
 for(let i=0;i<n;i++){
   const at=(k:number,r:number)=>vec(x+r*cos(tau*k/n),y,z+r*sin(tau*k/n))
   g.quad(at(i,radius),at(i,radius+width),at(i+1,radius+width),at(i+1,radius),color)
 }
}
function bridge(g:Geo){
 const edge=(side:number,z:number)=>vec(42+side,lanternBridge(z),z)
 for(let i=0;i<28;i++){
   const z=-9+i*.75,t=z+.75
   g.quad(edge(-2.51,z),edge(2.51,z),edge(2.51,t),edge(-2.51,t),i%2?0xa5806b:0xc3997e)
   for(const d of [-1,1]){
     g.mode=12
     for(const a of [1.32,2.14])g.quad(edge(a*d,z),edge((a+.075)*d,z),edge((a+.075)*d,t),edge(a*d,t),gold)
     g.mode=0
     const x=42+2.52*d,y=lanternBridge(z),h=lanternBridge(t)
     g.quad([x,y-.8,z],[x,y,z],[x,h,t],[x,h-.8,t],ink,stone)
     g.rod([x,y+.79,z],[x,h+.79,t],.073,.073,bronze,5)
     g.rod([x,y+.18,z],[x,h+.18,t],.078,.078,teal,5)
     g.rod([x,y+.18,z],[x,h+.79,t],.039,.039,bronze,4)
     if(i%4===0){
       g.tube(x,-1,z,.59,.22,y+1.86,teal,8)
       g.tube(x,y+.68,z,.245,.31,.162,gold,8)
       lamp(g,x,y+.842,z)
     }
   }
 }
 for(const z of [-8.7,2.7,11.9]){
   const y=lanternBridge(z)
   for(const d of [-1,1]){
     const x=42+2.92*d
     pier(g,x,y,z,4.76,.49)
     g.mode=12;g.tube(x,y+4.9,z,.34,0,1.81,gold,6)
     for(let j=0;j<12;j++){
       const at=(k:number)=>vec(42+d*2.85*cos(k*PI/24),y+4.34+2.25*sin(k*PI/24),z)
       g.rod(at(j),at(j+1),.207,.207,teal,6)
       const rail=(k:number)=>vec(42+d*3.86*k/12,y+6.78-.9*sin(PI*k/19)+.59*(k/12)**6,z)
       g.rod(rail(j),rail(j+1),.109,.109,gold,5)
     }
     g.mode=0
     for(let k=0;k<4;k++){
       const xx=42+d*(.5+k*.47)
       g.rod([xx,y+6.5,z],[xx,y+4.7+k*.15,z],.017,.017,bronze,3)
       lamp(g,xx,y+4.2+k*.15,z)
     }
     for(const j of [-1,1]){
       let xx=x+j*.24
       for(let i=0;i<6;i++){
         const pt=(k:number)=>vec(xx+d*(.53+.24*sin(k*.74)),y+4.42-k*.422,z+j*.65)
         g.mode=13;g.quad(pt(i),pt(i+1),[xx,y+3.99-i*.422,z+j*.65],[xx,y+4.42-i*.422,z+j*.65],i===5?gold:0x9c2743)
       }
     }
     g.mode=0
   }
 }
}
function blossom(g:Geo,x:number,z:number,size:number){
 const h=ground(x,z),bark=0x53303b
 const at=(a:number,y:number,b:number)=>vec(x+a*size,h+y*size,z+b*size)
 g.rod(at(0,-.17,0),at(-.079,.41,.035),size*.077,size*.046,bark,8)
 for(let j=0;j<7;j++){
   const a=j*2.4,c=cos(a),s=sin(a)
   g.rod(at(0,.14,0),at(.16*c,0,.16*s),.27,.018,bark,5)
   const ra=.33-.024*j,top=.59+j*.053
   const elbow=at(c*.19-.057,top-.24,s*.16),tip=at(c*ra,top,s*ra)
   g.rod(at(-.072,.36,.027),elbow,.187,.085,bark,6)
   g.rod(elbow,tip,.097,.022,0x74353e,5)
   g.mode=11
   for(let k=0;k<4;k++){
     const [a,b,t]=tip,w=size*r(.12,.23),px=a+r(-.63,.63),pz=t+r(-.67,.67)
     g.ball(px,b+.3*k,pz,w,w*.53,w*.94,pick([0x8d345f,0xab4064,0xba527a]),7,4,.28,pick([0xffc7ba,0xff9b9f,0xffdac7]))
     for(let i=0;i<16;i++){
       let v=tau*i/16,xx=px+w*cos(v),zz=pz+w*sin(v),yy=b+.3*k+r(-.34,.4)
       g.tri([xx,yy,zz],[xx+.19,yy+.083,zz-.123],[xx+.075,yy-.24,zz+.05],0xffadb1,0xffdfd6,0xc35375)
     }
   }
   g.mode=0
   if(j%2===0){
     g.rod(tip,[tip[0],tip[1]-1.47,tip[2]],.012,.012,bronze,3)
     lamp(g,tip[0],tip[1]-1.94,tip[2])
   }
 }
}
function tower(g:Geo,x:number,z:number,size:number){
 const y=terrace(z),h=size*3.9
 g.tube(x,-3,z,size*1.14,size*.87,h+y+3,0x4b485b,12,1,0,0xa78a75)
 for(let j=0;j<10;j++){
   let a=tau*j/10,c=cos(a),s=sin(a)
   const px=x+size*c,pz=z+size*s
   pier(g,px,y+h-1,z+size*s,size*1.68,.46)
   g.mode=4
   g.rod([px,y+.87,pz],[px,y+h-.43,pz],.052,.09,0xffc975,4)
   g.mode=0
 }
 const cap=y+h-1+size*1.68
 for(const [dy,w,top,height,color] of [[-.12,1.35,1.38,.34,bronze],[.195,1.49,1.38,.15,gold],[.33,1.33,.79,.51,teal],[.83,.8,.42,1.04,jade],[1.87,.46,0,.64,gold]]){
   g.tube(x,cap+dy*size,z,w*size,top*size,height*size,color,12)
 }
}
function observatory(g:Geo){
 // Inlaid compass rose, twelve bronze spokes, open archways and a high crown.
 const x=42,z=34,y=5.21
 g.tube(x,y-.43,z,8.35,8.35,.43,0x283049,48)
 for(let i=0;i<36;i++){
   const a=i*tau/36
   const pt=(j:number,w:number)=>vec(x+cos(a+j)*w,y+.019,z+sin(a+j)*w)
   const len=i%3?5:7.18
   g.tri(pt(0,len),pt(-.167,1.88),pt(0,1.97),ivory,bronze,teal)
   g.tri(pt(0,len),pt(.167,1.88),pt(0,1.97),gold,0x539ea2,0x368587)
   g.mode=4
   g.tri(pt(0,7.99),pt(-.021,7.46),pt(.021,7.46),i%3?aqua:gold)
   g.mode=0
 }
 for(const radius of [1.12,1.83,5.6,5.87,7.33,8.12])band(g,x,y+.032,z,radius,.062,radius===5.87?aqua:gold)
 for(let i=0;i<=12;i++){
   const a=PI*(i/12-.5),h=6.9+cos(a)*3.24
   const pt=(v:number,dy:number)=>vec(x+9.34*sin(v),y+dy,z+8.8*cos(v))
   const [px,,pz]=pt(a,0)
   if(i!==6){
   pier(g,px,y,pz,h,.59)
   g.tube(px,y+h,pz,.57,.07,i%2?1.57:3.71,i%2?bronze:teal,7)
   lamp(g,px,y+h+(i%2?1.57:3.71),pz)
   }
   if(i<12){
     const b=a+PI/12
     for(const d of [5.06,5.46])g.rod(pt(a,d),pt(b,d),.19,.19,d===5.46?bronze:indigo,6)
     for(let j=0;j<8;j++){
       const arch=(n:number)=>pt(a+n*PI/96,3+1.98*sin(n*PI/8))
       g.rod(arch(j),arch(j+1),.126,.126,ivory,5)
     }
   }
 }
 for(const d of [-1,1]){
   for(let i=0;i<5;i++){
     const px=x+4.64*d,pz=24.2+i*.9
     pier(g,px,terrace(pz),pz,1.42,.38)
     lamp(g,px,terrace(pz)+1.55,pz)
   }
   for(let i=0;i<12;i++){
     const pz=24+i/3
     g.box(42+d*2.03,terrace(pz)+.035,pz,4.03,.095,.074,bronze)
   }
 }
}
// Collision is available even when arriving via fast travel before the first frame.
const blossoms=[[31.6,12.7,7],[35.8,13.3,6.6],[48,12.64,7.7],[51.8,15.2,6.3],[32.5,20.7,7.3],[38.1,19.5,6.5],[46.5,23.5,6.65],[52,23.5,7.34],[30,27,6.6]]
export function dawnBounds(){
 for(const [x,z] of blossoms)block(x,z,.51)
 for(const x of [30.42,52.63])for(let n=0;n<3;n++)block(x,13+n*5.31,1.8)
 for(const d of dials)block(d.x,d.z,.56)
 for(let i=0;i<=12;i++)if(i!==6){
   const a=PI*(i/12-.5)
   block(42+9.34*sin(a),34+8.8*cos(a),.59)
 }
 for(const d of [-1,1])for(let i=0;i<5;i++)block(42+4.64*d,24.2+i*.9,.36)
}
export function dawnScenery(g:Geo){
 bridge(g)
 for(const [x,z,h] of blossoms)blossom(g,x,z,h)
 for(const [x,z,w] of [[30,6,1.56],[54,6,1.85],[29,34,2.1],[36,46,2.45],[48,46,2.52],[54,46,1.38]])tower(g,x,z,w)
 // Reflecting pools and six jets on the edge of the walk.
 for(const x of [30.42,52.63]){
   for(let n=0;n<3;n++){
     let z=13+n*5.31
     g.tube(x,3.12,z,1.8,1.78,.41,bronze,12)
     g.mode=1;g.tube(x,3.5,z,1.65,1.65,.045,aqua,14)
     g.mode=2
     for(let i=0;i<5;i++){
       const at=(t:number)=>vec(x+1.12*t*cos(i*tau/5),3.49+5.23*t*(1-t),z+1.12*t*sin(i*tau/5))
       for(let j=0;j<6;j++)g.rod(at(j/6),at((j+1)/6),.046,.044,0x60cece,3)
     }
     g.mode=0
   }
 }
 for(const d of dials){
   g.tube(d.x,3.11,d.z,.65,.56,.27,teal,8)
   g.tube(d.x,3.38,d.z,.55,.215,.69,bronze,8)
   g.tube(d.x,4.05,d.z,.37,.45,.12,gold,8)
   band(g,d.x,3.29,d.z,1.21,.06,gold,24)
 }
 observatory(g)
 // A second skyline closes the valley without blocking the two paths.
 for(let i=0;i<22;i++){
   const a=tau*i/22,x=42+cos(a)*26,z=36+sin(a)*20
   if(z<22||x<25||x>48)continue
   const h=r(12,28)
   if(z>40)continue
   g.tube(x,-3,z,9,3,h,0x353853,7,1,a,0x87657b)
   g.tube(x,h-3,z,3,.03,6,0x96748a,7,1,a,0xffebe1)
 }
}
export function animateDawn(scene:Scene,mat:ShaderMaterial){
 const g=new Geo()
 const rings:ReturnType<Geo["make"]>[]=[]
 for(let j=0;j<3;j++){
   const w=2.3+j*1.14
   g.mode=12
   band(g,0,0,0,w,.125,gold,64)
   for(let i=0;i<32;i++){
     const at=(n:number,k:number)=>vec(n*cos(k),0,n*sin(k))
     const a=tau*i/32
     g.mode=4
     g.tri(at(w,a-.041),at(w,a+.041),at(w-(i%4?.17:.5),a),i%4?ivory:aqua)
     if(!j&&!(i%4))g.ball(...at(w,a),.23,.23,.23,ivory,6,4)
   }
   const ring=g.make('Орбита '+j,scene,mat)
   ring.position.set(42,14.4,39.4);rings.push(ring)
 }
 g.mode=4;g.ball(42,14.4,39.4,1.3,1.3,1.3,0xffd065,16,10,0,0xfff7bb)
 const sun=g.make('Солнце',scene,mat)
 const signs=[...lenses,...dials].map(({x,z},i)=>{
   g.mode=4
   if(i<3){
     g.tube(0,-.32,0,0,.15,.32,0xff8d37,6)
     g.tube(0,0,0,.15,0,.32,0xffed80,6)
   }else if(i===3){
     for(let j=0;j<14;j++){
       const at=(k:number,t:number)=>vec(t*cos(PI*(.29+k/10)),t*sin(PI*(.29+k/10)),0)
       g.rod(at(j,.39),at(j+1,.39),.015+.086*sin(PI*j/14),.015+.086*sin(PI*(j+1)/14),0xfff2cb,6)
     }
   }else{
     const n=i===4?5:12
     g.ball(0,0,0,.21,.21,.21,i===4?aqua:gold,8,5)
     for(let j=0;j<n;j++){
       const at=(t:number,k:number)=>vec(t*sin(k*tau/n),t*cos(k*tau/n),0)
       g.tri(at(.503,j),at(.179,j-.41),at(.179,j+.41),i===4?aqua:gold,ivory,ivory)
     }
   }
   const obj=g.make('Светило '+i,scene,mat)
   obj.position.set(x,ground(x,z),z)
   return obj
 })
 g.mode=13
 for(let j=0;j<418;j++){
   const x=r(30.5,53.5),z=r(11.9,25),y=ground(x,z)+r(.19,5.9)
   g.tri([x,y,z],[x+.071,y+.047,z-.036],[x-.033,y+.06,z+.05],pick([0xffbdd3,ivory,0xff9099]))
 }
 const petals=g.make('Цветение',scene,mat)
 return (t:number,x:number,z:number,p?:{step:number,active:boolean,count:number,mask:number})=>{
   const garden=x>12&&z> -21,high=x>14&&z> -9
   sun.setEnabled(high)
   for(let i=0;i<rings.length;i++){
     const ring=rings[i];ring.setEnabled(high)
     if(high){ring.rotation.set(1.2+.49*sin(t*.4+i*3),.28*cos(t*.32+i*2),i*.6+t*.36)}
   }
   petals.setEnabled(garden)
   if(garden)petals.position.set(1.65*sin(t*.87),1.22*sin(t*.94),.7*cos(t*.94))
   for(let i=0;i<signs.length;i++){
     const item=signs[i],q=i<3?lenses[i]:dials[i-3]
     const lit=i>=3&&p&&(p.step>2||p.step===2&&p.count>i-3)
     const show=garden&&(i>=3||p&&p.active&&!p.step&&!(p.mask&(1<<i)))
     item.setEnabled(!!show)
     if(show){
       item.position.y=ground(q.x,q.z)+(i<3?1.12:1.75)+sin(t*3+i)*.14
       item.rotation.y=i<3?t*1.72:.66*sin(t+i)
       item.scaling.setAll(lit?1.4:1)
     }
   }
 }
}
