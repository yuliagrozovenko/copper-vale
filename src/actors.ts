import {airEnemy,airWeapon} from './airship'
import {ariaEnemy,ariaWeapon} from './aria'
import {dreamEnemy,dreamWeapon} from './stag'
import {abbeyEnemy,abbeyWeapon} from './seraph'
import {forestEnemy,springWeapon} from './hoshiko'
import {ravenEnemy,ravenWeapon} from './malric'
import {wingCreature,falconWeapon} from './astragar'
import {reefCreature,reefWeapon} from './nereus'
import {solarWeapon,solarCreature} from './raen'
import {mistWeapon,woodCreature} from './thorn'
import {courtCreature,viarraWeapon} from './aurex'
import {northernWeapon,northernCreature} from './north'
import {gardenWeapon,gardenCreature} from './plume'
import {forgeWeapon,forgeCreature} from './titan'
import {riverWeapon,riverCreature} from './seirin'
import {forestWeapon,forestCreature} from './erdan'
import {skyWeapon,skyCreature} from './zephyr'
import {nightWeapon,nocturnal} from './nocturne'
import {portWeapon,seaBeast} from './privateers'
import {lunarWeapon,lunarBeast} from './lunar'
import {phoenixWeapon,emberBeast} from './ember'
import {crystalBeast,prismWeapon} from './vesper'
import {courtWeapon,courtBeast} from './lions'
import {automaton,clockWeapon} from './automata'
import {deepborn,pearlWeapon} from './deepborn'
import {fleetWeapon,skyborn} from './skyborn'
import {groveWeapon,sylvan} from './sylvan'
import {winterBeast,winterWeapon} from './dragons'
import {nomad,desertWeapon} from './nomads'
import {starlit,relic} from './starborn'
import {zodiac} from './astral'
import {marine,tideWeapon} from './marine'
import {dawnBeast} from './bestiary'
import {sentinel,prism} from './moon'
import type {Mesh} from '@babylonjs/core/Meshes/mesh'
import type {Scene} from '@babylonjs/core/scene'
import type {ShaderMaterial} from '@babylonjs/core/Materials/shaderMaterial'
import {TransformNode} from '@babylonjs/core/Meshes/transformNode'
import {Vector3} from '@babylonjs/core/Maths/math.vector'
import {Geo,rememberMesh,tau,PI,sin,cos,atan2,clamp,tone,abs,min,max,vec,hypot} from './geo'
import {ground} from './land'
import {weaponProfile,force,warningRadius} from './kinetics'
import {createTrace} from './weaponTrace'
import {items,isBoss} from '../shared/rules.mjs'

