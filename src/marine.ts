import {Geo,tau,PI,sin,cos,vec,tone,type P} from './geo'
import type {TransformNode} from '@babylonjs/core/Meshes/transformNode'
import type {Scene} from '@babylonjs/core/scene'
import type {ShaderMaterial} from '@babylonjs/core/Materials/shaderMaterial'
const night=0x152139,iron=0x334363,brass=0xb36a37,gold=0xffcf78
export function marine(g:Geo,k:number,s:Scene,mat:ShaderMaterial,root:TransformNode,limbs:TransformNode[]){
 const hot=k===15||k===17,pearl=k===14
 const shell=hot?0x90263b:pearl?0x5c309e:0x106579,light=hot?0xff7737:pearl?0xffb3ef:0x64ffec
 function joint(name:string,x:number,y:number,z:number){
   const limb=g.make(name,s,mat)
   limb.position.set(x,y,z);limb.parent=root;limbs.push(limb)
 }
 if(k===12||pearl){
   for(const d of [-1,1]){
     g.mode=12;g.rod([0,0,0],[d*.46,.23,.26],.159,.123,shell)
     g.ball(d*.49,.22,.33,.238,.316,.376,night,9,5,0,shell)
     for(const i of [-1,1]){
       g.rod([d*.49,.24+i*.15,.46],[d*.45,.28+i*.243,.77],.172,.081,brass,6)
       g.rod([d*.45,.28+i*.243,.77],[d*.36,.285+i*.104,.97],.082,0,gold,5)
     }
     g.mode=4;g.ball(.54*d,.49,.42,.074,.081,.082,light,6,3)
     joint('Клешня',.44*d,.486,.25)
   }
   for(const d of [-1,1]){
     g.mode=12
     for(let i=0;i<4;i++){
       const z=i*.25-.47,w=.98-.041*i
       g.rod([.31*d,.58,z],[w*d,.384,z*1.41],.113,.065,shell,5)
       g.rod([w*d,.384,z*1.41],[d*(w+.04),.035,z*1.71],.072,.009,gold,5)
     }
     for(const z of [-.377,-.139,.076])g.rod([.489*d,.64,z],[.794*d,.89,z-.16],.15,.003,brass,5)
     g.rod([.238*d,.61,.41],[.264*d,.937,.55],.069,.043,night)
     g.ball(.264*d,.937,.55,.124,.116,.107,night,8,4)
     g.mode=4;g.ball(.264*d,.951,.637,.04,.063,.029,light,7,4)
   }
   g.mode=12;g.ball(0,.582,0,.745,.403,.66,night,12,6,0,shell)
   g.tube(0,.603,0,.732,.71,.082,gold,12,.87)
   for(let i=0;i<(pearl?9:5);i++){
     const a=i*2.39,h=(pearl?.96:.45)-i*.044,x=.164*sin(a)*Math.sqrt(i),z=.14*cos(a)*Math.sqrt(i)-.09
     g.mode=12;g.tube(x,.79,z,.165,.135,.34,shell,5)
     g.mode=4;g.rod([x,.98,z],[x*1.41,.99+h,z*1.4],.124,.002,light,5)
   }
 }else if(k===13||k===15){
   for(const d of [-1,1]){
     const at=(i:number,j:number):P=>{
       const u=i/9,v=j/6
       return [d*(u*1.63+.04),.21*sin(u*PI)-.12*v+.54*u**4,(1-u)*(.82-v*1.44)-u*.64+.12*sin(PI*u)]
     }
     for(let i=0;i<9;i++){
       for(let j=0;j<6;j++){
         g.mode=j===0||j===5?4:12
         g.quad(at(i,j),at(i+1,j),at(i+1,j+1),at(i,j+1),j===0||j===5?light:j===2||j===3?shell:night,shell)
       }
       if(i%2===0){g.mode=4;g.ball(...at(i,3),.038,.036,.042,gold,5,3)}
     }
     joint('Крыло ската',.167*d,0,0)
   }
   g.mode=12;g.ball(0,0,.094,.344,.268,.819,night,12,7,0,shell)
   for(const d of [-1,1]){
     g.rod([d*.14,.06,.5],[d*.294,.21,1.13],.119,.028,gold,6)
     g.mode=4;g.ball(d*.173,.122,.68,.069,.083,.061,light,6,4)
     for(let i=0;i<10;i++){
       const at=(n:number)=>vec(d*(.14+.068*cos(n*.7)),.11*sin(.63*n)-n*.041,-.536-n*.191)
       g.rod(at(i),at(i+1),.039-i*.003,.036-i*.003,i%2?light:gold,4)
     }
   }
 }else{
   for(const d of [-1,1]){
     g.mode=12
     g.rod([0,0,0],[.19*d,-.57,.108],.199,.21,iron,8)
     g.ball(.075*d,.022,0,.49,.413,.509,night,9,5,0,shell)
     for(let j=0;j<4;j++)g.rod([.23*d,.14,j*.178-.24],[(.63+.08*sin(j))*d,.64-j*.056,j*.257-.34],.145,.001,gold,5)
     g.tube(.216*d,-1.03,.22,.294,.361,.638,shell,8)
     g.tube(.216*d,-.537,.22,.417,.403,.163,brass,8)
     g.rod([.22*d,-1,.12],[.22*d,-.94,1.32],.061,.066,gold)
     g.box(.22*d,-.937,1.134,.913,.51,.51,iron)
     g.mode=4;g.tube(.22*d,-.79,.22,.37,.352,.071,light,8)
     for(const j of [-1,1])g.box(.22*d+j*.29,-.937,1.134,.056,.55,.55,light)
     joint('Молот',.612*d,1.56,0)
   }
   g.mode=12
   for(const d of [-1,1]){
     g.tube(d*.246,.095,0,.19,.201,.915,iron,7)
     g.box(d*.246,.12,.08,.406,.239,.61,night)
     g.tube(.246*d,.452,0,.236,.214,.143,gold,7)
     for(let j=0;j<4;j++){
       g.rod([d*.054,1.497-j*.139,.421-j*.039],[d*(.485-j*.041),1.67-j*.131,.199],.087,.053,j%2?shell:gold,5)
     }
   }
   g.tube(0,.594,0,.39,.584,1.09,night,10,.79,0,iron)
   g.tube(0,1.74,0,.317,.282,.471,iron,8)
   g.tube(0,2.18,0,.337,.36,.076,gold,8)
   for(let i=0;i<10;i++){
     const a=i*tau/10
     g.rod([sin(a)*.265,2.16,cos(a)*.265],[sin(a)*.59,2.42+.356*(i%2),cos(a)*.516],.109,.002,brass,5)
   }
   g.mode=4;g.box(0,1.978,.283,.394,.071,.085,light)
   g.tube(0,1.026,.428,0,.161,.315,light,6)
   g.tube(0,1.34,.428,.161,0,.314,light,6)
   if(hot)for(let i=0;i<32;i++){
     const at=(j:number)=>vec(1.16*sin(j*PI/16),1.74+1.16*cos(j*PI/16),-.61)
     g.rod(at(i),at(i+1),.033,.033,gold,5)
     if(i%2===0)g.rod(at(i),[at(i)[0]*1.35,1.74+1.58*cos(i*PI/16),-.66],.11,.001,light,4)
   }
 }
 g.mode=0
}
export function tideWeapon(g:Geo,trident:boolean,gem:number){
 g.mode=12
 if(trident){
   g.tube(0,-.8,0,.034,.041,1.87,night,8)
   for(let i=0;i<11;i++)g.tube(0,-.756+i*.16,0,.044,.047,.03,i%3?brass:gold,8)
   g.tube(0,-1.011,0,.001,.076,.24,gold,6)
   for(let d=-1;d<=1;d++){
     g.mode=12
     g.rod([0,.824,0],[.226*d,1.09,0],.066,.062,brass,6)
     g.rod([.226*d,1.09,0],[.24*d,1.36,0],.069,.052,gold,5)
     g.rod([.24*d,1.36,0],[.189*d,d?1.646:1.824,0],.109,.001,gold,5)
     g.mode=4;g.rod([.24*d,1.286,.051],[.188*d,d?1.553:1.72,.044],.058,.001,gem,4)
   }
   g.ball(0,1.072,.061,.092,.146,.065,gem,7,4)
 }else{
   const at=(i:number,w:number)=>vec(w*sin(i*tau/32),w*cos(i*tau/32),0)
   for(let i=0;i<32;i++){
     g.mode=12;g.rod(at(i,.312),at(i+1,.312),.035,.035,gold,5)
     if(i%4===0)g.tri(at(i-.5,.32),at(i+3,.49),at(i+2,.28),iron,gold,brass)
     g.mode=4;g.rod(at(i,.277),at(i+1,.277),.014,.014,gem,4)
   }
   g.mode=12;g.rod([0,-.31,0],[0,.31,0],.025,.026,brass,6)
 }
 g.mode=0
}
