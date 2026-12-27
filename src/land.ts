import {inside} from '../shared/rules.mjs'
import {abs,clamp,cos,exp,hypot,max,min,mix,PI,sin,smooth} from './geo'
export const left=(x:number)=>-3.6+sin(x*.35)*.86+sin(x*.8)*.52
export const right=(x:number)=>9.4+sin(x*.42)*.65+sin(x*.96)*.45
export const path=(z:number)=>.67*sin((z+4)*.52)*smooth(-5,-12,z)+1.4*sin((z-10)*.36)*smooth(9,15,z)
export const terrace=(z:number)=>3.2+clamp((z-24)/4)*2
export const lanternBridge=(z:number)=>3.2+sin(PI*clamp((z+9)/21))*.95
export function earth(x:number,z:number){
 if(x< -28&&z>6)return -1.7
 if(x>=30&&z>=11.4)return terrace(z)
 if(x>=30&&z>=-10&&z< -6)return 3.2
 if(x>=30&&z>=-6)return mix(-1.6,3.2,max(1-smooth(-6,-4,z),smooth(9,11.4,z)))

 if(x>50&&z< -6)return mix(3.13,-3.3,smooth(52.4,54,x))
 let bank=max(left(x)-z,z-right(x))
 let rough=sin(x*.45+sin(z))*.11+.11*cos(.51*z-x*.21)+.53*sin(.25*x)*cos(.24*z)
 let valley=.82+smooth(10,31,z)*3.9+smooth(7,28,abs(x))*2.3+smooth(-21,-37,z)*4.7
 let hill=2.4*exp(-((x-17)**2+(z-17)**2)/63)+1.4*exp(-((x+15)**2+(z+13)**2)/51)
 let land=valley+hill+rough*(.07+.93*smooth(1.6,5.6,abs(x-path(z))))
 if(z< -6){
   land=mix(land,3.11+.18*sin(z*.49)+.13*cos(x),smooth(21,29,x))
   land=mix(land,-2.4,smooth(47,59,-x))
 }
 return mix(mix(-1.4,land,smooth(-1.8,2.1,bank)),-1.7,smooth(19,27,-x)*smooth(6,14,z))
}
export function bridge(z:number){return .85+1.1*sin(PI*clamp((z+6.5)/19))}
export function ground(x:number,z:number){
 if(x< -80&&z<=-84)return 9+3*smooth(99,106,-z)
 if(x< -80&&z< -71)return 3.2+5.8*smooth(71,84,-z)
 if(x>78&&z<=-84)return 22+3.1*smooth(99,106,-z)
 if(x>78&&z< -71&&z> -84)return 19.3+2.7*smooth(71,84,-z)
 if(x>=78&&z< -30&&z>=-72)return 19.3+(x<87?.66*sin(PI*(x-78)/9):0)
 if(z<=-84&&abs(x)<=19)return 14+2.7*smooth(99,105,-z)
 if(z< -70&&z> -84&&abs(x)<2.78)return 11.1+2.9*smooth(72,84,-z)
 if(z<=-80&&x>=16)return 11.6+3.45*smooth(97,105,-z)
 if(z< -68&&z> -80&&abs(x-46)<2.57)return 15.36-3.76*smooth(68,80,-z)
 if(z<=-80&&x< -19)return -.75+3*smooth(97,105,-z)
 if(z< -68&&z> -80&&abs(x+48)<2.57)return 3.24-3.99*smooth(68,80,-z)
 if(x>=-76&&x<=-34&&z>=90)return 6.85-1.6*smooth(102,110,z)
 if(abs(x+56)<3.15&&z>82)return 7.3-.45*smooth(82,90,z)
 if(x< -80&&z>=90)return 13.45+1.6*smooth(102,110,z)
 if(abs(x+105)<2.57&&z>84)return 12+1.45*smooth(84,90,z)
 if(x<=-76&&z>45)return 9+smooth(96,103,-x)*3
 if(x< -63&&x> -76&&abs(z-63)<2.57)return 4.65+smooth(62,67,z)*2.65*(1-smooth(63,76,-x))+4.35*smooth(63,76,-x)
 if(x>=-30&&x<=16&&z>=90)return 8.3+1.6*smooth(102,110,z)
 if(abs(x+24)<3.15&&z>82)return 7.3+smooth(82,90,z)
 if(x>=19&&x<=65&&z>=90)return 11.25+1.6*smooth(102,110,z)
 if(abs(x-42)<3.15&&z>82)return 10.8+.45*smooth(82,90,z)
 if(x>80&&z>=90)return 17.45+1.85*smooth(102,110,z)
 if(x>102.52&&x<107.48&&z>82)return 15+2.45*smooth(82,90,z)
 if(x>=76&&z>45)return 12.35+smooth(92,100,x)*2.65
 if(x>64&&x<76&&abs(z-58)<2.51)return 8.15+smooth(64,76,x)*4.2
 if(x< -12&&z>=50)return 4.65+smooth(62,67,z)*2.65
 if(z>40&&abs(x+41)<3)return 2.2+smooth(41,50,z)*2.45
 if(z>=50)return 8.15+smooth(62,67,z)*2.65
 if(z>41&&abs(x-42)<3)return 5.2+smooth(41,50,z)*2.95
 if(x<=-88&&z< -28&&z> -75)return 3.2+1.68*smooth(107,114,-x)
 if(x< -78&&x> -88&&abs(z+51)<2.57)return 4.88-1.68*smooth(78,88,-x)
 if(x<=-34&&z<=-34)return 3.24+smooth(50,56,-x)*1.64
 if(x< -22&&x> -34&&abs(z+48)<2.51)return 8.6-smooth(22,34,-x)*5.36
 if(x>=34&&z< -34)return 15.36+smooth(50,56,x)*3.94
 if(x>22&&x<34&&abs(z+51)<2.51)return 8.6+smooth(22,34,x)*6.76
 if(z<=-40)return 8.6+smooth(52,56,-z)*2.5*(1-smooth(20,22,x)*(1-smooth(2.5,4,abs(z+51))))
 if(z< -30&&abs(x-7)<3.15)return mix(earth(x,z),8.6,smooth(30,39,-z))
 if(x< -270&&z>=4&&z<45)return 4.41+2.55*smooth(270,278,-x)-1.96*smooth(19,25,z)
 if(x< -222&&z>=4&&z<45)return 7.26-2.85*smooth(222,230,-x)-1.96*smooth(19,25,z)
 if(x< -174&&z>=4&&z<45)return 3.8+3.46*smooth(174,182,-x)+1.85*smooth(19,25,z)
 if(x< -126&&z>=4&&z<45)return 6.16-2.36*smooth(126,134,-x)+1.4*smooth(19,25,z)
 if(x>318&&z>=4&&z<45)return 13.2+3.71*smooth(318,326,x)-1.51*smooth(19,25,z)
 if(x>270&&z>=4&&z<45)return 15.76-2.56*smooth(270,278,x)-2.11*smooth(19,25,z)
 if(x>222&&z>=4&&z<45)return 13.97+1.79*smooth(222,230,x)+1.55*smooth(19,25,z)
 if(x>174&&z>=4&&z<45)return 11.42+2.55*smooth(174,182,x)+1.98*smooth(19,26,z)
 if(x>126&&z>=4&&z<45)return 9.3+smooth(126,134,x)*2.12+smooth(20,25,z)*1.66
 if(x>=96&&z>=9&&z<45)return 7.7+1.6*smooth(96,102,x)+1.66*smooth(20,25,z)*smooth(96,102,x)
 if(x>52&&z>9)return 5.2+smooth(73,77,x)*2.5
 if(x< -79&&z>=2&&z<45)return 4.8+smooth(79,86,-x)*(1.36+1.55*smooth(19,25,z))
 if(x<=-28&&z>=8)return 2.2+smooth(52,56,-x)*2.6
 if(x< -18&&abs(z-17)<2.78)return mix(earth(-18,z),2.2,smooth(18,28,-x))+.35*sin(PI*clamp((-x-18)/10))
 if(abs(x-42)<2.57&&z>=-9&&z<=12)return lanternBridge(z)
 if(x>=49&&z< -6)return mix(earth(x,z),3.2,smooth(49,50,x))
 let h=earth(x,z)
 if(abs(x)<2.57&&z>=-6.5&&z<=12.5)h=max(h,bridge(z))
 return h
}
export const obstacles:{x:number,z:number,rx:number,rz:number,wall?:number}[]=[]
const cells=new Map<number,typeof obstacles>()
const cell=(x:number,z:number)=>Math.floor(x/4)*256+Math.floor(z/4)
const empty:typeof obstacles=[]
export const nearby=(x:number,z:number)=>cells.get(cell(x,z))||empty
export function block(x:number,z:number,rx:number,rz=rx,wall?:number){
 const o={x,z,rx,rz,wall}
 obstacles.push(o)
 for(let i=Math.floor((x-rx)/4);i<=Math.floor((x+rx)/4);i++){
   for(let j=Math.floor((z-rz)/4);j<=Math.floor((z+rz)/4);j++){
     const id=i*256+j
     let bucket=cells.get(id)
     if(!bucket){bucket=[];cells.set(id,bucket)}
     bucket.push(o)
   }
 }
}
// A square pavilion needs its corners protected too. The extra walking
// clearance leaves room for the character and the camera's near plane.
export function blocksCamera(x:number,z:number,y:number){
 const group=nearby(x,z)
 for(let i=0;i<group.length;i++){
   const o=group[i]
   if(o.rx<=.49)continue
   const dx=abs(x-o.x),dz=abs(z-o.z)
   if(o.wall){
     if(dx<o.rx-.52&&dz<o.rz-.52&&y<o.wall)return true
   }else if((dx/o.rx)**2+(dz/o.rz)**2<.89&&y<ground(o.x,o.z)+6.8)return true
 }
 return false
}
export function walkable(x:number,z:number){
 if(!inside(x,z))return false
 if(x>30&&z>=-8&&z<12)return true
 if(x>=-79&&z>-5.9&&z<12.1&&abs(x)>2.01&&(abs(x)<2.78||earth(x,z)<.14))return false
 return !nearby(x,z).some(o=>o.wall?abs(x-o.x)<o.rx&&abs(z-o.z)<o.rz:((x-o.x)/o.rx)**2+((z-o.z)/o.rz)**2<1)
}
export {gems as crystals} from '../shared/rules.mjs'