// Share weapon buffers across identical loadouts, including both daggers.
const equipment=new WeakMap<ShaderMaterial,Map<number,Mesh>>()
export function weapon(s:Scene,mat:ShaderMaterial,index:number){
 let rack=equipment.get(mat)
 if(!rack){rack=new Map();equipment.set(mat,rack)}
 const model=rack.get(index)
 if(model&&!model.isDisposed()){
   const m=model.clone(model.name,null,true)
   m.position.setAll(0);m.rotation.setAll(0);m.scaling.setAll(1);m.setEnabled(true)
   rememberMesh(rack,index,m)
   return m
 }
 const g=new Geo(),it=items[index],kind=it.kind
 const gold=0xffbc48,iron=0x304269,wood=0x723824,gem=it.color
 if(kind==='rotor'||kind==='coil')airWeapon(g,kind==='coil',gem)
 else if(kind==='estoc'||kind==='lute')ariaWeapon(g,kind==='lute',gem)
 else if(kind==='sickle'||kind==='dreamorb')dreamWeapon(g,kind==='dreamorb',gem)
 else if(kind==='poleaxe'||kind==='lyre')abbeyWeapon(g,kind==='lyre',gem)
 else if(kind==='naginata'||kind==='yumi')springWeapon(g,kind==='yumi',gem)
 else if(kind==='flamberge'||kind==='censer')ravenWeapon(g,kind==='censer',gem)
 else if(kind==='partisan'||kind==='longbow')falconWeapon(g,kind==='longbow',gem)
 else if(kind==='anchor'||kind==='conch')reefWeapon(g,kind==='conch',gem)
 else if(kind==='mace'||kind==='atlas')solarWeapon(g,kind==='atlas',gem)
 else if(kind==='kukri'||kind==='flute')mistWeapon(g,kind==='flute',gem)
 else if(kind==='halberd'||kind==='cards')viarraWeapon(g,kind==='cards',gem)
 else if(kind==='horn'||kind==='pick')northernWeapon(g,kind==='horn',gem)
 else if(kind==='twinblade'||kind==='shuttle')gardenWeapon(g,kind==='shuttle',gem)
 else if(kind==='scepter'||kind==='greatsword')forgeWeapon(g,kind==='scepter',gem)
 else if(kind==='brush'||kind==='bell')riverWeapon(g,kind==='bell',gem)
 else if(kind==='boomerang'||kind==='bough')forestWeapon(g,kind==='boomerang',gem)
 else if(kind==='aegis'||kind==='parasol')skyWeapon(g,kind==='aegis',gem)
 else if(kind==='claws'||kind==='violin')nightWeapon(g,kind==='claws',gem)
 else if(kind==='pistol'||kind==='harpoon')portWeapon(g,kind==='pistol',gem)
 else if(kind==='labrys'||kind==='mirror')lunarWeapon(g,kind==='labrys',gem)
 else if(kind==='glaive'||kind==='lantern')phoenixWeapon(g,kind==='glaive',gem)
 else if(kind==='crescent'||kind==='orrery')prismWeapon(g,kind==='crescent',gem)
 else if(kind==='bastard'||kind==='warbow')courtWeapon(g,kind==='warbow',gem)
 else if(kind==='flail'||kind==='hourglass')clockWeapon(g,kind==='flail',gem)
 else if(kind==='grimoire'||kind==='rapier')pearlWeapon(g,kind==='rapier',gem)
 else if(kind==='lance'||kind==='cannon')fleetWeapon(g,kind==='lance',gem)
 else if(kind==='hammer'||kind==='harp')groveWeapon(g,kind==='hammer',gem)
 else if(kind==='katana'||kind==='fan')winterWeapon(g,kind==='fan',gem)
 else if(kind==='sabre'||kind==='crossbow')desertWeapon(g,kind==='sabre',gem)
 else if(kind==='orb'||kind==='scythe')relic(g,kind==='orb',gem)
 else if(kind==='trident'||kind==='disc')tideWeapon(g,kind==='trident',gem)
 else if(kind==='bow'){
   for(let d of [-1,1]){
     g.mode=12
     g.rod([0,0,0],[0,d*.31,.11],.042,.05,wood)
     for(let j=0;j<4;j++){
       const y=d*(.196+j*.098)
       g.rod([0,y,.09],[0,y+d*.197,.159-j*.027],.04,.002,j%2?gold:iron,5)
     }
     g.rod([0,d*.31,.11],[0,d*.72,-.13],.059,.024,gold)
     g.rod([0,d*.72,-.13],[0,d*.81,-.085],.037,.005,gem)
     g.rod([0,d*.72,-.13],[0,0,-.27],.007,.007,0xffebb2,3)
     g.mode=4;g.rod([0,d*.34,.16],[0,d*.65,-.049],.023,.014,gem);g.mode=0
   }
   g.rod([0,-.12,0],[0,.12,0],.041,.041,iron)
 }else if(kind==='staff'){
   g.mode=12
   for(let j=0;j<12;j++){
     const a=j*tau/12
     g.rod([.215*cos(a),1.19+.215*sin(a),0],[.215*cos(a+tau/12),1.19+.215*sin(a+tau/12),0],.012,.012,gold,5)
   }
   g.rod([0,-.89,0],[0,1.04,0],.034,.053,wood,7)
   for(let y of [-.89,.57,.84])g.tube(0,y,0,.063,.065,.09,gold,8)
   for(let d of [-1,1]){
    g.rod([0,.81,0],[.18*d,1.06,0],.062,.043,gold)
    g.rod([.18*d,1.06,0],[.105*d,1.37,0],.041,.004,gold)
   }
   g.mode=4;g.tube(0,.99,0,0,.105,.206,gem,6)
   g.tube(0,1.19,0,.105,0,.22,gem,6,1,0,0xffefff)
 }else if(kind==='axe'){
   g.mode=12;g.rod([0,-.33,0],[0,.96,0],.04,.052,wood)
   for(let y of [-.32,.56,.84])g.tube(0,y,0,.066,.073,.1,gold,7)
   for(let d of [-1,1]){
     g.quad([0,.64,0],[.28*d,.42,0],[.30*d,1.01,0],[0,.86,0],iron)
     g.tri([.28*d,.42,0],[.3*d,1.01,0],[.4*d,.7,0],gem)
     g.rod([0,.86,0],[.28*d,.9,0],.046,.026,gold)
   }
   g.ball(0,.76,0,.09,.13,.09,gem,6,4)
 }else{
   g.mode=12
   g.rod([0,-.31,0],[0,.1,0],.041,.04,wood)
   g.tube(0,-.433,0,.002,.058,.121,gold,6)
   for(let j=0;j<8;j++)g.tube(0,-.285+j*.041,0,.043,.044,.014,iron,7)
   for(let y of [-.31,-.23,-.145,.048])g.tube(0,y,0,.048,.048,.03,gold)
   for(let d of [-1,1]){
    g.mode=12
    g.rod([0,.107,0],[d*.231,.165,0],.06,.026,gold)
    for(const f of [-1,1]){
      g.tri([0,.121,.046*f],[d*.161,.233,.03*f],[d*.223,.322,0],iron,gold,0xffdfa1)
      g.rod([0,.115,.056*f],[d*.223,.322,.016*f],.022,.001,gold,4)
      g.rod([d*.065,.127,.046*f],[d*.059,.45,.019*f],.021,.001,gold,4)
      g.rod([d*.023,.226,.044*f],[0,1.119,.018*f],.009,.001,iron,4)
      g.mode=4
      for(let j=0;j<4;j++)g.rod([0,.292+j*.13,.047*f],[d*.025,.329+j*.13,.04*f],.009,.002,gem,3)
      g.mode=12
    }
    g.quad([0,.13,.042],[d*.089,.13,0],[d*.061,1.074,0],[0,1.28,0],d>0?0xd4e7fd:0x96a6cf)
    g.quad([0,.13,-.042],[d*.089,.13,0],[d*.061,1.074,0],[0,1.28,0],d>0?0xbcddff:0x7682a0)
    g.mode=4;g.rod([d*.089,.13,0],[d*.061,1.07,0],.014,.01,gem,4)
    g.rod([d*.061,1.07,0],[0,1.28,0],.01,.003,gem,4);g.mode=0
   }
   g.mode=4;g.ball(0,.133,0,.069,.083,.069,gem,7,4)
 }
 const result=g.make(it.name,s,mat)
 rememberMesh(rack,index,result)
 if(kind==='dagger')result.scaling.set(.88,.52,.86)
 return result
}
export type MobState={facets?:number,open?:number,marks?:number,markEnd?:number,max?:number,inner?:number,threatens?:boolean,shield?:boolean,id:string,x:number,z:number,kind:number,hp:number,until:number,wind:number,radius:number,fury?:boolean,frozen?:number,focus:string,ax:number,az:number}
export function circle(g:Geo,color:number,start=0,end=tau,w=.048,steps=40,teeth=false){
 g.mode=4
 const point=(a:number,r:number)=>vec(sin(a)*r,0,cos(a)*r)
 for(let i=0;i<steps;i++){
   let a=start+(end-start)*i/steps,b=start+(end-start)*(i+1)/steps
   g.quad(point(a,1-w),point(a,1),point(b,1),point(b,1-w),color)
   if(teeth&&i%4===0)g.tri(point(a-.042,1.06),point(a+.042,1.06),point(a,.79),color)
 }
 g.mode=0
}
// Share the buffers of identical route creatures while they are both in view.
// Each clone has its own hierarchy, pose, animation clock and health.
const species=new WeakMap<ShaderMaterial,Map<number,{body:Mesh,limbs:TransformNode[]}>>()
export function creature(s:Scene,mat:ShaderMaterial,m:MobState){
 const g=new Geo(256,true),root=new TransformNode('Противник',s),k=m.kind,boss=k===7||isBoss(k)
 const dark=0x212441,trim=boss?0xb88444:0x718496,glow=boss?0xff6524:k===1?0xffdc5c:0x45fffe
 const limbs:TransformNode[]=[]
 const size=[.87,.82,1.04,1.54,.99,1.09,1.83,1.31,1,.91,.89,1.34,.83,.88,1.49,1.05,1.21,1.82,.81,1.03,1.38,1.17,1.26,1.91,.86,1.01,1.55,1.28,1.13,1.89,1.03,1.1,1.61,1.32,1.17,1.54,1.07,1.22,1.71,1.29,1.31,1.63,1.06,1.14,1.42,1.24,1.31,1.61,1.13,.81,1.44,1.12,1.32,1.56,1.02,1.12,1.59,1.26,1.16,2.14,1.15,1.17,1.69,1.32,1.47,2.85,1.12,1,1.54,1.28,1.58,2.16,.94,.854,1.633,1.226,1.493,2.135,.91,1.14,1.39,1.21,1.44,1.51,1.2,1.13,1.61,1.21,1.21,1.75,1.1,1.16,1.84,.98,1.26,2.52,1.19,1.21,1.91,1.1,1.43,2.19,1.04,1.18,1.47,1.18,1.65,2.35,1.22,1.17,1.65,1.13,1.28,2.23,1.14,1.17,1.39,1.19,1.67,2.68,1.04,.92,1.46,1.12,1.69,2.04,1.26,1.03,1.62,1.35,1.57,2.06,1.08,1.03,1.47,1.19,1.46,2.34,1.31,1.14,1.92,1.12,1.45,2.19,1.21,.83,1.86,1.29,1.49,2.34,1.12,1.11,1.98,1.32,1.52,2.12,1.07,.59,1.86,1.17,1.48,1.86,1.12,.617,1.637,1.04,1.28,2.52,.985,.815,1.82,1.12,1.279,2.31,1.12,.826,1.63,.917,1.18,2.09,1.17,.92,1.83,.836,1.51,2.14,.962,.99,1.79,1.01,1.67,1.79,1.13,1.14,1.95,1.22,1.48,1.89][k]
 const guardian=k===7?sentinel(g,s,mat):null
 let cache=species.get(mat)
 if(!cache){cache=new Map();species.set(mat,cache)}
 const template=cache.get(k)
 if(template){
   for(const part of template.limbs){
     const copy=part.clone(part.name,root,true)!
     copy.rotation.setAll(0);limbs.push(copy)
   }
 }else if(guardian){
   for(const wing of guardian.wings){wing.parent=root;limbs.push(wing)}
 }else if(k>=192)airEnemy(g,k,s,mat,root,limbs)
 else if(k>=186)ariaEnemy(g,k,s,mat,root,limbs)
 else if(k>=180)dreamEnemy(g,k,s,mat,root,limbs)
 else if(k>=174)abbeyEnemy(g,k,s,mat,root,limbs)
 else if(k>=168)forestEnemy(g,k,s,mat,root,limbs)
 else if(k>=162)ravenEnemy(g,k,s,mat,root,limbs)
 else if(k>=156)wingCreature(g,k,s,mat,root,limbs)
 else if(k>=150)reefCreature(g,k,s,mat,root,limbs)
 else if(k>=144)solarCreature(g,k,s,mat,root,limbs)
 else if(k>=138)woodCreature(g,k,s,mat,root,limbs)
 else if(k>=132)courtCreature(g,k,s,mat,root,limbs)
 else if(k>=126)northernCreature(g,k,s,mat,root,limbs)
 else if(k>=120)gardenCreature(g,k,s,mat,root,limbs)
 else if(k>=114)forgeCreature(g,k,s,mat,root,limbs)
 else if(k>=108)riverCreature(g,k,s,mat,root,limbs)
 else if(k>=102)forestCreature(g,k,s,mat,root,limbs)
 else if(k>=96)skyCreature(g,k,s,mat,root,limbs)
 else if(k>=90)nocturnal(g,k,s,mat,root,limbs)
 else if(k>=84)seaBeast(g,k,s,mat,root,limbs)
 else if(k>=78)lunarBeast(g,k,s,mat,root,limbs)
 else if(k>=72)emberBeast(g,k,s,mat,root,limbs)
 else if(k>=66)crystalBeast(g,k,s,mat,root,limbs)
 else if(k>=60)courtBeast(g,k,s,mat,root,limbs)
 else if(k>=54)automaton(g,k,s,mat,root,limbs)
 else if(k>=48)deepborn(g,k,s,mat,root,limbs)
 else if(k>=42)skyborn(g,k,s,mat,root,limbs)
 else if(k>=36)sylvan(g,k,s,mat,root,limbs)
 else if(k>=30)winterBeast(g,k,s,mat,root,limbs)
 else if(k>=24)nomad(g,k,s,mat,root,limbs)
 else if(k>=18)starlit(g,k,s,mat,root,limbs)
 else if(k>=12)marine(g,k,s,mat,root,limbs)
 else if(k>=9)dawnBeast(g,k,s,mat,root,limbs)
 else if(k===8)prism(g)
 else if(k===4){
   g.ball(0,.84,0,.33,.41,.81,0x141721,10,6,.12,0x586579)
   g.ball(0,1.04,.46,.398,.51,.5,0x242632,9,5,.15,0x596878)
   g.ball(0,1.21,.821,.305,.32,.346,0x1e1e2c,9,5,.125,0x778091)
   g.ball(0,1.12,1.126,.181,.14,.263,0x171420,7,5,.07,0x817d83)
   g.ball(0,1.162,1.331,.116,.084,.085,0x0d1016,6,4)
   for(let d of [-1,1]){
     g.rod([d*.19,1.41,.84],[d*.25,1.725,.719],.132,.009,0x364459)
     g.mode=4;g.rod([d*.115,1.265,1.13],[d*.196,1.311,1.085],.038,.014,0xff9632,5);g.mode=0
     for(let i=0;i<6;i++)g.rod([d*.207,1.35,.61-i*.15],[d*.34,1.56-i*.054,.31-i*.15],.098,0,0x485371,4)
     g.rod([d*.107,1.076,1.22],[d*.105,.968,1.229],.031,0,0xe7d5b3,5)
   }
   g.rod([0,.92,-.62],[0,.58,-1.23],.11,.165,0x35384c)
   g.rod([0,.58,-1.23],[0,.47,-1.56],.17,.008,0x8e9b9f)
   const chest=g.make('Холка',s,mat);chest.parent=root
   for(let d of [-1,1])for(let f of [-1,1]){
     g.rod([0,0,0],[0,-.372,-.09*f],.137,.087,0x343448)
     g.rod([0,-.372,-.09*f],[0,-.71,0],.088,.057,0x242635)
     g.ball(0,-.728,.047,.107,.079,.161,0x181926,6,3)
     const leg=g.make('Лапа',s,mat);leg.parent=root;leg.position.set(.204*d,.81,.499*f);limbs.push(leg)
   }
   g.ball(0,.94,0,.12,.143,.261,0x46495d)
 }else if(k===5||k===6){
   const robe=k===6?0x611e27:0x222033,fire=k===6?0xff6630:0x78cdff
   g.tube(0,.19,0,.54,.245,1.21,robe,10,.66,0,0x464254)
   g.tube(0,1.04,0,.24,.374,.563,dark,9,.71)
   g.tube(0,1.099,0,.257,.26,.074,trim,8,.78)
   g.ball(0,1.76,0,.231,.291,.23,0x161225,9,5,.09,0x545365)
   for(let d of [-1,1]){
    g.ball(d*.336,1.478,0,.247,.131,.224,0x675469,6,4)
    g.rod([d*.31,1.43,0],[d*.58,1.14,.28],.133,.176,robe)
    g.mode=4;g.rod([d*.044,1.782,.235],[d*.117,1.808,.205],.022,.007,fire)
    g.ball(d*.62,1.34,.4,.096,.121,.09,fire,7,5);g.mode=0
    for(let i=0;i<4;i++)g.rod([d*.26,1.467,-i*.04],[d*(.522+i*.124),1.69+i*.24,-i*.174],.081,.002,i%2?trim:0x4d4355,5)
    if(k===6)g.rod([d*.137,1.91,0],[d*.456,2.38,-.1],.107,.002,trim,7)
   }
   for(let i=0;i<14;i++){
    let a=tau*i/14
    g.tri([.352*cos(a),1.37,.27*sin(a)],[.67*cos(a),.04+.3*sin(7*a+.9),.43*sin(a)],[.34*cos(a+.4),1.35,.28*sin(a+.4)],robe,0x151723,0x695166)
   }
   g.mode=4;g.tube(0,1.27,.254,0,.085,.112,fire,5);g.tube(0,1.382,.254,.085,0,.13,fire,5);g.mode=0
 }else if(k===0){
   for(let d of [-1,1]){
    g.rod([d*.09,.86,0],[d*.43,1.584,-.126],.109,.021,0x553826)
    for(let j=0;j<3;j++){
     g.rod([d*(.175+j*.072),1.071+j*.121,-.018],[d*(.456+j*.039),1.218+j*.16,.056],.067,.006,0x664a2b)
     g.tri([d*.17,.33+j*.14,0],[d*(.61+j*.082),.92+j*.133,-.23],[d*.157,.793+j*.11,.05],0x143531,0xb59337,0x447256)
    }
    g.rod([d*.025,.81,.299],[d*.149,.886,.246],.031,.01,0xffce68)
   }
   g.ball(0,.738,0,.286,.488,.271,0x182732,8,6,.135,0x526140)
   g.mode=4;g.tube(0,.247,0,0,.094,.286,0x7dffd2,5);g.mode=0
 }else if(k===1){
   for(let d of [-1,1]){
    for(let i=0;i<3;i++){
      const a=i*.47
      g.tri([0,.23-i*.15,0],[d*(.88-i*.12),.59-a,-.24],[d*.247,-.14-i*.12,-.042],0xf43a23,0xffbd36,0x8e2141)
      g.rod([.054*d,.127-i*.12,0],[d*(.88-i*.12),.59-a,-.24],.048,.002,0xff8931,5)
    }
    const wing=g.make('Крыло',s,mat);wing.parent=root;wing.position.set(d*.25,.06,0);limbs.push(wing)
   }
   g.ball(0,0,0,.37,.449,.334,0x6e173c,8,5,.05,0xf67529)
   g.tube(0,-.69,0,0,.242,.4,0xffc15a,6)
   for(let d of [-1,1]){
    g.rod([.21*d,.331,.06],[.35*d,.7,-.137],.109,.002,0xffcb70,6)
    g.ball(d*.165,.077,.29,.15,.13,.069,dark,7,4)
    g.mode=4;g.ball(.155*d,.081,.349,.052,.086,.023,glow,6,4);g.mode=0
   }
 }else{
   for(let d of [-1,1]){
     g.ball(0,.06,0,.29,.32,.334,dark,7,4,.09,0x52667f)
     g.tube(0,-.083,0,.341,.365,.171,trim,8)
     g.ball(0,-.325,.077,.308,.32,.292,0x242943,7,4,.09,0x566a85)
     g.mode=4;g.tube(0,-.419,.08,.314,.322,.066,glow,8);g.mode=0
     let hand=g.make('Кулак',s,mat);hand.parent=root;hand.position.set(d*.695,1.226,0);limbs.push(hand)
     g.box(d*.245,.247,0,.371,.48,.41,dark)
     g.tube(d*.245,.109,0,.283,.24,.211,trim,6)
   }
   g.tube(0,.49,0,.295,.58,.85,dark,8,1,PI/8,0x455172)
   g.tube(0,1.286,0,.594,.55,.13,trim,8)
   g.tube(0,.602,0,.404,.428,.131,trim,8)
   g.ball(0,1.672,0,.401,.367,.366,0x192442,8,5,0,0x51677d)
   g.mode=4
   g.box(0,1.668,.352,.403,.078,.063,glow)
   g.quad([0,1.366,.552],[.193,1.097,.525],[0,.8,.431],[-.193,1.097,.525],glow,0xffefb7)
   g.mode=0
   g.tube(0,1.862,0,.423,.433,.117,trim,10)
   for(let i=0;i<(boss?9:2);i++){
     let a=tau*i/(boss?9:2)
     g.rod([.353*cos(a),1.914,.36*sin(a)],[.572*cos(a),boss?2.505:2.156,.521*sin(a)],.117,.012,trim,6)
   }
 }
 const torso=template?.body.clone('Существо',root,true)??guardian?.body??g.make('Существо',s,mat)
 torso.parent=root
 if(k>=12&&!boss&&!template)cache.set(k,{body:torso,limbs})
 if(boss)circle(g,k===7?0xc78aff:0xff6827,0,tau,.056,32,true)
 const halo=boss?g.make('Ярость короны',s,mat):null
 if(halo){halo.parent=root;halo.position.y=2.27;halo.setEnabled(false)}
 g.mode=7;g.ball(0,0,0,.475,.014,.32,0x675240,10,2)
 const shadow=g.make('След',s,mat)
 const loc=new Vector3(m.x,ground(m.x,m.z),m.z)
 const phase=(Number(m.id.slice(1))||0)*2,lean=(k%3-1)*.067
 let health=m.hp,fall=0,stagger=0,appear=0,idleUntil=0,deadline=0
 const height=[1.54,2.1,2.52,4.18,1.71,2.73,4.86,5.08,2.65,2.85,3.01,5.65,1.69,2.44,3.54,2.82,3.93,6.12,2.38,2.7,4.63,3.13,3.35,6.65,1.67,2.52,2.95,3.04,3.75,6.66,1.74,2.77,2.81,3.23,3.14,6.88,1.76,2.95,3.35,3.7,3.61,7.63,1.98,2.77,3.69,2.94,4.14,7.87,1.73,3.37,3.65,3.78,4.19,8.48,2.06,3.38,3.36,3.14,4.32,8.49,1.93,3.47,3.82,2.58,4.87,9.41,1.85,3.54,3.68,3.15,4.52,8.94,1.952,3.8,4.14,3.18,4.16,8.33,2.67,3.04,4.79,3.25,4.49,6.08,2.51,2.89,4.22,2.82,3.82,7.53,2.47,3.54,5.51,2.91,4.27,7.72,1.61,2.44,4.61,2.57,2.33,8.05,1.67,2.63,4.52,2.88,2.39,7.89,1.22,2.59,4.76,3.54,3.13,8.48,2.22,3.54,5.1,3.62,3.09,7.44,1.47,3.34,4.87,3.21,2.76,8.29,1.45,3.54,4.06,2.93,3.11,8.91,1.18,3.83,4.72,3.16,3.21,8.46,1.67,2.81,3.3,2.56,4.12,7.36,1.83,2.95,3.19,3.83,3.79,8.48,1.81,3.04,4.32,3.58,3.51,7.17,2.17,3.28,4.96,2.87,3.61,8.35,1.57,3.04,4.42,3.57,4.11,8.77,1.46,3.06,4.11,3.01,4.24,10.22,2.14,2.49,4.52,2.97,4.71,9.64,2.24,2.16,4.87,2.93,3.54,7.44][k]
 return {root,loc,height,dispose(){if(cache.get(k)?.body===torso)cache.delete(k);root.dispose();shadow.dispose()},update(p:MobState,time:number,dt:number,now:number,visible:boolean,distant=false){
   if(health>0&&p.hp<=0)fall=.54
   if(health>p.hp)stagger=.27
   if(!health&&p.hp)appear=.37
   health=p.hp;fall=max(0,fall-dt);stagger=max(0,stagger-dt);appear=max(0,appear-dt)
   const enabled=visible&&(health>0||fall>0)
   if(enabled&&!root.isEnabled()){loc.x=p.x;loc.z=p.z}
   if(root.isEnabled()!==enabled){root.setEnabled(enabled);shadow.setEnabled(enabled)}
   if(!enabled){idleUntil=deadline=0;return}
   // A cancelled attack must never play its release. A completed one
   // gets a short follow-through, even if the next snapshot clears wind.
   if(!health||p.frozen&&p.frozen>now)deadline=0
   else if(p.wind)deadline=p.wind
   else if(now<deadline||now-deadline>260)deadline=0
   const impact=deadline&&now>=deadline&&now-deadline<260?sin(PI*(now-deadline)/260):0
   // Throttle only stationary background creatures. Refresh on movement,
   // damage, a new target or a wind-up even if the previous pose is fresh.
   if(distant&&!boss&&!p.wind&&!impact&&!p.focus&&!fall&&!stagger&&!appear&&!p.frozen&&
     abs(p.x-loc.x)<.001&&abs(p.z-loc.z)<.001){
     if(time<idleUntil)return
     idleUntil=time+.096
   }else idleUntil=0
   const age=((p.frozen||0)>now?0:time)+phase
   if(p.x!==loc.x||p.z!==loc.z||root.position.x!==loc.x||root.position.z!==loc.z){
     loc.x+=abs(p.x-loc.x)<.0001?p.x-loc.x:(p.x-loc.x)*min(1,dt*11)
     loc.z+=abs(p.z-loc.z)<.0001?p.z-loc.z:(p.z-loc.z)*min(1,dt*11)
     loc.y=ground(loc.x,loc.z)
   }
   const charge=deadline?clamp(1-(deadline-now)/(boss?1360:910)):0
   const strike=charge*charge*(3-2*charge)*(deadline<=now?clamp(1-(now-deadline)/127):1)
   if(halo){halo.setEnabled(k===7?!!p.shield:k===6||!!p.fury);halo.rotation.y=time*2.7;halo.scaling.setAll(.85+.07*sin(8*time))}
   const scale=size*(fall?fall/.54:1-appear/.38)
   root.scaling.setAll(scale);root.position.copyFrom(loc)
   shadow.position.set(loc.x,loc.y+.032,loc.z);shadow.scaling.setAll(scale)
   root.position.y+=k===1?1.27+sin(age*3.1)*.168:k===0?max(0,sin(age*3.7))*.168:.024*cos(age*3)
   root.rotation.x=0
   root.rotation.z=stagger*sin(stagger*29)+fall*2.6+lean*(strike-impact)
   if(k===7){
     root.position.y+=.49+.132*sin(age*2.4)+strike*.55
     torso.rotation.x=.055*sin(age*2)-strike*.24
   }
   if(k===12||k===14){root.position.y+=.046*abs(sin(age*5));torso.rotation.x=.066*sin(age*2)-strike*.24}
   if(k===13||k===15){root.position.y+=1.48+.241*sin(age*2.7)+strike*.31;root.rotation.x=.18*cos(age*2.7)-strike*.23}
   if(k>=192){
     const ray=k>=196
     const hover=ray||k===193||k===195
     if(hover)root.position.y+=(ray?(k===197?3.77:2.29):1.47)+.303*cos(age*2.7)-.611*strike
     if(k===192)root.position.y+=Math.max(0,sin(age*(p.focus?8.41:4.15)))*.316
     root.rotation.x=(hover?.351:.145)*strike+.041*cos(age*2)
     shadow.scaling.set((ray?4.7:1.55)*scale,1,(ray?3.11:1.84)*scale)
   }else if(k>=186){
     const hover=k===186||k===187||k===189
     if(hover)root.position.y+=1.38+.211*cos(age*2.7)-.411*strike
     if(k===190)root.position.y+=.71*sin(PI*strike)
     root.rotation.x=(hover?.311:.074)*strike+.011*cos(age*2)
     torso.scaling.y=1+.016*sin(age*2.61)
     shadow.scaling.set(1.76*scale,1,(hover?1.26:2.55)*scale)
   }else if(k>=180){
     const hover=k===181||k===183
     if(hover)root.position.y+=1.46+.226*cos(age*2.7)-.265*strike
     if(k===184)root.position.y+=.36*sin(PI*strike)
     root.rotation.x=(hover?.276:.049)*strike+.011*cos(age*2)
     torso.scaling.y=1+.016*sin(age*2.61)
     shadow.scaling.set(1.71*scale,1,(hover?1.56:3.74)*scale)
   }else if(k>=174){
     const hover=k===175||k===177||k>=178
     if(hover)root.position.y+=(k===175?1.39:.514)+.203*cos(age*2.7)-.261*strike
     root.rotation.x=(k===174?-.47:.23)*strike+.054*cos(age*2)
     torso.scaling.y=1+.016*sin(age*2.61)
     shadow.scaling.set(1.86*scale,1,1.63*scale)
   }else if(k>=168){
     if(k===168||k===173){
       const big=k===173
       shadow.scaling.set(1.38*scale,1,2.77*scale)
       torso.scaling.y=1+.026*cos(age*2.17)+.067*strike
       root.position.y+=(big?.035:.086)*abs(sin(age*5.27))+.14*strike
       root.rotation.x=-.14*strike
     }else if(k===169||k===171){
       root.position.y+=1.34+.23*sin(age*2.91)-.471*strike
       root.rotation.x=.14*cos(age*2.71)-.217*strike
     }else{
       torso.scaling.y=1+.018*cos(2.61*age)
       root.rotation.x=.047*sin(age*1.73)+.16*strike
     }
   }else if(k>=162){
     if(k===162){root.position.y+=.076*abs(sin(age*6.32));root.rotation.x=.32*strike}
     if(k===163||k===165){
       root.position.y+=(k===163?2.16:.66)+.24*sin(age*2.7)-.327*strike
       root.rotation.x=.14*cos(age*2.7)-.221*strike
     }
     if(k===167||k===166||k===164){
       torso.scaling.y=1+.016*cos(2.6*age)
       root.rotation.x=.051*sin(age*1.72)+.16*strike
       shadow.scaling.set(1.71*scale,1,1.51*scale)
     }
   }else if(k>=156){
     if(k===161||k===157){
       const big=k===161
       root.position.y+=(big?4.43:2.17)+(big?.49:.22)*sin(age*1.98)+.74*sin(PI*strike)-1.17*strike
       root.rotation.x=.084*cos(age*1.98)+.19*strike
       shadow.scaling.set(3.9*scale,1,4.6*scale)
     }else if(k===156||k===158){
       root.position.y+=.078*abs(sin(age*6.32));root.rotation.x=.32*strike
       shadow.scaling.set(1.48*scale,1,2.23*scale)
     }else root.position.y+=(k===159?.83:.13)+.154*sin(age*2.7)-.16*strike
   }else if(k>=150){
     if(k===155){
       root.position.y+=4.57+.56*sin(age*1.67)+1.18*sin(strike*PI)-1.81*strike
       root.rotation.x=.16*cos(age*1.67)+.36*strike
       shadow.scaling.set(5.2*scale,1,3.79*scale)
     }else if(k===150||k===152){
       root.position.y+=.063*abs(sin(age*7));root.rotation.x=.36*strike
       shadow.scaling.set(1.68*scale,1,1.45*scale)
     }else{
       root.position.y+=(k===153?1.38:k===151?1.74:2.14)+.231*sin(age*2.7)-.38*strike
       torso.scaling.y=1+.09*sin(age*4)
     }
   }else if(k>=144){
     if(k===145||k===147)root.position.y+=(k===145?2.12:.67)+.25*sin(age*2.7)-.49*strike
     if(k===149||k===146){
       torso.scaling.y=1+.025*cos(2.6*age)
       root.rotation.x=.16*strike-.125*sin(PI*strike)
       shadow.scaling.set(2.7*scale,1,3.51*scale)
     }
   }else if(k>=138){
     if(k===139||k===141)root.position.y+=(k===139?1.94:1.63)+.28*sin(age*2.7)-.49*strike
     if(k===143||k===140||k===142){
       torso.scaling.y=1+.016*cos(2.6*age)
       root.rotation.x=(.085*strike-.138*sin(PI*strike))
       shadow.scaling.set(2.8*scale,1,2.86*scale)
     }
   }else if(k>=132){
     if(k===135)root.position.y+=1.55+.28*sin(age*2.7)-.38*strike
     if(k===136)root.position.y+=.36*strike
     if(k===137||k===134){
       torso.scaling.y=1+.016*cos(2.6*age)
       root.rotation.x=(.066*strike-.12*sin(PI*strike))
     }
   }else if(k>=126){
     if(k===127||k===129){
       root.position.y+=(k===127?2.16:1.75)+.24*sin(2.84*age)-.51*strike
       root.rotation.x=.112*cos(age*3)-.22*strike
     }else if(k===131||k===130){
       torso.scaling.y=1+.021*sin(2.5*age)
       shadow.scaling.set(4.2,1,7)
     }else{
       root.rotation.x=.061*sin(4*age)+.172*strike
       if(k===126)root.position.y+=.107*Math.abs(sin(age*3.1))
     }
   }else if(k>=120){
     if(k===121||k===123){
       root.position.y+=(k===121?1.88:2.26)+.25*sin(2.84*age)-.51*strike
       root.rotation.x=.112*cos(age*3)-.22*strike
     }else if(k===125||k===122){
       torso.scaling.y=1+.016*sin(2.5*age)
       root.rotation.x=.016*sin(age*2.4)-.124*sin(PI*strike)+.166*strike
       if(k===125)shadow.scaling.set(4.7,1,6)
     }else{
       root.rotation.x=-.08*sin(4*age)+.27*strike
       root.position.y+=(k===120?.198:.086)*Math.abs(sin(age*3.1))
     }
   }else if(k>=114){
     if(k===115||k===117){
       root.position.y+=(k===115?1.77:1.55)+.23*sin(2.84*age)-.51*strike
       root.rotation.x=.112*cos(age*3)-.22*strike
     }else if(k===119||k===116){
       torso.scaling.y=1+.014*sin(2.5*age)
       root.rotation.x=.015*sin(age*2.4)-.124*sin(PI*strike)+.116*strike
       if(k===119)shadow.scaling.set(4.7,1,6)
     }else root.rotation.x=-.08*sin(4*age)+.27*strike
   }else if(k>=108){
     if(k===113){
       root.position.y+=.967+.37*sin(2.13*age)+.41*strike
       root.rotation.x=.034*sin(1.63*age)+.18*strike
       shadow.scaling.set(4.7,1,7)
     }else if(k===110||k===112){
       root.position.y+=.03*abs(sin(age*3.8))
       torso.scaling.y=1+.016*sin(age*2.7)
     }else{
       root.position.y+=(k===108?1.07:1.75)+.276*cos(3.21*age)-.47*strike
       root.rotation.x=.114*cos(age*3.2)-.246*strike
       if(k===111)torso.rotation.y=time
     }
   }else if(k>=102){
     if(k===103||k===105){
       root.position.y+=1.67+.277*cos(3.21*age)-.47*strike
       root.rotation.x=.114*cos(age*3.2)-.246*strike
     }else{
       root.position.y+=.018*abs(sin(age*3.8))
       torso.scaling.y=1+.016*sin(age*2.7)
       if(k===107)shadow.scaling.set(4.4,1,6.1)
     }
   }else if(k>=96){
     const big=k===101
     root.position.y+=(big?3.37:k===98?.33:k===97?2.36:k===100?.4:1.55)+(big?.41:.183)*sin(age*1.98)-strike*(big?1.31:.161)
     root.rotation.x=(big?.126:.059)*sin(age*2.35)+(big?.37:-.174)*strike
     root.rotation.z+=.071*sin(age*1.53)
     if(big)shadow.scaling.set(7.7,1,7.9)
   }else if(k>=90){
     if(k!==92)root.position.y+=(k===95?.68:k===94?.115:1.55)+.166*sin(age*2.51)-.147*strike
     root.rotation.x=(k===90?.187:.031)*sin(age*2.61)-.172*strike
     if(k===91)root.rotation.z+=.34*cos(age*2.69)
   }else if(k>=84){
     if(k===84||k===87||k===88)root.position.y+=(k===88?.28:1.41)+.21*sin(age*2.71)-strike*.22
     if(k===89)torso.scaling.y=1+.026*sin(age*2.62)+.099*strike
     if(k===87)root.rotation.z+=age*1.04
     root.rotation.x=(k===84?.171:.024)*cos(age*3.1)+strike*.142
   }else if(k>=78){
     if(k===83||k===81||k===79||k===78){
       root.position.y+=(k===83?3.14:k===81?2.16:1.55)+.35*sin(age*2.42)-.81*strike
       root.rotation.x=(k===83?.086:.028)*sin(age*2.42)+.183*strike
     }else if(k===82)root.position.y+=.171+.127*sin(2*age)
     else root.rotation.x=.021*sin(age*2)-.246*strike
   }else if(k>=72){
     if(k===73||k===77)root.position.y+=(k===77?1.31:.921)+.27*sin(age*3.1)-strike*.629
     else if(k===75)root.position.y+=.21*sin(age*3.27)+strike*.35
     else root.position.y+=abs(sin(age*6.37))*(p.focus?.123:.018)
     root.rotation.x=.034*sin(age*2.7)+(k===74?-.39:.22)*strike
   }else if(k>=66){
     if(k===67)root.position.y+=1.84+.18*sin(age*4)-strike*.68
     if(k===66)root.position.y+=abs(sin(age*6.37))*(p.focus?.184:.034)
     root.rotation.x=.034*sin(age*2.7)+(k===71?-.139:k===68?-.223:.125)*strike
   }else if(k>=60){
     if(k===61)root.position.y+=1.17+.298*cos(age*2.7)-.672*strike
     if(k===60||k===63)root.position.y+=.072*abs(sin(age*7.45))
     root.rotation.x=.021*sin(age*3)+(k===62?-.48:k===65?-.18:.19)*strike
   }else if(k>=54){
     if(k===55||k===57)root.position.y+=.785+.209*sin(age*3.25)+.251*strike
     if(k===54)root.position.y+=abs(sin(age*6.37))*(p.focus?.294:.057)
     root.rotation.x=.021*sin(age*3)+(k===59?-.129:.223)*strike
   }else if(k>=48){
     if(k===49||k===51)root.position.y+=(k===49?2.16:.524)+.179*sin(age*2.9)+strike*.25
     if(k===49)torso.scaling.set(1+.061*sin(age*4),1-.096*sin(age*4),1+.061*sin(age*4))
     if(k===48)root.position.y+=abs(sin(age*5.7))*(p.focus?.184:.034)
     root.rotation.x=.021*sin(age*2.5)+(k===53?-.137:.21)*strike
   }else if(k>=42){
     if(k===43||k===45)root.position.y+=size*(.56+.147*sin(age*2.7)+strike*.21)
     if(k===42||k===47)root.position.y+=abs(sin(age*4))*(p.focus?.181:.046)
     root.rotation.x=.021*sin(age*3)+(k===47?-.178:.22)*strike
   }else if(k>=36){
     if(k===37||k===39)root.position.y+=size*(.32+.167*sin(age*2.7))
     if(k===36)root.position.y+=abs(sin(age*4))*(p.focus?.22:.052)
     root.rotation.x=.021*sin(age*3)+(k===41?-.17:.28)*strike
   }else if(k>=30){
     if(k===31||k===33)root.position.y+=size*(.247+.169*sin(age*2.7))
     root.rotation.x=.021*sin(age*2.5)+(k===35?-.164:.179)*strike
   }else if(k>=24){
     root.position.y+=size*(k>=28?.195+.123*sin(age*2.7):.028*abs(sin(age*6)))
     root.rotation.x=(k>=28?.031:.053)*sin(age*2)+strike*.21
     root.rotation.z+=.029*sin(age*3.1)
   }else if(k>=18){
     root.position.y+=size*((boss?1.56:1.41)+.14*sin(age*2.4)+strike*.21)
     root.rotation.x=.066*sin(age*2)-strike*.38
     torso.rotation.y=.126*cos(age*2.3)
   }else if(k>=16){root.rotation.x=.036*sin(age*2)-.18*strike;root.rotation.y+=.042*sin(age*2)}
   if(k===9){torso.rotation.x=strike*.26;root.position.y+=.043*abs(sin(age*5))}
   if(k===10)root.position.y+=1.67+.27*sin(age*2.7)+strike*.27
   if(k===11){root.position.y+=1.09+.21*cos(age*2.5)+strike*.65;root.rotation.x=strike*.19}
   if(k===8){root.position.y+=.084*sin(age*2.6);torso.rotation.y=time*1.93}
   if(k===4){root.position.y+=.046*abs(sin(age*12));root.rotation.x=strike*.28}
   if(k===5||k===6){root.position.y+=.147+.13*sin(age*2);root.rotation.x=-strike*.27}
   if(k===0){torso.scaling.y=1+.087*cos(age*7.4)+strike*.24;torso.scaling.x=1-.076*cos(age*7.4)}
   if(strike||impact||stagger){
     const flinch=stagger*sin(stagger*12)
     root.rotation.x+=(boss?.093:.178)*impact-.084*strike-flinch
     root.position.y-=size*(.061*impact+.026*strike)
   }
   limbs.forEach((limb,index)=>{
     const d=index?1:-1
     if(k===19||k===21){limb.rotation.z=d*(age*.8+strike);limb.rotation.y=d*(.37+sin(age*1.1))}
     else if(k===26||k===24){
       limb.rotation.x=index===2?.154*sin(age*2)+.94*strike:.27*sin(age*4+d)-.42*strike
       limb.rotation.y=index===2?.194*cos(age*3):d*(.161-.59*strike)
     }else if(k>=192){
       const d=index%2?1:-1
       if(k>=196){
         const beat=age*(k===197?1.95:3.88)
         if(index<2)limb.rotation.z=d*(.301*sin(beat)-.407*strike+(p.wind?.137:0))
         else limb.rotation.set(.144*sin(beat-.87),.396*sin(beat*.66),0)
       }else if(k===193)limb.rotation.z=d*(.431+.611*sin(age*28.62))
       else if(k===192)limb.rotation.set(-.349+.22*sin(age*3.1),0,-d*(.235+.156*cos(age*4.15)))
       else if(k===195)limb.rotation.set(.32*sin(age*3+index),.167*cos(age+index),.313*sin(age*2+index))
       else limb.rotation.x=index<2?d*(p.focus?.213:.024)*cos(age*4.31):-1.62*strike+.144*cos(age*2.14)
     }else if(k>=186){
       const side=index%2?1:-1
       if(k===191&&index<2){
         const fan=p.wind&&p.radius>=48
         limb.rotation.set(fan?-.022:-.242+.074*cos(age*1.73),side*(fan?.038:.39+.101*sin(age*2.12)),side*(fan?-.021:.113+.045*cos(age)))
         limb.scaling.x=fan?1:.864
       }else if(k!==188&&index<2){
         const rate=k===190?3.6:k===189?2.45:17.44
         limb.rotation.z=side*(.053+.541*sin(age*rate)-.35*strike)
         limb.rotation.y=side*(.25+.281*cos(age*rate))
       }else if(index===limbs.length-1){
         limb.rotation.set(.078*cos(age*2.3)+.481*strike,.202*sin(age)-.216*strike,.096*cos(age*2.07))
       }else{
         const moving=!!p.focus&&!p.wind
         const phase=age*6.37+(index===0||index===3||index===4?0:PI)
         const lift=moving?Math.max(0,sin(phase))*.148:.06*strike
         limb.rotation.x=moving?.314*cos(phase):-.093*strike
         limb.position.y=.92+lift
       }
     }else if(k>=180){
       const side=index%2?1:-1
       if(k===181||k===183){
         limb.rotation.z=side*(.29+.51*sin(age*(k===181?11.2:3.1))-.61*strike)
         limb.rotation.y=side*(.32+.41*cos(age*4.1))
       }else if(index===4){
         limb.rotation.set(.048*cos(age*2.3)+.684*strike,.147*sin(age)-.216*strike,.072*cos(age*2.07))
       }else{
         const moving=!!p.focus&&!p.wind
         const phase=age*(k===180?12:6.1)+(index===0||index===3?0:PI)
         const lift=moving?Math.max(0,sin(phase))*.148:index>1?.126*strike:0
         limb.rotation.x=moving?.314*cos(phase):index>1?-.22*strike:0
         limb.position.y=(k===180?.271:k===185?1.52:1.04)+lift
       }
     }else if(k>=174){
       const d=index%2?1:-1
       if(k===175||index>=2){
         limb.rotation.y=d*(.271+.57*sin(age*(k===175?8:3.14)+index-(index%2))-.59*strike)
         limb.rotation.z=d*(.114+.13*sin(age*2.2+index)-.51*strike)
       }else{
         limb.rotation.x=k===174?-.24+.22*sin(age*3+d)-.67*strike:-.138+.164*cos(age*3+d)-(d>0?1.38:.76)*strike
         limb.rotation.z=d*(.128+.124*cos(age*2.61)+.65*strike)
         limb.rotation.y=d*(.197-.57*strike)
       }
     }else if(k>=168){
       const side=index%2?1:-1
       if(k===168||k===173){
         if(index<4)limb.rotation.x=(index<2?1:-1)*side*((k===168?.346:.087)*cos(age*5.64)+.52*strike)
         else limb.rotation.set(.122*sin(2.61*age+index)+.13*strike,.216*sin(age*1.831+index*.7),.085*cos(age*2.31+index*.57)+(index-8)*.063*strike)
       }else if(k===169||k===171){
         limb.rotation.y=side*(.462+.82*sin(age*(k===169?10:4.7))-.61*strike)
         limb.rotation.z=side*(.14+.22*cos(age*2.31)-.47*strike)
       }else{
         limb.rotation.x=-.176+.095*sin(age*2.71+side)-(side>0?1.26:.59)*strike
         limb.rotation.z=side*(.14+.073*cos(age*2.61)+.8*strike)
         limb.rotation.y=-.14-.65*strike
       }
     }else if(k>=162){
       const side=index%2?1:-1
       if(k===162)limb.rotation.x=(index<2?1:-1)*side*(.35*cos(age*5.64)+.52*strike)
       else if(k===163||index>=2){
         limb.rotation.z=side*((k===163?.516:.162)*sin(age*(k===163?5.91:2.33))-.046-.39*strike)
         limb.rotation.y=side*(.09+.18*cos(age*2.31)-.47*strike)
       }else{
         limb.rotation.x=-.235+.095*sin(age*2.7+side)-(side>0?1.26:.59)*strike
         limb.rotation.z=side*(.14+.073*cos(age*2.61)+.8*strike)
         limb.rotation.y=-.14-.65*strike
       }
     }else if(k>=156){
       const side=index%2?1:-1
       if(k===161||k===157){
         const a=age*(k===161?1.98:3.64)
         if(index<2)limb.rotation.z=side*(.161+.45*sin(a-.55)+.23*sin(PI*strike)-.27*strike)
         else if(index===2)limb.rotation.set(.21+.129*sin(a)+.21*strike,.147*sin(a*.67),.097*cos(a*.73))
         else if(index===3)limb.rotation.set(-.37+.24*cos(a),.58*sin(a*.74),.03)
         else limb.rotation.x=.34+.31*cos(a+.51*side)+.3*strike
       }else if(k===156||k===158)limb.rotation.x=(index<2?1:-1)*side*(.33*cos(age*5.47)+.4*strike)
       else if(k===159)limb.rotation.z=side*(.31+.413*sin(age*4.1)+.33*strike)
       else limb.rotation.set(.21+.11*sin(age)+1.711*strike,0,.24*side)
     }else if(k>=150){
       const side=index%2?1:-1
       if(k===155){
         if(index<2)limb.rotation.z=side*(.35+.44*sin(age*1.87-.42)+.45*sin(PI*strike)-.452*strike)
         else limb.rotation.y=.33*sin(age*1.87+.82)+.12*side
       }else if(k===150||k===152){
         if(index<2)limb.rotation.set(.194*cos(age*3.1)+1.162*strike,.147*cos(age*1.7),side*.29*strike)
         else limb.rotation.x=side*.29*cos(age*6.7+index*1.39)
       }else if(k===153){
         limb.position.x=.062*index*sin(age*2.89-index*.51)
         limb.rotation.y=.28*cos(age*2.89-index*.52)
       }else limb.rotation.set(.35*sin(age*3.21+index*.8),0,.41*cos(age*2.41+index*.61))
     }else if(k>=144){
       const d=index%2?1:-1
       if(k===145||k===149&&index<2){
         limb.rotation.z=d*(.271*cos(age*(k===145?5.76:2.66))+.42*sin(strike*PI)-.44*strike)
         limb.rotation.y=-d*(.11+.17*sin(age*2.1)+.52*strike)
       }else if(k===149||k===146){
         if(index===(k===149?6:4))limb.rotation.set(.07*cos(age*3.1)+.524*strike,.147*cos(age*1.7),0)
         else limb.rotation.x=d*.14*cos(age*5.7+index*.93)-.83*strike
       }else if(k===144)limb.rotation.y=.35*sin(age*12)*d
       else limb.rotation.set(-.244-.105*cos(2.7*age)-2.15*sin(PI*strike),.24*d*strike,d*(.21+.53*sin(PI*strike)))
     }else if(k>=138){
       const side=index%2?1:-1
       if(k===143){
         if(index===2)limb.rotation.set(.053*sin(age*2.3)+strike*.326,.14*cos(age*1.76),0)
         else limb.rotation.set(-.174-.138*cos(2.7*age)-2.15*sin(PI*strike),.24*side*strike,side*(.21+.53*sin(PI*strike)))
       }else if(k===140||k===142){
         if(index===4)limb.rotation.set(.094*cos(age*3.34)+.49*strike,.202*cos(age*1.86),0)
         else limb.rotation.x=side*(index>1?1:-1)*.144*sin(age*4)-.19*strike
       }else limb.rotation.z=side*(.115+.757*sin(age*(k===139?10:4))+.37*strike)
     }else if(k>=132){
       const side=index%2?1:-1
       if(k===137||k===134){
         if(index<4)limb.rotation.x=side*(index>1?1:-1)*.142*sin(age*3)-.203*strike
         else if(index===4)limb.rotation.set(.046*sin(age*2.15)-.33*sin(PI*strike)+.746*strike,.088*cos(age*1.63),0)
         else limb.rotation.set(-.166*strike,-side*(.21+.215*strike),-side*(.13*sin(age*2.3)+.546*sin(PI*strike)-.58*strike))
       }else if(k===136)limb.rotation.y=age*.816+strike*3
       else limb.rotation.z=side*(.055+.42*sin(age*(k===132?13:5))+.37*strike)
     }else if(k>=126){
       const side=index%2?1:-1
       if(k===131||k===130){
         if(index===4)limb.rotation.set(.052*sin(2*age)+.62*strike-.286*sin(PI*strike),.103*sin(age*1.72),.046*cos(1.43*age))
         else limb.rotation.x=side*(index>1?1:-1)*.063*sin(age*3)-.13*strike
       }else if(k===127||k===129||k===126)limb.rotation.z=side*(.051+.53*sin(age*(k===127?7:3)))
       else if(index%2===0)limb.rotation.x=-.284+.214*sin(age*2)-1.9*strike
     }else if(k>=120){
       const side=index%2?1:-1
       if(k===125||k===122){
         if(index===2){
           limb.rotation.z=.064*cos(1.43*age)
           limb.rotation.x=-.21-.071*sin(age*1.73)+.21*strike
           limb.scaling.x=.88+.093*sin(age*1.91)+.276*strike
           limb.scaling.y=.91+.047*sin(age*1.91)+.253*strike
         }else limb.rotation.set(.076*sin(age*2+side)-.38*strike,0,side*(.161*cos(age*3)-1.51*strike))
       }else if(k===121)limb.rotation.y=side*(.516+.736*sin(age*11))
       else if(k===123)limb.rotation.set(.297*cos(age*3),age,side*.213*sin(age*3))
       else limb.rotation.x=side*(index>1?1:-1)*.233*sin(age*5)-strike*.48
     }else if(k>=114){
       const side=index%2?1:-1
       if(k===119||k===116){
         if(index===2){limb.rotation.z=age*(p.wind?-2.4:-.526);limb.scaling.setAll(1+.108*sin(age*4)+.43*strike)}
         else limb.rotation.set(-.33+.126*sin(age*2+side)-1.81*sin(PI*strike)-.58*strike,0,side*(.21+.53*strike))
       }else if(k===114)limb.rotation.x=-.215+.24*cos(age*4+side)-.714*strike
       else if(k===115)limb.rotation.z=side*(.296+.785*sin(age*13))
       else if(k===117)limb.rotation.set(.431*cos(age*3),side*age,side*age*2.3)
       else limb.rotation.x=side*(index>1?1:-1)*.233*sin(age*5)-strike*.48
     }else if(k>=108){
       if(k===108||k===109)limb.rotation.z=d*(.177+.896*sin(age*(k===108?7:16)))
       else if(k===110)limb.rotation.set(.122*sin(age*3+d)-1.9*strike,0,d*(.15+.35*strike))
       else limb.rotation.set(.05*sin(age*2.37)+strike*.47-.22*sin(strike*PI),.226*sin(age*1.41),.065*cos(age*2.4))
     }else if(k>=102){
       const side=index%2?1:-1
       if(k===103||k===105)limb.rotation.z=side*(.244+.836*sin(age*(k===103?26:9)))
       else if(k===104)limb.rotation.set(.122*sin(age*3+side)-1.351*strike,0,side*(.11+.35*strike))
       else if(index===4)limb.rotation.set(.044*sin(age*2.37)+strike*.77-.3*sin(strike*PI),.226*sin(age*1.41),.065*cos(age*2.4))
       else if(index===5)limb.rotation.y=.77*cos(age*4)
       else limb.rotation.x=side*(index<2?1:-1)*.142*sin(3.8*age)-(index===2?.86*strike:0)
     }else if(k>=96){
       const side=index%2?1:-1
       if(k===101&&index===2)limb.rotation.x=.417*sin(age*2.35-1.6)+strike*.483
       else if(k===98||k===100)limb.rotation.set(.144*sin(age*2.41+side)-strike*1.62-(p.wind?.64:0),0,side*(.29+.11*cos(age*3.1)+strike*.66))
       else{
         limb.rotation.z=side*((k===101?.265:.683)*sin(age*(k===101?1.91:k===99?9:4.71))+.399*strike)
         limb.rotation.y=side*(.079+.112*cos(age*2.36))
       }
     }else if(k>=90){
       const side=index%2?1:-1
       if(k===90||k===92||k===95&&index<2){
         limb.rotation.z=side*((k===90?.641:.18)*sin(age*(k===90?9.8:2.33))+.41*strike)
         limb.rotation.y=side*(.23+.163*sin(age*2.21))
       }else{
         limb.rotation.x=.114*sin(age*2.49+side)-strike*1.73-(p.wind?.481:0)
         limb.rotation.z=side*(.241+.18*cos(age*3.16)+.52*strike)
       }
     }else if(k>=84){
       const phase=age*2.21+index*1.77
       if(k===89){
         const a=(index+.5)*tau/8,v=.214*sin(phase)+.256+.243*strike+(p.wind?.213:0)
         limb.rotation.set(-cos(a)*v,.142*sin(phase*.817),sin(a)*v)
       }else if(k===84)limb.rotation.z=d*(.37+.714*sin(8.86*age))
       else if(k===87)limb.rotation.x=.33*sin(phase)
       else if(k===88){limb.rotation.x=.14*sin(phase)-1.51*strike;limb.rotation.z=d*(.14+.462*strike)}
       else limb.rotation.x=.211*sin(phase*2)-strike*.84
     }else if(k>=78){
       if(k===83){
         if(index===2){limb.rotation.y=.263*cos(age*2.36);limb.rotation.x=.116*sin(age*2.09)}
         else limb.rotation.z=d*(.117+.322*sin(2.42*age-.66)+.39*strike)
       }else if(k===81)limb.rotation.y=d*(age*.91+strike*3)
       else if(k===80)limb.rotation.x=(index===0||index===3?1:-1)*sin(age*7.42)*(p.focus?.53:.052)+.19*strike
       else if(k===82){limb.rotation.x=.22*cos(2*age+d)-1.12*strike;limb.rotation.z=d*.43*strike}
       else limb.rotation.z=d*((k===78?.724*sin(age*11):.54*sin(age*4.4))+.268*strike)
     }else if(k>=72){
       if(k===73||k===77){
         if(index===2)limb.rotation.x=.14*sin(age*3.6)+strike*.31
         else limb.rotation.z=d*(.13+(k===77?.38*sin(age*2.89):.64*sin(age*5.25))+.49*strike)
       }else if(k===75)limb.rotation.y=d*(age*1.71+strike*2.78)
       else if(k===76)limb.rotation.x=-.09+d*.19*sin(age*2.31)-1.5*strike+2.28*strike**6
       else if(index===4)limb.rotation.y=.27*sin(age*3.5)
       else limb.rotation.x=(index===0||index===3?1:-1)*sin(age*8.46)*(p.focus?.51:.047)+.214*strike
     }else if(k>=66){
       if(k===71&&index===2)limb.rotation.x=.067+.042*sin(age*3)+.25*strike
       else if(k===71||k===67)limb.rotation.z=d*((k===71?.19*sin(age*2.25):.574*sin(age*9))+.265*strike)
       else if(k===70)limb.rotation.x=d*.124*sin(age*2.4)-1.29*strike+1.93*strike**7
       else limb.rotation.x=d*sin(age*7.42)*(p.focus?k===66?.58:.19:.054)+.138*strike
     }else if(k>=60){
       if(k===61)limb.rotation.z=d*(.117+.663*sin(age*5.2)+.364*strike)
       else if(k<64)limb.rotation.x=(index===0||index===3?1:-1)*sin(age*8.46)*(p.focus?.53:.08)+(k===62&&index%2?-.83*strike:.15*strike)
       else{
         limb.rotation.z=d*(-.396+.09*sin(age*2)-.37*strike)
         limb.rotation.x=d>0?.36+.124*sin(age*2)-.715*strike+1.681*strike**7:-.09-.12*strike
         limb.position.z=.512+.47*strike
       }
     }else if(k>=54){
       if(k===54)limb.rotation.z=.274*sin(age*3.1)
       else if(k===55||k===57)limb.rotation.z=d*(.205+.552*sin(age*(k===55?4.71:20.1))+.29*strike)
       else if(k===56)limb.rotation.x=-.26+.26*sin(age*3.654+d)-.96*strike
       else if(index===2)limb.rotation.z=age*.231+strike*1.25
       else if(index>2){
         const wing=index===3?-1:1
         limb.rotation.z=wing*(.18*cos(age*2.35)+.418*strike)
         limb.rotation.y=wing*(.172+.207*sin(age*2.12)-.21*strike)
       }else{
         limb.rotation.x=d*.126*sin(age*3)-1.122*strike
         limb.rotation.z=d*(.149+.086*cos(age*3)+.344*strike)
       }
     }else if(k>=48){
       if(k===53){
         const phase=age*1.76+index*2.09
         limb.rotation.z=.127*sin(phase)
         limb.rotation.y=(1-index)*.24+.179*cos(phase)
         limb.rotation.x=.113*sin(phase*1.3)+strike*(.277+.229*sin(index*3.1+strike*6))
       }else if(k===51)limb.rotation.z=d*(.12+.497*sin(age*4)+.48*strike)
       else if(k===48)limb.rotation.y=.46*sin(age*6.2)
       else if(k===52)limb.rotation.x=.11*cos(age*2+d)-strike*(d>0?1.54:.29)
       else{
         limb.rotation.x=.225*cos(age*3+d)-strike*.48
         limb.rotation.z=.215*sin(age*3+d*2)+strike*d*.32
       }
     }else if(k>=42){
       if(k===42||k===47&&index>=2)limb.rotation.x=(index%4===0||index%4===3?1:-1)*sin(age*8)*(p.focus?.469:.058)
       else if(k===43||k===47){
         limb.rotation.z=d*(.133+(k===47?.286:.405)*sin(age*(k===47?2.16:4.19))+strike*.506)
         limb.rotation.y=d*(.093*cos(age*2.7)-.381*strike)
       }else if(k===45)limb.rotation.y=d*age*(16+strike*3)
       else{
         limb.rotation.x=k===44?.14*cos(age*4+d)-1.8*strike:.064*sin(age*4+d)-strike*(d>0?1.21:.412)
         limb.rotation.z=d*(.064*sin(age*3)+.21*strike)
       }
     }else if(k===37){
       limb.rotation.y=d*(.87*sin(age*11)+.35*strike)
       limb.rotation.z=d*(.19*cos(age*11)+.33*strike)
     }else if(k>=36){
       limb.rotation.x=k===38?.093*sin(age*6)-strike*.33:.139*sin(age*2.31+d)-(k===41?2.16:1.75)*strike
       limb.rotation.y=d*(.18*cos(age*2)-.5*strike)
       limb.rotation.z=d*(.117*sin(age*2.71)+.38*strike)
     }else if(k===35){
       if(index===2)limb.rotation.x=.076+.049*sin(age*3)+.49*strike
       else{limb.rotation.z=d*(.117*sin(age*2.24)+.279*strike);limb.rotation.y=d*(.056*cos(age*2)-.324*strike)}
     }else if(k===34)limb.rotation.x=-.19+.129*sin(age*4+d)-2.01*strike
     else if(k===30||k===32)limb.rotation.x=(index===0||index===3?1:-1)*sin(age*11)*(p.focus?.583:.06)
     else if(k>=28){limb.rotation.z=d*(.177*sin(age*2.8+d)+strike*.76);limb.rotation.x=strike*.94}
     else if(k>=18){
       limb.rotation.z=d*(.123+(boss?.29:.48)*sin(age*(boss?2.36:4.71))+strike*.53)
       limb.rotation.y=d*(.15*cos(age*3)-strike*.38)
     }else if(k===13||k===15)limb.rotation.z=d*(.012+.356*sin(age*3.1)+strike*.52)
     else if(k===12||k===14){limb.rotation.x=-.19+.23*sin(age*4+d)-1.4*strike;limb.rotation.y=-d*strike*.5}
     else if(k>=16){limb.rotation.x=-.24+.16*cos(age*2+d)-1.79*strike;limb.rotation.z=d*(.14+.66*strike)}
     else if(k===7){
       limb.rotation.z=d*(.12+.172*sin(age*1.88)+strike*.26)
       limb.rotation.y=d*(.08+.216*cos(age*1.88)-strike*.35)
     }else if(k===11){
       limb.rotation.z=d*(.196+.31*sin(age*2.58)+strike*.64)
       limb.rotation.y=d*(.14+.16*cos(age*2.58))
     }else if(k===10){
       limb.rotation.z=d*(.12+.169*sin(age*8.6))
       limb.rotation.y=d*(.28+.85*sin(age*8.6))
     }else if(k===9){
       limb.rotation.x=(index===0||index===3?1:-1)*sin(age*7)*(p.focus?.36:.047)
     }else if(k===4){limb.rotation.x=(index===0||index===3?1:-1)*sin(age*12)*(p.focus?.58:.087)}
     else if(k===1){limb.rotation.z=d*sin(age*12)*.542;limb.rotation.y=d*(.26+.26*cos(age*12))}
     else{limb.rotation.x=-.37-.221*sin(age*3+d)-2.34*strike;limb.position.y=1.28+.132*sin(age*3+d)+strike*.428}
   })
 }}
}

