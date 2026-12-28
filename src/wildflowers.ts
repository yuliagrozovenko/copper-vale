import {Geo,cos,sin,vec,tone,blend,type P} from './geo'
import {earth,left,right,path} from './land'

// Independent of the world generator. Low detail retains the leading
// stalks of each clump in the same place. Both sides share the grass tiles.
export function wildflowers(g:Geo,low:boolean){
 let seed=341083
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const hue=[0x8870ce,0xed9d2c,0x729de6,0xc0699e,0xffefd7]
 function plant(x:number,z:number,h:number,angle:number,c:number,reed:boolean){
   const y=earth(x,z)-.06
   const dx=cos(angle),dz=sin(angle)
   const tip=vec(x+h*dx*.17,y+h,z+h*dz*.17)
   const point=(u:number,w:number):P=>[x+h*(dx*u*.17-dz*w),y+h*u,z+h*(dz*u*.17+dx*w)]
   const base=0x284326,leaf=reed?0x97ad54:0x83a748
   g.plant(point(0,-.013),point(0,.013),tip,base,base,leaf,0,0,2)
   // Broad leaves arch away from the crown. The middle vein only moves
   // half as far as the point and the root remains planted in the soil.
   const count=low?3:5
   for(let j=0;j<count;j++){
     const a=angle+j*2.39,b=cos(a),d=sin(a)
     const m=h*(.37+.16*sin(a*3.1)),w=h*(reed?.037:.071)
     const heel=vec(x,y,z),end=vec(x+b*m,y+h*(reed?.72+.12*d:.16+.12*b),z+d*m)
     const u=vec(x+b*m*.41+d*w,y+h*.37,z+d*m*.41-b*w)
     const v=vec(x+b*m*.41-d*w,y+h*.37,z+d*m*.41+b*w)
     g.plant(heel,u,v,base,0x487037,leaf,0,1,1)
     g.plant(u,v,end,0x487037,leaf,tone(leaf,1.27),1,1,2)
   }
   if(reed){
     const a=point(.76,0),b=point(.89,.035),d=point(.89,-.035)
     g.plant(a,b,tip,0x562b16,0x965c2d,0xf7cd80)
     g.plant(a,d,tip,0x613617,0xab6531,0xf7cd80)
     return
   }
   // Lupine stalk. The lower flowers are open, the upper buds still pale.
   const petals=low?5:10
   for(let j=0;j<petals;j++){
     const t=j/petals,a=angle+j*2.4,r=h*(.107-.058*t)
     const root=point(.69+.31*t,0)
     const edge=(f:number,k:number)=>vec(root[0]+r*cos(a+f),root[1]+k*h,root[2]+r*sin(a+f))
     const lip=blend(c,0xfff6dc,t*.67),back=tone(c,.57)
     const u=edge(-.71,.042),v=edge(.71,.056)
     g.plant(root,u,v,back,lip,blend(lip,0xffefb4,.32))
     if(!low)g.plant(root,v,edge(.02,.102),back,lip,0xffecd3)
   }
 }
 for(const bank of [-1,1])for(const side of [-1,1])for(let i=0;i<16;i++){
   const reeds=i>=11,far=2.1+.44*(i-11)
   const z=bank<0?-7.7-i*1.35:12.4+i*1.12
   const x=reeds?side*(far+1.3+rand()):path(z)+side*(2.08+rand()*.63)
   const center=reeds?(bank<0?left(x)-.54:right(x)+.54):z
   const c=hue[Math.floor(rand()*hue.length)]
   for(let j=0;j<7;j++){
     const angle=rand()*6.28,r=.46*rand()
     const h=(reeds?.63:.36)+rand()*.4
     if(j>=(low?(reeds||i>7?2:3):5))continue
     const u=x+r*cos(angle),v=center+r*sin(angle)
     if(!reeds&&Math.abs(u-path(v))<1.88)continue
     plant(u,v,h,angle,c,reeds)
   }
 }
}
