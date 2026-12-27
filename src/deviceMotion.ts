import type {Scene} from '@babylonjs/core/scene'
import type {ShaderMaterial} from '@babylonjs/core/Materials/shaderMaterial'
import type {Mesh} from '@babylonjs/core/Meshes/mesh'
import {devices} from '../shared/tide.mjs'
import {deviceProfiles,type DeviceFamily,type DeviceProfile} from './deviceProfiles'
import {ground} from './land'
import {Geo,sin,cos,tau,PI,smooth,blend,tone,vec,type P} from './geo'

// A hollow centre keeps the device, characters and danger markings legible.
// Positions below are local metres, much smaller than the combat telegraphs.
const rim=(a:number,r:number,y=0):P=>[r*sin(a),y,r*cos(a)]
const ivory=0xfffacf
function glint(g:Geo,a:number,r:number,y:number,h:number,w:number,c:number){
 const top=rim(a,r,y+h),foot=rim(a,r,y-h)
 g.tri(foot,rim(a-w,r,y),top,c,ivory,c)
 g.tri(top,rim(a+w,r,y),foot,ivory,c,c)
}
function arc(g:Geo,a:number,sweep:number,r:number,w:number,y:number,lift:number,c:number){
 const at=(u:number,inside:boolean)=>rim(a+u*sweep,r-(inside?w*sin(PI*u):0),y+u*lift)
 for(let j=0;j<10;j++){
   const u=j/10,v=(j+1)/10
   g.quad(at(u,true),at(v,true),at(v,false),at(u,false),c,blend(c,ivory,.74))
 }
}

const draw:Record<DeviceFamily,(g:Geo,c:number)=>void>={
 fire(g,c){
   for(let j=0;j<9;j++){
     const a=j*tau/9,h=.73+.24*sin(j*4.12)
     const tip=rim(a+.18,.79,h),root=rim(a,.73),heart=rim(a+.033,.92,.26*h)
     for(const side of [-1,1]){
       const edge=rim(a+.096*side,.81,.39*h)
       g.tri(root,edge,heart,0xffd459,c,ivory)
       g.tri(heart,edge,tip,0xffdd85,c,0xff5532)
     }
     glint(g,a-.1,.84,h+.065,.044,.023,c)
   }
 },
 water(g,c){
   for(let j=0;j<4;j++){
     const a=j*PI/2
     arc(g,a,1.4,.93,.077,.055,.12,c)
     arc(g,a+.66,1.39,.69,.041,.19,.083,c)
     for(let i=0;i<2;i++)glint(g,a+i*.75,.865,.53-.2*i,.115,.033,c)
   }
 },
 wind(g,c){
   for(let j=0;j<3;j++){
     const a=j*tau/3
     arc(g,a,2.95,.89,.103,0,.98,c)
     arc(g,a+.34,2.74,.784,.033,.02,1.03,ivory)
     glint(g,a+2.72,.87,.94,.068,.04,c)
   }
 },
 gear(g,c){
   const metal=blend(c,0x71412d,.55)
   for(let j=0;j<12;j++){
     const a=j*PI/6,b=a+PI/6
     g.quad(rim(a,.653),rim(b,.653),rim(b,.838,.091),rim(a,.838,.091),metal,c)
     g.quad(rim(a+.104,.81,.083),rim(b-.104,.81,.083),rim(b-.146,.98,.12),rim(a+.146,.98,.12),c,ivory)
     g.quad(rim(a,.653),rim(b,.653),rim(b,.653,.185),rim(a,.653,.185),c,metal)
     if(j%2===0)glint(g,a,.658,.245,.073,.047,ivory)
   }
 },
 chime(g,c){
   for(let j=0;j<6;j++){
     const a=j*PI/3,h=.56+.2*cos(j*2.33)
     const top=rim(a,.83,h+.14),mid=rim(a,.84,h-.049)
     for(const side of [-1,1]){
       const waist=rim(a+.087*side,.81,h)
       const lip=rim(a+side*.163,.81,h-.176)
       g.tri(top,waist,mid,c,ivory,c)
       g.quad(waist,mid,rim(a,.912,h-.176),lip,c,ivory)
     }
     glint(g,a,.84,h-.235,.056,.042,c)
     g.rod(top,rim(a+.069,.76,.98),.009,.004,c,3,false)
   }
 },
 bloom(g,c){
   for(let j=0;j<10;j++){
     const a=j*PI/5,h=j%2?.54:.91
     const root=rim(a,.55),tip=rim(a,.96,h),fold=rim(a,.906,.43*h)
     for(const d of [-1,1]){
       const edge=rim(a+.176*d,.797,.59*h)
       g.tri(root,edge,fold,0x57955d,c,ivory)
       g.tri(fold,edge,tip,ivory,c,blend(c,ivory,.54))
     }
     if(j%2===0)glint(g,a,.706,.93,.071,.043,ivory)
   }
 },
 light(g,c){
   for(let j=0;j<12;j++){
     const a=j*PI/6,h=j%3===0?1:.59
     const peak=rim(a,.78,h),core=rim(a,.926,.29),base=rim(a,.72)
     for(const d of [-1,1]){
       const edge=rim(a+.102*d,.77,.32)
       g.tri(base,core,edge,c,ivory,c)
       g.tri(edge,core,peak,c,ivory,0xffffff)
       g.tri(edge,rim(a+.203*d,.79,.37),rim(a,.77,.401),c,ivory,c)
     }
   }
 },
 stone(g,c){
   for(let j=0;j<7;j++){
     const a=j*tau/7,h=.49+.24*sin(j*2.51)
     const base=rim(a,.73),tip=rim(a+.082,.85,h+.25)
     const spine=rim(a,.938,h),shadow=tone(c,.48)
     for(const d of [-1,1]){
       const foot=rim(a+.097*d,.72,.07)
       const edge=rim(a+.133*d,.819,h+.063*d)
       g.quad(base,foot,edge,spine,shadow,d<0?c:blend(c,ivory,.42))
       g.tri(edge,tip,spine,c,ivory,shadow)
     }
   }
 }
}

