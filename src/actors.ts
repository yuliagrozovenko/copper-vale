import type {Scene} from '@babylonjs/core/scene'
import type {ShaderMaterial} from '@babylonjs/core/Materials/shaderMaterial'
import {TransformNode} from '@babylonjs/core/Meshes/transformNode'
import {Vector3} from '@babylonjs/core/Maths/math.vector'
import {Geo,tau,PI,sin,cos,atan2,clamp,tone,abs,min,max,vec,hypot} from './geo'
import {ground} from './land'
import {items} from '../shared/rules.mjs'

export function weapon(s:Scene,mat:ShaderMaterial,index:number){
 const g=new Geo(),it=items[index],kind=it.kind
 const gold=0xffbc48,iron=0x304269,wood=0x723824,gem=it.color
 if(kind==='bow'){
   for(let d of [-1,1]){
     g.rod([0,0,0],[0,d*.31,.11],.042,.05,wood)
     g.rod([0,d*.31,.11],[0,d*.72,-.13],.059,.024,gold)
     g.rod([0,d*.72,-.13],[0,d*.81,-.085],.037,.005,gem)
     g.rod([0,d*.72,-.13],[0,0,-.27],.007,.007,0xffebb2,3)
     g.mode=4;g.rod([0,d*.34,.16],[0,d*.65,-.049],.023,.014,gem);g.mode=0
   }
   g.rod([0,-.12,0],[0,.12,0],.041,.041,iron)
 }else if(kind==='staff'){
   g.rod([0,-.89,0],[0,1.04,0],.034,.053,wood,7)
   for(let y of [-.89,.57,.84])g.tube(0,y,0,.063,.065,.09,gold,8)
   for(let d of [-1,1]){
    g.rod([0,.81,0],[.18*d,1.06,0],.062,.043,gold)
    g.rod([.18*d,1.06,0],[.105*d,1.37,0],.041,.004,gold)
   }
   g.mode=4;g.tube(0,.99,0,0,.105,.206,gem,6)
   g.tube(0,1.19,0,.105,0,.22,gem,6,1,0,0xffefff)
 }else if(kind==='axe'){
   g.rod([0,-.33,0],[0,.96,0],.04,.052,wood)
   for(let y of [-.32,.56,.84])g.tube(0,y,0,.066,.073,.1,gold,7)
   for(let d of [-1,1]){
     g.quad([0,.64,0],[.28*d,.42,0],[.30*d,1.01,0],[0,.86,0],iron)
     g.tri([.28*d,.42,0],[.3*d,1.01,0],[.4*d,.7,0],gem)
     g.rod([0,.86,0],[.28*d,.9,0],.046,.026,gold)
   }
   g.ball(0,.76,0,.09,.13,.09,gem,6,4)
 }else{
   g.rod([0,-.31,0],[0,.1,0],.041,.04,wood)
   for(let y of [-.31,-.23,-.145,.048])g.tube(0,y,0,.048,.048,.03,gold)
   for(let d of [-1,1]){
    g.rod([0,.107,0],[d*.231,.165,0],.06,.026,gold)
    g.quad([0,.13,.042],[d*.089,.13,0],[d*.061,1.074,0],[0,1.28,0],d>0?0xd4e7fd:0x96a6cf)
    g.quad([0,.13,-.042],[d*.089,.13,0],[d*.061,1.074,0],[0,1.28,0],d>0?0xbcddff:0x7682a0)
    g.mode=4;g.rod([d*.089,.13,0],[d*.061,1.07,0],.014,.01,gem,4)
    g.rod([d*.061,1.07,0],[0,1.28,0],.01,.003,gem,4);g.mode=0
   }
   g.ball(0,.133,0,.081,.099,.071,gem,7,4)
 }
 return g.make(it.name,s,mat)
}
export type MobState={id:string,x:number,z:number,kind:number,hp:number,until:number,wind:number,radius:number,fury?:boolean,focus:string,ax:number,az:number}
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
export function creature(s:Scene,mat:ShaderMaterial,m:MobState){
 const g=new Geo(),root=new TransformNode('Противник',s),k=m.kind,boss=k===3
 const dark=0x212441,trim=boss?0xffba39:0x87a5bc,glow=boss?0xff6524:k===1?0xffdc5c:0x45fffe
 const limbs:TransformNode[]=[]
 const size=[.88,1,1.14,1.61][k]
 if(k===0){
   g.ball(0,.464,0,.54,.532,.475,0x148174,10,7,.046,0xbcf544)
   g.ball(0,.39,.383,.352,.31,.152,0x74c449,9,5,0,0xfff4a8)
   for(let d of [-1,1]){
    g.ball(d*.149,.477,.514,.052,.086,.029,dark,7,5)
    g.ball(d*.14,.517,.541,.017,.024,.01,0xffffff,5,3)
    g.ball(d*.249,.378,.481,.059,.028,.023,0xff9776,6,4)
    g.ball(d*.245,.119,.13,.192,.117,.223,0x08715c)
    g.rod([d*.2,.805,.01],[d*.48,1.292,-.019],.067,.014,0x493333)
    g.rod([d*.353,1.072,.013],[d*.611,1.127,-.02],.046,.014,0xffb345)
    g.tri([d*.428,.541,.1],[d*.781,.842,.05],[d*.293,.821,.01],0x178856,0x74c845,0xbee941)
    g.ball(d*.22,1.048,-.015,.113,.195,.1,0x5fa934,6,3,.04,0xdcf15b)
   }
   g.tube(0,.9,0,.143,.06,.21,0x17a056,6);g.ball(0,1.143,0,.125,.129,.124,0xf4483b)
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
 const torso=g.make('Существо',s,mat);torso.parent=root
 if(boss)circle(g,0xff6827,0,tau,.056,32,true)
 const halo=boss?g.make('Ярость короны',s,mat):null
 if(halo){halo.parent=root;halo.position.y=2.27;halo.setEnabled(false)}
 g.mode=7;g.ball(0,0,0,.475,.014,.32,0x675240,10,2)
 const shadow=g.make('След',s,mat)
 const loc=new Vector3(m.x,ground(m.x,m.z),m.z)
 let health=m.hp,fall=0,stagger=0,appear=0
 const height=[1.35,2.1,2.62,4.27][k]
 return {root,loc,height,update(p:MobState,time:number,dt:number,now:number,visible:boolean){
   if(health>0&&p.hp<=0)fall=.54
   if(health>p.hp)stagger=.27
   if(!health&&p.hp)appear=.37
   health=p.hp;fall=max(0,fall-dt);stagger=max(0,stagger-dt);appear=max(0,appear-dt)
   const enabled=visible&&(health>0||fall>0)
   if(root.isEnabled()!==enabled){root.setEnabled(enabled);shadow.setEnabled(enabled)}
   if(!enabled)return
   const age=time+Number(p.id.slice(1))*2
   loc.x+=(p.x-loc.x)*min(1,dt*11);loc.z+=(p.z-loc.z)*min(1,dt*11);loc.y=ground(loc.x,loc.z)
   const strike=p.wind?clamp(1-(p.wind-now)/(boss?1360:910)):0
   if(halo){halo.setEnabled(!!p.fury);halo.rotation.y=time*2.7;halo.scaling.setAll(.85+.07*sin(8*time))}
   const scale=size*(fall?fall/.54:1-appear/.38)
   root.scaling.setAll(scale);root.position.copyFrom(loc)
   shadow.position.set(loc.x,loc.y+.032,loc.z);shadow.scaling.setAll(scale)
   root.position.y+=k===1?1.27+sin(age*3.1)*.168:k===0?max(0,sin(age*3.7))*.168:.024*cos(age*3)
   root.rotation.z=stagger*sin(stagger*29)+fall*2.6
   if(k===0){torso.scaling.y=1+.087*cos(age*7.4)+strike*.24;torso.scaling.x=1-.076*cos(age*7.4)}
   limbs.forEach((limb,index)=>{
     const d=index?1:-1
     if(k===1){limb.rotation.z=d*sin(age*12)*.542;limb.rotation.y=d*(.26+.26*cos(age*12))}
     else{limb.rotation.x=-.37-.221*sin(age*3+d)-2.34*strike;limb.position.y=1.28+.132*sin(age*3+d)+strike*.428}
   })
 }}
}

// A bounded set of reusable meshes for combat. No scene allocations per attack.
export function effects(s:Scene,mat:ShaderMaterial){
 const g=new Geo()
 function build(name:string){
   const mesh=g.make(name,s,mat);mesh.setEnabled(false);return mesh
 }
 circle(g,0xffda66,0,tau,.058,40,true);const target=build('Метка')
 const danger=Array.from({length:9},()=>{
   circle(g,0xff4526,0,tau,.096,48,true);circle(g,0xffb352,0,tau,.018)
   return build('Зона удара')
 })
 function pool(){
   circle(g,0x9eeaff,-1.7,1.7,.109,24)
   circle(g,0xfff4b4,-1.4,1.6,.049,22)
   const slash=build('Взмах')
   circle(g,0xffd66a,0,tau,.052)
   const wave=build('Импульс')
   g.mode=4
   for(let i=0;i<15;i++){
     let a=i*2.4,x=cos(a),z=sin(a),h=.21+sin(i*4.91)*.74
     g.tri([x*.34,h*.34,z*.34],[x*.74-.05,h*.79,z*.71+.04],[x,h,z],0xf74b25,0xffcd46,0xfff8bd)
   }
   const sparks=build('Искры')
   g.rod([0,0,-.65],[0,0,0],.017,.033,0xffe59e,5)
   g.rod([0,0,-.022],[0,0,.225],.092,.003,0xffffff,5)
   const arrow=build('Стрела')
   g.ball(0,0,0,.211,.211,.211,0xb574ff,7,5,0,0xffffff);const bolt=build('Магия')
   for(let i=0;i<11;i++)g.ball(cos(i*2.4)*.524,sin(i*3.76)*.52,sin(i*2.4)*.524,.043,.125,.043,0x6affaa,4,2)
   const heal=build('Исцеление')
   return {slash,wave,sparks,arrow,bolt,heal}
 }
 const packs=Array.from({length:5},pool)
 type Effect=keyof ReturnType<typeof pool>
 const running=new Map<typeof target,{elapsed:number,span:number,draw:(k:number)=>void}>()
 const next={slash:0,wave:0,sparks:0,arrow:0,bolt:0,heal:0}
 function fx(name:Effect,span:number,draw:(obj:typeof target,k:number)=>void,delay=0){
   const item=packs[next[name]++%packs.length][name]
   item.setEnabled(false)
   running.set(item,{elapsed:-delay,span,draw:k=>draw(item,k)})
 }
 function burst(pos:Vector3,delay=0){fx('sparks',.34,(o,k)=>{
   o.position.set(pos.x,pos.y+1+k*.34,pos.z);o.scaling.setAll(.18+1.23*sin(PI*k));o.rotation.y=k
 },delay)}
 function wave(pos:Vector3,r:number,delay=0){fx('wave',.44,(o,k)=>{
   o.position.set(pos.x,pos.y+.13+.354*k,pos.z);o.scaling.set(1+(r-1)*k,1,1+(r-1)*k)
 },delay)}
 return {burst,wave,
  heal(pos:Vector3){fx('heal',.87,(o,k)=>{o.position.set(pos.x,pos.y+.2+2*k,pos.z);o.rotation.y=k*5;o.scaling.setAll(sin(PI*k)*1.32)})},
  swing(src:Vector3,dst:Vector3,wp:number,special:boolean){
    const type=items[wp].kind
    const a=atan2(dst.x-src.x,dst.z-src.z)
    if(type==='bow'||type==='staff'){
     const arrow=type==='bow'
     for(let i=0;i<(special&&arrow?3:1);i++){
       fx(arrow?'arrow':'bolt',.29,(o,k)=>{
         const arc=sin(k*PI)*(i===1?1:i===2?-1:0)
         Vector3.LerpToRef(src,dst,k,o.position)
         o.position.y+=1.24+.32*sin(k*PI);o.position.x+=arc*cos(a);o.position.z-=arc*sin(a)
         o.rotation.y=a;o.rotation.x=-atan2(dst.y-src.y,hypot(dst.x-src.x,dst.z-src.z));o.scaling.setAll(special?1.5:1)
       },.073*i+.085)
     }
     if(special&&!arrow)wave(dst,3.8,.29)
    }else{
     fx('slash',.327,(o,k)=>{
       o.position.set(src.x,src.y+1.17-.34*k,src.z);o.rotation.set(.22*(k-.5),a+1-k*2,.24*cos(PI*k))
       o.scaling.setAll((special?3.5:2.11)*sin(2.94*k+.18))
     })
     if(special)wave(src,4.2,.046)
    }
  },
  update(dt:number,t:number,selected:Vector3|null,targets:MobState[]){
    for(let [o,fx] of running){
      fx.elapsed+=dt
      if(fx.elapsed>=fx.span){o.setEnabled(false);running.delete(o)}
      else if(fx.elapsed>=0){o.setEnabled(true);fx.draw(fx.elapsed/fx.span)}
    }
    target.setEnabled(!!selected)
    if(selected){target.position.set(selected.x,selected.y+.066,selected.z);target.rotation.y=t;target.scaling.setAll(.95+.059*sin(t*4))}
    let i=0
    for(let enemy of targets)if(enemy.wind&&i<danger.length){
      const o=danger[i++];o.setEnabled(true);o.position.set(enemy.ax,ground(enemy.ax,enemy.az)+.084,enemy.az)
      const r=enemy.radius,ax=enemy.ax,az=enemy.az
      // Approximate the hillside under a telegraph so the downhill edge stays visible.
      const dx=atan2(ground(ax+r,az)-ground(ax-r,az),2*r)
      const dz=atan2(ground(ax,az+r)-ground(ax,az-r),2*r)
      o.rotation.set(-dz,0,dx);o.scaling.set(r/cos(dx),1,r/cos(dz))
      o.position.y+=.045+.04*sin(t*16)
    }
    for(;i<danger.length;i++)danger[i].setEnabled(false)
  }
 }
}
