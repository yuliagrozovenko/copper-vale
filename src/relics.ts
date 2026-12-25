import type {Scene} from '@babylonjs/core/scene'
import type {ShaderMaterial} from '@babylonjs/core/Materials/shaderMaterial'
import {Geo,cos,sin,PI} from './geo'
import {crystals,ground} from './land'
export function placeCrystals(s:Scene,mat:ShaderMaterial){
 const relics=crystals.map(([xx,zz])=>{
   const g=new Geo()
   g.tube(0,.01,0,.49,.43,.14,0x535575,8);g.tube(0,.14,0,.45,.43,.055,0xffc15b,8)
   g.tube(0,.195,0,.36,.33,.079,0x333354,8)
   for(let i=0;i<4;i++){let a=i*PI/2;g.tube(.38*cos(a),.16,.38*sin(a),.066,0,.28,0xffd98a,5)}
   const base=g.make('Алтарь',s,mat);base.position.set(xx,ground(xx,zz)-.025,zz)
   g.mode=4
   g.tube(0,-.52,0,0,.236,.65,0x6412ca,6,1,0,0xbd6afb)
   g.tube(0,.13,0,.236,0,.41,0x9e52ff,6,1,0,0xffebfe)
   g.mode=5
   for(let i=0;i<6;i++)g.rod([0,-.52,0],[.236*cos(i*PI/3),.13,.236*sin(i*PI/3)],.012,.013,0xf5c1ff,3)
   for(let i=1;i<=8;i++)g.ball(.42*cos(i*5),i*.22-.82,.4*sin(i*5),.022,.052,.022,0xffd7ff,4,2)
   let gem=g.make('Аметист',s,mat);gem.parent=base
   return {gem,xx,zz,found:false}
 })
 return relics
}
