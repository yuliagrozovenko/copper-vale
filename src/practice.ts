import type {Engine} from '@babylonjs/core/Engines/engine'
import {Scene} from '@babylonjs/core/scene'
import {Mesh} from '@babylonjs/core/Meshes/mesh'
import {FreeCamera} from '@babylonjs/core/Cameras/freeCamera'
import {ShaderMaterial} from '@babylonjs/core/Materials/shaderMaterial'
import {Vector3,Vector4} from '@babylonjs/core/Maths/math.vector'
import {hero} from './hero'
import {effects} from './actors'
import {Geo,clamp,sin,cos,tau,PI,max,min,exp} from './geo'
import {ground} from './land'
import {weaponProfile} from './kinetics'
import {vertexSource} from './paint'
import type {Profile} from './interface'
import {gleam} from '../shared/rules.mjs'
import {foxColor} from '../shared/tide.mjs'

// The same skinned vertices as the valley, with a much smaller indoor light
// pass. No region textures, duplicate shadow maps or second render loop.
export const hallLight=`
precision highp float;
varying vec3 p,N,base;
varying float materialId;
uniform vec3 eye;
uniform float time,floorY,flash;
void main(){
 vec3 n=normalize(N),v=normalize(eye-p);
 n*=dot(n,v)<0.?-1.:1.;
 vec3 q=p-vec3(0.,floorY,-16.);
 vec3 key=normalize(vec3(.45,.82,-.68));
 float k=max(dot(n,key),0.),rim=pow(1.-clamp(dot(n,v),0.,1.),3.);
 float fire=.95+.045*sin(time*4.3)+.025*sin(9.*time);
 vec3 d=vec3(2.46,1.52,2.24)-vec3(abs(q.x),q.yz);
 float warmth=fire/(.23+dot(d,d));
 float cold=max(dot(n,normalize(vec3(-.32,.37,.84))),0.);
 vec3 light=vec3(.39,.42,.53)+vec3(.81,.76,.66)*k+vec3(.31,.52,.78)*cold;
 light+=vec3(1.,.51,.19)*warmth*(.38+.96*max(dot(n,normalize(d)),0.));
 vec3 strike=q-vec3(1.,1.,0.);
 light+=vec3(.52,.26,.1)*flash/(.37+dot(strike,strike));
 vec3 c=base*light;
 if(materialId==12.){
   float spec=pow(max(0.,dot(n,normalize(v+key))),25.);
   vec3 tint=mix(vec3(.71,.85,1.),vec3(1.,.74,.452),smoothstep(.06,.32,base.r-base.b));
   vec3 r=reflect(-v,n);
   float band=1.-smoothstep(.0,.22,abs(r.y-.18));
   c=c*(.83+.28*smoothstep(-.26,.46,r.y))+tint*(spec*.52+rim*.26+.103*cold+.17*band);
 }else if(materialId==4.||materialId==10.)c=base*(1.29+.09*sin(time*4.+q.y*2.));
 else c+=rim*vec3(.06,.12,.17)*cold;
 if(q.y<.024){
   float shade=dot(vec2(abs(q.x)-1.04,q.z*1.35),vec2(abs(q.x)-1.04,q.z*1.35));
   c*=.93-.54*exp(-shade*4.);
 }
 if(materialId==7.)c=vec3(.082,.069,.083);
 float fog=smoothstep(1.05,6.,length(q.xz));
 vec3 ambient=vec3(.043,.068,.115);
 c=mix(c,ambient,fog*.72)+vec3(.21,.105,.034)*warmth;
 gl_FragColor=vec4(c,1.);
}`