function resonance(g:Geo){
 for(let j=0;j<8;j++){
   const a=j*PI/4
   arc(g,a,.58,.976,.035,0,.013,0xffc777)
   glint(g,a+.68,.97,.113+.128*(j%2),.102,.031,0xffce81)
 }
}

type Entry={mesh:Mesh,family:DeviceFamily,color:number,stamp:number}
type Action={index:number,mesh:Mesh,echo?:Mesh,age:number,span:number,still:boolean,economy:boolean,y:number}
function heading(seed:number){return tau*seed/65536}

export function deviceMotion(s:Scene,mat:ShaderMaterial){
 const cache:Entry[]=[],echoes:Mesh[]=[],active:Action[]=[]
 let stamp=0,marker:Mesh|undefined,marked=-1,floorIndex=-1,floor=0,nextHint=-1,stillHint=false
 const g=new Geo()
 // Device colours can be specified by the quest. A small LRU keeps
 // those colours intact without retaining a mesh for every station.
 function acquire(profile:DeviceProfile){
   const {family,color}=profile
   let matching:Mesh|undefined,oldest:Entry|undefined
   for(const entry of cache){
     if(entry.family===family&&entry.color===color){
       if(!entry.mesh.isEnabled()){
         entry.stamp=++stamp;entry.mesh.setEnabled(true)
         return entry.mesh
       }
       matching=entry.mesh
     }
     if(!entry.mesh.isEnabled()&&(!oldest||entry.stamp<oldest.stamp))oldest=entry
   }
   if(cache.length>=8&&oldest){
     cache.splice(cache.indexOf(oldest),1)
     oldest.mesh.dispose()
   }
   let mesh:Mesh
   if(matching)mesh=matching.clone(matching.name,null,true)
   else{
     g.mode=4;draw[family](g,color)
     mesh=g.make('Отклик устройства · '+family,s,mat)
   }
   mesh.metadata={fxInstance:true,deviceFamily:family}
   cache.push({family,color,mesh,stamp:++stamp})
   return mesh
 }
 function accent(){
   for(const mesh of echoes)if(!mesh.isEnabled()){mesh.setEnabled(true);return mesh}
   let mesh:Mesh
   if(echoes.length)mesh=echoes[0].clone(echoes[0].name,null,true)
   else{g.mode=4;resonance(g);mesh=g.make('Обертон устройства',s,mat)}
   mesh.metadata={fxInstance:true}
   echoes.push(mesh)
   return mesh
 }
 function visible(x:number,y:number,z:number,economy:boolean){
   const camera=s.activeCamera
   if(!camera)return true
   const eye=camera.parent?camera.globalPosition:camera.position
   if((x-eye.x)**2+(z-eye.z)**2>(economy?25*25:34*34))return false
   // The previous view matrix can be one frame behind a quick turn.
   // Keep a generous margin around the whole effect.
   const planes=s.frustumPlanes
   if(planes)for(let i=0;i<planes.length;i++){
     const plane=planes[i],n=plane.normal
     if(n.x*x+n.y*(y+.82)+n.z*z+plane.d< -2.2)return false
   }
   return true
 }
 function hideHint(){
   if(marker)marker.setEnabled(false)
   marker=undefined;marked=-1
 }
 function release(slot:number){
   const a=active[slot]
   a.mesh.setEnabled(false);a.echo?.setEnabled(false)
   active.splice(slot,1)
 }
 function pose(a:Action){
   const {index,age,mesh,y}=a,{x,z}=devices[index]
   const {family,seed,accent:delay}=deviceProfiles[index]
   const start=heading(seed)
   if(a.still){
     mesh.position.set(x,y+.22,z);mesh.scaling.set(.91,.42,.91);mesh.rotation.set(0,start,0)
     return
   }
   const open=smooth(0,delay,age),u=Math.max(0,(age-delay)/(a.span-delay))
   const fade=1-smooth(.59,1,u),ease=1-(1-u)**2,beat=sin(PI*u)
   const sign=seed&1?1:-1
   let r=.66+.24*open,h=.16+.64*open,lift=.148,yaw=start,tilt=0
   switch(family){
     case 'fire':lift+=.81*ease;h*=1-.56*u;r+=.07*beat;yaw+=sign*.46*ease;break
     case 'water':r+=.48*ease;h*=1-.76*u;lift+=.078*beat;yaw-=.63*ease;break
     case 'wind':lift+=.57*ease;yaw+=sign*(.44*open+3.16*ease);tilt=.105*beat;break
     case 'gear':yaw+=sign*(.25*open+PI/3*smooth(0,.71,u));lift+=.29*open+.12*beat;break
     case 'chime':lift+=.21*open+.19*ease;tilt=.19*beat*sin(u*PI*4);yaw+=.44*beat;break
     case 'bloom':h*=1-.5*ease;r+=.22*ease;lift+=.32*ease;yaw+=sign*.48*ease;break
     case 'light':lift+=.42*ease;h+=.28*beat;r-=.15*beat;yaw+=sign*.78*ease;break
     case 'stone':lift+=.33*beat;r+=.17*ease;tilt=.12*sign*beat;break
   }
   mesh.position.set(x,y+lift,z);mesh.rotation.set(tilt,yaw,0)
   mesh.scaling.set(r*fade,h*fade,r*fade)
   if(!a.economy&&age>=delay){
     const echo=a.echo??=accent(),scale=(.74+.59*ease)*fade
     echo.position.set(x,y+.16+.16*beat,z)
     echo.rotation.set(0,start-sign*.86*ease,0)
     echo.scaling.set(scale,(.29+.57*beat)*fade,scale)
   }
 }
 return {
   trigger(index:number,reduced:boolean,economy:boolean){
     const q=devices[index],p=deviceProfiles[index]
     if(!p||!q)return
     if(index===marked)hideHint()
     const y=ground(q.x,q.z)
     if(!visible(q.x,y,q.z,economy))return
     for(let i=active.length-1;i>=0;i--)if(active[i].index===index)release(i)
     if(active.length===2)release(0)
     const span=reduced?.32:p.accent+.36+p.pulse*.066
     const action={index,mesh:acquire(p),y,age:0,span,still:reduced,economy}
     active.push(action)
     pose(action)
   },
   update(dt:number,reduced:boolean){
     for(let i=active.length-1;i>=0;i--){
       const a=active[i],q=devices[a.index]
       a.age+=Math.max(0,dt)
       if(a.age>=a.span||!visible(q.x,a.y,q.z,a.economy)||reduced&&!a.still){release(i);continue}
       if(!a.still)pose(a)
     }
   },
   hint(index:number,t:number,reduced:boolean,economy:boolean){
     const p=deviceProfiles[index],q=devices[index]
     if(!p||!q){if(marker)hideHint();return}
     if(index!==marked){
       if(marker)hideHint()
       for(let i=0;i<active.length;i++)if(active[i].index===index)return
       if(floorIndex!==index){floor=ground(q.x,q.z);floorIndex=index}
     }
     if(!visible(q.x,floor,q.z,economy)){if(marker)hideHint();return}
     if(!marker){
       marker=acquire(p);marked=index
       nextHint=-Infinity;stillHint=!reduced
     }
     if(stillHint===reduced&&(reduced||t<nextHint))return
     stillHint=reduced;nextHint=t+(economy?.1:0)
     const offset=heading(p.seed)
     const pulse=reduced?0:sin(tau*t/p.pulse+offset)
     const r=.862+.034*pulse
     marker.position.set(q.x,floor+.172+.023*pulse,q.z)
     marker.rotation.set(0,offset+.074*pulse,0)
     marker.scaling.set(r,.196+.042*pulse,r)
   }
 }
}
