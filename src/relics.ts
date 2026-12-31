import type {Scene} from '@babylonjs/core/scene'
import type {ShaderMaterial} from '@babylonjs/core/Materials/shaderMaterial'
import {Geo,cos,sin,PI,tau,vec,clamp,smooth} from './geo'
import {lanterns} from '../shared/lanterns.mjs'
import {crystals,ground,left,right} from './land'

// Order is part of the save format. A silhouette, number of facets and orbit
// distinguish each stone even when players cannot easily distinguish colours.
export const stones=[
 {name:'Аметист',cut:6,color:0x9c44ff,edge:0xffcbff,speed:1.41,tilt:.17},
 {name:'Аквамарин',cut:8,color:0x14b8dd,edge:0x9affff,speed:-.88,tilt:.32},
 {name:'Янтарь',cut:5,color:0xff871a,edge:0xffef99,speed:1.17,tilt:.47},
 {name:'Изумруд',cut:7,color:0x10ba73,edge:0xaaffcf,speed:-1.64,tilt:.23},
 {name:'Рубин',cut:4,color:0xf01c59,edge:0xffb995,speed:1.92,tilt:.38}
]
export function nearestStone(x:number,z:number,found:readonly number[]){
 let index=-1,distance=Infinity
 for(let i=0;i<crystals.length;i++){
   if(found.includes(i))continue
   const [gx,gz]=crystals[i],d=(x-gx)**2+(z-gz)**2
   if(d<distance){index=i;distance=d}
 }
 return index
}
// Keep the turning point beyond the post radius. The extra clearance
// lets a hero take a full movement tick before the next heading change.
function bridgeEntry(x:number,z:number){
 const south=z<=left(x)
 const nearBank=south?z> -7.36:z<13.36
 return {x:nearBank&&Math.abs(x)>2.01?Math.sign(x)*3.5:0,z:south?-7.65:13.65}
}
export function waypoint(x:number,z:number,index:number){
 const lamp=lanterns[index-crystals.length]
 // Two obstacles on the south-east approach overlap the direct line
 // from the bridge to the ruby. Pass south of both, in either direction.
 if(index===4&&z< -7.36&&x<10.8&&z> -16)return {x:11,z:-15.68}
 if(index!==4&&x>9.15&&x<16&&z> -17.1&&z< -13.6)return {x:8.75,z:-16.9}
 // A bend can put dry land inside the bridge's longitudinal span.
 // Keep actors already on the deck heading along it.
 const side=Math.abs(x)
 const outside=side>1.45&&(z<=-5.9||z>=12.1)||
   side>2.01&&(z<=left(x)||z>=right(x))
 if(lamp){
   if(outside)return bridgeEntry(x,z)
   return {x:lamp.pad,z:lamp.z}
 }
 const [gx,gz]=crystals[index]
 const north=gz>right(gx)
 if(north?z<13.36:z> -7.36){
   if(outside)return bridgeEntry(x,z)
   return {x:0,z:north?13.65:-7.65}
 }
 return {x:gx,z:gz}
}
export function placeCrystals(s:Scene,mat:ShaderMaterial){
 return crystals.map(([xx,zz],index)=>{
   const {cut,color,edge,tilt,speed}=stones[index]
   const g=new Geo()
   g.tube(0,.01,0,.62,.53,.14,0x44435a,10)
   g.mode=12
   g.tube(0,.15,0,.54,.51,.046,0xc88937,10)
   g.tube(0,.196,0,.47,.39,.083,0x344263,10)
   for(let i=0;i<cut;i++){
     const a=tau*i/cut,u=cos(a),v=sin(a)
     g.rod([.39*u,.22,.39*v],[.49*u,.44,.49*v],.075,.012,0xf2bc5e,4,false)
     g.mode=4
     g.tri([.31*u-.054*v,.288,.31*v+.054*u],[.31*u+.054*v,.288,.31*v-.054*u],[.16*u,.288,.16*v],edge,color,color)
     g.mode=12
   }
   const base=g.make('Алтарь · '+stones[index].name,s,mat)
   base.position.set(xx,ground(xx,zz)-.025,zz)
   base.freezeWorldMatrix()
   const shoulder=.09+(index%3)*.06,width=.23+.021*index
   const rim=(i:number)=>vec(width*cos(i*tau/cut),shoulder,width*sin(i*tau/cut))
   const crown=(i:number)=>vec(width*.62*cos((i+.5)*tau/cut),.34,width*.62*sin((i+.5)*tau/cut))
   for(let i=0;i<cut;i++){
     const a=rim(i),b=rim(i+1),c=crown(i)
     g.mode=5
     g.tri([0,-.52,0],a,b,color,i%2?edge:color,color)
     g.tri(a,b,c,color,edge,edge)
     g.tri(c,b,crown(i+1),color,color,edge)
     g.tri(c,crown(i+1),[0,.49,0],edge,color,0xffffff)
     g.mode=4
     g.rod([0,-.52,0],a,.004,.012,edge,3,false)
     g.rod(a,b,.011,.011,edge,3,false)
   }
   const gem=g.make(stones[index].name,s,mat)
   gem.parent=base;gem.position.y=1.28
   // One combined filigree mesh for orbit, asymmetric star and satellite gems.
   const point=(a:number,r:number)=>vec(r*cos(a),r*sin(a)*.59,r*sin(a)*.81)
   for(let j=0;j<40;j++){
     const a=j*tau/40
     if(j%10<2)continue
     g.quad(point(a,.567),point(a,.58),point(a+tau/40,.58),point(a+tau/40,.567),j%10<6?edge:color)
   }
   for(let j=0;j<index+2;j++){
     const [a,b,c]=point(j*tau/(index+2),.59)
     g.tube(a,b-.095,c,0,.043,.095,color,4,1,0,edge)
     g.tube(a,b,c,.043,0,.095,edge,4)
   }
   const halo=g.make('Созвездие · '+stones[index].name,s,mat)
   halo.parent=base
   let collected=-1,found=false,next=0
   function setFound(value:boolean,t:number,animate:boolean){
     if(value===found)return
     found=value;collected=value&&animate?t:-1;next=0
     if(!value)gem.scaling.setAll(1)
     gem.setEnabled(!value||collected>=0);halo.setEnabled(!value||collected>=0)
   }
   function update(t:number,x:number,z:number,economy=false,reduce=false){
     const d=(xx-x)**2+(zz-z)**2
     const visible=d<(economy?22:34)**2
     if(visible!==base.isEnabled())base.setEnabled(visible)
     if(!visible||found&&collected<0)return
     if(collected>=0){
       const age=reduce?1:clamp((t-collected)/.56)
       if(age>=1){collected=-1;gem.setEnabled(false);halo.setEnabled(false);return}
       const k=smooth(0,1,age)
       gem.position.set((x-xx)*k,1.28+.61*sin(k*PI), (z-zz)*k)
       gem.rotation.y=t*speed+k*PI;gem.scaling.setAll(1-k)
       halo.position.y=1.28*(1-k)+.36*k;halo.rotation.x=(1-k)*tilt+k*.62
       halo.scaling.setAll((1+1.54*k)*(1-smooth(.73,1,k)))
       return
     }
     if(d>100&&t<next)return
     next=t+(economy?.16:.09)
     const phase=reduce?index:t*speed+index
     const approach=reduce?0:1-smooth(2,7,Math.sqrt(d))
     gem.position.set(0,1.28+(reduce?0:.104*sin(phase*1.6)+.12*approach),0)
     gem.rotation.set(tilt*.35*sin(phase),phase,tilt*.46*cos(phase))
     const show=!economy?d<17**2:d<8**2
     if(halo.isEnabled()!==show)halo.setEnabled(show)
     if(show){
       halo.position.y=gem.position.y
       halo.rotation.set(tilt*cos(phase*.56),-phase*.78,.29*sin(phase*.64))
       halo.scaling.setAll(1+.16*approach)
     }
   }
   return {gem,halo,base,xx,zz,get found(){return found},setFound,update}
 })
}

// A ground-level compass with a hollow centre so a warning remains legible.
export function trailMarker(s:Scene,mat:ShaderMaterial){
 const g=new Geo()
 g.mode=4
 for(const sign of [-1,1]){
   for(let step=0;step<2;step++){
     const z=-step*.19
     g.quad([0,0,z],[sign*.23,0,z-.2],[sign*.19,0,z-.26],[0,0,z-.086],step?0xdf8c28:0xffef99)
   }
 }
 const arrow=g.make('След кристалла',s,mat)
 arrow.setEnabled(false);arrow.isPickable=false
 return (t:number,x:number,z:number,index:number,reduce:boolean)=>{
   if(index<0){if(arrow.isEnabled())arrow.setEnabled(false);return}
   const dest=waypoint(x,z,index),yaw=Math.atan2(dest.x-x,dest.z-z)
   const range=1.48+(reduce?0:.1*sin(t*3))
   const u=x+range*sin(yaw),v=z+range*cos(yaw)
   arrow.position.set(u,ground(u,v)+.24,v);arrow.rotation.y=yaw
   if(!arrow.isEnabled())arrow.setEnabled(true)
 }
}
