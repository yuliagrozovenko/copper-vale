import {cometGlow} from './airship'
import {ariaGlow} from './aria'
import {stagGlow} from './stag'
import {choirGlow} from './seraph'
import {blossomGlow} from './hoshiko'
import {flockGlow} from './malric'
import {cinderPlume} from './astragar'
import {reefLight} from './nereus'
import {solarRings} from './raen'
import {fireflies} from './thorn'
import {lilies} from './aurex'
import {northernLights} from './north'
import {royalFeathers} from './plume'
import {bowStick} from './nocturne'
import {escutcheon} from './lions'
import {weight} from './automata'
import {feather as vane} from './skyborn'
import {companion} from './fox'
import {rig} from './rig'
import {feather} from './bestiary'
import {weapon} from './actors'
import {sights} from './aim'
import {tasset} from './steel'
import {Footwork} from './footwork'
import {weaponProfile,force,swingPhase,recovery,impulse,attackStep,HitReactions} from './kinetics'
import {vambrace,clasps,looseStrands,brocade,silhouette} from './finery'
import {items} from '../shared/rules.mjs'
import {TransformNode} from '@babylonjs/core/Meshes/transformNode'
import type {Mesh} from '@babylonjs/core/Meshes/mesh'
import type {Scene} from '@babylonjs/core/scene'
import type {ShaderMaterial} from '@babylonjs/core/Materials/shaderMaterial'
import {Geo,rememberMesh,PI,abs,cos,sin,clamp,smooth,vec,mix} from './geo'
import {ground} from './land'
import {insignia,robe,palette,portrait,cuirass,mantle,pauldron,gauntlet,greave} from './regalia'

