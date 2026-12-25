import {weapon} from './actors'
import {items} from '../shared/rules.mjs'
import {TransformNode} from '@babylonjs/core/Meshes/transformNode'
import type {Scene} from '@babylonjs/core/scene'
import type {ShaderMaterial} from '@babylonjs/core/Materials/shaderMaterial'
import {Geo,PI,tau,abs,cos,sin,blend,tone,max,clamp,vec,type P} from './geo'
import {ground} from './land'
export const capes=[0x087981,0xaf2836,0x4055c1,0x8c368d,0x376035,0xad5716]
const brown=0x5c3026,leather=0x7d4230,boots=0x362333,gold=0xffbd56,edge=0xffdf8d,metal=0xa86533,chain=0x324161,dark=0x192036,skin=0xffb67d,hair=0x763221
export function hero(s:Scene,mat:ShaderMaterial,shade:number,wp=0,armor=7){
 let g=new Geo()
 const cape=capes[shade%6],navy=blend(cape,dark,.72),plate=armor===7?gold:items[armor].color
 const root=new TransformNode('Следопыт',s),body=new TransformNode('Тело',s)
 body.parent=root
 function piece(group:TransformNode,name:string,x=0,y=0,z=0){
  let m=g.make(name,s,mat);m.parent=group;m.position.set(x,y,z);return m
 }
 function band(y:number,w:number,h:number,c:number,ratio=.83){g.tube(0,y,0,w,w,h,c,12,ratio)}
 function jewel(x:number,y:number,z:number,r:number,c:number){
   g.mode=5;g.ball(x,y,z,r,r*1.25,r*.6,c,6,4);g.mode=0
 }
 const arms:{arm:TransformNode,side:number}[]=[],legs:{thigh:TransformNode,calf:TransformNode,side:number}[]=[]
 for(let side of [-1,1]){
   g.tube(0,-.418,0,.097,.126,.42,chain,9)
   band(-.275,.122,.091,leather);band(-.25,.126,.024,gold)
   g.ball(0,-.41,.016,.111,.113,.11,boots)
   const thigh=piece(body,'Бедро',side*.127,0,0)
   g.tube(0,-.395,0,.077,.113,.39,boots,9)
   band(-.12,.121,.11,leather,.99);band(-.093,.125,.024,gold,.99)
   band(-.35,.105,.065,leather,.96)
   g.ball(0,-.403,.062,.105,.105,.179,brown)
   g.box(0,-.477,.059,.203,.059,.32,dark)
   g.ball(0,-.037,.082,.084,.109,.055,metal)
   legs.push({thigh,calf:piece(thigh,'Сапог',0,-.412,0),side})
   g.tube(0,-.332,0,.081,.111,.348,navy,10)
   g.ball(0,-.017,0,.164,.14,.173,metal,10,5)
   g.tube(0,-.059,0,.186,.155,.095,plate,10)
   g.tube(0,.026,0,.164,.086,.084,armor===7?0xd18c45:plate,10)
   band(-.157,.143,.039,gold,1)
   g.ball(0,-.324,0,.088,.09,.09,chain)
   g.rod([0,-.326,0],[0,-.566,.141],.107,.074,brown,9)
   g.rod([0,-.343,.012],[0,-.392,.041],.114,.112,gold,9)
   g.rod([0,-.50,.10],[0,-.546,.13],.089,.09,metal,8)
   g.ball(0,-.591,.162,.083,.101,.092,boots,8,4)
   arms.push({arm:piece(body,'Наплечник',side*.307,.489,0),side})
 }
 g.tube(0,-.112,0,.276,.196,.275,navy,12,.73)
 g.tube(0,.134,0,.182,.286,.39,chain,12,.69)
 g.tube(0,.518,0,.285,.136,.092,navy,12,.67)
 band(.035,.237,.103,brown);band(.04,.241,.015,gold);band(.131,.23,.015,gold)
 g.box(0,.094,.192,.133,.097,.047,gold)
 g.box(.243,.035,-.028,.116,.16,.137,leather)
 for(let f of [.18,.27,.36])g.tube(0,f,0,.218+(f-.18)*.23,.231+(f-.18)*.23,.075,navy,10,.79)
 g.rod([-.226,.154,.149],[.189,.561,.147],.054,.05,leather)
 g.tube(0,.522,0,.208,.266,.112,cape,12,.82);band(.631,.246,.022,gold)
 g.tube(0,.637,0,.23,.209,.037,navy,12,.85)
 jewel(0,.546,.211,.061,0x30f6de)
 piece(body,'Доспех')
 g.ball(0,.169,0,.197,.235,.19,skin,12,8)
 for(let sign of [-1,1]){
    g.rod([sign*.145,.171,0],[sign*.316,.252,-.1],.066,0,skin)
    g.ball(sign*.081,.162,.172,.028,.046,.023,0x271f2b)
    g.ball(sign*.081+.005,.179,.19,.01,.011,.008,0xffffff)
    g.rod([sign*.044,.216,.188],[sign*.118,.233,.15],.011,.019,hair)
    g.ball(sign*.21,.125,-.014,.016,.036,.018,gold)
 }
 g.rod([-.035,.075,.165],[.029,.073,.165],.005,.006,brown)
 g.ball(0,.283,-.039,.238,.201,.232,0x552434,12,7,.036,0xb35a2a)
 for(let i=0;i<18;i++){
  const a=i/18*tau,dx=sin(a),dz=cos(a),length=.26-.106*dz
  const p=vec(dx*.152,.37,-.038+dz*.15),q=vec(dx*.196,.303,-.038+dz*.184)
  g.rod(p,q,.072,.077,tone(hair,1.31+.12*sin(i*4)))
  g.rod(q,[dx*.222+.055,.353-length,-.068+dz*.175],.078,0,tone(hair,1+.32*sin(i*3.5)))
 }
 g.ball(0,.428,-.173,.11,.115,.132,hair)
 g.rod([.005,.414,-.211],[.01,.429,-.279],.088,.083,gold)
 g.rod([0,.421,-.26],[.092,.328,-.39],.083,.112,0x9e4724)
 g.rod([.092,.328,-.39],[.11,.048,-.416],.112,.014,0x803022)
 for(let i=0;i<6;i++)g.rod([.09+sin(i)*.08,.354,-.38+cos(i)*.08],[.1+.055*cos(i),.027+.1*sin(i*8),-.411+.068*cos(i)],.045,.001,tone(hair,1.25+.2*sin(i)))
 const head=piece(body,'Голова',0,.623,.012)
 // A folded coat embroidered with a diamond and a long gold border.
 function cloth(a:number,t:number,offset=0):P{
   return [a*(.323+.126*t),.55-.99*t+.129*abs(a)**2*t,-.197-.186*t-.05*cos(3*PI*a)*(.46+t*.54)+a*a*.112-offset]
 }
 for(let i=0;i<24;i++){
   let a=i/12-1,b=(i+1)/12-1
   for(let [t,h,c] of [[0,.032,gold],[.032,.847,i==0||i==23?metal:cape],[.847,.87,edge],[.87,.947,navy],[.947,.991,gold],[.991,1,dark]]){
    g.quad(cloth(a,h),cloth(b,h),cloth(b,t),cloth(a,t),tone(c,.65+.32*(1-h)),tone(c,1.05-.35*t))
   }
 }
 for(let d of [-1,1]){
   const f=(x:number,y:number)=>cloth(x*d,y,.022)
   for(let i=0;i<8;i++){
     let a=i/8,b=(i+1)/8
     g.quad(f(a*.41,.19+a*.19),f(b*.41,.19+b*.19),f(b*.41,.219+b*.19),f(a*.41,.219+a*.19),gold)
     g.quad(f(a*.41,.663-a*.283),f(b*.41,.663-b*.283),f(b*.41,.624-b*.283),f(a*.41,.624-a*.283),gold)
   }
   g.tri(f(0,.286),f(.085,.396),f(0,.519),edge)
 }
 const cloak=piece(body,'Плащ')
 const held=weapon(s,mat,wp)
 const bow=items[wp].kind==='bow',staff=items[wp].kind==='staff'
 held.parent=arms[1].arm;held.position.set(.03,-.594,.186)
 held.rotation.x=bow?.67:staff?.54:1.11
 const shadowNode=new TransformNode('Тень',s)
 g.mode=7
 g.ball(0,0,0,.36,.014,.235,0x705238,12,2)
 piece(shadowNode,'След')
 let phase=0,amount=0,elapsed=2,charge=false,recoil=0,drop=0,dead=false
 const duration=bow?.45:.495
 return {root,
   swing(special:boolean){elapsed=0;charge=special},
   hurt(){recoil=.25},
   down(value:boolean){dead=value},
   dispose(){root.dispose();shadowNode.dispose()},pose(x:number,z:number,a:number,jump:number,v:number,t:number,dt:number){
   const h=ground(x,z)
   elapsed+=dt;recoil=max(0,recoil-dt);drop+=((dead?1:0)-drop)*clamp(dt*8)
   const f=clamp(elapsed/duration),strike=sin(PI*f),wind=sin(PI*f*2)*strike
   root.rotation.z=drop*1.35+sin(recoil*29)*recoil*.57
   root.rotation.x=-recoil*.67
   root.position.set(x,h+jump,z);root.rotation.y=a
   shadowNode.position.set(x+.038,h+.032,z+.02)
   shadowNode.scaling.setAll(1/(1+jump*.68))
   amount+=(clamp(v/3.5)-amount)*clamp(dt*12)
   phase+=dt*(6.4+v*1.19)
   const air=clamp(jump*6)
   body.position.y=.913+.014*sin(t*2.7)+amount*.049*abs(cos(phase))-.028*air
   body.rotation.x=.175*amount+.08*air
   body.rotation.y=cos(phase)*amount*.095+wind*(bow?.68:1.03)+(charge&&!bow&&!staff?tau*f:0)
   held.rotation.x=bow?.67+1.01*strike:staff?.54+1.59*strike:1.11+1.83*strike
   held.rotation.z=(bow||staff?-.36:-.95)*(1-strike)+wind*.73
   head.rotation.y=.076*sin(t*1.94);head.rotation.x=.032*sin(t*2)-.075*amount
   cloak.rotation.x=.285*amount+.033*sin(t*3)+.04*sin(phase*2)*amount+.16*air
   cloak.position.z=-.077*amount-.06*air;cloak.rotation.z=.049*sin(phase)*amount
   for(let {side,arm} of arms){
     arm.rotation.x=side*amount*sin(phase)*.72-.11-.26*air
     arm.rotation.z=side*(.147+.67*air+.08*amount)
     if(side>0){
       arm.rotation.x=arm.rotation.x*.63-(staff?.35:.23)-strike*(bow?1.16:1.38)-.57*wind
       arm.rotation.z+=.127+strike*.326+wind*.46
     }else{
       arm.rotation.x-=strike*(bow?1.21:.46)
       arm.rotation.z+=bow?strike*.53:-strike*.31
     }
   }
   for(let {side,thigh,calf} of legs){
     thigh.rotation.x=amount*(side*sin(phase)*.79-.19)*(1-air)+air*(side*.46-.61)
     calf.rotation.x=.07+amount*(.17+.85*max(0,side*cos(phase)))*(1-air)+air*.92
   }
 }}
}
