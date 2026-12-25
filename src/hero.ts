import {weapon} from './actors'
import {items} from '../shared/rules.mjs'
import {TransformNode} from '@babylonjs/core/Meshes/transformNode'
import type {Scene} from '@babylonjs/core/scene'
import type {ShaderMaterial} from '@babylonjs/core/Materials/shaderMaterial'
import {Geo,PI,tau,abs,cos,sin,blend,tone,max,clamp,vec,type P} from './geo'
import {ground} from './land'
export const capes=[0x17424a,0x73202f,0x4055c1,0x8c368d,0x376035,0xad5716]
const brown=0x5c3026,leather=0x7d4230,boots=0x362333,gold=0xbc874a,edge=0xeed5a2,metal=0xa86533,chain=0x324161,dark=0x192036,skin=0xffb67d,hair=0x763221
export function hero(s:Scene,mat:ShaderMaterial,shade:number,wp=0,armor=7){
 let g=new Geo()
 const cape=capes[shade%6],navy=blend(cape,dark,.72),plate=armor===7?gold:items[armor].color
 const root=new TransformNode('Следопыт',s),body=new TransformNode('Тело',s)
 body.parent=root;body.scaling.set(.83,1.012,.86)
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
   for(let j=0;j<3;j++){
    const u=.152-j*.012
    g.tube(0,-.183+j*.068,0,u,u+.036,.076,j===2?plate:0x586371,9)
   }
   for(let j=0;j<3;j++)g.rod([side*.115,.045,-.065+j*.065],[side*(.21-j*.018),.196-j*.032,-.137+j*.063],.048,.002,plate,5)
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
 // A narrow face under a folded, metal-edged hood.
 const hood=blend(cape,0x171d24,.59)
 g.ball(0,.142,-.018,.161,.196,.163,hood,12,8,.018)
 g.ball(0,.121,.043,.119,.149,.124,0x784c35,12,6,0,0xba8661)
 g.ball(0,.161,-.065,.175,.218,.173,hood,12,7,.087)
 g.rod([0,.31,-.137],[0,.145,-.304],.099,.022,hood,8)
 for(let sign of [-1,1]){
    let a=vec(0,.305,.132),b=vec(.143*sign,.211,.125),c=vec(.159*sign,-.019,.131)
    g.tri(a,b,[0,.36,-.105],hood)
    g.quad(b,c,[.186*sign,.002,-.142],[.15*sign,.29,-.081],hood)
    g.rod(a,b,.012,.014,gold,5);g.rod(b,c,.014,.006,metal,4)
    g.rod([.021*sign,.148,.168],[.092*sign,.17,.142],.014,.005,dark,5)
    g.mode=4;g.rod([.032*sign,.136,.17],[.071*sign,.144,.158],.005,.003,0xb7e6fb,4);g.mode=0
    g.tri([0,.106,.187],[.117*sign,.13,.117],[0,-.047,.138],dark)
    g.tri([.117*sign,.13,.117],[.119*sign,-.032,.116],[0,-.047,.138],chain)
    for(let i=0;i<4;i++)g.rod([.18*sign,.18-i*.042,-.056],[.145*sign,-.05,-.18-i*.02],.017,0,metal)
 }
 const head=piece(body,'Капюшон',0,.601,.012)
 // A folded coat embroidered with a diamond and a long gold border.
 function cloth(a:number,t:number,offset=0):P{
   return [a*(.326+.213*t),.55-1.312*t+.155*abs(a)**2*t,-.222-.202*t-.042*cos(5*PI*a)*(.46+t*.54)+a*a*.112-offset]
 }
 for(let i=0;i<40;i++){
   let a=i/20-1,b=(i+1)/20-1
   for(let [t,h,c] of [[0,.032,gold],[.032,.847,i==0||i==39?metal:cape],[.847,.87,edge],[.87,.947,navy],[.947,.991,gold],[.991,1,dark]]){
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
 for(let sign of [-1,1])for(let i=0;i<7;i++){
    const u=i*.045
    g.tri(cloth(sign*(.12+u),.39+u*.36,.022),cloth(sign*(.19+u),.43+u*.37,.024),cloth(sign*(.56+u),.295+u*.55,.022),metal,edge,gold)
 }
 const cloak=piece(body,'Плащ')
 const held=weapon(s,mat,wp)
 const bow=items[wp].kind==='bow',staff=items[wp].kind==='staff'
 held.parent=arms[1].arm;held.position.set(.03,-.594,.186)
 held.rotation.x=bow?.67:staff?.54:1.11
 const dagger=items[wp].kind==='dagger'
 const offhand=dagger?weapon(s,mat,wp):null
 if(offhand){offhand.parent=arms[0].arm;offhand.position.set(-.03,-.594,.186)}
 const shadowNode=new TransformNode('Тень',s)
 g.mode=7
 g.ball(0,0,0,.36,.014,.235,0x705238,12,2)
 piece(shadowNode,'След')
 let phase=0,amount=0,elapsed=2,charge=false,recoil=0,drop=0,dead=false,combo=0
 const duration=bow?.52:dagger?.36:staff?.62:items[wp].kind==='axe'?.73:.548
 return {root,
   swing(special:boolean){elapsed=0;charge=special;combo=1-combo},
   hurt(){recoil=.25},
   down(value:boolean){dead=value},
   dispose(){root.dispose();shadowNode.dispose()},pose(x:number,z:number,a:number,jump:number,v:number,t:number,dt:number){
   const h=ground(x,z)
   elapsed+=dt;recoil=max(0,recoil-dt);drop+=((dead?1:0)-drop)*clamp(dt*8)
   const raw=clamp(elapsed/duration)
   const f=raw<.36?raw*.52:raw<.62?.1872+(raw-.36)*2.6:.8632+(raw-.62)*.36
   const strike=sin(PI*f),wind=sin(PI*f*2)*strike,sideSwing=combo?1:-1
   if(offhand)offhand.rotation.set(1.2+strike*1.53,.1,1-strike-.6*wind)
   root.rotation.z=drop*1.35+sin(recoil*29)*recoil*.57
   root.rotation.x=-recoil*.67
   root.position.set(x,h+jump,z);root.rotation.y=a
   shadowNode.position.set(x+.038,h+.032,z+.02)
   shadowNode.scaling.setAll(1/(1+jump*.68))
   amount+=(clamp(v/3.5)-amount)*clamp(dt*12)
   phase+=dt*(6.4+v*1.19)
   const air=clamp(jump*6)
   body.position.y=.912+.009*sin(t*2.7)+amount*.047*abs(cos(phase))-.027*air-strike*.102
   body.rotation.x=.175*amount+.08*air+strike*(bow?-.043:.155)
   body.rotation.y=cos(phase)*amount*.095+wind*(bow?.68:1.23*sideSwing)+(charge&&!bow&&!staff?tau*f:0)
   held.rotation.x=bow?.67+1.01*strike:staff?.54+1.59*strike:1.11+1.83*strike
   held.rotation.z=(bow||staff?-.36:-.95)*(1-strike)+wind*.86*sideSwing
   head.rotation.y=.076*sin(t*1.94);head.rotation.x=.032*sin(t*2)-.075*amount
   cloak.rotation.x=.449*amount+.32*strike+.033*sin(t*3)+.04*sin(phase*2)*amount+.16*air
   cloak.position.z=-.077*amount-.06*air;cloak.rotation.z=.089*sin(phase)*amount-.26*wind
   for(let {side,arm} of arms){
     arm.rotation.x=side*amount*sin(phase)*.72-.11-.26*air
     arm.rotation.z=side*(.147+.67*air+.08*amount)
     if(side>0){
       arm.rotation.x=arm.rotation.x*.63-(staff?.35:.23)-strike*(bow?1.16:1.38)-.57*wind
       arm.rotation.z+=.127+strike*.326+wind*.46
     }else{
       arm.rotation.x-=strike*(bow?1.21:dagger?1.48:.46)
       arm.rotation.z+=bow?strike*.53:-strike*.31
     }
   }
   for(let {side,thigh,calf} of legs){
     thigh.rotation.z=side*(.064+.23*strike)
     thigh.rotation.x=-strike*(side*.33+.14)+amount*(side*sin(phase)*.79-.19)*(1-air)+air*(side*.46-.61)
     calf.rotation.x=.07+.38*strike+amount*(.17+.85*max(0,side*cos(phase)))*(1-air)+air*.92
   }
 }}
}