export const capes=[0x165864,0x851d37,0x2d51a1,0x662f84,0x24513d,0x9d491d]
const models=new WeakMap<Scene,Map<string,Mesh>>()
export function hero(s:Scene,mat:ShaderMaterial,shade:number,wp=0,armor=7,plumes:boolean|2=false,role=-1,look=0,fox=0,crown=false,glow=0,livery=false,compact=false){
 const g=new Geo(1024,false,compact),p=palette(shade,capes[shade%6],livery?-1:armor)
 const root=new TransformNode('Следопыт',s),body=new TransformNode('Тело',s)
 body.parent=root
 let cache=models.get(s)
 if(!cache){cache=new Map();models.set(s,cache)}
 function piece(group:TransformNode,name:string,x:number,y:number,z:number,build:()=>void){
   const key=Number(compact)+'/'+shade+'/'+Number(livery)+'/'+armor+'/'+name
   const ref=cache!.get(key)
   let m:Mesh
   if(ref&&!ref.isDisposed()){
     m=ref.clone(name,group,true)
     m.rotation.setAll(0);m.scaling.setAll(1);m.setEnabled(true)
   }else{
     build();m=g.make(name,s,mat);m.parent=group
   }
   rememberMesh(cache!,key,m)
   m.position.set(x,y,z)
   return m
 }
 const key='Страж/'+[shade,armor,Number(livery),role,Number(plumes),look,Number(compact)].join('/')
 const template=cache.get(key)
 const shared=template&&!template.isDisposed()?template:null
 const joints:TransformNode[]=[]
 function joint(parent:TransformNode,name:string,x:number,y:number,z:number,build:()=>void){
   const node=new TransformNode(name,s)
   node.parent=parent;node.position.set(x,y,z)
   if(!shared){g.joint=joints.length;g.mode=0;build();g.mode=0}
   joints.push(node)
   return node
 }
 const arms:{side:number,arm:TransformNode,fore:TransformNode}[]=[],legs:{side:number,thigh:TransformNode,calf:TransformNode}[]=[]
 for(const side of [-1,1]){
   const thigh=joint(body,'Бедро'+side,side*.1,0,0,()=>{
     g.mode=13;g.tube(0,-.409,0,.074,.099,.411,p.cloth,10,1.08)
     g.mode=12;g.tube(0,-.406,0,.087,.104,.21,p.base,10)
     for(const y of [-.358,-.226])g.band(0,y,0,.1,.11,.022,p.gold)
     tasset(g,p,side)
     g.mode=0
   })
   const calf=joint(thigh,'Поножа'+side,0,-.443,0,()=>greave(g,side,p))
   legs.push({thigh,calf,side})
   const arm=joint(body,'Наплечник'+side,side*.234,.452,0,()=>pauldron(g,side,p))
   const fore=joint(arm,'Наруч'+side,0,-.318,0,()=>{gauntlet(g,side,p);vambrace(g,p,side)})
   arms.push({arm,fore,side})
 }
 joint(body,'Доспех'+role,0,0,0,()=>{cuirass(g,p);clasps(g,p);robe(g,p,role)})
 const head=joint(body,role<0?'Венец':'Венец'+role,0,.624,.018,()=>{
   const face=role<0?look:role>=102?[3,5,8][role-102]:role>=99?[5,8,3][role-99]:role>=96?[6,8,7][role-96]:role>=93?[6,8,7][role-93]:role>=90?[4,1,6][role-90]:role>=87?[2,1,6][role-87]:role>=84?[1,6,8][role-84]:role>=81?[4,8,6][role-81]:role>=78?[6,1,2][role-78]:role>=75?[6,8,4][role-75]:role>=72?[5,1,6][role-72]:role>=69?[4,1,6][role-69]:role>=66?[6,8,2][role-66]:role>=63?[8,4,1][role-63]:role>=37?[1,0,2,8,7,3,7,8,6,3,4,7,5,6,7,5,6,5,7,3,8,7,1,6,4,8,7,5,4,0,2][role-37]:role>=34?[8,7,6][role-34]:role>=31?[8,9,6][role-31]:role>=28?[7,5,6][role-28]:role>=25?[6,5,4][role-25]:role>=22?[5,1,2][role-22]:role>=19?[4,1,3][role-19]:role>=16?[3,1,2][role-16]:role>=13?[2,1,0][role-13]:role%3
   portrait(g,p,face);if(!compact)looseStrands(g,p,face);insignia(g,p,role)
 })
 const cloak=joint(body,'Плащ',0,0,0,()=>{mantle(g,p);if(!compact)brocade(g,p)})
 const train=joint(cloak,'Подол',0,0,0,()=>{})
 const wings=plumes?[-1,1].map(d=>joint(body,'Крыло рассвета'+d,.139*d,.425,-.272,()=>{
   g.mode=12
   if(plumes===2){
     for(let j=0;j<2;j++)for(let i=0;i<12;i++){
       const f=i/11,m=1-j*.294
       vane(g,[d*.421*f,.316*f,-.073*j],[d*(.326+.992*f)*m,(-.824+1.619*f)*m+.154*j,-.45-.18*j+.26*f],.091,.033*d,j?p.trim:0x3265aa,j?p.gold:0x50ffff)
     }
     g.rod([0,0,0],[d*.523,.416,-.157],.058,.01,p.gold,7)
     g.mode=4;g.rod([.13*d,.046,-.093],[.744*d,.523,-.197],.029,0,0x6ffaff,5);g.mode=0
     return
   }
   for(let j=0;j<3;j++){
     for(let i=0;i<10;i++){
       const k=i/9,m=1-j*.2
       feather(g,[d*.17*k,k*.19,-.036*j],[d*(.263+.63*k)*m,(-.63+1.31*k)*m+.06*j,-.309+.079*k-.038*j],.086-.014*j,[p.cloth,p.cape,p.gold][j],[p.gold,p.jewel,p.trim][j])
     }
   }
   g.rod([0,0,0],[d*.366,.285,-.104],.051,.004,p.gold,6)
   g.mode=4;g.ball(.066*d,.051,-.042,.045,.059,.044,p.jewel,6,4);g.mode=0
 })):null
 g.joint=-1
 // Never clone per-instance metadata. A new palette is allocated for every pose.
 let figure:Mesh
 if(shared){
   const meta=shared.metadata
   shared.metadata=null
   try{figure=shared.clone('Фигура',body,true)}finally{shared.metadata=meta}
 }else{
   figure=g.make('Фигура',s,mat);figure.parent=body
 }
 rememberMesh(cache,key,figure)
 const animate=rig(figure,joints,body)
 const halo=crown?piece(head,'Венец прилива',0,.485,0,()=>{
   for(let i=0;i<24;i++){
     const r=(j:number,y=0)=>[.222*cos(j*PI/12),y,.222*sin(j*PI/12)] as [number,number,number]
     g.mode=12;g.rod(r(i),r(i+1),.01,.01,0xffc767,5)
     if(i%3===0){
       g.rod(r(i-1),r(i,.098),.009,.002,0xffecb9,5);g.rod(r(i+1),r(i,.098),.009,.002,0xffecb9,5)
       g.mode=4;g.ball(...r(i,.052),.017,.026,.017,0x7afff9,7,4)
     }
   }
   g.mode=0
 }):null
 const pet=fox?companion(s,mat,root,fox):null
 const civilian=role>=37&&(role<42||role>80&&role<84)
 const held=civilian?new TransformNode('Ладонь',s):weapon(s,mat,wp)
 const kind=civilian?'civilian':items[wp].kind,bow=kind==='yumi'||kind==='longbow'||kind==='warbow'||kind==='crossbow'||kind==='bow',staff=kind==='shuttle'||kind==='scepter'||kind==='brush'||kind==='bell'||kind==='bough'||kind==='boomerang'||kind==='parasol'||kind==='violin'||kind==='harpoon'||kind==='pistol'||kind==='labrys'||kind==='mirror'||kind==='glaive'||kind==='lantern'||kind==='orrery'||kind==='lance'||kind==='cannon'||kind==='harp'||kind==='scythe'||kind==='staff'||kind==='trident',dagger=kind==='claws'||kind==='crescent'||kind==='dagger'||kind==='sabre'
 if(kind==='cards')held.scaling.setAll(.658)
 if(kind==='lyre')held.scaling.setAll(.634)
 if(kind==='poleaxe')held.scaling.set(.69,.901,.91)
 held.parent=arms[1].fore;held.position.set(.007,-.297,.055)
 const shield=role<37&&kind==='bastard'?piece(arms[0].fore,'Львиный щит',-.058,-.225,.217,()=>escutcheon(g)):null
 const ball=kind==='flail'?piece(held,'Цепь '+wp,0,.739,0,()=>weight(g,items[wp].color)):null
 const offhand=kind==='violin'?piece(arms[0].fore,'Смычок',0,0,0,()=>bowStick(g)):kind==='claws'||role<37&&dagger?weapon(s,mat,wp):null
 if(offhand){offhand.parent=arms[0].fore;offhand.position.set(-.007,-.297,.055)}
 const aura=glow?piece(held,'Сияние'+wp+'-'+glow,0,0,0,()=>{
   const color=glow===29?0xffbe5b:glow===28?0x71ffe4:glow===27?0x87ffcc:glow===26?0xffd769:glow===25?0xffabce:glow===24?0x57ffef:glow===23?0xffab52:glow===22?0x83ffde:glow===21?0xffbe5b:glow===20?0x99ffe0:glow===19?0xff648d:glow===18?0x70edff:glow===17?0x75ffeb:glow===16?0xffbe47:glow===15?0x4deafb:glow===14?0xffba39:glow===13?0x58ffff:glow===12?0xff2054:glow===11?0x77faff:glow===10?0xffab14:glow===9?0xdc67ff:glow>=6?0xff5421:glow>=3?0xffce65:0x55fffc
   const h=staff?1.32:dagger?.82:1.05
   g.mode=4
   if(glow===29)cometGlow(g)
   else if(glow===28)ariaGlow(g)
   else if(glow===27)stagGlow(g)
   else if(glow===26)choirGlow(g)
   else if(glow===25)blossomGlow(g)
   else if(glow===24)flockGlow(g)
   else if(glow===23)cinderPlume(g)
   else if(glow===22)reefLight(g)
   else if(glow===21)solarRings(g)
   if(glow===20)fireflies(g)
   if(glow===19)lilies(g)
   else if(glow===18)northernLights(g)
   if(glow===17)royalFeathers(g)
   if(glow===16)for(let i=0;i<8;i++){
     const a=i*2.39,x=.183*sin(a),z=.183*cos(a),y=.126+.138*i
     g.rod([x,y-.054,z],[x,y,z],.002,.033,0xff5606,5,false)
     g.rod([x,y,z],[x,y+.093,z],.033,.002,0xffe377,5,false)
   }
   if(glow===15)for(let i=0;i<5;i++){
     const p=(a:number,y:number,r:number)=>vec(r*cos(i*2.39+a),.07+i*.175+y,r*sin(i*2.39+a))
     g.ball(...p(0,0,.199),.034,.042,.049,i%2?0xff891a:0xff4c37,7,4,0,0xffefbb)
     g.tri(p(0,0,.199),p(-.52,.046,.202),p(-.54,-.061,.193),0xff3704,0xffdf74,0xffdf74)
   }
   if(glow===14)for(let i=0;i<12;i++){
     const p=(a:number,y:number,r:number)=>vec(r*cos(i*2.39+a),.06+i*.077+y,r*sin(i*2.39+a))
     g.quad(p(0,.064,.173),p(.284,0,.208),p(.447,-.062,.193),p(.02,-.018,.168),0xff832a,0xffeb78)
   }
   if(glow===13)for(let i=0;i<6;i++){
     const pt=(a:number,y:number,r:number)=>vec(r*cos(i*2.39+a),.17+i*.143+y,r*sin(i*2.39+a))
     for(const d of [-1,1]){
       g.tri(pt(0,.092,.29),pt(.33*d,.067,.37),pt(0,-.077,.29),0x377ffe,0x75ffff,0xc0eaff)
       g.tri(pt(0,.083,.32),pt(0,-.213,.35),pt(d*.052,-.028,.304),0x85ecff,0xdafbff,0xffc867)
     }
   }
   if(glow===12)for(let i=0;i<7;i++){
     const a=i*2.39
     const pt=(d:number,y:number,r:number)=>vec(r*cos(a)+d*sin(a),.12+i*.123+y,r*sin(a)-d*cos(a))
     for(const d of [-1,1]){
       g.tri(pt(0,0,.25),pt(d*.088,.096,.33),pt(d*.136,.118,.24),0x6a0328,0xff1144,0xffcf76)
       g.tri(pt(0,0,.25),pt(d*.088,.096,.33),pt(d*.066,-.022,.24),0x6a0328,0xff1144,0xcf2443)
     }
   }
   if(glow===11)for(let i=0;i<14;i++){
     const a=i*2.4
     const bud=(t:number,d:number)=>[cos(a+d)*(.124+.237*t),.24+.054*i+.197*t,sin(a+d)*(.124+.237*t)] as [number,number,number]
     for(const d of [-1,1])g.tri(bud(0,0),bud(.65,.17*d),bud(1,0),0x254fc3,i%2?0x77faff:0xff7dac,0xffffff)
   }
   if(glow===10)for(let i=0;i<12;i++){
     const a=i*.817
     const knot=(u:number,r:number,y:number)=>[r*cos(a+u),y*h,r*sin(a+u)] as [number,number,number]
     g.tri(knot(0,.09,i/14),knot(.28,.183,(i+.72)/14),knot(1,.26,(i+2)/14),0xff3814,0xffaf1b,0xfff2af)
   }
   for(let i=0;i<26;i++){
     const a=i*.345,b=a+.33,y=i*h/26,r=.134+.041*sin(a*2)
     g.rod([r*cos(a),y,r*sin(a)],[r*cos(b),y+.039,r*sin(b)],.003,.009,color,4)
     if(i%2===0)g.ball(.266*cos(a),y+.127,.266*sin(a),.011,.029,.011,i%4?color:0xfff6cf,4,2)
   }
   g.mode=0
 }):null
 const twin=aura&&offhand?aura.clone('Второй ореол',offhand,true):null
 // Far silhouettes share the same poses but do not animate individual fingers and joints.
 const far=piece(root,'Дальний план'+wp+(civilian?' Мирный':''),0,0,0,()=>silhouette(g,p,civilian?0:items[wp].color))
 far.setEnabled(false)
 const shadowNode=new TransformNode('Тень',s)
 piece(shadowNode,'След',0,0,0,()=>{g.mode=31;g.ball(0,0,0,.24,.012,.153,0x423e40,12,2);g.mode=0})
 let billow=0,velocity=0,twist=0
 const profile=weaponProfile(wp),family=profile.family
 const align=family==='release'?sights(kind,profile.release):null
 const steps=new Footwork(profile),hits=new HitReactions()
 let hitFrame=false
 let elapsed=2,recoil=0,drop=0,dead=false,combo=0,power=0
 const restOffset=(role<0?shade*2+look:role+17)*2.39996
 let floorX=NaN,floorZ=NaN,floor=0,forgeRank=0,nextFar=0,reduced=false
 let quiet=false,greeting=0,gesture=0,greetLength=1.36,occluded=false,hideWeapon=false
 const stride=[0,1,0,1]
 return {root,figure,joints,held,offhand,stride,compact,
   get contact(){return steps.contact},
   get impacted(){return hitFrame},
   loadout(rank:number,reducedMotion:boolean){steps.loadout(rank,reducedMotion)},
   visible(v:boolean){
     if(v!==root.isEnabled()){root.setEnabled(v);shadowNode.setEnabled(v)}
     if(!v){greeting=nextFar=0;steps.reset();hits.clear();hitFrame=false}
   },
   // Only friendly NPCs may yield the line of sight. A blade can cross
   // the screen even when its owner stands well outside the centre line.
   frameNPC(eye:{x:number,y:number,z:number},focus:{x:number,y:number,z:number}){
     if(role<0)return
     const dx=focus.x-eye.x,dz=focus.z-eye.z
     const ax=root.position.x-eye.x,az=root.position.z-eye.z
     const u=(dx*ax+dz*az)/Math.max(.001,dx*dx+dz*dz)
     const height=eye.y+(focus.y-eye.y)*u-root.position.y
     const front=u>-.16&&u<.91&&height>-.18&&height<2.58
     const offset=(ax-u*dx)**2+(az-u*dz)**2
     // Different exit margins avoid flickering at the edge during a turn.
     occluded=front&&offset<(occluded?.77:.62)**2
     const cover=front&&offset<(hideWeapon?1.83:1.62)**2
     if(cover!==hideWeapon){
       hideWeapon=cover
       held.setEnabled(!cover);offhand?.setEnabled(!cover);shield?.setEnabled(!cover)
     }
     if(root.isEnabled()===occluded){root.setEnabled(!occluded);shadowNode.setEnabled(!occluded)}
   },
   greet(seed:number){
     if(dead||greeting||elapsed<profile.duration||recoil>0)return
     const n=seed>>>0
     gesture=n%4
     greetLength=1.16+.065*(n%7)
     greeting=greetLength
   },
   swing(special:boolean,forge=0,charged=false,reducedMotion=false){
     greeting=elapsed=0;combo=1-combo
     forgeRank=forge;quiet=reducedMotion
     power=force(profile,forge,special,charged)
     return combo?1:-1
   },
   hurt(delay=0){if(!dead)hits.push(delay);greeting=0},
   down(value:boolean){dead=value;if(value){greeting=0;steps.reset();hits.clear();hitFrame=false}},
   dispose(){root.dispose();shadowNode.dispose()},
   pose(x:number,z:number,a:number,jump:number,v:number,t:number,dt:number,distant=false){
     if(floorX!==x||floorZ!==z){floor=ground(x,z);floorX=x;floorZ=z}
     hitFrame=hits.advance(dt)
     elapsed+=dt;recoil=hitFrame?(steps.reduced?.071:.25):Math.max(0,recoil-dt)
     drop=clamp(drop+(dead?1.03:-3.6)*dt)
     const farNow=distant&&!dead&&!drop
     if(farNow!==reduced){
       reduced=farNow;nextFar=0;steps.reset()
       far.setEnabled(reduced);body.setEnabled(!reduced)
     }
     if(greeting)greeting=farNow?0:Math.max(0,greeting-dt)
     const fixed=reduced&&v<.14&&!jump&&!recoil&&elapsed>=profile.duration
     // A stationary distant guest only breathes. A changed transform, hit,
     // jump or LOD transition must be visible immediately.
     if(fixed&&t<nextFar&&root.position.x===x&&root.position.z===z&&root.rotation.y===a&&root.position.y===floor)return
     nextFar=fixed?t+.10:0
     root.position.set(x,floor+jump,z);root.rotation.y=a
     shadowNode.position.set(x+.038,floor+.032,z+.02)
     const collapse=drop?smooth(.41,1,drop):0
     shadowNode.scaling.set(1/(1+jump*.68),1,(1+collapse*2.7)/(1+jump*.68))
     pet?.(x,z,a,jump,v,t,distant||dead)
     if(reduced){
       const hit=elapsed<profile.duration?sin(PI*swingPhase(profile,elapsed,power)):0
       far.position.y=(v>.14?.054*abs(sin(t*8)):.008*sin(t*3+restOffset))-.07*hit
       far.rotation.x=.12*hit-.49*recoil
       far.rotation.y=hit*(combo?.19:-.19)
       return
     }
     if(!dead&&!drop&&role<0)steps.sample(x,z,jump,v,t,dt)
     const {phase,amount,land,stop,settle,lead,plant}=steps
     const kneel=drop?smooth(0,.52,drop):0
     const f=swingPhase(profile,elapsed,power)
     const strike=f<1?sin(PI*f)*(1-kneel)*(quiet?.78:1):0,wind=strike?sin(PI*f*2)*strike*(quiet?.35:1):0,sideSwing=combo?1:-1
     const air=smooth(.016,.39,jump),grounded=1-air
     const pressure=(land+.58*stop)*(1-.68*strike)
     const swingWeight=(steps.mass-.75)*amount*grounded*(1-strike)*(steps.reduced?.32:1)
     const balance=(stop*.105+land*.204-settle*.068)*(1-.87*strike)
     const gait=amount?sin(phase):0,sway=amount?cos(phase):0
     const reach=amount?sin(phase-.091):0,bend=amount?sin(phase-.28):0
     const knee=amount?cos(phase-.094):0,hip=amount?.75*gait+.055*sin(phase*2-.5):0
     const rush=amount*clamp((v-2.6)/3.2)*grounded
     const bounce=amount?-cos(2*phase-.09):0
     const strideLength=.311+.163*clamp((v-2.6)/4.65)
     const offset=amount?gait*strideLength:0
     const rest=t+restOffset,breath=sin(rest*2.41)
     const idle=(1-amount)*(1-strike)*(1-kneel)*grounded
     const glance=idle?smooth(.41,.97,cos(rest*.81))*sin(rest*1.94)*idle:0
     const shift=idle?.014*sin(rest*1.37):0
     stride[0]=sin(a);stride[1]=cos(a);stride[2]=-amount*offset/.391;stride[3]=1-collapse
     body.position.x=shift+.031*amount*sway*grounded+.038*stop*lead
     body.position.y=.961+.009*breath+amount*(-.055+.039*bounce)+.014*rush*bounce-.053*air-strike*.095-.431*kneel-.319*collapse-.137*pressure-.024*swingWeight-.048*amount*plant
     body.rotation.x=.142*amount+.046*rush+.08*air+strike*(bow?-.043:.155)-recoil*.57+.38*kneel+1.12*collapse+.016*idle*breath+balance+.076*swingWeight
     body.rotation.y=sway*amount*.087+wind*(bow?.68:1.04*sideSwing)+.066*glance-.038*rush*gait
     body.rotation.z=.029*gait*amount+shift+sin(recoil*29)*recoil*.57+.12*kneel-.026*rush*sway-.053*stop*lead
     if(halo){halo.rotation.y=.54*t;halo.position.y=.48+.032*sin(2.4*t)}
     head.rotation.z=-body.rotation.z*.48-.053*wind+.048*glance
     head.rotation.y=.071*sin(rest*1.27)+.036*sin(rest*.71)-.051*amount*sway-.135*wind+.89*collapse+.215*glance
     head.rotation.x=.026*sin(rest*1.77)-.104*amount+.017*amount*bounce+.23*kneel-.37*collapse-.041*rush-.54*balance
     wings?.forEach((wing,i)=>{
       const d=i?1:-1
       wing.rotation.z=d*(.049*sin(t*2.7)+.23*air+.19*strike-.24*kneel)
       wing.rotation.y=d*(.084+.25*amount+.073*cos(t*2.7))
     })
     // Exact critically damped response. A long render frame cannot
     // destabilize the hem or kick it through the knees after a pause.
     const drag=.312*amount+.089*rush+.14*strike+.173*air-.227*kneel+.087*swingWeight+.118*stop-.145*land+.16*settle
     const gap=billow-drag,step=velocity+11*gap,decay=Math.exp(-11*dt)
     billow=drag+(gap+step*dt)*decay
     velocity=(velocity-11*step*dt)*decay
     twist+=(wind+.12*rush*gait-twist)*(1-Math.exp(-8*dt))
     const flutter=sin(rest*2.3)
     cloak.rotation.x=billow+(amount?.061*sin(2*phase-.69)*amount:0)+.026*sin(rest*3)
     cloak.rotation.y=-.065*twist-.027*glance
     train.rotation.set(.396*billow-.037*velocity+(amount?.061*sin(2*phase-1.42)*amount:0)+.023*flutter,
       (amount?.085*amount*cos(phase-.58):0)+.26*twist,.042*flutter+.056*rush*gait)
     cloak.position.z=-.048*amount-.06*air;cloak.rotation.z=.065*gait*amount-.14*twist-.08*wind
     for(const {side,arm,fore} of arms){
       arm.rotation.x=side*(amount*.665+rush*.113)*reach-.035+.025*cos(rest*1.76)*side*(1-amount)-.15*air
       arm.rotation.z=side*(.167+.58*air+.06*amount+.22*kneel)
       fore.rotation.z=0
       fore.rotation.x=-.212-amount*(.537+.199*side*bend)-.17*air-.19*rush
       if(side>0){
         arm.rotation.x-=strike*(bow?1.29:staff?.95:1.46)+.41*wind
         arm.rotation.z+=.08+.39*strike+.26*wind
         fore.rotation.x-=wind*.69+.17*strike
       }else{
         arm.rotation.x-=strike*(bow?.73:dagger?1.34:.48)
         arm.rotation.z+=bow?strike*.17:-strike*.31
         fore.rotation.x-=strike*(bow?1.24:dagger?.53:.29)
       }
       arm.rotation.x+=(side<0?.29:-.16)*collapse
       arm.rotation.z+=side*(side>0?.66:.29)*collapse
     }
     held.rotation.x=bow?.42+1.46*strike:staff?.27+1.29*strike:.83+2.32*strike-.44*wind
     held.rotation.y=kind==='disc'?t*2:staff?0:-.37*strike
     held.rotation.z=(bow||staff?-.18:-.83)*(1-strike)+wind*.87*sideSwing-.52*kneel
     if(shield){
       const left=arms[0],right=arms[1]
       left.arm.rotation.x=-.533-.183*amount-.419*wind
       left.fore.rotation.x=-.687+.28*strike
       left.arm.rotation.z=-.234+.11*strike
       shield.rotation.set(-left.fore.rotation.x-left.arm.rotation.x+.041*sin(t*2),-.485+.276*wind,.173)
       right.arm.rotation.x-=.351*wind
       held.rotation.set(.603-right.arm.rotation.x-right.fore.rotation.x+1.612*strike-.362*wind,.187+sideSwing*.517*strike,-.613+1.316*wind*sideSwing)
       body.rotation.y+=.313*wind
     }
     const trail=strike&&!quiet?recovery(profile,elapsed,forgeRank)*(1-kneel):0
     const kick=strike&&!quiet?impulse(profile,elapsed,forgeRank)*(1-kneel):0
     body.position.z=0
     if(aura){
       const bloom=quiet?.14*strike:power*strike*strike+.42*abs(trail)+.34*kick
       aura.rotation.y=t*1.96+bloom*2.7
       aura.scaling.set(1+.62*bloom,1+.046*sin(t*3)+.076*bloom,1+.62*bloom)
       if(twin){twin.rotation.y=-aura.rotation.y;twin.scaling.copyFrom(aura.scaling)}
     }
     if(kind==='rotor'||kind==='coil'){
       const right=arms[1],left=arms[0],ranged=kind==='coil'
       right.arm.rotation.x=-.48+.38*wind-(ranged?.74:1.36)*strike+.247*amount*sway
       right.fore.rotation.x=-.857+.694*strike-.561*wind
       right.arm.rotation.z=.342+.62*wind-.266*strike
       left.arm.rotation.x-=ranged?1.07*strike:.381*wind
       left.arm.rotation.z-=.237+.512*strike
       body.rotation.y+=.36+.423*wind-1.024*strike
       held.rotation.set(.16-right.arm.rotation.x-right.fore.rotation.x+(ranged?.67:1.45)*strike-.412*wind,-.27+.411*wind,-.282+.259*strike)
     }
     if(kind==='estoc'||kind==='lute'){
       const right=arms[1],left=arms[0],playing=kind==='lute'
       if(playing){
         right.arm.rotation.x=-.58-.113*wind+.083*amount*sway
         right.fore.rotation.x=-.754-.231*strike
         right.arm.rotation.z=.27
         left.arm.rotation.x=-.88+.261*wind
         left.fore.rotation.x=-.642-.367*strike
         left.arm.rotation.z=.174+.22*wind
         body.rotation.y+=.231-.274*strike
         held.rotation.set(.198-right.arm.rotation.x-right.fore.rotation.x+.214*wind,.17+.092*strike,-.336-.144*strike)
       }else{
         right.arm.rotation.x=-.518+.311*wind-1.11*strike+.209*amount*sway
         right.fore.rotation.x=-.912+.781*strike-.521*wind
         right.arm.rotation.z=.373+.61*wind-.316*strike
         left.arm.rotation.z-=.349+.653*strike
         left.arm.rotation.x+=.54*strike-.411*wind
         body.rotation.y+=.452+.42*wind-1.281*strike
         held.rotation.set(.673-right.arm.rotation.x-right.fore.rotation.x+.942*strike-.428*wind,-.27+.411*wind,-.496+.446*strike)
       }
     }
     if(kind==='sickle'||kind==='dreamorb'){
       const right=arms[1],left=arms[0],orb=kind==='dreamorb'
       right.arm.rotation.x=-.44-1.42*wind-.74*strike+.239*amount*sway
       right.fore.rotation.x=-.498-.49*wind-.206*strike
       right.arm.rotation.z=orb?.41:.52+.74*wind-.679*strike
       left.arm.rotation.x-=(orb?.42:.14)+.51*wind+.867*strike
       left.fore.rotation.x-=.33*wind
       left.arm.rotation.z+=orb?.19+.4*strike:.093
       body.rotation.y+=orb?.342-.58*strike:.96*wind-1.253*strike
       held.rotation.set(.099-right.arm.rotation.x-right.fore.rotation.x+(orb?.27:1.55)*strike-.717*wind,orb?.62*t:.122+.451*wind,orb?.174:-.46+.721*strike-.34*wind)
     }
     if(kind==='poleaxe'||kind==='lyre'){
       const right=arms[1],left=arms[0],playing=kind==='lyre'
       right.arm.rotation.x=(playing?-.53:-.44)-1.24*wind-.62*strike+.158*amount*sway
       right.fore.rotation.x=-.59-.25*wind+.276*strike
       right.arm.rotation.z=playing?.318:.411+.53*wind-.27*strike
       left.arm.rotation.x-=(playing?.79:.19)+.62*wind+.738*strike
       left.fore.rotation.x-=.397+.58*strike
       left.arm.rotation.z+=playing?.51+.36*strike:.03
       body.rotation.y+=playing?.24-.442*strike:.741*wind-1.11*strike
       held.rotation.set(.111-right.arm.rotation.x-right.fore.rotation.x+(playing?.16:1.524)*strike-.614*wind,.037+.41*wind,playing?-.267:-.391+.919*strike-.44*wind)
     }
     if(kind==='naginata'){
       const right=arms[1],left=arms[0]
       right.arm.rotation.x=-.465-1.11*wind-.82*strike+.147*amount*sway
       right.fore.rotation.x=-.562-.41*wind+.342*strike
       right.arm.rotation.z=.401+.51*wind-.464*strike
       left.arm.rotation.x-=.562*wind+.824*strike
       left.fore.rotation.x-=.427+.49*strike
       body.rotation.y+=.671*wind-1.062*strike
       held.rotation.set(.132-right.arm.rotation.x-right.fore.rotation.x+1.437*strike-.762*wind,.031+.592*wind,-.283+.799*strike-.47*wind)
     }
     if(kind==='flamberge'){
       const right=arms[1],left=arms[0]
       right.arm.rotation.x=-.377-.93*wind-1.09*strike+.158*amount*sway
       right.fore.rotation.x=-.69-.31*wind+.462*strike
       right.arm.rotation.z=.31+.618*wind-.342*strike
       left.arm.rotation.x-=.4*wind+.704*strike
       left.fore.rotation.x-=.419+.47*strike
       body.rotation.y+=.826*wind-1.204*strike
       held.rotation.set(.201-right.arm.rotation.x-right.fore.rotation.x+1.463*strike-.84*wind,.138+.742*wind,-.431+.764*strike-.47*wind)
     }
     if(kind==='censer'){
       const right=arms[1],left=arms[0]
       right.arm.rotation.x=-.613-1.139*strike-.61*wind
       right.arm.rotation.z=.576+.064*sin(t*2.47)-.39*strike
       right.fore.rotation.x=-.813+.436*strike
       left.arm.rotation.x-=1.486*strike
       left.arm.rotation.z-=.689*strike
       body.rotation.y+=.63*wind
       held.rotation.set(.125-right.arm.rotation.x-right.fore.rotation.x+.98*strike-.31*wind,.384*sin(2*t)+1.88*strike,-.29+.194*wind)
     }
     if(kind==='partisan'){
       const right=arms[1],left=arms[0]
       right.arm.rotation.x=-.59-1.11*wind-.83*strike+.158*amount*sway
       right.fore.rotation.x=-.88-.37*wind+.79*strike
       right.arm.rotation.z=.327+.85*wind-.52*strike
       left.arm.rotation.x-=.55*wind+.41*strike
       left.fore.rotation.x-=.342+.39*strike
       body.rotation.y+=.63*wind-1.079*strike
       held.rotation.set(-right.arm.rotation.x-right.fore.rotation.x+1.63*strike-.633*wind,
        -.129+1.16*wind-.886*strike,-.32+.46*strike-.32*wind)
     }
     if(kind==='anchor'||kind==='conch'){
       const right=arms[1],left=arms[0],song=kind==='conch'
       const lift=sin(PI*strike)
       right.arm.rotation.x=-.58-1.42*wind-(song?1.38:-.63)*strike+.164*amount*sway
       right.fore.rotation.x=-.84-.38*wind+(song?-.18:.671)*strike
       right.arm.rotation.z=.274+.87*wind-(song?.24:.93)*strike
       left.arm.rotation.x-=.33*wind+(song?1.33:.49)*strike
       left.fore.rotation.x-=.421+.54*lift
       body.rotation.y+=.689*wind-(song?.28:1.26)*strike
       held.rotation.set(-right.arm.rotation.x-right.fore.rotation.x+(song?.47:1.82)*strike-.536*wind,
        (song?.28:-.24)+1.2*wind-.886*strike,song?-.347+.52*strike:-.49+.78*strike-.311*wind)
     }
     if(kind==='mace'||kind==='atlas'){
       const right=arms[1],left=arms[0],sky=kind==='atlas'
       right.arm.rotation.x=-.58-1.42*wind-(sky?1.52:-.46)*strike+.164*amount*sway
       right.fore.rotation.x=-.84-.38*wind+(sky?.19:.632)*strike
       right.arm.rotation.z=.342+1.092*wind-.16*strike
       left.arm.rotation.x-=.33*wind+(sky?1.23:.44)*strike
       left.fore.rotation.x-=.421-.112*strike
       body.rotation.y+=.751*wind-(sky?.28:1.021)*strike
       held.rotation.set(-right.arm.rotation.x-right.fore.rotation.x+(sky?.391:1.91)*strike-.536*wind,
        (sky?.28:-.449)+1.2*wind-.886*strike,sky?-.374+.74*strike:-.65+.78*strike-.311*wind)
     }
     if(kind==='flute'||kind==='kukri'){
       const right=arms[1],left=arms[0],flute=kind==='flute'
       right.arm.rotation.x=-.431-.626*wind-(flute?.44:1.04)*strike+.257*amount*sway
       right.fore.rotation.x=-.956-.584*wind+(flute?-.966:.241)*strike
       right.arm.rotation.z=.297+(flute?-.322:.651)*wind-.092*strike
       left.arm.rotation.x-=.314*wind+.514*strike
       left.fore.rotation.x-=.409+(flute?1.32:-.313)*strike
       body.rotation.y+=.617*wind-(flute?.413:.866)*strike
       held.rotation.set(-right.arm.rotation.x-right.fore.rotation.x+(flute?.348:1.44)*strike-.554*wind,
        (flute?.28:-.449)+1.2*wind-.886*strike,flute?-.465+1.92*strike:-.938+.938*strike-.311*wind)
     }
     if(kind==='halberd'||kind==='cards'){
       const right=arms[1],left=arms[0],pole=kind==='halberd'
       right.arm.rotation.x=-.387-.87*wind-(pole?.702:1.034)*strike+.145*amount*sway
       right.fore.rotation.x=-.827-.689*wind+.347*strike
       right.arm.rotation.z=.406+.624*wind-.38*strike
       left.arm.rotation.x-=.396*wind+.337*strike
       left.fore.rotation.x-=.408+.416*wind-.344*strike
       body.rotation.y+=.725*wind-(pole?1.12:.535)*strike
       body.rotation.x+=(pole?.18:.027)*strike-.109*wind
       held.rotation.set(-right.arm.rotation.x-right.fore.rotation.x+(pole?1.61:.846)*strike-.68*wind,
        (pole?.156:-.239)+1.55*wind-.96*strike,(pole?-.387:-.798)+.55*strike-.143*wind)
     }
     if(kind==='pick'||kind==='horn'){
       const right=arms[1],axe=kind==='pick'
       right.arm.rotation.x=-.376-(axe?1.39:.454)*wind-(axe?.481:.929)*strike+.145*amount*sway
       right.fore.rotation.x=-.839-.661*wind+.353*strike
       right.arm.rotation.z=.39+.46*wind-.38*strike
       body.rotation.y+=.591*wind-(axe?.986:.23)*strike
       body.rotation.x+=(axe?.298:-.067)*strike-.109*wind
       held.rotation.set(-right.arm.rotation.x-right.fore.rotation.x+(axe?1.621:.313)*strike-.685*wind,
        (axe?.18:.23)+.584*wind,(axe?-.66:-.287)+.344*strike)
       arms[0].fore.rotation.x-=.425*wind+.49*strike
     }
     if(kind==='twinblade'||kind==='shuttle'){
       const right=arms[1],twin=kind==='twinblade'
       right.arm.rotation.x=-.381-.72*wind-.813*strike+.113*amount*sway
       right.fore.rotation.x=-.822-.38*wind+.406*strike
       right.arm.rotation.z=.51+.36*wind-.29*strike
       body.rotation.y+=.59*wind-(twin?1.06:.397)*strike
       body.rotation.x+=.165*strike-.075*wind
       held.rotation.set(-right.arm.rotation.x-right.fore.rotation.x+(twin?1.55:.79)*strike-.244*wind,
        (twin?.1:.36)+1.16*wind,(twin?-.86:-.25)+(twin?2*PI*f:1.04*strike))
       arms[0].fore.rotation.x-=.538*wind+.375*strike
     }
     if(kind==='greatsword'||kind==='scepter'){
       const right=arms[1],blade=kind==='greatsword'
       right.arm.rotation.x=-.324-.89*wind-.67*strike+.147*amount*sway
       right.fore.rotation.x=-.883-.48*wind+.315*strike
       right.arm.rotation.z=.347+.37*wind-.418*strike
       body.rotation.y+=.67*wind-(blade?.893:.36)*strike
       body.rotation.x+=.12*strike-.047*wind
       held.rotation.set(-right.arm.rotation.x-right.fore.rotation.x+(blade?2.16:.97)*strike-.266*wind,
        (blade?.08:.36)+1.16*wind,(blade?-.433:-.208)+(blade?1.31:.521)*strike)
       if(!blade)arms[0].fore.rotation.x-=.62*wind+.544*strike
     }
     if(kind==='bell'||kind==='brush'){
       const right=arms[1],heavy=kind==='bell'
       right.arm.rotation.x=-.31-.91*strike-.78*wind+.093*amount*sway
       right.fore.rotation.x=-.877-.38*wind+.38*strike
       right.arm.rotation.z=.38+(heavy?.46:.93)*wind-.58*strike
       body.rotation.y+=.55*wind-.53*strike
       held.rotation.set(-right.arm.rotation.x-right.fore.rotation.x+(heavy?1.59:.6)*strike,.4+1.3*wind,-.27+.714*strike)
     }
     if(kind==='bough'||kind==='boomerang'){
       const right=arms[1],blade=kind==='boomerang'
       right.arm.rotation.x=-.25-.74*strike-.47*wind+.093*amount*sway
       right.fore.rotation.x=-.91-.33*wind+.17*strike
       right.arm.rotation.z=.453+(blade?.784:.21)*wind-.32*strike
       body.rotation.y+=.46*wind-.48*strike
       held.rotation.set(-right.arm.rotation.x-right.fore.rotation.x+.89*strike,blade?.42+1.21*wind:.28,blade?-.24+1.41*strike:-.314+.14*wind)
       if(blade)held.scaling.setAll(1-.991*strike)
     }
     if(kind==='aegis'||kind==='parasol'){
       const right=arms[1],bat=kind==='aegis'
       right.arm.rotation.x=-.37-.724*strike-.197*wind+.11*amount*sway
       right.fore.rotation.x=-.84-.117*wind+.086*strike
       right.arm.rotation.z=bat?.288-.436*strike:.477+.181*wind
       body.rotation.y+=.326*wind
       held.rotation.set(-right.arm.rotation.x-right.fore.rotation.x+(bat?.131*wind:-.17+1.23*strike),bat?.43-.69*strike:t*.42+strike*3,bat?-.24:-.51+.16*strike)
     }
     if(kind==='pistol'){
       const right=arms[1]
       body.rotation.y+=.36*wind-.22*strike
       right.arm.rotation.x=-.19-.86*strike-.471*wind+.19*amount*sway
       right.arm.rotation.z=.312-.26*strike
       right.fore.rotation.x=-.66+.153*sin(t*2)-.024*strike
       held.rotation.set(.58-right.arm.rotation.x-right.fore.rotation.x-.681*strike+.147*wind,-.33+.31*strike,-.06)
       arms[0].arm.rotation.z-=.412*strike
     }
     if(kind==='harpoon'){
       const right=arms[1]
       right.arm.rotation.z=.251+.371*wind
       right.arm.rotation.x-=.33*wind
       right.fore.rotation.x-=.24+.52*strike
       held.rotation.set(.254-right.arm.rotation.x-right.fore.rotation.x+1.27*strike-.94*wind,.24*wind,-.247+.233*strike)
       body.rotation.y+=.34*wind-.278*strike
     }
     if(kind==='labrys'){
       const right=arms[1]
       body.rotation.y+=.59*wind
       right.arm.rotation.z=.29+.5*strike
       right.fore.rotation.x-=.271+.49*strike
       held.rotation.set(.16-right.arm.rotation.x-right.fore.rotation.x+1.431*strike-.473*wind,1.14+1.51*wind,-.27+.817*wind)
       arms[0].arm.rotation.z-=.381*strike
     }
     if(kind==='mirror'){
       const right=arms[1]
       right.arm.rotation.z=.413+.115*strike
       right.fore.rotation.x-=.36+.45*strike
       held.rotation.set(.04-right.arm.rotation.x-right.fore.rotation.x+.779*strike,.66*sin(t*1.29)+1.2*wind,-.498-.33*strike)
       held.position.y=-.24+.036*sin(t*2.61)+.31*strike
     }
     if(kind==='glaive'){
       const right=arms[1]
       body.rotation.y+=.48*wind
       right.arm.rotation.z=.27+.49*strike
       right.fore.rotation.x-=.33+.6*strike
       held.rotation.set(.16-right.arm.rotation.x-right.fore.rotation.x+1.34*strike-.573*wind,.167+1.59*wind,-.33+.762*wind)
       arms[0].arm.rotation.z-=.21*strike
     }
     if(kind==='lantern'){
       const right=arms[1]
       right.arm.rotation.z=.212+.23*strike
       right.fore.rotation.x-=.42+.41*strike
       held.rotation.set(.16-right.arm.rotation.x-right.fore.rotation.x+.88*strike,t*.58,-.332+.16*wind)
       held.position.y=-.245+.069*sin(t*3)+.29*strike
     }
     if(kind==='orrery'){
       const right=arms[1]
       right.arm.rotation.z=.236+.086*sin(t*2)+strike*.258
       right.fore.rotation.x-=.29+.48*strike
       held.rotation.set(.19-right.fore.rotation.x-right.arm.rotation.x+.89*strike-.548*wind,.17*sin(t*1.52),-.326+.223*strike)
     }
     if(kind==='warbow'||kind==='longbow'||kind==='yumi'){
       arms[0].arm.rotation.z+=.634*strike
       arms[0].fore.rotation.x-=.628*strike
       held.rotation.set(.17-arms[1].fore.rotation.x-arms[1].arm.rotation.x,.117-.29*strike,-.37+.297*strike)
     }
     if(ball){
       const right=arms[1]
       right.arm.rotation.z+=.296*strike
       right.arm.rotation.x-=.887*wind
       held.rotation.set(.459+1.327*strike-right.arm.rotation.x-right.fore.rotation.x,.284*wind,-.68+.518*strike)
       ball.rotation.set(-.42+.163*cos(3*t)+.47*amount*gait-2.51*strike,.66*wind,.767+.111*sin(2*t)+.961*wind*sideSwing)
       body.rotation.y+=.448*sideSwing*wind
     }
     if(kind==='hourglass'){
       const right=arms[1]
       right.fore.rotation.x-=1.01-.374*strike
       right.arm.rotation.z+=.129
       held.position.z=.164+.052*sin(2.6*t)
       held.rotation.set(.151-right.arm.rotation.x-right.fore.rotation.x,t*.56,-.446+2*PI*f)
       arms[0].arm.rotation.z-=.68*strike
     }
     if(kind==='rapier'){
       const right=arms[1]
       right.arm.rotation.x-=.33*wind
       right.arm.rotation.z-=.463*strike
       arms[0].arm.rotation.z-=.581*strike
       body.rotation.y-=.593*wind
       held.rotation.set(.85+.657*strike-right.fore.rotation.x-right.arm.rotation.x,.084*sideSwing,-.671+.63*strike)
       held.position.z=.087+.17*strike
     }
     if(kind==='grimoire'){
       const right=arms[1]
       right.fore.rotation.x-=1.14-.253*strike
       right.arm.rotation.z+=.419
       arms[0].arm.rotation.z-=.472*strike
       arms[0].fore.rotation.x-=.772*strike
       held.rotation.set(.345-right.fore.rotation.x-right.arm.rotation.x,.229*sin(t*1.6)+strike*1.62,-.272+.094*sin(t*2))
       held.position.x=.12;held.position.z=.156+.047*sin(t*2.8)+.153*strike
     }
     if(kind==='lance'||kind==='cannon'){
       const right=arms[1],gun=kind==='cannon'
       right.fore.rotation.x-=.62*strike
       arms[0].arm.rotation.z+=.61*strike
       body.rotation.y-=wind*.731*sideSwing
       const pitch=gun?1.28+.32*strike+.261*wind:.185+1.394*strike
       held.rotation.set(pitch-right.fore.rotation.x-right.arm.rotation.x,.065*wind,-.169+.164*strike)
       held.position.z=gun?.146+.123*wind:.147+.498*strike
     }
     if(kind==='harp'){
       const right=arms[1]
       right.fore.rotation.x-=.81-.26*strike
       arms[0].arm.rotation.z+=.88*strike
       arms[0].fore.rotation.x-=1.07*strike
       held.rotation.set(.24-right.fore.rotation.x-right.arm.rotation.x,.34-.68*strike,-.23+.14*sin(t*2))
     }
     if(kind==='hammer'){
       const right=arms[1]
       right.arm.rotation.x-=1.37*wind
       held.rotation.set(.29-right.fore.rotation.x-right.arm.rotation.x-1.42*wind+2.06*strike,.56-.92*strike,-.83+.68*wind)
     }
     if(kind==='fan'){
       arms[1].fore.rotation.x-=.52+.38*strike
       held.rotation.set(.8+1.12*strike,.94*wind,-.68-.45*wind-.089*cos(t*1.7))
     }
     if(kind==='katana'){
       arms[1].arm.rotation.z+=.51*wind*sideSwing
       held.rotation.set(.83+2.357*strike-.989*wind,.449*sideSwing,-.492+wind*1.36*sideSwing)
     }
     if(kind==='orb'){
       held.position.set(.25,.07*sin(3*t)-.43,.186+strike*.27)
       held.rotation.set(.17*sin(t),t*1.82,.28*cos(2*t))
       arms[1].fore.rotation.x-=.87-.61*strike
     }
     if(kind==='scythe'){
       held.rotation.x=.22+1.94*strike-arms[1].fore.rotation.x-arms[1].arm.rotation.x
       held.rotation.z=-.42+wind*1.49*sideSwing
       held.position.z=.19+strike*.43
     }
     if(kind==='trident'){
       held.rotation.x=.31+strike*1.04-arms[1].fore.rotation.x-arms[1].arm.rotation.x
       held.position.z=.055+.315*strike
     }
     if(kind==='crossbow'){
       const right=arms[1]
       right.fore.rotation.x-=.44+.45*strike
       right.arm.rotation.z=.116
       held.rotation.set(.5-.49*strike-right.fore.rotation.x-right.arm.rotation.x,0,-.116)
       held.position.z=.143
     }
     if(offhand)offhand.rotation.set(1.07+strike*1.7,.1,.88-strike-.6*wind)
     if(kind==='violin'&&offhand){
       const left=arms[0],right=arms[1]
       right.arm.rotation.x=-.49-.74*strike+.097*amount*gait
       right.fore.rotation.x=-.45-.34*strike
       right.arm.rotation.z=.431-.246*strike
       held.rotation.set(.26-right.arm.rotation.x-right.fore.rotation.x+.74*strike,.51,-.22+1.36*strike)
       left.arm.rotation.x-=.46+.514*strike;left.fore.rotation.x-=.62*strike
       left.arm.rotation.z+=.37*strike+.52*wind
       offhand.rotation.set(-left.arm.rotation.x-left.fore.rotation.x+.43,0,.24-1.11*strike)
     }
     if(kind==='claws'&&offhand)for(const {arm,fore,side} of arms){
       const blade=side===1?held:offhand
       arm.rotation.z+=side*(.183+.29*wind)
       blade.rotation.set(1.02-fore.rotation.x-arm.rotation.x+.74*strike,.28*side,.36*side-.63*wind)
     }
     if(kind==='crescent'&&offhand){
       for(const {arm,fore,side} of arms){
         arm.rotation.z+=side*(.183+.29*wind)
         const blade=side===1?held:offhand
         blade.rotation.set(.82-fore.rotation.x-arm.rotation.x+1.733*strike-.756*wind*side,side*(.51-1.64*strike),side*(-.898+.924*strike))
       }
     }
     // Secondary motion layered on the weapon's grip. Keep the root and
     // hit position fixed. Shoulder motion leads the wrist into the blow.
     const advance=strike&&!quiet?attackStep(profile,elapsed,forgeRank,power)*grounded*(1-amount)*(1-kneel):0
     const front=family==='dual'||family==='blade'?sideSwing:family==='release'?-1:1
     if(strike){
       const left=arms[0],right=arms[1]
       const push=power*strike*strike,load=power*Math.max(0,wind),follow=power*Math.max(0,-wind)
       switch(family){
         case 'heavy':
           body.rotation.x+=.125*push-.21*load+.097*follow
           body.position.y-=.036*push+.03*follow
           left.arm.rotation.x-=.4*load+.19*push
           right.arm.rotation.x-=.25*load
           held.rotation.x+=.36*follow-.29*load
           break
         case 'thrust':
           body.rotation.x+=.13*push-.11*load
           right.arm.rotation.z-=.19*push
           right.fore.rotation.x+=.27*push-.24*load
           held.rotation.x-=.27*push-.24*load
           left.arm.rotation.x+=.39*push
           break
         case 'dual':
           body.rotation.z+=.12*sideSwing*(load-follow)
           right.arm.rotation.x+=.37*(load-follow)
           left.arm.rotation.x-=.37*(load-follow)
           held.rotation.z+=.39*sideSwing*push
           break
         case 'release':{
           const kick=follow*(kind==='cannon'?.36:bow?.105:.209)
           body.rotation.x-=kick
           left.fore.rotation.x-=.31*load-.24*follow
           right.arm.rotation.x-=kick
           held.rotation.x-=kick*.48
           break
         }
         case 'music':
           body.rotation.z+=.094*(load-follow)
           left.fore.rotation.x+=.19*push*sin(PI*f*4)
           held.rotation.z+=.17*(load-follow)
           break
         case 'focus':
           left.arm.rotation.z-=.33*push
           right.arm.rotation.x-=.29*load
           body.rotation.x-=.155*load-.074*follow
           held.rotation.y+=.51*push
           break
         case 'blade':
           body.rotation.y+=.46*sideSwing*(load-follow)
           body.rotation.z+=.097*sideSwing*push
           held.rotation.z+=.55*sideSwing*(load-follow)
           right.arm.rotation.z+=.21*load-.18*follow
           break
       }
       if(kick){
         // Move the torso, never the collision root. Capture the abrupt
         // stop in the elbow before easing the weapon back to its guard.
         switch(family){
           case 'heavy':
             body.position.z=.063*kick;body.position.y-=.036*kick
             right.fore.rotation.x-=.244*kick;held.rotation.x+=.37*kick
             break
           case 'release':
             body.position.z=-(bow?.037:.083)*kick
             right.arm.rotation.x-=(bow?.091:.24)*kick
             held.rotation.x-=.169*kick
             break
           case 'thrust':
             body.position.z=.109*kick;left.arm.rotation.x+=.27*kick
             break
           case 'music':
             body.position.z=.019*kick;left.fore.rotation.z+=.32*kick
             break
           case 'focus':
             body.position.z=-.048*kick;held.rotation.z+=.26*kick*sideSwing
             break
           case 'blade':case 'dual':
             body.position.z=.046*kick
             right.fore.rotation.z-=.23*sideSwing*kick
             if(family==='dual')left.fore.rotation.z+=.23*sideSwing*kick
             break
         }
       }
       if(trail){
         // The grip returns first, then the wrist follows. No extra hit.
         const side=trail*sideSwing
         switch(family){
           case 'heavy':right.fore.rotation.x+=.26*trail;held.rotation.x-=.62*trail;break
           case 'thrust':right.arm.rotation.x+=.21*trail;held.rotation.y+=.31*side;break
           case 'dual':held.rotation.z+=.88*side;if(offhand)offhand.rotation.z-=.69*side;break
           case 'release':right.fore.rotation.x+=.22*trail;held.rotation.x-=.46*trail;break
           case 'music':left.fore.rotation.x+=.28*trail;held.rotation.z+=.18*trail;break
           case 'focus':right.arm.rotation.z+=.21*trail;held.rotation.y+=.85*side;break
           case 'blade':body.rotation.y-=.17*side;held.rotation.z+=.73*side;break
         }
       }
       if(advance){
         // The lead knee opens first, hips turn underneath the shoulders.
         // Keep eyes on the target while the mantle trails the cut.
         const lean=family==='release'?-.23:family==='thrust'?.46:.255
         const angle=advance*front
         body.position.x+=.145*angle
         body.position.z+=advance*lean
         body.rotation.y-=angle*.47
         body.rotation.z+=angle*.106
         head.rotation.y+=angle*.21
         train.rotation.y-=angle*.58
         train.rotation.x+=advance*.27
         if(family==='thrust')left.fore.rotation.x-=.52*advance
         if(family==='heavy')left.fore.rotation.z+=.81*angle
       }
       head.rotation.y-=.36*clamp(body.rotation.y,-1,1)*strike
       head.rotation.x-=.42*body.rotation.x*strike
     }
     if(pressure||settle||swingWeight){
       // The centre of mass continues forward after the feet have stopped.
       // Fade the upper-body response while a weapon action owns the grip.
       const free=(1-strike)*(1-kneel)
       const lag=(.23*land-.15*settle-.17*stop)*free
       body.position.z+=(.065*stop+.029*land-.023*settle)*free
       arms[0].arm.rotation.x-=.33*stop*free+.13*swingWeight
       arms[0].arm.rotation.z-=.36*pressure*free
       arms[1].arm.rotation.x+=lag+.23*swingWeight
       arms[1].arm.rotation.z+=.175*pressure*free
       arms[1].fore.rotation.x-=.20*swingWeight+.24*pressure*free
       held.rotation.x+=lag*(family==='heavy'?1.5:family==='dual'?.68:1)
       held.rotation.z+=.13*stop*lead*free
       if(offhand)offhand.rotation.x+=lag*.72
     }
     // Acknowledge a visitor with the free hand. The other hand keeps
     // its original grip. Shield bearers and dual wielders nod instead.
     if(greeting){
       const u=1-greeting/greetLength
       const weight=smooth(0,.27,u)*(1-smooth(.62,1,u))*idle
       const left=arms[0],nod=sin(PI*smooth(.06,.81,u))*weight
       head.rotation.x+=.126*nod
       head.rotation.y*=1-.88*weight
       if(gesture===0||offhand||shield){
         body.rotation.x+=.206*nod
         body.position.y-=.028*nod
         left.arm.rotation.x+=.16*weight
       }else if(gesture===1){
         const wave=sin(PI*u*5)
         left.arm.rotation.x=mix(left.arm.rotation.x,-1.11,weight)
         left.arm.rotation.z=mix(left.arm.rotation.z,-.65,weight)
         left.fore.rotation.x=mix(left.fore.rotation.x,-1.89,weight)
         left.fore.rotation.z=.36*wave*weight
         head.rotation.z+=.082*weight
       }else if(gesture===2){
         body.rotation.y+=.294*weight
         left.arm.rotation.z=mix(left.arm.rotation.z,-1,weight)
         left.arm.rotation.x=mix(left.arm.rotation.x,-.35,weight)
         left.fore.rotation.x=mix(left.fore.rotation.x,-1.03,weight)
       }else{
         left.arm.rotation.x=mix(left.arm.rotation.x,-.70,weight)
         left.arm.rotation.z=mix(left.arm.rotation.z,.083,weight)
         left.fore.rotation.x=mix(left.fore.rotation.x,-1.53,weight)
         left.fore.rotation.z=.84*weight
         body.rotation.x+=.087*nod
       }
     }
     if(align&&strike&&!kneel){
       align(elapsed,body.rotation,arms[1].arm.rotation,arms[1].fore.rotation,held.rotation,
         arms[0].arm.rotation,arms[0].fore.rotation,kick)
     }
     // Solve the two rigid links in the sagittal plane only while a foot
     // can bear weight. Keep the existing attack, airborne and fall poses.
     const brace=advance?smooth(0,.084,advance):0
     const support=Math.max(brace,grounded*(1-kneel)*(1-strike)*clamp(amount*2.7+pressure*5+plant))
     for(const {side,thigh,calf} of legs){
       thigh.rotation.z=side*(.056-.044*amount+.17*strike+.08*collapse)
       thigh.rotation.x=.114*side*(1-amount)*(1-drop)-strike*(side*.33+.14)+(amount*(side*hip-.19)+.102*rush*side*gait)*grounded+air*(side*.46-.61)-kneel*(side>0?1.18:.25)*(1-collapse)
       calf.rotation.x=.07+.38*strike+(amount*.136+(1.076*amount+.151*rush)*Math.max(0,side*knee)**2)*grounded+air*.92+kneel*(1.55-1.42*collapse)
       if(support){
         const roll=amount*(1-.63*clamp(land))*(1-plant)
         const lift=roll*(.244+.072*rush)*smooth(.78,-1,side*sway)*(1+.29*side*gait)
         const leadFoot=side===front
         const stepLift=leadFoot&&advance?.054*sin(PI*Math.min(1,elapsed/(profile.contact*.91))):0
         const forward=-side*offset*roll+side*lead*(.089*stop+.067*land)-body.position.z
           +advance*(leadFoot?1:-.21)
         const down=Math.max(.31,body.position.y+side*.1*body.rotation.z-.007-lift-stepLift)
         // The boot and shin are one rigid part. As the foot rolls, shift
         // its support from heel to toe instead of solving for a bare ankle.
         const flat=.506+Math.sqrt(Math.max(0,.443*.443-forward*forward))
         const toe=forward<0?.217:mix(-.12,.217,smooth(-.027,.007,flat-down))
         const shin2=.506*.506+toe*toe,reach=forward+toe
         const length2=reach*reach+down*down
         const kneeAngle=Math.acos(clamp((length2-.443*.443-shin2)/(2*.443*Math.sqrt(shin2)),-1,1))+Math.atan2(toe,.506)
         const hipAngle=-Math.atan2(reach,down)-Math.acos(clamp((length2+.443*.443-shin2)/(2*.443*Math.sqrt(length2)),-1,1))
         thigh.rotation.x=mix(thigh.rotation.x,hipAngle-body.rotation.x,support)
         calf.rotation.x=mix(calf.rotation.x,Math.max(0,kneeAngle),support)
         thigh.rotation.z+=side*.098*pressure*support
       }
     }
     animate()
   }
 }
}
