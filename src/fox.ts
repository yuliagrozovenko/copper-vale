import {TransformNode} from '@babylonjs/core/Meshes/transformNode'
import type {ShaderMaterial} from '@babylonjs/core/Materials/shaderMaterial'
import type {Scene} from '@babylonjs/core/scene'
import {Geo,sin,cos,abs,clamp} from './geo'
import {rig} from './rig'
import {ground} from './land'

// One draw for the entire companion. Ground the paws separately from the owner.
export function companion(s:Scene,mat:ShaderMaterial,parent:TransformNode,skin:number){
 const g=new Geo(),joints:TransformNode[]=[],fur=skin===2?0xf27a16:0xbfcdf1,tip=0xfff6df,ink=0x291734
 const root=new TransformNode('Спутник',s);root.parent=parent
 function joint(x:number,y:number,z:number){
   const b=new TransformNode('Лисёнок',s)
   b.parent=root;b.position.set(x,y,z);g.joint=joints.length;joints.push(b)
   return b
 }
 joint(0,0,0);g.ball(0,.271,0,.129,.15,.289,fur,10,5,0,tip)
 g.tube(0,.301,.175,.152,.135,.069,0xc11124,10)
 g.mode=12;g.ball(0,.286,.319,.035,.041,.035,0xffbc28);g.mode=0
 const tail=joint(0,.277,-.209)
 g.rod([0,0,0],[0,.146,-.315],.036,.138,fur,9)
 g.rod([0,.146,-.315],[0,.236,-.433],.14,.097,fur,9)
 g.rod([0,.236,-.433],[0,.41,-.557],.102,.003,tip,9)
 const head=joint(0,.455,.196)
 g.ball(0,0,0,.178,.14,.158,fur,10,6)
 g.rod([0,-.039,.081],[0,-.066,.212],.085,.033,tip)
 g.ball(0,-.049,.203,.033,.023,.032,ink)
 for(const d of [-1,1]){
   g.rod([d*.096,.067,0],[d*.167,.275,-.056],.094,.002,fur,5)
   g.tri([d*.067,.085,.081],[d*.163,.099,.063],[d*.157,.243,-.028],0xba4333,ink,ink)
   g.rod([d*.082,-.043,.089],[d*.218,-.044,.009],.066,0,tip)
   g.ball(d*.082,.013,.133,.024,.033,.022,ink,6,4)
   g.mode=4;g.ball(d*.085,.026,.153,.008,.008,.007,tip,5,3);g.mode=0
   g.rod([d*.117,.045,.112],[d*.049,.072,.149],.016,.002,0xb9252b)
 }
 const paws:TransformNode[]=[]
 for(const h of [-1,1])for(const d of [-1,1]){
   paws.push(joint(.073*d,.212,h*.164))
   g.rod([0,0,0],[0,-.178,0],.053,.029,fur,6);g.ball(0,-.183,.011,.036,.03,.046,ink,6,4)
 }
 const fox=g.make('Дух зимы',s,mat);fox.parent=root
 const animate=rig(fox,joints,root)
 return (x:number,z:number,a:number,jump:number,v:number,t:number,hidden:boolean)=>{
   if(root.isEnabled()===hidden)root.setEnabled(!hidden)
   if(hidden)return
   const speed=clamp(v/3),step=sin(t*16),px=-.791,pz=-.482-speed*.22
   const y=ground(x+px*cos(a)+pz*sin(a),z+pz*cos(a)-px*sin(a))
   root.position.set(px,y-parent.position.y+.012+.05*speed*abs(step)+jump*.52,pz)
   tail.rotation.set(.19*cos(t*3)-.19*speed,.349*sin(t*3.4),0)
   head.rotation.set(.09*cos(t*2),.34*sin(t*1.63)*(1-speed),.059*sin(t*2.7))
   for(let i=0;i<4;i++)paws[i].rotation.x=(i===0||i===3?1:-1)*step*.73*speed
   animate()
 }
}
