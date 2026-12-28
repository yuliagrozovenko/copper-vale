import {filigree} from './bridge'
import {Geo,PI,tau,abs,cos,sin,pick,r,tone,vec,type P} from './geo'
import {earth,bridge,block} from './land'
const timber=0x663730,oak=0x94513a,plaster=0xffe2b1,stone=0x998e81,slate=0x30374a,patina=0x264857,gold=0xca9e5e,dark=0x253346
export function buildings(g:Geo){
 const trim=(x:number,y:number,z:number,radius:number,height:number,color:number,n=10)=>g.tube(x,y,z,radius,radius,height,color,n)
 function finial(x:number,y:number,z:number,k:number){
  g.tube(x,y,z,.075*k,0,1.8*k,gold,6)
  g.ball(x,y+.3*k,z,.18*k,.25*k,.18*k,gold,6,3)
  g.mode=6
  g.tri([x,y+k,z],[x,y+1.53*k,z],[x+2*k,y+1.3*k,z-.32*k],0xcd4630)
  g.mode=0
 }
 function tower(x:number,z:number,y:number,w:number,h:number,cap:number){
  h*=1.24;cap*=1.3
  let top=y+h,roof=top+w*.44
  g.tube(x,y,z,w*1.16,w,h,stone,12,1,0,0xffe1b5)
  for(let f of [.09,.57,.88,.97])g.band(x,y+h*f,z,w*(1.205-.16*f),w*(1.205-.16*f),.22,0xae8267,12)
  g.tube(x,top-.24,z,w,w*1.22,w*.42,0x966d50,12)
  trim(x,top+w*.25,z,w*1.18,.24,plaster,12)
  for(let i=0;i<12;i++){
   let a=tau*(i+.5)/12,dx=sin(a),dz=cos(a)
   for(let f of [.74,.39]){
    let k=w*(1.14-.16*f)
    g.box(x+k*dx,y+h*f,z+k*dz,w*.27,w*.91,.09,dark,a)
    g.box(x+(k+.052)*dx,y+h*f,z+(k+.052)*dz,.06,w*.89,.035,gold,a)
   }
   g.box(x+dx*w*1.07,top-.1,z+dz*w*1.07,w*.22,w*.85,w*.27,stone,a)
  }
  for(let j=0;j<4;j++){
    const a=roof+j*cap/4,sz=w*(1.32-j*.31)
    g.tube(x,a,z,sz,sz-.315*w,cap*.25+.06,tone(j%2?patina:slate,1.13),12)
    g.band(x,a,z,sz+.02,sz+.02,.11,j==0?gold:0x214656,12)
  }
  for(let i=0;i<6;i++)g.rod([x+sin(i*PI/3)*w*1.3,roof,z+cos(i*PI/3)*w*1.3],[x,roof+cap,z],.05,.027,gold,4)
  finial(x,roof+cap,z,1.3)
 }
 function banner(x:number,y:number,z:number,w:number,h:number){
  g.rod([x-w*.68,y,z],[x+w*.68,y,z],.052,.052,gold)
  g.mode=6
  let c=0x155262
  g.quad([x-w/2,y-h,z],[x+w/2,y-h,z],[x+w/2,y,z],[x-w/2,y,z],0x105063,c)
  g.tri([x-w/2,y-h,z],[x+w/2,y-h,z],[x,y-h-w*.46,z],0x105063)
  for(let s of [-1,1]){
    let a=x+s*w*.435
    g.quad([a,y-h,z-.018],[a+w*.035,y-h,z-.018],[a+w*.035,y,z-.018],[a,y,z-.018],gold)
  }
  let m=y-h*.52
  g.quad([x,m+w*.52,z-.035],[x+w*.245,m,z-.035],[x,m-w*.5,z-.035],[x-w*.245,m,z-.035],0xffda73)
  g.quad([x,m+w*.25,z-.054],[x+w*.115,m,z-.054],[x,m-w*.26,z-.054],[x-w*.115,m,z-.054],0x145568)
  g.mode=0
 }
 function arch(x:number,y:number,z:number,w:number,h:number,depth:number,n=14){
  const pt=(i:number,rad:number,d:number)=>vec(x+cos(i*PI/n)*rad,y+sin(i*PI/n)*rad,z+d)
  for(let i=0;i<n;i++){
   let col=tone(stone,r(.88,1.11)),a=pt(i,w,0),b=pt(i+1,w,0),c=pt(i,w,depth),d=pt(i+1,w,depth)
   g.quad(a,b,pt(i+1,w+.6,0),pt(i,w+.6,0),col)
   g.quad(a,b,d,c,0x855b49)
   g.quad(pt(i,w+.59,.04),pt(i+1,w+.59,.04),[b[0],y+h,z+.04],[a[0],y+h,z+.04],stone)
   g.quad(c,d,[d[0],y+h,z+depth],[c[0],y+h,z+depth],stone)
  }
  for(let s of [-1,1])g.box(x+s*(w+.55),y+h/2-2,z+depth/2,1.11,h+4,depth,stone)
  g.box(x,y+h,z+depth*.5,w*2+2.25,.25,depth+.36,oak)
 }
 // Terraced keep beyond the gate.
 tower(-2,43,3.8,3.55,14.4,8.4)
 tower(3,41,3,2.4,13.3,6.6)
 tower(-7.3,40,4,1.9,11.1,5.7)
 tower(7.5,37,2,2,9,5.2)
 tower(-10.2,36,2,1.45,8.1,5.1)
 g.box(-1.5,7.3,40,19,7,5,plaster)
 g.box(-1.5,11,40,19.65,.55,6,slate)
 g.box(0,6.17,37.31,4.0,4,.26,0x57383a)
 g.rod([0,8.11,37.2],[0,8.11,37.49],1.998,1.998,0x69423c,24)
 g.box(0,6.28,37.16,3.54,4,.21,0x38283a)
 g.rod([0,8.13,37.04],[0,8.13,37.21],1.77,1.77,0x38283a,24)
 for(let i=-5;i<=5;i++)g.box(i*.31,6.46,36.98,.22,4.2,.14,timber)
 for(let h of [5.43,7.86])g.box(0,h,36.84,3.47,.125,.18,0xc0995f)
 for(let s of [-1,1])banner(s*3.1,10.76,37.03,1.34,4.65)
 for(let i=-6;i<=5;i++)g.box(i*1.5,9.3,37.45,.62,2.4,.15,dark)
 arch(0,6.1,26.8,2.3,3.65,2.6)
 for(let s of [-1,1]){
   tower(4.5*s,28.8,2.4,1.87,8.65,4.35)
   block(4.5*s,28.8,2.22)
   g.box(10.3*s,5.5,29,8.5,6.1,2.5,0xb69b87)
   g.box(10.3*s,8.5,29,8.6,.33,2.83,oak)
   for(let i=0;i<6;i++)g.box((6.5+1.5*i)*s,8.98,29,.84,.83,2.36,stone)
   banner(s*4.5,10,26.79,1.17,3.14)
   block(11*s,29,6,1.9)
 }
 for(let i=-2;i<=2;i++)g.box(1.13*i,10.22,27.28,.68,.78,.9,plaster)
 for(let i=0;i<2;i++)arch(-14.6-i*7.9,5.7-i*.26,32-i*2.7,3.36,4.48,2.15,10)
 function lantern(x:number,y:number,z:number,k:number){
  trim(x,y,z,.17*k,.18*k,timber,6)
  g.tube(x,y+.1*k,z,.21*k,.265*k,.59*k,0xff8734,6,1,0,0xffebb2)
  g.mode=4;g.tube(x,y+.2*k,z,.217*k,.26*k,.41*k,0xffb03e,6,1,0,0xffeb9c);g.mode=0
  g.tube(x,y+.67*k,z,.39*k,.085*k,.28*k,slate,6)
  trim(x,y+.92*k,z,.056*k,.13*k,gold,6)
  for(let i=0;i<6;i++)g.rod([x+sin(i*PI/3)*.204*k,y+.13*k,z+cos(i*PI/3)*.204*k],[x+sin(i*PI/3)*.28*k,y+.69*k,z+cos(i*PI/3)*.28*k],.023*k,.023*k,timber,4)
 }
 for(let i=0;i<38;i++){
  const z=-6.5+.5*i,a=bridge(z),b=bridge(z+.5)
  for(let j=0;j<5;j++){
    let x=j-2.5
    g.quad([x,a,z],[x,b,z+.5],[x+1,b,z+.5],[x+1,a,z],tone(0xc3a17c,r(.91,1.08)))
  }
  for(let s of [-1,1]){
    const wall=(f:number,t:number,x:number)=>vec(s*x,bridge(z+f)-t,z+f)
    g.quad(wall(0,1.01,2.51),wall(.5,1.01,2.51),wall(.5,.005,2.51),wall(0,.005,2.51),tone(stone,r(.7,1)))
    g.rod(wall(0,0,2.32),wall(.5,0,2.32),.198,.198,0xae8364,4)
  }
 }
 for(let s of [-1,1]){
  for(let j=0;j<=8;j++){
    let x=s*2.35,z=-6.5+j*19/8,y=bridge(z)
    const end=j==0||j==8
    if(end||j==4){
      block(x,z,.65)
      g.box(x,y-.7,z,.79,3.84,.79,stone)
      for(let d of [.25,1.16])g.box(x,y+d,z,.95,.18,.95,0x635055)
      lantern(x,y+1.26,z,1.15)
      filigree(g,x,y,z)
    }else{
      g.box(x,y+.52,z,.24,1.22,.24,timber)
      g.box(x,y+1.12,z,.31,.16,.31,gold)
    }
    if(j<8){
      for(let f of [.38,.96])g.rod([x,y+f,z],[x,bridge(z+19/8)+f,z+19/8],.088,.088,oak,5)
    }
    if(end){
      let t=x+s*.84
      trim(t,y-.88,z,.09,5.29,timber,7);finial(t,y+4.38,z,.43)
      banner(t,y+4.23,z-.19,1.13,2.17)
    }
  }
 }
 function home(x:number,z:number,w:number,h:number,d:number,roof:number){
  let y=earth(x,z),front=z-d/2
  block(x,z,w*.71,d*.72)
  g.box(x,y+h/2-.6,z,w,h+1.2,d,plaster)
  g.box(x,y-.53,z,w+.22,2,d+.3,0x91746b)
  for(let f of [0,.5,1])g.box(x,y+h*f,z,w+.27,.19,d+.2,timber)
  for(let s of [-1,1]){
    let a=x+s*w*.55
    g.quad([a,y+h-.2,front-.5],[a,y+h-.2,z+d*.5+.5],[x,y+h+w*.48,z+d*.5+.5],[x,y+h+w*.48,front-.5],roof,tone(roof,1.3))
    for(let b of [-1,1]){
     g.box(x+s*w/2,y+h/2,z+b*d/2,.27,h,.27,timber)
     g.rod([a,y+h-.2,z+b*(.5+d/2)],[x,y+h+w*.48,z+b*(.5+d/2)],.135,.135,timber)
    }
    for(let b=0;b<8;b++){
     let f=b/8
     g.box(x+s*w*.55*(1-f),y+h-.18+f*(.2+.48*w),z,.12,.1,d+1.1,tone(roof,1.05))
    }
    for(let f of [.27,.74]){
      let m=y+h*f
      for(let j of [-.26,.26]){
       const win=(xx:number,zz:number,angle:number)=>{
        g.box(xx,m,zz,1.02,1.35,.17,timber,angle)
        g.box(xx,m,zz,.72,1.08,.22,0xffb764,angle)
        g.box(xx,m,zz,.085,1.1,.24,oak,angle)
        g.box(xx,m,zz,.75,.084,.24,oak,angle)
       }
       win(x+s*w/2,z+j*d,PI/2);if(s==1)win(x+j*w,front,0)
      }
    }
  }
  for(let a of [-1,1]){
    let b=z+a*d*.5
    g.tri([x-w/2,y+h,b],[x+w/2,y+h,b],[x,y+h+w*.48,b],plaster)
    g.box(x,y+h+w*.21,b,.21,w*.48,.18,timber)
  }
  g.box(x,y+.98,front,1.25,2.32,.22,timber)
  g.box(x+w*.28,y+h+w*.31,z+.64,.8,w*.64,.77,stone)
  g.box(x+w*.28,y+h+w*.62,z+.64,.99,.23,.95,timber)
 }
 home(-9,18.3,5.3,4.1,4.6,0xbf4f33);home(10,21,5.5,4.4,5.1,0xa44b34)
 home(-17,-9.6,5.4,4.3,4.3,patina);home(10,-23,5.9,4.5,4.7,0xa84433)
 home(-2,-30,6.6,4,4.4,0xc55a35);home(19,-6.8,4.8,4.7,4.2,slate)
 for(let j=0;j<4;j++){
   for(let d of [-1,1])if(j!==2||d<0)home(26+j*8.15,-19+d*9.38,5.6+j*.29,4.5+j%2,4.77,(j+d)%2?slate:0x79412f)
 }
 tower(52,-12,1.9,2.5,10,5.7);tower(53,-26,1.6,2.1,8,5.5)

 let millY=earth(-15,14.1)
 g.tube(-15,millY-2,14.1,2.9,1.51,9.1,plaster,10)
 g.tube(-15,millY+7,14.1,2.4,0,3.6,0xb43e28,10)
 for(let h of [3.8,6.9])trim(-15,millY+h,14.1,2.31,.21,timber)
 block(-15,14.1,2.8)
 const wheel=new Geo()
 for(let i=0;i<4;i++){
   let a=i*PI/2
   function pt(d:number,w:number,z=0):P{return [d*sin(a)+w*cos(a),d*cos(a)-w*sin(a),z]}
   wheel.rod(pt(0,0),pt(4.12,0),.14,.073,oak)
   wheel.quad(pt(.88,.02),pt(.88,1),pt(4,1),pt(4,.02),0xffcf80,0xffefbf)
   for(let j=0;j<9;j++)wheel.rod(pt(1+j*.37,0,-.04),pt(1+j*.37,1,-.04),.03,.03,oak,4)
 }
 wheel.rod([0,0,-.44],[0,0,.47],.32,.32,timber)
 return {wheel,millY}
}