// A bounded set of reusable meshes for combat. Only overlapping effects need additional instances.
export function effects(s:Scene,mat:ShaderMaterial,closeUp=false){
 const g=new Geo()
 function build(name:string){
   const mesh=g.make(name,s,mat);mesh.setEnabled(false);return mesh
 }
 circle(g,0xffda66,0,tau,.058,40,true);const target=build('Метка')
 circle(g,0x6affe2,0,tau,.041,64,true)
 const shelter=build('Укрытие')
 circle(g,0xff4526,0,tau,.096,48,true);circle(g,0xffb352,0,tau,.018)
 const warning=build('Зона удара')
 const danger=Array.from({length:9},(_,i)=>{
   const mesh=i?warning.clone(warning.name,null,true):warning
   mesh.setEnabled(false)
   return {mesh,r:0,y:0,ticks:null as Mesh|null}
 })
 function countdown(){
   for(let j=0;j<16;j++)circle(g,0xffd07b,j*tau/16,(j+.62)*tau/16,.034,3)
   const mesh=build('Отсчёт удара')
   mesh.metadata={fxInstance:true}
   return mesh
 }
 let tickModel:Mesh|undefined,previousWarnings=0
 // Build each effect on its first cast, then reuse the mesh and at most
 // four overlapping copies. The shared builder is emptied by build().
 function petals(color:number,points:number){
   g.mode=4
   for(let i=0;i<points;i++){
     const a=tau*i/points,x=sin(a),z=cos(a),h=i%2?.54:.38
     const foot=vec(.82*x,0,.82*z),tip=vec(x,h,z)
     const edge=vec(x*.96+z*.074,h*.46,z*.96-x*.074)
     const back=vec(x*.96-z*.074,h*.46,z*.96+x*.074)
     g.tri(foot,edge,tip,color,0xfffcdd,color)
     g.tri(foot,tip,back,color,0xfffcdd,color)
     g.tri([x*.76,h+.025,z*.76],[x*.76+z*.048,h+.079,z*.76-x*.048],[x*.71,h+.172,z*.71],color,0xffffff,color)
   }
   return build('Отклик '+points)
 }
 const replies=['amber','azur','orchid','mint'] as const
 const recipes={
  amber(){return petals(0xff9f35,6)},
  azur(){return petals(0x5ebdff,8)},
  orchid(){return petals(0xbf83ff,10)},
  mint(){return petals(0x43feba,12)},
  slash(){
   // Taper both ends of a curved, split blade trail in one draw.
   g.mode=4
   for(let band=0;band<2;band++){
     const at=(u:number,inside:boolean)=>{
       const a=3.13*(u-.5)+.28*band
       const r=1-.172*band-(inside?(.127-.065*band)*sin(PI*u):0)
       return vec(sin(a)*r,.083*sin(3.84*u)+band*.044,cos(a)*r)
     }
     for(let i=0;i<24;i++){
       const u=i/24,v=(i+1)/24
       g.quad(at(u,true),at(v,true),at(v,false),at(u,false),band?0xff9654:0x469bf2,0xfffbe6)
     }
   }
   return build('Взмах')
  },
  impactShards(){
   g.mode=4
   for(let i=0;i<18;i++){
     const a=2.4*i,x=sin(a),z=cos(a),h=.39+.57*(i%4)
     g.tri([x*.18,.023,z*.18],[x*.41+.064*z,.36*h,z*.41-.064*x],[x*.86,h,z*.86],0xff732c,0xffc550,0xffffda)
   }
   return build('Осколки удара')
  },
  lanceTrail(){
   g.mode=4
   for(let i=0;i<8;i++){
     const a=tau*i/8,r=i%2?.68:.41,x=cos(a)*r,y=sin(a)*r
     g.tri([x,y,.04],[x*.74-y*.068,y*.74+x*.068,.31],[0,0,i%2?.86:1],i%2?0x4ab7ff:0xffae51,0xfffcdb,0xb5ffff)
   }
   return build('Остриё света')
  },
  wave(){
   circle(g,0xffd66a,0,tau,.052)
   return build('Импульс')
  },
  sparks(){
   g.mode=4
   for(let i=0;i<15;i++){
     let a=i*2.4,x=cos(a),z=sin(a),h=.21+sin(i*4.91)*.74
     g.tri([x*.34,h*.34,z*.34],[x*.74-.05,h*.79,z*.71+.04],[x,h,z],0xf74b25,0xffcd46,0xfff8bd)
   }
   return build('Искры')
  },
  arrow(){
   g.mode=4
   g.rod([0,0,-.65],[0,0,0],.017,.033,0xffe59e,5)
   g.rod([0,0,-.022],[0,0,.225],.092,.003,0xffffff,5)
   return build('Стрела')
  },
  bolt(){
   g.mode=4
   g.ball(0,0,0,.211,.211,.211,0xb574ff,7,5,0,0xffffff)
   return build('Магия')
  },
  heal(){
   g.mode=4
   for(let i=0;i<11;i++)g.ball(cos(i*2.4)*.524,sin(i*3.76)*.52,sin(i*2.4)*.524,.043,.125,.043,0x6affaa,4,2)
   return build('Исцеление')
  },
  ice(){
   g.mode=4
   // School-specific effects use the same time and mesh pool as weapon strikes.
   for(let j=0;j<10;j++){
     const a=j*tau/10,x=cos(a),z=sin(a)
     g.rod([x*.54,0,z*.54],[x*.86,.63+(j%4)*.43,z*.86],.226,.002,j%2?0xa9dffc:0x5bb1eb,5)
   }
   return build('Инеевые шипы')
  },
  rain(){
   g.mode=4
   for(let j=0;j<17;j++){
     const x=cos(j*2.39)*.184*j,z=sin(j*2.39)*.184*j,y=(j%3)*.65
     g.rod([x,y,z],[x+.25,y+1.56,z-.32],.024,.012,0xffddb4,4)
     g.rod([x,y,z],[x-.048,y-.24,z+.065],.076,.002,0xb4ffd6,4)
   }
   return build('Ливень')
  },
  aegis(){
   circle(g,0xffcc79,0,tau,.018,48,true)
   for(let j=0;j<12;j++){
     const a=j*tau/12
     const side=(t:number,h:number)=>vec(sin(a+t),h,cos(a+t))
     g.tri(side(-.073,.45),side(.073,.45),side(0,1.58),0xef8839,0xffca69,0xfff0a2)
     g.rod(side(0,.35),side(0,.025),.017,.017,0xffda73,3)
   }
   return build('Бастион')
  },
  cut(){
   for(let d of [-1,1])g.rod([d,0,0],[-d,2,0],.123,.013,0xea9aff,4)
   return build('Печать тени')
  },
  surge(){
   for(let j=0;j<20;j++){
     const a=j*tau/20,at=(b:number,y:number,r:number)=>vec(r*sin(b),y,r*cos(b))
     g.mode=4
     g.tri(at(a,0,.81),at(a+.31,0,1.05),at(a+.54,1.88+j%3*.45,1.28),0x079abe,0x2fe9db,0xd1ffff)
     g.rod(at(a,0,1.03),at(a+.43,1.55,1.34),.029,.005,0xb7ffff,3)
   }
   return build('Прибой')
  },
  zenith(){
   circle(g,0xff9634,0,tau,.083,36,true)
   for(let i=0;i<14;i++){
     const a=i*tau/14
     g.mode=4;g.rod([cos(a),0,sin(a)],[cos(a+.12)*1.57,.14,sin(a+.12)*1.57],.124,.002,0xffdc75,4)
   }
   return build('Зенит')
  },
  orbit(){
   g.mode=0
   zodiac(g,1,0xffacff)
   for(let j=0;j<8;j++){
     const a=tau*j/8
     g.mode=4;g.rod([0,0,0],[.82*cos(a),.82*sin(a),0],.083,.002,j%2?0xa666ff:0xffadc7,4)
   }
   return build('Созвездие')
  },
  shard(){
   g.mode=4
   for(let j=0;j<14;j++){
     const a=tau*j/14,point=(r:number,h:number)=>vec(r*cos(a),h,r*sin(a))
     g.rod(point(.53,.04),point(1.34,1+j%4*.29),.215,0,j%2?0x5795fa:0x87faff,5)
     g.rod(point(.92,.03),point(2.05,.05),.102,0,0xffffff,4)
   }
   return build('Раскол')
  },
  cyclone(){
   g.mode=4
   for(let j=0;j<4;j++)for(let i=0;i<34;i++){
     const pt=(n:number,v:number)=>{
       const u=n/34,a=u*4+j*PI/2,r=.59+u+.037*v
       return vec(r*cos(a),u*2.27+.172*v*sin(PI*u),r*sin(a))
     }
     g.quad(pt(i,0),pt(i+1,0),pt(i+1,1),pt(i,1),0xff6327,0xffef99)
   }
   return build('Самум')
  },
  falcon(){
   g.mode=4
   for(const d of [-1,1])for(let i=0;i<12;i++){
     const v=i/12
     const a=vec(d*.03,.3,0),b=vec(d*(.21+v),.29+v*.63,-.189+v*.22)
     g.tri(a,b,[d*(.4+v),-.6+v*1.52,-.379],0x2074ff,0xffffbf,0x04f5ed)
     g.rod(a,b,.031,.004,0x7affff,4)
   }
   return build('Сокол')
  },
  riposte(){
   g.mode=4
   for(const d of [-1,1])for(let i=0;i<24;i++){
     function arc(j:number,v:number){
       const u=j/24
       return vec((u-.5)*3.83*d,2.96*u+.164*v*sin(u*PI),sin(PI*u)*.94)
     }
     g.quad(arc(i,0),arc(i+1,0),arc(i+1,1),arc(i,1),0xff2511,0xffef99)
     g.rod(arc(i,1),arc(i+1,1),.012,.013,0xfff0ce,4)
   }
   return build('Ответный клинок')
  },
  spring(){
   g.mode=4
   for(let i=0;i<68;i++){
     const a=i*2.4,r=.39+1.63*abs(sin(i*3.41)),x=r*cos(a),z=r*sin(a),y=.052*i
     g.quad([x,y,z],[x+.106,y+.026,z+.067],[x+.179,y+.195,z],[x,y+.126,z-.057],i%3?0xff589b:0x47ffc4,0xffdeb4)
   }
   return build('Весенний ветер')
  },
  dawn(){
   g.mode=4
   for(let i=0;i<12;i++){
     const a=tau*i/12,pt=(x:number,y:number)=>vec(sin(a+x),y,cos(a+x))
     for(const d of [-1,1]){
       g.tri(pt(0,.14),pt(.22*d,.87),pt(.147*d,.84),0xff8e1e,0xfffcab,0xffcf3c)
       g.tri(pt(0,1.12),pt(.117*d,.84),pt(0,.36),0xffd332,0xfffbcf,0xff9612)
       g.tri(pt(0,1.56),pt(.04*d,1.11),pt(0,.97),0xff8f26,0xfffeae,0xffc239)
     }
   }
   return build('Щит зари')
  },
  song(){
   g.mode=4
   for(let j=0;j<3;j++){
     function point(i:number,dy:number){
       const a=tau*i/48+j*1.14,r=.89+.118*j
       return vec(sin(a)*r,j*.24+.37+.29*sin(a*5+2*j)+dy,cos(a)*r)
     }
     for(let i=0;i<48;i++){
       g.quad(point(i,0),point(i+1,0),point(i+1,.069),point(i,.069),0x51afff,0x6fffdb)
       if(i%4===0)g.tri(point(i-1,.099),point(i,.53),point(i+1,.099),0x26ffbe,0xfffaff,0x99ecff)
     }
   }
   return build('Лунная песнь')
  },
  charge(){
   g.mode=4
   for(let j=0;j<12;j++){
     const a=j*tau/12
     const pt=(y:number,r:number,d=0)=>vec(r*cos(a+d),y,r*sin(a+d))
     g.rod(pt(-.1,1.4),pt(1.48,1.91),.034,.052,0xff9832,6)
     for(const d of [-1,1])g.tri(pt(1.17,1.84),pt(1.4,1.91,.121*d),pt(2.42,2.163),0xe7742a,0xffc448,0xffffc1)
   }
   circle(g,0xffe682,0,tau,.044,44,true)
   return build('Стяг натиска')
  },
  blast(){
   g.mode=4
   for(let i=0;i<6;i++){
     const pt=(j:number)=>vec(j*.208*cos(i*7.33)+.205*sin(j*6.99),3.7-j*.45,j*.208*sin(i*7.33)+.156*sin(j*4.116))
     for(let j=0;j<8;j++){
       g.rod(pt(j),pt(j+1),.064,.023,j%3?0x65eeff:0xffffff,4)
       if(j%3===1)g.rod(pt(j),pt(j+2),.019,.005,0xb582ff,4)
     }
   }
   return build('Перегрузка')
  },
  rose(){
   g.mode=4
   for(let j=0;j<5;j++){
     const pt=(u:number,w=0)=>vec((.64+u)*cos(j*1.257+u*3),u*2.65+w,(.64+u)*sin(j*1.257+u*3))
     for(let i=0;i<16;i++){
       const v=i/16
       g.quad(pt(v),pt(v+.063),pt(v+.063,.196*sin(v*PI)),pt(v,.17*sin(v*PI)),0xfe1144,0xff85c4)
       if(i%3===0)g.tri(pt(v,.16),pt(v+.088,.24),pt(v+.044,.41),0xff4162,0xf70242,0xffedb5)
     }
   }
   return build('Кровавая роза')
  },
  spirit(){
   g.mode=4
   for(let j=0;j<2;j++){
     const pt=(u:number,y=0)=>vec(1.38*cos(j*PI+u*2.77),1.04+sin(u*6+j)*.5+y,1.38*sin(j*PI+u*2.77))
     for(let i=0;i<17;i++){
       const t=i/17,r=.219*(1-t)
       g.rod(pt(t),pt(t+.059),r,r*.83,i%4?0x4effe8:0xb8fff7,6)
       if(i<9)g.tri(pt(t),pt(t+.085),pt(t+.14,.45-t*.39),0x6a6bff,0xd975fd,0x68ffed)
     }
     g.ball(...pt(0),.248,.26,.351,0x94fffe,8,5)
   }
   return build('Дух прилива')
  },
  chains(){
   g.mode=4
   for(let d of [-1,1])for(let i=0;i<21;i++){
     const link=(j:number)=>{
       const a=j*tau/6,t=(i+.48*cos(a))/21,h=.127*sin(a),r=1.354+(i%2?h:0)
       return vec(r*sin(t*tau),.295+1.85*t+(i%2?0:h),r*cos(t*tau)*d)
     }
     for(let j=0;j<6;j++)g.rod(link(j),link(j+1),.027,.023,i%2?0xff651a:0xffe684,4)
   }
   return build('Кандалы')
  },
  haste(){
   g.mode=4
   for(let i=0;i<36;i++){
     const pt=(j:number,r:number,y:number)=>vec(r*sin(j*tau/36),y,r*cos(j*tau/36))
     g.rod(pt(i,1.69,.13),pt(i+1,1.69,.13),.026,.026,0x93f6ff,5)
     g.rod(pt(i,i%3?1.54:1.26,.14),pt(i,1.68,.14),.027,.027,0xffdc7d,4)
     if(i%3===0)g.tri(pt(i,.884,.091),pt(i-.615,1.468,.612),pt(i,1.704,2.114),0x026dcc,0x49fffe,0xffee8d)
   }
   return build('Заём времени')
  },
  bulwark(){
   g.mode=0
   for(let j=0;j<9;j++){
     const a=j*tau/9
     const p=(u:number,y:number,r=1.48)=>vec(r*cos(a+u),y,r*sin(a+u))
     for(const d of [-1,1]){
       g.mode=4
       const corners=[p(0,.29),p(.248*d,.67),p(.278*d,1.6),p(0,1.831)]
       for(let i=0;i<3;i++)g.rod(corners[i],corners[i+1],.025,.014,0xffcb57,5)
       g.tri(p(0,.47),p(d*.182,1.428),p(0,1.711),0xab391e,0xff9a27,0xfff1c1)
     }
   }
   return build('Живая сталь')
  },
  packMark(){
   g.mode=4
   for(let i=0;i<3;i++)for(let d of [-1,1]){
     const a=i*tau/3
     const p=(u:number,y:number,r:number)=>vec(r*cos(a+u),y,r*sin(a+u))
     g.rod(p(.434*d,2.12,1.641),p(0,.677,.81),.074,.039,0x71ffba,5)
     for(let j=0;j<6;j++){
       const t=j/6
       g.tri(p(t*.4*d,1.98,.97),p(d*(.27+t*.54),2.88-t,.78),p(0,1.16,.82),0x0b6349,0xa0ffe6,0x30ef95)
     }
   }
   return build('Метка стаи')
  },
  echo(){
   g.mode=0
   for(const d of [-1,1])for(let i=0;i<32;i++){
     const a=i/32,b=(i+1)/32
     const edge=(t:number,u:number)=>vec(d*cos(t*4.85)*u,.39+t*1.94,d*sin(t*4.85)*u)
     g.mode=4
     g.quad(edge(a,1.46),edge(b,1.46),edge(b,1.46-.31*sin(PI*b)),edge(a,1.46-.31*sin(PI*a)),0xb370ff,0x70fffb)
     if(i%3===0)g.rod(edge(a,1.57),edge(b,1.62),.031,.003,0xffe6cc,4)
   }
   return build('Эхо клинков')
  },
  nova(){
   g.mode=4
   for(let i=0;i<10;i++){
     const star=(j:number,y=0)=>vec((j%2?.63:1.75)*cos(j*PI/5),.18+y,(j%2?.63:1.75)*sin(j*PI/5))
     g.rod(star(i),star(i+1),.033,.035,i%2?0x7dfffd:0xffe3af,5)
     g.rod(star(i),star(i,i%2?2.36:1.26),.072,.002,i%2?0x67ffa9:0xb9fbff,5)
     g.ball(...star(i,1.27),.054,.155,.054,0xf3ffbd,5,3)
   }
   return build('Колыбель звёзд')
  },
  flare(){
   g.mode=0
   for(let j=0;j<12;j++){
     const a=j*PI/6
     const edge=(u:number,w:number)=>vec(w*cos(a+u),.23+1.156*u,w*sin(a+u))
     g.mode=4
     g.tri(edge(.74,1.61),edge(.24,1.834),edge(1.43,2.41),0xff531e,0xffc15c,0xfff4b0)
     g.rod(edge(.51,1.41),edge(1.22,2.116),.046,.009,0xffad27,5)
   }
   return build('Раскол солнца')
  },
  wings(){
   g.mode=4
   for(const d of [-1,1])for(let i=0;i<16;i++){
     const a=i/16,pt=(k:number,r:number)=>vec(d*(k*(2.61-1.42*a)+r),.02+2.6*k*(1.-a)+.41*r,k*(.8-a*2)-r)
     g.tri(pt(0,0),pt(.68,.216),pt(1,0),0x51b2ff,0xffd989,0xffffff)
     g.tri(pt(0,0),pt(.68,-.184),pt(1,0),0x1468d2,0x66eeff,0xffffff)
   }
   return build('Крылатый натиск')
  },
  oathCircle(){
   g.mode=4
   for(let j=0;j<18;j++){
     const a=tau*j/18,p=(k:number,r:number,h:number)=>vec(r*cos(a+k),h,r*sin(a+k))
     g.quad(p(-.115,.927,.067),p(.115,.927,.067),p(.106,1.072,.938),p(-.106,1.072,.938),0x973b38,0xffda73)
     g.tri(p(-.106,1.072,.939),p(.106,1.072,.939),p(0,1.146,j%2?1.246:1.73),0xff8628,0xffd546,0xfffddd)
   }
   return build('Стальная клятва')
  },
  turbine(){
   g.mode=4
   for(let j=0;j<5;j++)for(let i=0;i<14;i++){
     const tip=(t:number,r:number)=>vec(r*cos(t+j*tau/5),t*.72,r*sin(t+j*tau/5))
     const t=i/14,u=(i+1)/14
     g.quad(tip(t,.31+.64*t),tip(u,.31+.64*u),tip(u,.41+.55*u),tip(t,.41+.55*t),0xff6214,0xffde71)
     g.rod(tip(t,.41+.55*t),tip(u,.41+.55*u),.023,.008,0xffeca4,4,false)
   }
   return build('Турбина')
  },
  plasma(){
   g.mode=4
   for(let j=0;j<6;j++){
     const pt=(i:number)=>vec(.54*cos(j*PI/3)+.19*sin(i*3.52+j),i*.316,.54*sin(j*PI/3)+.19*cos(i*4.14+j))
     for(let i=0;i<11;i++){
       g.rod(pt(i),pt(i+1),.023,.033,j%2?0xc0feff:0x47aaff,5,false)
       if(i%3===0){const [x,y,z]=pt(i);g.rod(pt(i),[x*1.78,y-.332,z*1.78],.017,.002,0x1af9ff,4,false)}
     }
   }
   return build('Шаровая молния')
  },
  lunge(){
   g.mode=4
   for(let j=0;j<4;j++)for(let i=0;i<16;i++){
     const edge=(t:number,u:number)=>vec(u*sin(t*2.41+j*PI/2),.36+t*.683,u*cos(t*2.41+j*PI/2))
     const t=i/16,r=(i+1)/16
     g.quad(edge(t,1),edge(r,1),edge(r,.677+.323*r),edge(t,.677+.323*t),0xf14729,0xffdb9c)
     g.rod(edge(t,1),edge(r,1),.027,.007,0xfff9df,4,false)
   }
   return build('Смена стойки')
  },
  crescendo(){
   g.mode=4
   for(let j=0;j<3;j++)for(let i=0;i<40;i++){
     const edge=(k:number)=>vec(cos(tau*k/40),j*.311+.27*cos(tau*k/8),sin(tau*k/40))
     g.rod(edge(i),edge(i+1),.015,.026,j===1?0xffbd67:0xde99ff,5,false)
     if(j===2&&i%5===0){
       const [x,y,z]=edge(i)
       g.ball(x,y,z,.105,.071,.091,0xffedb5,8,4)
       g.rod([x+.081,y,z],[x+.081,y+.424,z],.021,.014,0xffedb5,5)
     }
   }
   return build('Крещендо')
  },
  tracks(){
   g.mode=4
   for(let j=0;j<3;j++)for(let i=0;i<17;i++){
     const edge=(t:number,u:number)=>vec(u*sin(t*1.95+j*2.094),.16+t*.87,u*cos(t*1.95+j*2.094))
     const t=i/17,r=(i+1)/17
     g.quad(edge(t,1),edge(r,1),edge(r,.733+.267*r),edge(t,.733+.267*t),0x026d61,0xb7ff98)
     g.rod(edge(t,1),edge(r,1),.019,.011,0xfbffe2,4,false)
   }
   return build('По следу')
  },
  dreamcatcher(){
   g.mode=4
   for(let j=0;j<32;j++){
     const edge=(i:number)=>vec(cos(tau*i/32),1+.49*sin(tau*i/16),sin(tau*i/32))
     g.rod(edge(j),edge(j+1),.031,.02,0xc092ff,5,false)
     if(j%2===0)g.rod(edge(j),edge(j+12),.009,.007,0x68e4ff,4,false)
     const [x,y,z]=edge(j)
     g.rod([x,y,z],[x*.8,y+.428,z*.8],.026,0,0xffedb5,4)
   }
   return build('Ловец снов')
  },
  verdict(){
   g.mode=4
   for(let j=0;j<34;j++){
     const a=tau*j/34,b=tau*(j+1)/34
     for(const d of [-1,1]){
       const f=(t:number,u:number)=>vec(u*cos(t),1+.79*u*sin(t)*d,u*sin(t))
       g.quad(f(a,.74),f(a,1.),f(b,1.),f(b,.74),0xb64c17,0xffd067)
       g.rod(f(a,1.),f(b,1.),.019,.011,0xfffcca,4,false)
     }
   }
   return build('Маятник')
  },
  hymn(){
   g.mode=4
   for(let j=0;j<24;j++){
     const a=tau*j/24,x=cos(a),z=sin(a),h=.44+1.12*Math.abs(sin(a*3.))
     g.rod([x,.05,z],[x,h,z],.05,.011,j%2?0x268acc:0xffbd3f,4,false)
     g.rod([x,h,z],[x,h+.381,z],.035,0,0xafffff,5,false)
     g.rod([x,.21,z],[cos(a+tau/24),.21,sin(a+tau/24)],.029,.026,0xffd671,5,false)
   }
   return build('Антифон')
  },
  petals(){
   g.mode=4
   for(let j=0;j<39;j++){
     const a=tau*j/13+.1*j,x=.97*cos(a),z=.97*sin(a),h=.041*j
     g.quad([x,h,z],[x+.22,h+.039,z-.131],[x+.32,h+.159,z+.019],[x+.12,h+.096,z+.175],0xff527b,0xffedcd)
     g.rod([x,h,z],[1.04*cos(a+.142),h+.08,1.04*sin(a+.142)],.022,.003,0xffc399,4,false)
   }
   return build('Три лепестка')
  },
  moonbow(){
   g.mode=4
   for(let j=0;j<18;j++){
     const a=tau*j/18,x=.88*cos(a),z=.88*sin(a),h=.09+.069*j
     g.rod([x,h,z],[x*.35,h+1.51,z*.35],.037,.001,0xb270ff,5,false)
     g.tri([x-.119,h+.36,z],[x,h,z],[x+.119,h+.33,z],0xf18bbe,0xffffff,0x68eaff)
   }
   return build('Стрелы новолуния')
  },
  rally(){
   g.mode=4
   for(let j=0;j<20;j++){
     const a=tau*j/20,x=.77*cos(a),z=.77*sin(a),h=.67+.31*cos(4*a)
     g.tri([x,0,z],[x*1.32,h,z*1.32],[.77*cos(a+.272),0,.77*sin(a+.272)],0xbc4b17,0xfffdcd,0xff9842)
     g.rod([x,.07,z],[x*1.28,h+.06,z*1.28],.022,.003,0xffe6a3,4,false)
   }
   return build('Знамя гарнизона')
  },
  omen(){
   g.mode=4
   for(let j=0;j<20;j++){
     const a=tau*j/20,x=(.41+.03*j)*cos(a),z=(.41+.03*j)*sin(a),h=.19+.09*j
     for(const d of [-1,1])g.tri([x,h,z],[x+d*.203,h+.13,z+.16],[x+d*.41,h+.39,z-.122],0x114768,0x33e3ff,0xdfffff)
   }
   return build('Клеймо ворона')
  },
  wingrush(){
   g.mode=4
   for(let j=0;j<20;j++){
     const a=tau*j/20,x=.83*cos(a),z=.83*sin(a),h=.39+.56*sin(3*a)
     g.tri([x,0,z],[.973*cos(a+.43),.423,.973*sin(a+.43)],[x*1.37,h+1.11,z*1.37],0xba1719,0xff9632,0xffefad)
     g.rod([x,.07,z],[x*1.38,h+1.13,z*1.38],.032,.003,0xffcf72,4,false)
   }
   return build('Разбег')
  },
  arrowRain(){
   g.mode=4
   for(let j=0;j<14;j++){
     const a=j*2.39,x=(.31+.055*j)*cos(a),z=(.31+.055*j)*sin(a),h=.58+.48*cos(j*2.04)
     g.rod([x,h-.5,z],[x+.26,h+1.81,z+.28],.022,.005,j%2?0x84ebff:0xffae51,5,false)
     g.tri([x,h-.52,z],[x-.048,h,z],[x+.155,h,z],0xff6421,0xffe7a3,0xffdc7d)
   }
   return build('Огненный дождь')
  },
  seaChains(){
   g.mode=4
   for(let j=0;j<20;j++){
     const a=tau*j/20,x=.91*cos(a),z=.91*sin(a),h=.52+.28*sin(3*a)
     g.rod([x,.061,z],[x*.86,h,z*.86],.026,.006,j%2?0x234f9e:0x77ffd8,4)
     g.tri([x*.86,h,z*.86],[.92*cos(a+.25),h+.28,.92*sin(a+.25)],[x*1.2,h+.65,z*1.2],0x1561ba,0x68ffea,0xffcb70)
   }
   return build('Цепь глубин')
  },
  nacreSong(){
   g.mode=4
   for(let j=0;j<22;j++){
     const a=tau*j/22,x=.83*cos(a),z=.83*sin(a),h=.66+.54*sin(3*a)
     g.ball(x,h,z,.039,.079,.041,j%2?0xffcdf6:0x74ffec,6,3)
     g.tri([x,.14,z],[.9*cos(a+.25),.26,.9*sin(a+.25)],[x*.72,h,z*.72],0x6362d7,0x188bad,0x80efff)
   }
   return build('Песнь жемчуга')
  },
  sunburst(){
   g.mode=4
   for(let j=0;j<20;j++){
     const a=tau*j/20,p=(u:number,r:number,h:number)=>vec(r*cos(a+u),h,r*sin(a+u))
     g.tri(p(0,.54,.04),p(.27,.54,.04),p(.14,1.83,.21),0xff622a,0xffd66c,0xfff8bc)
     g.tri(p(.21,.98,.12),p(.35,.98,.12),p(.34,1.121,1.1+.36*cos(j*3.14)),0xc54413,0xff842d,0xffefb7)
   }
   return build('Солнечный обет')
  },
  heavens(){
   g.mode=4
   for(let j=0;j<9;j++){
     const x=.987*cos(j*2.399),z=.987*sin(j*2.399),h=.49+.47*cos(j*1.81)
     g.rod([x,h,z],[x+.43,h+1.64,z],.05,.001,0x71d9ff,5,false)
     g.ball(x,h,z,.086,.14,.086,0xfff8b4,6,4)
   }
   return build('Парад планет')
  },
  leaves(){
   g.mode=4
   for(let j=0;j<18;j++){
     const a=tau*j/18,p=(k:number,r:number,h:number)=>vec(r*cos(a+k),h+.21*cos(a*3),r*sin(a+k))
     g.tri(p(0,.82,.39),p(.21,1,.46),p(.59,1.19,.67),0x19854f,0x7aff8d,0xffff8c)
     g.tri(p(0,.82,.39),p(.33,.86,.27),p(.59,1.19,.67),0x155258,0x13dea3,0xffcf5a)
   }
   return build('Шквал листьев')
  },
  chime(){
   g.mode=4
   for(let j=0;j<44;j++){
     const a=j*.293,r=1.1-.018*j
     const pt=(u:number,v:number)=>vec(r*cos(a+u),.045*j+v,r*sin(a+u))
     g.quad(pt(0,0),pt(.3,0),pt(.3,.046),pt(0,.046),0x3cdac1,0xaffeec)
     if(j%4===0)g.ball(...pt(0,.15),.043,.093,.043,0xffda73,6,3)
   }
   return build('Песнь родника')
  },
  cards(){
   g.mode=4
   for(let j=0;j<11;j++){
     const a=tau*j/11,p=(k:number,h:number)=>vec(.83*cos(a+k),h+.329*cos(2*a),.83*sin(a+k))
     g.quad(p(-.137,.57),p(.137,.57),p(.137,.982),p(-.137,.982),0x76205f,0xff8ad1)
     g.quad(p(0,.63),p(.092,.772),p(0,.921),p(-.092,.772),0xffb52b,0xffffcf)
   }
   return build('Две судьбы')
  },
  splinters(){
   g.mode=4
   for(let j=0;j<18;j++){
     const a=tau*j/18,p=(k:number,r:number,h:number)=>vec(r*cos(a+k),h,r*sin(a+k))
     g.tri(p(0,.63,0),p(.122,1,.11),p(-.012,1.27,.68+.31*cos(j*3.7)),0xcc2925,0xff9831,0xffface)
     g.tri(p(0,.17,0),p(.103,.6,0),p(0,1.63,.37),0xffecad,0xff8b48,0xb12817)
   }
   return build('Ярость моря')
  },
  musicWave(){
   g.mode=4
   for(let j=0;j<3;j++){
     const pt=(i:number,r:number)=>vec(r*cos(i*tau/32),.256*j+.096*sin(i*1.18),r*sin(i*tau/32))
     for(let i=0;i<32;i++)g.quad(pt(i,.571),pt(i,.644),pt(i+1,.644),pt(i+1,.571),j===1?0x8271ff:0x46ffe9,0xffffff)
   }
   return build('Песнь льдов')
  },
  whirl(){
   g.mode=4
   for(const d of [-1,1])for(let i=0;i<32;i++){
     const pt=(j:number,w:number)=>vec(d*w*cos(.16*j),.037*j-.39,d*w*sin(.16*j))
     g.quad(pt(i,1),pt(i,1+.006*i),pt(i+1,1+.006*(i+1)),pt(i+1,1),0x4666d9,0x71ffe4)
     if(i%2===0)g.tri(pt(i,1),pt(i+.6,1.47),pt(i+2,1.13),0x65eaff,0xfffcaa,0x57ffc8)
   }
   return build('Встречный вихрь')
  },
  silk(){
   g.mode=4
   for(let j=0;j<6;j++){
     const pt=(i:number,r:number)=>vec(r*cos(j*1.047+.15*i),i*.107,r*sin(j*1.047+.15*i))
     for(let i=0;i<17;i++)g.quad(pt(i,.537),pt(i,.564),pt(i+1,.564),pt(i+1,.537),0xad68ff,0xffdec6)
     g.ball(...pt(j*3,.571),.075,.127,.069,0xff92ed,6,3,0,0xfff9d1)
   }
   return build('Шёлковый узел')
  },
  sundering(){
   g.mode=4
   for(let j=0;j<38;j++){
     const a=tau*j/38,pt=(r:number,h:number,b=a)=>vec(r*cos(b),h,r*sin(b))
     g.quad(pt(1.46,0),pt(1.5,.116),pt(1.5,.116,a+.166),pt(1.46,0,a+.166),0xff4412,0xffdc81)
     g.tri(pt(.21,0),pt(.35,.082,a+.416),pt(1.49,.33+.42*sin(j*2.91),a+.79),0x982020,0xff6909,0xffef99)
   }
   return build('Разлом стали')
  },
  inferno(){
   g.mode=4
   for(let j=0;j<23;j++){
     const a=j*2.39,h=.41+.619*sin(a*3.1)
     g.rod([.18*cos(a),h,.18*sin(a)],[1.21*cos(a+.41),1+h,1.21*sin(a+.41)],.124,.003,j%3?0xff6016:0xffe972,5,false)
   }
   return build('Искры горна')
  },
  calligraphy(){
   g.mode=4
   for(let j=0;j<52;j++){
     const p=(n:number,v:number)=>{
       const a=n*.117,r=1.14+.26*sin(a*3)+v*.21*n/52
       return vec(r*cos(a),.12+v*.083+.41*cos(a*2),r*sin(a))
     }
     g.quad(p(j,0),p(j+1,0),p(j+1,1),p(j,1),0x004798,j%7?0x55ffee:0xddffff)
     if(j%3===0)g.ball(...p(j,2),.043,.121,.043,0x93fdff,6,3)
   }
   return build('Знак карпа')
  },
  carillon(){
   g.mode=4
   for(let i=0;i<24;i++){
     const a=i*PI/12
     const p=(r:number,h:number,n:number)=>vec(r*cos(a+n),h,r*sin(a+n))
     g.quad(p(.6,0,0),p(.6,0,.24),p(.87,1.22,.13),p(1,1.63,.02),0xff8e26,i%2?0xffebb2:0xff666a)
   }
   return build('Утренний звон')
  },
  bloom(){
   g.mode=4
   for(let j=0;j<16;j++){
     const a=j*2.4
     const p=(u:number,h:number,r:number)=>vec(r*cos(u+a),h,r*sin(u+a))
     g.quad(p(0,0,.47),p(-.34,.51,.89),p(.15,1.45,1.25),p(.27,.58,.81),0x07943d,0xc3ff52)
     g.ball(...p(.17,1.64,.77),.047,.096,.047,0xeaff9b,5,3)
   }
   return build('Зов весны')
  },
  harvest(){
   g.mode=4
   for(const d of [-1,1])for(let i=0;i<14;i++){
     const p=(n:number,v:number)=>vec(d*n/14,.03*n/14,(v*.226-.036)*(.99-n/15)+.632*n*n/196)
     g.quad(p(i,0),p(i,1),p(i+1,1),p(i+1,0),0xff9123,0xfffa99)
   }
   return build('Жатва')
  },
  pinions(){
   g.mode=4
   for(let j=0;j<16;j++){
     const at=(d:number,r:number,y:number)=>vec(r*cos((j+d)*PI/8),y,r*sin((j+d)*PI/8))
     g.tri(at(0,.82,0),at(.85,.82,0),at(.55,1.083,1.28),0x0951b3,0x24fafa,0xffeda2)
     g.rod(at(0,1.05,.96),at(1,1.05,.96),.018,.021,0xffcc66,4,false)
   }
   return build('Заслон')
  },
  bolts(){
   g.mode=4
   for(let j=0;j<4;j++){
     const pt=(i:number)=>vec(.123*sin(i*7.7+j)+j*.16-.246,i*.42,.23*cos(i*3.7+j))
     for(let i=0;i<14;i++)g.rod(pt(i),pt(i+1),.049,.022,i%2?0xa4a4ff:0x65feff,4,false)
   }
   return build('Гроза')
  },
  rakes(){
   g.mode=4
   for(let j=0;j<3;j++)for(let i=0;i<19;i++){
     const pt=(k:number,r:number)=>vec(1.51*cos(k*.145)+j*.264-.29,k*.115-.3+j*.24,(1.27+r)*sin(k*.145)-.63)
     g.quad(pt(i,0),pt(i+1,0),pt(i+1,.19),pt(i,.19),0xfe224a,0xffd0a6)
   }
   return build('Кровавый пир')
  },
  chords(){
   g.mode=4
   for(let j=0;j<5;j++)for(let i=0;i<30;i++){
     const pt=(k:number,r:number)=>vec(r*cos(tau*k/30),j*.287+.211*sin(k*tau/10+j),r*sin(tau*k/30))
     const r=.93+j*.13
     g.quad(pt(i,r),pt(i+1,r),pt(i+1,r+.066),pt(i,r+.066),j%2?0xf3258a:0xfbb542,0xfffcd3)
   }
   return build('Созвучие струн')
  },
  powder(){
   g.mode=4
   for(let j=0;j<26;j++){
     const a=j*2.399,r=1.21+.53*sin(3.21*j),u=.19+.84*cos(2.1*j)
     const p=(b:number,d=0)=>vec(r*cos(a+d)*b,.36+b*u,r*sin(a+d)*b)
     g.tri(p(.146),p(.69,.163),p(1.19),0xfff9ce,0xff8427,0xf53712)
     g.rod(p(.89),p(1.59),.046,0,0xffd564,5)
   }
   return build('Залп в упор')
  },
  undertow(){
   g.mode=4
   for(let j=0;j<3;j++)for(let i=0;i<28;i++){
     const p=(k:number,r:number)=>vec(r*cos(.3*k+tau*j/3),k*.079,r*sin(.3*k+tau*j/3))
     g.quad(p(i,1.08),p(i+1,1.08),p(i+1,1.18),p(i,1.18),0x079fd7,0x68ffeb)
     if(i%4===0)g.rod(p(i,1.22),p(i+1,1.73),.061,0,0xfff9c4,6)
   }
   return build('Линь глубин')
  },
  lotus(){
   g.mode=4
   for(let j=0;j<12;j++){
     const a=tau*j/12
     const pt=(t:number,d:number)=>vec((.19+1.141*t)*cos(a+d),.11+t*t*(j%2?1.87:.65),(.19+1.141*t)*sin(a+d))
     for(const side of [-1,1]){
       g.tri(pt(0,0),pt(.61,.238*side),pt(1,0),0x1851ab,0xff69a5,0xffecd4)
       g.rod(pt(.61,.238*side),pt(1,0),.023,.008,0xa7ffff,4)
     }
   }
   return build('Лунное клеймо')
  },
  wisps(){
   g.mode=4
   for(let j=0;j<3;j++)for(let i=0;i<18;i++){
     const p=(n:number,r:number)=>vec(r*cos(n*.23+tau*j/3),n*.137,r*sin(n*.23+tau*j/3))
     g.quad(p(i,1.27),p(i+1,1.27),p(i+1,1.1),p(i,1.1),0x198f9b,0x71fff3)
     if(i%4===0)g.ball(...p(i,1.34),.063,.15,.063,0xffe6ab,5,3)
   }
   return build('Блуждающий огонь')
  },
 }
 type Effect=keyof typeof recipes
 const packs:Partial<Record<Effect,Mesh>>[]=[{},{},{},{},{}]
 const running=new Map<Mesh,{elapsed:number,span:number,draw:(obj:Mesh,k:number)=>void}>()
 const pools:Mesh[]=[]
 const traces:ReturnType<typeof createTrace>[]=[]
 let nextTrace=0
 function clear(){
   for(const mesh of running.keys())mesh.setEnabled(false)
   running.clear()
   target.setEnabled(false);shelter.setEnabled(false)
   for(const field of pools)field.setEnabled(false)
   for(const {mesh,ticks} of danger){mesh.setEnabled(false);ticks?.setEnabled(false)}
   previousWarnings=nextTrace=0
 }
 function fx(name:Effect,span:number,draw:(obj:typeof target,k:number)=>void,delay=0){
   g.mode=0
   const first=packs[0]
   if(!first[name]){
     const mesh=recipes[name]()
     mesh.metadata={fxInstance:true}
     first[name]=mesh
   }
   const master=first[name]!
   let item=master
   for(const pack of packs){
     const slot=pack[name]
     if(!slot){
       item=pack[name]=master.clone(master.name,null,true)
       item.metadata={fxInstance:true}
       break
     }
     if(!running.has(slot)){item=slot;break}
     if(running.get(slot)!.elapsed>running.get(item)!.elapsed)item=slot
   }
   if(item.isEnabled())item.setEnabled(false)
   item.rotation.setAll(0);item.scaling.setAll(1)
   // Broad world-space spells can otherwise engulf a close inspection camera.
   // Preserve the projectile path, impact time and the weapon-length trace.
   if(closeUp&&name!=='arrow'&&name!=='bolt'&&name!=='lanceTrail'&&name!=='impactShards'){
     const animate=draw,scale=name==='sparks'||name==='slash'?.69:name==='wave'?.29:.43
     draw=(o,k)=>{animate(o,k);o.scaling.scaleInPlace(scale)}
   }
   running.set(item,{elapsed:-delay,span,draw})
 }
 function burst(pos:Vector3,delay=0){fx('sparks',.34,(o,k)=>{
   o.position.set(pos.x,pos.y+1+k*.34,pos.z);o.scaling.setAll(.18+1.23*sin(PI*k));o.rotation.y=k
 },delay)}
 function wave(pos:Vector3,r:number,delay=0){fx('wave',.44,(o,k)=>{
   o.position.set(pos.x,pos.y+.13+.354*k,pos.z);o.scaling.set(1+(r-1)*k,1,1+(r-1)*k)
 },delay)}
 return {burst,wave,clear,
  magic(p:Vector3,path:number){
    const type=(['aegis','rain','ice','cut','surge','zenith','shard','orbit','cyclone','falcon','riposte','spring','dawn','song','charge','blast','rose','spirit','chains','haste','bulwark','packMark','echo','nova','flare','wisps','wings','lotus','powder','undertow','rakes','chords','pinions','bolts','bloom','harvest','calligraphy','carillon','sundering','inferno','whirl','silk','splinters','musicWave','oathCircle','cards','leaves','chime','sunburst','heavens','seaChains','nacreSong','wingrush','arrowRain','rally','omen','petals','moonbow','verdict','hymn','tracks','dreamcatcher','lunge','crescendo','turbine','plasma'] as const)[path]
    fx(type,type==='ice'?1.25:.81,(o,k)=>{
      o.position.copyFrom(p);o.rotation.y=0
      const scale=sin(PI*k)
      if(type==='riposte'){o.rotation.y=(k-.5)*1.44;o.scaling.setAll(scale)}
      if(type==='dawn'){o.rotation.y=1.5*k;o.scaling.set(1+.39*k,1.48*scale,1+.39*k)}
      if(type==='chains'){o.rotation.y=3*k;o.scaling.set(1+.9*(1-k),scale,1+.9*(1-k))}
      if(type==='bulwark'){o.rotation.y=k*2.3;o.scaling.set(1+.12*k,scale,1+.12*k)}
      if(type==='wings'){o.rotation.y=1.94*k;o.scaling.set(1.34*scale,.82+.42*scale,scale);o.position.y+=.18+k}
      if(type==='oathCircle'){o.rotation.y=2*k;o.scaling.set(1+.36*k,scale,1+.36*k)}
      if(type==='turbine'){o.rotation.y=7.6*k;o.scaling.set(2*scale,2.39*scale,2*scale)}
      if(type==='plasma'){o.rotation.y=2.44*k;o.scaling.set(scale*1.61,scale*(.8+.51*sin(27*k)),1.61*scale)}
      if(type==='lunge'){o.rotation.y=5.1*k;o.scaling.set(2*scale,1.82*scale,2*scale)}
      if(type==='crescendo'){o.rotation.y=2.24*k;o.position.y+=1.41*k;o.scaling.set(scale*1.8,scale*1.23,1.8*scale)}
      if(type==='tracks'){o.rotation.y=5.1*k;o.scaling.set(2*scale,1.82*scale,2*scale)}
      if(type==='dreamcatcher'){o.rotation.y=-3.28*k;o.position.y+=1.13*k;o.scaling.set(scale*1.68,scale,1.68*scale)}
      if(type==='verdict'){o.rotation.y=6*k;o.scaling.set(2*scale,1.22*scale,2*scale)}
      if(type==='hymn'){o.rotation.y=-1.12*k;o.position.y+=1.17*k;o.scaling.set(scale*1.76,1.53*scale,1.76*scale)}
      if(type==='petals'){o.rotation.y=7*k;o.scaling.set(1.93*scale,1.22*scale,1.93*scale)}
      if(type==='moonbow'){o.rotation.y=-3*k;o.position.y+=1.77*(1-k);o.scaling.set(scale*1.48,1.61*scale,1.48*scale)}
      if(type==='rally'){o.rotation.y=4*k;o.scaling.set(1.63*scale,1.82*scale,1.63*scale)}
      if(type==='omen'){o.rotation.y=-7*k;o.position.y+=.44*k;o.scaling.set(scale*1.63,2*scale,1.63*scale)}
      if(type==='wingrush'){o.rotation.y=6*k;o.scaling.set(.75+k,1.62*scale,.75+k)}
      if(type==='arrowRain'){o.position.y+=4.24*(1-k);o.scaling.set(2*scale,1.51*scale,2*scale)}
      if(type==='seaChains'){o.rotation.y=6*k;o.scaling.set(1.68-k,1.93*scale,1.68-k)}
      if(type==='nacreSong'){o.rotation.y=3*k;o.position.y+=k*.75;o.scaling.setAll(1.61*scale)}
      if(type==='sunburst'){o.rotation.y=1.6*k;o.scaling.set(1.7*scale,1.3*scale,1.7*scale)}
      if(type==='heavens'){o.rotation.y=1.7*k;o.position.y+=2.18*(1-k);o.scaling.setAll(1.83*scale)}
      if(type==='leaves'||type==='chime'){o.rotation.y=6*k;o.position.y+=k*.57;o.scaling.setAll((type==='chime'?1.5:2.1)*scale)}
      if(type==='cards'){o.rotation.y=-6*k;o.position.y+=.7*k;o.scaling.setAll(1.39*scale)}
      if(type==='splinters'){o.rotation.y=1.86*k;o.scaling.setAll(1.23*scale)}
      if(type==='musicWave'){o.rotation.y=-5*k;o.position.y+=.9*k;o.scaling.setAll(2.16*scale)}
      if(type==='whirl'){o.rotation.y=8*k;o.position.y+=.52;o.scaling.setAll(1.53*scale)}
      if(type==='silk'){o.rotation.y=-5*k;o.position.y+=.4*k;o.scaling.setAll(1.18*scale)}
      if(type==='sundering'){o.rotation.y=7*k;o.position.y+=.25;o.scaling.setAll(1.45*scale)}
      if(type==='inferno'){o.rotation.y=-5*k;o.position.y+=k;o.scaling.setAll(1.27*scale)}
      if(type==='calligraphy'){o.rotation.y=9*k;o.position.y+=.74+k;o.scaling.setAll(1.25*scale)}
      if(type==='carillon'){o.rotation.y=-3*k;o.scaling.set(1.82*scale,.21+k,1.82*scale)}
      if(type==='bloom'){o.rotation.y=3*k;o.scaling.set(scale,.31+1.24*k,scale)}
      if(type==='harvest'){o.rotation.set(0,17*k,0);o.scaling.setAll(1.9*scale);o.position.y+=.47+k}
      if(type==='pinions'){o.rotation.y=5*k;o.scaling.set(.79+.6*k,1.81*scale,.79+.6*k)}
      if(type==='bolts'){o.rotation.y=7*k;o.scaling.set(2*scale,1.55,2*scale)}
      if(type==='rakes'){o.rotation.y=2.7*k;o.scaling.setAll(scale*1.21);o.position.y+=k}
      if(type==='chords'){o.rotation.y=3*k;o.scaling.set(.4+2*k,scale,.4+2*k);o.position.y+=.46*k}
      if(type==='powder'){o.scaling.setAll(scale*(.53+k));o.rotation.y=1.68*k;o.position.y+=.79+k}
      if(type==='undertow'){o.rotation.y=-k*7;o.scaling.set(1.53-k,scale,1.53-k)}
      if(type==='lotus'){o.rotation.set(0,k*2.53,0);o.scaling.set(1.39*scale,scale,1.39*scale);o.position.y+=.18+.41*k}
      if(type==='flare'){o.rotation.y=4*k;o.scaling.set(.2+1.37*scale,scale*(2.-k),.2+1.37*scale)}
      if(type==='wisps'){o.rotation.y=-5*k;o.position.y=.56*k+p.y;o.scaling.set(scale,.14+scale,scale)}
      if(type==='echo'){o.rotation.y=6*k;o.scaling.set(.41+scale,scale,.41+scale)}
      if(type==='nova'){o.rotation.y=1.6*k;o.scaling.set(.3+1.32*k,scale,.3+1.32*k)}
      if(type==='packMark'){o.rotation.y=k*2.56;o.position.y+=1.62*(1-k);o.scaling.set(1.45-k,scale,1.45-k)}
      if(type==='haste'){o.rotation.y=6*k;o.scaling.set(.22+scale,scale*(.86+k),.22+scale)}
      if(type==='rose'){o.rotation.y=4*k;o.scaling.set(scale,.3+scale,scale)}
      if(type==='spirit'){o.rotation.y=6*k;o.position.y+=.439*k;o.scaling.setAll(scale)}
      if(type==='charge'){o.rotation.y=1.86*k;o.scaling.set(.51+k,1.04*scale,.51+k)}
      if(type==='blast'){o.rotation.y=1.36*k;o.scaling.set(.23+k,scale*(1+.35*sin(28*k)),.23+k)}
      if(type==='song'){o.rotation.y=4*k;o.scaling.set(.17+3.4*k,scale*1.37,.17+3.4*k)}
      if(type==='spring'){o.rotation.y=k*5;o.position.y+=.666*k;o.scaling.set(1.7*scale,scale,1.7*scale)}
      if(type==='cyclone'){o.rotation.y=9*k;o.scaling.set((1+2*k)*scale,scale,(1+2*k)*scale)}
      if(type==='falcon'){o.position.y+=6*(1-k)**2+.84;o.rotation.set(-.76*k,k*2,0);o.scaling.setAll(scale*1.68)}
      if(type==='rain'){o.position.y+=6*(1-k)-1.9;o.scaling.setAll(1)}
      if(type==='ice'){o.scaling.set(2*scale,min(1,k*6,5*(1-k)),2*scale);o.rotation.y=.27*k}
      if(type==='aegis'){o.scaling.set(1+.73*k,scale*1.53,1+.73*k);o.rotation.y=1.86*k}
      if(type==='surge'){o.rotation.y=3.56*k;o.scaling.set(1+2.01*k,scale,1+2.01*k)}
      if(type==='zenith'){o.rotation.set(k*PI,k*tau,0);o.scaling.setAll(scale*1.67);o.position.y+=1+3*(1-k)**3}
      if(type==='shard'){o.rotation.y=k*1.35;o.scaling.set(1+k,scale*1.44,1+k)}
      if(type==='orbit'){o.rotation.set(.34+.23*sin(k*tau),k*PI*.32,k*tau);o.position.y+=1.36+.7*scale;o.scaling.setAll(scale*2.38)}
      if(type==='cut'){o.rotation.y=-tau*k;o.scaling.setAll(scale*1.3)}
    })
  },
  heal(pos:Vector3){fx('heal',.87,(o,k)=>{o.position.set(pos.x,pos.y+.2+2*k,pos.z);o.rotation.y=k*5;o.scaling.setAll(sin(PI*k)*1.32)})},
  interact(pos:Vector3,seed:number,economy=false){
    const {x,y,z}=pos,n=seed>>>0,angle=(n%360)*PI/180,turn=n&4?1:-1
    const rise=.7+.11*(n%7),span=.51+.034*(n%6)
    fx(replies[n%4],span,(o,k)=>{
      const r=(.48+.38*k)*sin(PI*k)**.5
      o.position.set(x,y+.13+rise*k,z)
      o.rotation.set(.096*cos(angle),angle+turn*k*1.52,0)
      o.scaling.set(r,r*(1.28-.47*k),r)
    })
    if(!economy)fx('wave',span*.74,(o,k)=>{
      const r=.18+(.84+.036*(n%5))*(1-(1-k)**2)
      o.position.set(x,y+.09+.102*sin(PI*k),z);o.scaling.set(r,1,r)
    })
  },
  swing(src:Vector3,dst:Vector3,wp:number,special:boolean,forge=0,charged=false,economy=false,reduced=false,side=1){
    const type=items[wp].kind
    const a=atan2(dst.x-src.x,dst.z-src.z)
    const profile=weaponProfile(wp),{family,contact}=profile
    const power=force(profile,forge,special,charged)
    if(reduced){
      // A quiet confirmation at the shared impact time, no rotating trail.
      const size=.23+.17*power
      fx('impactShards',.145,o=>{
        o.position.set(dst.x,dst.y+.8,dst.z);o.scaling.setAll(size);o.rotation.y=a
      },profile.impact-.025)
      return
    }
    // Shorten the path at point blank so the shot never flies backwards.
    const tip=profile.tip
    const launch=tip?min(.82,tip[0]/max(.01,hypot(dst.x-src.x,dst.z-src.z))):0
    const dynamic=!economy
    if(dynamic){
      let slot=traces.find(t=>!running.has(t.mesh))
      if(!slot){
        if(traces.length<4){slot=createTrace(s,mat);traces.push(slot)}
        else slot=traces[nextTrace++%4]
      }
      slot.mesh.setEnabled(false)
      running.set(slot.mesh,slot.prepare(src,dst,wp,forge,power,side,special))
    }
    // A trace replaces the casting accent on ordinary attacks.
    if(charged||dynamic&&special){
      if(family==='heavy')fx('impactShards',.34,(o,k)=>{
        const radius=(.59+.47*power)*(.19+1.24*k)
        o.position.set(dst.x,dst.y+.08,dst.z)
        o.rotation.y=a+k*.38;o.scaling.set(radius,power*.65*sin(PI*k),radius)
      },contact-.04)
      else if(family==='release'||family==='thrust'){
        const reach=family==='thrust'?min(5.5,hypot(dst.x-src.x,dst.z-src.z)):.93
        fx('lanceTrail',.212,(o,k)=>{
          const w=(.38+.39*power)*sin(PI*k)
          o.position.set(src.x,src.y+1.18,src.z)
          o.rotation.set(0,a,k*1.06);o.scaling.set(w,w,reach*(.45+.68*k))
        },contact-.088)
      }else if(family==='music'||family==='focus'){
        fx(family==='music'?'orchid':'mint',.368,(o,k)=>{
          const r=(.41+.34*power)*sin(PI*k)
          o.position.set(src.x,src.y+.66+.65*k,src.z)
          o.rotation.set(0,a+2.7*k,.19);o.scaling.set(r,r,r)
        },contact-.173)
      }
    }
    if((family==='blade'||family==='dual')&&(dynamic||charged)&&(power>=.93||special)){
        fx('slash',.255,(o,k)=>{
          const r=(.95+power)*sin(PI*k)
          o.position.set(src.x,src.y+.63+.77*k,src.z)
          o.rotation.set(-.31,a+side*(-1.42+2.89*k),.63*side);o.scaling.set(r,.91,r)
        },contact+.022)
    }
    if(type==='rotor'||type==='coil'){
     const ranged=type==='coil'
     fx(ranged?'plasma':'turbine',ranged?profile.flight:.38,(o,k)=>{
       Vector3.LerpToRef(src,dst,k,o.position)
       const r=(special?2.16:.685)*sin(PI*k)
       o.position.y+=ranged?.44+.63*sin(PI*k):.073
       o.rotation.set(0,a+(ranged?2.7:6.7)*k,0);o.scaling.set(r,r*.62,r)
     })
     if(special)wave(ranged?dst:src,ranged?6.4:6.9,.39)
    }else if(type==='estoc'||type==='lute'){
     const ranged=type==='lute'
     fx(ranged?'crescendo':'lunge',ranged?profile.flight:.42,(o,k)=>{
       Vector3.LerpToRef(src,dst,k,o.position)
       const r=(special?2.16:.685)*sin(PI*k)
       o.position.y+=ranged?.45+1.24*sin(PI*k):.073
       o.rotation.set(ranged?.38*k:0,a+(ranged?3.7:5.7)*k,0);o.scaling.set(r,r*.64,r)
     })
     if(special)wave(ranged?dst:src,ranged?6.3:6.7,.39)
    }else if(type==='sickle'||type==='dreamorb'){
     const ranged=type==='dreamorb'
     fx(ranged?'dreamcatcher':'tracks',ranged?profile.flight:.38,(o,k)=>{
       Vector3.LerpToRef(src,dst,k,o.position)
       const r=(special?2.16:.685)*sin(PI*k)
       o.position.y+=ranged?.46+1.35*sin(PI*k):.073
       o.rotation.set(ranged?.38*k:0,a+(ranged?3.7:5.7)*k,0);o.scaling.set(r,r*.64,r)
     })
     if(special)wave(ranged?dst:src,ranged?6.25:7.25,.39)
    }else if(type==='poleaxe'||type==='lyre'){
     const ranged=type==='lyre'
     fx(ranged?'hymn':'verdict',ranged?profile.flight:.42,(o,k)=>{
       Vector3.LerpToRef(src,dst,k,o.position)
       const r=(special?2.16:.71)*sin(PI*k)
       o.position.y+=ranged?.45+1.15*sin(PI*k):.09
       o.rotation.set(ranged?.27*k:0,a+(ranged?3:6.23)*k,0);o.scaling.set(r,r*.493,r)
     })
     if(special)wave(ranged?dst:src,ranged?6.1:7.6,.38)
    }else if(type==='naginata'||type==='yumi'){
     const ranged=type==='yumi'
     fx(ranged?'moonbow':'petals',ranged?profile.flight:.39,(o,k)=>{
       Vector3.LerpToRef(src,dst,launch+(1-launch)*k,o.position)
       const r=(special?2.16:.71)*sin(PI*k)
       o.position.y+=ranged?1.38-.36*k+1.16*sin(PI*k):.09
       o.rotation.set(ranged?.38*k:0,a+(ranged?4:5.7)*k,0);o.scaling.set(r,r*.493,r)
     },profile.release)
     if(special)wave(ranged?dst:src,ranged?5.9:7.4,ranged?profile.impact:.38)
    }else if(type==='flamberge'||type==='censer'){
     const ranged=type==='censer'
     fx(ranged?'omen':'rally',ranged?profile.flight:.39,(o,k)=>{
       Vector3.LerpToRef(src,dst,k,o.position)
       const r=(special?2.08:.62)*sin(PI*k)
       o.position.y+=ranged?.44+1.6*sin(PI*k):.09
       o.rotation.set(ranged?.38*k:0,a+(ranged?5:3.3)*k,0);o.scaling.set(r,r*.493,r)
     })
     if(special)wave(ranged?dst:src,ranged?5.8:7.1,.38)
    }else if(type==='partisan'||type==='longbow'){
     const ranged=type==='longbow'
     fx(ranged?'arrowRain':'wingrush',ranged?profile.flight:.37,(o,k)=>{
       Vector3.LerpToRef(src,dst,launch+(1-launch)*k,o.position)
       const r=(special?1.87:.53)*sin(PI*k)
       o.position.y+=ranged?1.38-.36*k+1.27*sin(PI*k):.14
       o.rotation.set(ranged?1.31*k:0,a+(ranged?0:4*k),0);o.scaling.set(r,r*.59,r)
     },profile.release)
     if(special)wave(ranged?dst:src,ranged?5.6:6.7,ranged?profile.impact:.32)
    }else if(type==='anchor'||type==='conch'){
     const ranged=type==='conch'
     fx(ranged?'nacreSong':'seaChains',ranged?profile.flight:.56,(o,k)=>{
       if(ranged)Vector3.LerpToRef(src,dst,k,o.position)
       else o.position.copyFrom(special?src:dst)
       const r=(special?2.75:.79)*sin(PI*k)
       o.position.y+=ranged?.68+.44*sin(PI*k):0
       o.rotation.set(0,k*5,0);o.scaling.set(r,r*.8,r)
     })
     if(special)wave(ranged?dst:src,ranged?5.7:6,.32)
    }else if(type==='atlas'||type==='mace'){
     const ranged=type==='atlas'
     fx(ranged?'heavens':'sunburst',.53,(o,k)=>{
       o.position.copyFrom(!ranged&&special?src:dst)
       if(ranged)o.position.y+=3.8*(1-k)
       const r=(special?3.05:.79)*sin(PI*k)
       o.rotation.set(0,k,0);o.scaling.set(r,r*.8,r)
     })
     if(special)wave(ranged?dst:src,ranged?6.1:5.8,.46)
    }else if(type==='flute'||type==='kukri'){
     fx(type==='kukri'?'leaves':'chime',type==='kukri'?.53:profile.flight,(o,k)=>{
       Vector3.LerpToRef(src,dst,k,o.position)
       const r=(special?2.45:.66)*sin(PI*k)
       o.rotation.set(.09,7*k,0);o.scaling.set(r,r*.8,r)
     })
     if(special)wave(type==='flute'?dst:src,5.7,.4)
    }else if(type==='cards'){
     fx('cards',profile.flight,(o,k)=>{
       Vector3.LerpToRef(src,dst,k,o.position);o.position.y+=.38+sin(PI*k)*.4
       o.rotation.set(0,6*k,.27);o.scaling.setAll((special?2.36:.77)*sin(PI*k))
     })
     if(special)wave(dst,6,.39)
    }else if(type==='halberd'){
     fx('whirl',.476,(o,k)=>{
       o.position.copyFrom(special?src:dst);o.position.y+=.42+.45*k
       const r=(special?5.4:1.2)*sin(PI*k)
       o.rotation.set(.07,6.6*k,-.05);o.scaling.set(r,1,r)
     })
    }else if(type==='pick'){
     fx('splinters',.51,(o,k)=>{
       o.position.copyFrom(special?src:dst);o.position.y+=.13
       const r=(special?3.68:.816)*Math.sqrt(k)
       o.rotation.set(0,.376*k,0);o.scaling.set(r,(special?2.7:1.09)*sin(PI*k),r)
     })
    }else if(type==='horn'){
     for(let i=0;i<(special&&!economy?3:1);i++)fx('musicWave',profile.flight+.088*i,(o,k)=>{
       Vector3.LerpToRef(src,dst,k,o.position);o.position.y+=1
       o.rotation.set(PI/2,a,0);o.scaling.setAll((special?2.45:.73)*sin(PI*k))
     })
     if(special)wave(dst,6,.37)
    }else if(type==='twinblade'){
     fx('whirl',.46,(o,k)=>{
       o.position.copyFrom(special?src:dst);o.position.y+=.42+k*.52
       o.rotation.set(.043,8*k,.05);o.scaling.set((special?4.7:1.11)*sin(PI*k),1,(special?4.7:1.11)*sin(PI*k))
     })
    }else if(type==='shuttle'){
     for(let i=0;i<(special&&!economy?3:1);i++)fx('silk',profile.flight+.082*i,(o,k)=>{
       Vector3.LerpToRef(src,dst,k,o.position)
       o.position.y+=.7+(special?2.16:.67)*sin(PI*k);o.position.x+=(special&&!economy?i-1:0)*.91*sin(PI*k)
       o.rotation.y=-7*k;o.scaling.setAll(.57*sin(PI*k))
     })
     if(special)wave(dst,5.8,.33)
    }else if(type==='greatsword'){
     fx('sundering',.44,(o,k)=>{
       o.position.copyFrom(special?src:dst);o.position.y+=.21+k*.52
       o.rotation.set(.12,6*k,.09);o.scaling.setAll((special?3.7:.91)*sin(PI*k))
     })
    }else if(type==='scepter'){
     for(let i=0;i<(special&&!economy?3:1);i++)fx('inferno',profile.flight+.082*i,(o,k)=>{
       Vector3.LerpToRef(src,dst,k,o.position)
       o.position.y+=1+(special?3.2:.81)*sin(PI*k);o.position.x+=i*.41*sin(PI*k)
       o.rotation.y=-6*k;o.scaling.setAll(.57*sin(PI*k))
     })
     if(special)wave(dst,5.6,.33)
    }else if(type==='brush'){
     fx('calligraphy',profile.flight,(o,k)=>{
       Vector3.LerpToRef(src,dst,k,o.position)
       o.position.y+=1.17+.54*sin(PI*k);o.rotation.set(1.42,0,-12*k);o.scaling.setAll(.59*sin(PI*k))
     })
     if(special)wave(dst,5.25,.18)
    }else if(type==='bell'){
     wave(special?src:dst,special?6:1.8,.14)
     fx('carillon',.41,(o,k)=>{
       o.position.copyFrom(dst);o.position.y+=.21
       o.rotation.y=5*k;o.scaling.setAll(.91*sin(k*PI))
     })
    }else if(type==='boomerang'){
     fx('harvest',profile.flight,(o,k)=>{
       Vector3.LerpToRef(src,dst,1-abs(2*k-1),o.position)
       const bend=sin(tau*k)*(special?1.26:.51)
       o.position.x+=cos(a)*bend;o.position.z-=sin(a)*bend
       o.position.y+=1.17+.54*sin(PI*k)
       o.rotation.set(.17,32*k,.24);o.scaling.setAll(special?1.33:.86)
     })
    }else if(type==='bough'){
     fx('bloom',profile.flight,(o,k)=>{
       Vector3.LerpToRef(src,dst,k,o.position);o.position.y+=.91+.6*sin(PI*k)
       o.rotation.y=6*k;o.scaling.setAll(.57*sin(k*PI))
     })
     if(special)wave(dst,5.7,.18)
    }else if(type==='parasol'){
     fx('bolts',profile.flight,(o,k)=>{
       Vector3.LerpToRef(src,dst,k,o.position);o.position.y+=1.46+sin(k*PI)*.57
       o.rotation.set(PI/2,a,k*PI)
       o.scaling.set(.68,.42*sin(k*PI),.68)
     })
     if(special)wave(dst,5.65,.23)
    }else if(type==='violin'){
     fx('chords',profile.flight,(o,k)=>{
       Vector3.LerpToRef(src,dst,k,o.position);o.position.y+=1
       o.rotation.set(PI/2,a,k*PI)
       o.scaling.setAll((special?.56:.26)*sin(k*PI))
     })
     if(special)wave(dst,5.78,.31)
    }else if(type==='pistol'||type==='harpoon'){
     const shot=type==='pistol'
     for(let j=0;j<(shot&&special?3:1);j++)fx(shot?'powder':'undertow',profile.flight,(o,k)=>{
       Vector3.LerpToRef(src,dst,launch+(1-launch)*k,o.position)
       const spread=(j===1?.83:j===2?-.83:0)*sin(PI*k)
       o.position.x+=cos(a)*spread;o.position.z-=sin(a)*spread
       o.position.y+=1.17+(tip[1]-1.17)*(1-k)+(shot?.15:.85)*sin(k*PI)
       o.rotation.set(PI/2,a,k*7)
       o.scaling.set(.119,.14+.72*sin(PI*k),.119)
     },profile.release+j*.052)
     if(special)wave(dst,4.87,profile.impact)
    }else if(type==='mirror'){
     for(let i=0;i<(special&&!economy?3:1);i++)fx('lotus',profile.flight,(o,k)=>{
       Vector3.LerpToRef(src,dst,k,o.position)
       const spread=(i===1?1.46:i===2?-1.46:0)*sin(PI*k)
       o.position.y+=1.02+.72*sin(PI*k);o.position.x+=cos(a)*spread;o.position.z-=sin(a)*spread
       o.rotation.set(PI/2,a,4*k);o.scaling.setAll(.18+.21*k)
     },i*.058)
     if(special)wave(dst,4.48,.31)
    }else if(type==='orb'){
     for(let i=0;i<(special&&!economy?3:1);i++)fx('orbit',profile.flight,(o,k)=>{
       Vector3.LerpToRef(src,dst,k,o.position)
       o.position.y+=1+sin(k*PI)*(1.26+.54*i)
       o.position.x+=cos(a)*sin(PI*k)*(i===1?1:i===2?-1:0)
       o.position.z-=sin(a)*sin(PI*k)*(i===1?1:i===2?-1:0)
       o.rotation.set(.26,a,tau*k);o.scaling.setAll(.28+.16*sin(k*PI))
     },i*.062)
     if(special)wave(dst,3.9,.37)
    }else if(type==='disc'){
     fx('zenith',profile.flight,(o,k)=>{
       Vector3.LerpToRef(src,dst,1-abs(2*k-1),o.position)
       o.position.y+=1.2;o.position.x+=cos(a)*sin(tau*k)*.83;o.position.z-=sin(a)*sin(tau*k)*.83
       o.rotation.set(.3,k*12,0);o.scaling.setAll(special?.74:.39)
     })
     if(special)wave(dst,3.6,.24)
    }else if(profile.bolt){
     const arrow=type==='bow'||type==='warbow',triple=special&&arrow
     const {release:delay,flight}=profile
     const range=max(.01,hypot(dst.x-src.x,dst.z-src.z))
     const rise=tip?tip[1]-1.24:0
     const height=type==='cannon'?.067:.32
     const pitch=-atan2(dst.y-src.y-rise,range*(1-launch)),lift=atan2(height*PI,range*(1-launch))
     const spread=triple?atan2(PI,range):0,x=cos(a),z=sin(a)
     for(let i=0;i<(triple?3:1);i++){
       const side=i===1?1:i===2?-1:0
       fx(arrow?'arrow':'bolt',flight,(o,k)=>{
         const arc=sin(k*PI),tangent=cos(k*PI)
         Vector3.LerpToRef(src,dst,launch+(1-launch)*k,o.position)
         o.position.y+=1.24+rise*(1-k)+height*arc;o.position.x+=arc*side*x;o.position.z-=arc*side*z
         o.rotation.set(pitch-lift*tangent,a+side*spread*tangent,0)
         o.scaling.setAll((special?1.32:.91)+.15*power)
       },.073*i+delay)
     }
     if(type==='cannon')wave(dst,special?3.7:1.55,delay+flight)
     else if(special&&!arrow)wave(dst,3.8,delay+flight)
     if(type==='fan'&&special)fx('ice',.781,(o,k)=>{o.position.copyFrom(dst);o.scaling.set(2.07,sin(PI*k),2.07);o.rotation.y=k*1.7},delay+flight)
    }else{
     if(type==='bastard'&&special)wave(src,5.76,.11)
     if(type==='aegis'&&special)wave(src,5.7,.11)
     if(type==='claws'&&special)wave(src,5.25,.12)
     if(type==='flail')wave(dst,special?4.71:1.32,.229)
     if(type==='rapier'&&special)wave(dst,3.4,.198)
     if(type==='hammer')wave(dst,special?3.7:1.43,.164)
     if(type==='katana'&&special)fx('riposte',.45,(o,k)=>{o.position.copyFrom(dst);o.rotation.y=a;o.scaling.setAll(sin(PI*k))},.153)
     if(type==='scythe'&&special)wave(src,5.2,.1)
     if(type==='trident'&&special)wave(src,5.35,.1)
     const span=family==='heavy'?.393:family==='dual'?.238:.309
     if(!dynamic)fx('slash',span,(o,k)=>{
       const tilt=family==='heavy'?.71:.23
       o.position.set(src.x,src.y+1.29-.39*k,src.z);o.rotation.set(tilt*(k-.5),a+side*(1.25-k*2.5),side*tilt*cos(PI*k))
       o.scaling.setAll((special?3.08:1.88)*(.91+.15*power)*sin(PI*k))
     },contact-span*.5)
     if(type==='sabre'&&special)fx('cyclone',.54,(o,k)=>{o.position.copyFrom(src);o.rotation.y=k*8;o.scaling.set(3*k,sin(PI*k),3*k)})
     if(type==='crescent'||type==='dagger'||type==='sabre')fx('slash',.246,(o,k)=>{
       o.position.set(src.x,src.y+.66+.58*k,src.z);o.rotation.set(-.31,a-1+k*2,-.55)
       o.scaling.setAll(1.63*sin(k*PI))
     },.165)
     if(special)wave(src,4.2,.046)
    }
  },
  update(dt:number,t:number,selected:Vector3|null,targets:MobState[],zones?:{x:number,z:number,end:number}[],now=0){
    let active=0
    if(zones)for(const field of zones){
      if(now>=field.end)continue
      if(!pools.length){
        circle(g,0x69ffbd,0,tau,.018,56,true)
        pools.push(build('Звёздный свет'))
      }
      const m=pools[active]??=pools[0].clone('Звёздный свет',null,true)
      m.setEnabled(true)
      m.position.set(field.x,ground(field.x,field.z)+.139+.026*sin(t*4),field.z)
      m.scaling.set(5,1,5);m.rotation.y=t*.27;active++
    }
    for(;active<pools.length;active++)pools[active].setEnabled(false)
    for(let [o,fx] of running){
      fx.elapsed+=dt
      if(fx.elapsed>=fx.span){o.setEnabled(false);running.delete(o)}
      else if(fx.elapsed>=0){if(!o.isEnabled())o.setEnabled(true);fx.draw(o,fx.elapsed/fx.span)}
    }
    target.setEnabled(!!selected)
    if(selected){target.position.set(selected.x,selected.y+.066,selected.z);target.rotation.y=t;target.scaling.setAll(.95+.059*sin(t*4))}
    let i=0,covered=false
    for(const enemy of targets){
      if(i===danger.length)break
      if(!enemy.wind||enemy.wind<=now)continue
      const r=warningRadius(enemy),ax=enemy.ax,az=enemy.az
      if(r<=0)continue
      const slot=danger[i++],o=slot.mesh
      if(!o.isEnabled())o.setEnabled(true)
      if(slot.r!==r||o.position.x!==ax||o.position.z!==az){
        // Fit the static slope once per footprint, not every frame.
        slot.r=r;slot.y=ground(ax,az)
        const dx=atan2(ground(ax+r,az)-ground(ax-r,az),2*r)
        const dz=atan2(ground(ax,az+r)-ground(ax,az-r),2*r)
        o.rotation.set(-dz,0,dx);o.scaling.set(r/cos(dx),1,r/cos(dz))
      }
      o.position.set(ax,slot.y+.129+.04*sin(t*16),az)
      if(enemy.inner){
        covered=true
        shelter.position.set(ax,slot.y+.105,az)
        shelter.scaling.setAll(enemy.inner)
      }
      const remaining=enemy.wind-now
      if(remaining<900){
        if(!slot.ticks){
          slot.ticks=tickModel?tickModel.clone(tickModel.name,null,true):(tickModel=countdown())
          slot.ticks.metadata={fxInstance:true}
        }
        const ticks=slot.ticks,ratio=1-(1-max(.42,(enemy.inner||0)/r))*remaining/900
        if(!ticks.isEnabled())ticks.setEnabled(true)
        ticks.rotation.copyFrom(o.rotation)
        ticks.position.set(ax,o.position.y+.021,az)
        ticks.scaling.set(o.scaling.x*ratio,1,o.scaling.z*ratio)
      }else if(slot.ticks?.isEnabled())slot.ticks.setEnabled(false)
    }
    if(shelter.isEnabled()!==covered)shelter.setEnabled(covered)
    const end=previousWarnings
    previousWarnings=i
    for(;i<end;i++){
      const {mesh,ticks}=danger[i]
      if(mesh.isEnabled())mesh.setEnabled(false)
      if(ticks?.isEnabled())ticks.setEnabled(false)
    }
  }
 }
}