function armory(s:Scene,mat:ShaderMaterial,y:number){
 const g=new Geo(),gold=0xc79354,bronze=0x845431,iron=0x435369
 g.box(0,-.15,0,66,.28,66,0x293449)
 g.box(0,4,4.2,64,10,.5,0x192132)
 for(let row=0;row<8;row++)for(let i=-9;i<=9;i++){
   g.box(i*1.23+(row%2)*.615,row*.69+.34,3.8,1.219,.673,.34,(row+i)%3?0x303f54:0x354459)
 }
 for(let i=-4;i<=4;i++){
   const x=i*2.9
   g.tube(x,0,3.18,.27,.21,6,iron,10)
   for(const h of [0,.24,2.98,3.21]){
     g.tube(x,h,3.18,.37,.33,.2,0x586579,10)
     g.tube(x,h+.19,3.18,.35,.34,.031,gold,10)
   }
   for(let j=0;j<14;j++){
     const a=PI*j/14,b=a+PI/14
     g.rod([x+1.45+1.45*cos(a),2.57+1.45*sin(a),3.2],[x+1.45+1.45*cos(b),2.57+1.45*sin(b),3.2],.176,.176,j%2?iron:0x52667c,8)
   }
   if(i!==0){
     const u=x-Math.sign(x)*1.45
     g.box(u,2.71,3.52,1.2,3.21,.06,0x771f33)
     for(const a of [-1,1]){
       g.box(u+a*.52,2.71,3.46,.032,3.21,.04,gold)
       for(const b of [-1,1])g.rod([u,2.39+b*.62,3.44],[u+a*.38,2.39,3.44],.025,.025,gold)
     }
     g.rod([u,1.53,3.44],[u,3.24,3.44],.032,.032,gold)
     g.ball(u,2.39,3.42,.16,.16,.056,gold,12,6)
   }
 }
 for(const a of [-1,1]){
   const x=a*2.46
   g.tube(x,0,2.24,.23,.09,1.1,bronze)
   g.tube(x,1.08,2.24,.14,.35,.24,iron,12)
   g.tube(x,1.29,2.24,.36,.36,.055,gold,12)
   g.mode=10
   for(let j=-1;j<=1;j++)g.tube(x+j*.113,1.34,2.24,.115,0,j?.36:.56,j?0xff7d32:0xffdc7a,7)
   g.mode=0
 }
 g.tube(0,-.06,0,3.44,3.44,.05,bronze,64)
 for(let i=0;i<32;i++){
   const a=tau*i/32
   g.box(2.84*sin(a),-.004,2.84*cos(a),.045,.013,.26,gold,a)
   for(const r of [2.26,2.64,3.03]){
     const b=a+tau/32
     g.rod([r*cos(a),.007,r*sin(a)],[r*cos(b),.007,r*sin(b)],.012,.012,r===2.26?bronze:gold)
   }
 }
 for(let j=-5;j<=4;j++)for(let i=-4;i<=4;i++){
   g.box(.98*i+.49*(j%2),-.031,.65*j,.973,.062,.64,(j+i)%2?0x4c5160:0x444c57)
 }
 const hall=g.make('Галерея оружейников',s,mat)
 hall.position.set(0,y,-16);hall.freezeWorldMatrix()
 const t=new Geo()
 for(const a of [-1,1]){
   t.rod([.04,.89,0],[.2,0,a*.33],.064,.079,bronze,8)
   t.rod([.2,0,a*.33],[-.17,0,a*.33],.081,.067,iron,8)
 }
 t.box(.025,.82,0,.19,1.56,.16,0x733e28)
 t.box(.023,1.14,0,.14,.15,1.12,bronze)
 t.mode=12
 for(const a of [-1,1])t.ball(.023,1.14,a*.55,.116,.129,.124,gold,9,6)
 for(const h of [.28,.38,1.55])t.tube(.026,h,0,.148,.148,.05,gold)
 t.ball(.021,1.56,0,.219,.24,.209,iron,14,9)
 t.tube(.021,1.51,0,.24,.24,.067,gold,16)
 t.tube(.021,1.76,0,.079,.011,.147,gold)
 t.mode=0
 const layers=[0x693720,gold,0x351e22,0xc58245,0x852b24,0xffd789,0x9b3024]
 for(const [i,r] of [.51,.493,.446,.411,.321,.231,.134].entries()){
   const x=-.09-.016*i
   t.rod([x,1,0],[i?x+.016:.045,1,0],r,r,layers[i],32)
 }
 for(let j=0;j<16;j++){
   const a=tau*j/16
   t.ball(-.113,1+.47*cos(a),.47*sin(a),.025,.021,.021,0xffda8b,7,4)
 }
 const target=t.make('Мишень из кожи',s,mat)
 target.position.set(1.17,y,-16);target.rotation.y=-.64
 return target
}

