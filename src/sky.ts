import {Vector4} from '@babylonjs/core/Maths/math.vector'
import type {Scene} from '@babylonjs/core/scene'
import type {ShaderMaterial} from '@babylonjs/core/Materials/shaderMaterial'
import {weatherAt,stormAt} from '../shared/sky.mjs'
import {Geo} from './geo'

// Each triangle stores the same seed at all three vertices. The GPU unwraps
// the field around the eye, so an individual drop never stretches on wrap.
export function atmosphere(s:Scene,mat:ShaderMaterial,low:boolean,sun=new Vector4(),onThunder?:(angle:number)=>void){
 const climate=new Vector4(),bolt=new Vector4()
 const pulse={id:0,strength:0,angle:0,delay:0,seed:0}
 let previous=NaN,lastRoll=-Infinity,previousStorm=false
 mat.setVector4('lightning',bolt)
 let seed=5479
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 function field(){
   const g=new Geo()
   g.mode=8
   for(let i=0;i<(low?395:965);i++){
     const x=-300+rand()*19,y=rand()*11,z=rand()*19
     g.tri([x,y,z],[x+.0625,y,z],[x,y+.0625,z],0x000000,0xff0000,0x00ff00)
   }
   const m=g.make('Осадки',s,mat)
   m.alwaysSelectAsActiveMesh=true;m.isPickable=false
   return m
 }
 let drops:ReturnType<typeof field>|undefined
 let last=0,current=weatherAt(0),lastLight='',lastWeather='',quiet=false,px=0,pz=0
 return (now:number,x:number,z:number,lighting:string,weather:string,lean=low,reduced=false)=>{
   if(lean!==low){
     low=lean;last=0
     drops?.dispose();drops=undefined;seed=5479
   }
   if(Math.abs(now-last)>120||last===0||lastLight!==lighting||lastWeather!==weather||
      reduced!==quiet||Math.abs(x-px)+Math.abs(z-pz)>3){
     lastLight=lighting;lastWeather=weather;quiet=reduced;px=x;pz=z
     current=weatherAt(now,lighting,weather,x,z)
     last=now
     const {height,angle,night,amber,fog,rain,snow}=current
     mat.setFloat('night',night)
     mat.setVector4('solar',sun.set(Math.cos(angle),height,amber,fog))
     mat.setVector4('climate',climate.set(rain,snow,low?1:0,reduced?0:1))
     const show=!reduced&&rain+snow>.02
     if(show&&!drops)drops=field()
     if(drops&&drops.isEnabled()!==show)drops.setEnabled(show)
   }
   if(current.storm>0){
     const {id,strength,angle,delay,seed}=stormAt(now,current.storm,reduced,pulse)
     if(strength>0||bolt.z>0)mat.setVector4('lightning',bolt.set(Math.sin(angle),Math.cos(angle),strength,seed))
     const arrival=now-delay
     if(current.storm>.16&&previousStorm&&id>lastRoll&&delay>=0&&delay<300&&previous<arrival){
       onThunder?.(angle)
       lastRoll=id
     }
   }else if(bolt.z>0)mat.setVector4('lightning',bolt.set(0,0,0,0))
   previousStorm=current.storm>0
   previous=now
   return current.title
 }
}