export function practiceHall(engine:Engine,p:Profile,shade:number,compact=false){
 const scene=new Scene(engine)
 try{
   const camera=new FreeCamera('Оружейная',new Vector3(0,1,-20),scene)
   camera.inputs.clear();camera.minZ=.08;camera.maxZ=75;camera.fov=.77
   const mat=new ShaderMaterial('Огонь в очаге',scene,{vertexSource,fragmentSource:hallLight},{
     attributes:['position','normal','color'],uniforms:['world','worldViewProjection','jointPose','eye','avatar','time','solar','climate','floorY','flash']
   })
   mat.backFaceCulling=false
   mat.onBindObservable.add(mesh=>{
     const palette=mesh?.metadata?.palette
     if(mesh&&palette)mesh.subMeshes[0].effect?.setMatrices('jointPose',palette)
   })
   const y=ground(-1.04,-16),from=new Vector3(-1.04,y,-16),to=new Vector3(1,y,-16)
   mat.setVector3('avatar',from);mat.setVector4('solar',new Vector4(.4,.6,0,0));mat.setVector4('climate',new Vector4(0,0,0,1));mat.setFloat('floorY',y)
   const target=armory(scene,mat,y),fx=effects(scene,mat,true)
   const appearance=gleam(p)
   let rank=p.forge[p.weapon]||0
   const model=(id:number)=>hero(scene,mat,shade,id,p.armor,p.stormWings?2:p.dawn.plumes,-1,p.look,foxColor(p),p.crown,appearance>8?appearance:rank,p.livery,compact)
   let actor=model(p.weapon),yaw=-.29,pitch=.16,zoom=1,now=0,contact=-10,ready=0,force=0
   let aspect=1,availableX=1,availableY=1
   const aim=new Vector3(),empty:never[]=[]
   function compose(){
     // Fit the reach once on equip and resize. Never chase the moving tip.
     const reach=actor.held instanceof Mesh?actor.held.getBoundingInfo().boundingBox.maximum.y:1
     const long=clamp((reach-1.11)/.34)
     const height=max((4.74+1.47*long)/availableX,(3.39+.74*long)/availableY)*zoom
     const distance=height/(2*Math.tan(camera.fov*.5))
     const shiftX=(aspect-availableX)*height*.5-.07-.27*long
     const shiftY=(availableY-1)*height*.5+.09+.11*long
     const forward=sin(pitch)*shiftY
     aim.set(shiftX*cos(yaw)+sin(yaw)*forward,y+1.13+cos(pitch)*shiftY,-16-shiftX*sin(yaw)+cos(yaw)*forward)
     camera.position.set(aim.x-sin(yaw)*cos(pitch)*distance,aim.y+sin(pitch)*distance,aim.z-cos(yaw)*cos(pitch)*distance)
     camera.setTarget(aim);mat.setVector3('eye',camera.position)
   }
   compose()
   return {
     scene,camera,weapon:p.weapon,charged:false,
     get rank(){return rank},
     set rank(value:number){
       if(value===rank||!Number.isInteger(value)||value<0||value>8)return
       rank=value
       fx.clear();ready=0;contact=-10
       if(appearance<=8){
         const old=actor;actor=model(this.weapon);old.dispose()
       }
     },
     resize(width:number,height:number,freeWidth:number,freeHeight:number){
       aspect=width/height;availableX=clamp(freeWidth/height,.2,aspect);availableY=clamp(freeHeight/height,.2,1);compose()
     },
     turn(dx:number,dy:number){yaw=clamp(yaw+dx,-.88,.88);pitch=clamp(pitch+dy,.02,.56);compose()},
     zoom(d:number){zoom=clamp(zoom+d,.77,1.19);compose()},
     equip(id:number){
       if(id===this.weapon)return
       const old=actor;actor=model(id);old.dispose();this.weapon=id;compose()
       fx.clear();ready=0;contact=-10
     },
     strike(special:boolean,reduced:boolean,economy:boolean){
       if(now<ready)return false
       const profile=weaponProfile(this.weapon)
       contact=now+profile.impact;ready=now+max(profile.duration,profile.impact+.14)
       force=.49+this.rank*.058+(this.charged?.2:0)+(special?.25:0)
       const side=actor.swing(special,this.rank,this.charged,reduced)
       fx.swing(from,to,this.weapon,special,this.rank,this.charged,economy,reduced,side)
       if(!reduced)fx.burst(to,profile.impact)
       return true
     },
     render(dt:number,reduced:boolean){
       now+=dt
       const age=now-contact,reaction=age<0||age>.7||reduced?0:force*exp(-age*7)
       const flash=reaction*max(0,1-age*7)
       target.rotation.z=-.24*reaction*sin(24*age)
       mat.setFloat('flash',flash);mat.setFloat('time',reduced?0:now)
       actor.loadout(rank,reduced)
       actor.pose(from.x,from.z,PI/2,0,0,now,dt)
       fx.update(dt,now,null,empty)
       scene.render()
     },
     dispose(){scene.dispose()}
   }
 }catch(error){scene.dispose();throw error}
}
