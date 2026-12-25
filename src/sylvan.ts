import type {Scene} from '@babylonjs/core/scene'
import type {ShaderMaterial} from '@babylonjs/core/Materials/shaderMaterial'
import type {TransformNode} from '@babylonjs/core/Meshes/transformNode'
import {Geo,sin,cos,tau,vec,tone,type P} from './geo'

const gold=0xeaa53d,ivory=0xffefb8,bark=0x5d332c,shade=0x132339,leaf=0x137453,mint=0x54ffce,amber=0xffb52c
function branch(g:Geo,points:P[],width:number,c:number){
 for(let i=1;i<points.length;i++){
   const r=width/(points.length-1)
   g.rod(points[i-1],points[i],r*(points.length-i),r*(points.length-i-1),c,6)
 }
}
export function groveWeapon(g:Geo,hammer:boolean,gem:number){
 g.mode=12
 g.tube(0,-.213,0,.033,.026,.419,shade,9)
 for(let i=0;i<8;i++)g.tube(0,i*.05-.21,0,.034,.034,.012,i%2?leaf:gold,8)
 if(hammer){
   g.tube(0,.154,0,.032,.048,.719,gold,9)
   for(let j=0;j<4;j++)g.tube(0,.19+j*.153,0,.044,.049,.112,leaf,9)
   for(const d of [-1,1]){
     const p=(x:number,y=0,z=0)=>vec(x*d,.878+y,z)
     for(const [x,r,w,c] of [[.016,.158,.185,leaf],[.17,.145,.05,gold],[.214,.172,.074,shade],[.274,.189,.044,ivory],[.313,.156,.016,gem]]){
       g.rod(p(x),p(x+w),r,r*1.03,c,8)
     }
     for(const f of [-1,1]){
       g.rod(p(0,-.169,f*.083),p(.198,.064,f*.149),.027,.012,gold)
       g.rod(p(0,.16,f*.102),p(.166,-.077,f*.145),.024,.009,ivory)
     }
     g.ball(0,.879,.153*d,.115,.143,.032,gold,8,4)
     g.mode=4;g.ball(0,.879,.172*d,.078,.115,.042,gem,6,4);g.mode=12
   }
   g.tube(0,1.034,0,.076,0,.123,ivory,8)
 }else{
   // Gilded lyre with graduated strings and a pearl on each tuning peg.
   for(const d of [-1,1]){
     const p=(a:number,h=0)=>vec(d*(.257*sin(a*3.43)+a*.101),.025+.772*a,h)
     for(let i=0;i<16;i++){
       const a=i/16,b=(i+1)/16
       g.rod(p(a),p(b),.045,.044,i%5?gold:ivory,7)
       g.rod(p(a,.043),p(b,.043),.011,.011,leaf,5)
       if(i>7&&i%2===0)branch(g,[p(a),[d*.34,.817-.037*(14-i),0],[d*.366,.94-.05*(14-i),-.013]],.047,i%4?ivory:gold)
     }
   }
   g.rod([-.255,.63,0],[.255,.63,0],.024,.024,gold)
   for(let i=-4;i<=4;i++){
     const x=.048*i
     g.mode=4;g.rod([x,.024+.007*i*i,0],[x,.63,0],.005,.004,i%2?gem:ivory,4)
     g.mode=12;g.ball(x,.651,0,.019,.027,.019,ivory,6,3)
   }
   g.mode=4;g.ball(0,.813,0,.077,.101,.072,gem,8,5)
 }
 g.mode=0
}
function mothWing(g:Geo,d:number){
 for(const f of [1,-1]){
   const pt=(i:number,r:number)=>{
     const a=i/18*Math.PI
     return vec(d*(.08+r*(.9+.38*f)*sin(a)),r*f*(.344-.354*cos(a)+.21*sin(a*2.35)),r*(.15*cos(a)-.33*sin(a)))
   }
   for(let i=0;i<18;i++){
     g.mode=12
     g.tri([0,0,0],pt(i,1),pt(i+1,1),0x241d51,i%4?0x2ad5c6:0x7057ca,0x35336d)
     g.quad(pt(i,.82),pt(i+1,.82),pt(i+1,1),pt(i,1),shade,0x50408b)
     g.rod(pt(i,1),pt(i+1,1),.012,.013,gold,4)
     if(i%2)g.rod([0,0,0],pt(i,1),.015,.004,0xbadec9,4)
     if(i%3===2){g.mode=4;g.ball(...pt(i,.91),.026,.041,.028,ivory,6,3)}
   }
   g.mode=12;g.ball(...pt(10,.62),.135,.119,.052,shade,10,5)
   g.mode=4;g.ball(...pt(10,.62),.093,.079,.062,f>0?amber:mint,9,4)
 }
}
export function sylvan(g:Geo,k:number,s:Scene,mat:ShaderMaterial,root:TransformNode,limbs:TransformNode[]){
 const oak=k===41,beetle=k===38,twig=k===36,spirit=k===39
 const w=oak?.87:beetle?.297:twig?.283:.387,h=oak?2.36:beetle?.73:twig?.68:1.55
 for(const d of [-1,1]){
   g.mode=12
   if(k===37)mothWing(g,d)
   else if(beetle){
     branch(g,[[0,0,0],[.283*d,.151,.434],[.183*d,.37,.784],[.034*d,.54,.906]],.17,gold)
     g.rod([d*.234,.311,.661],[d*.056,.39,.62],.069,0,ivory)
   }else{
     const r=oak?.32:twig?.083:.134,pt=(x:number,y:number,z:number)=>vec(r*x*d,r*y,r*z)
     g.ball(0,0,0,r*1.43,r*1.1,r*1.57,leaf,10,6,0,gold)
     for(let i=0;i<(oak?7:3);i++){
       const u=i*.52-1.42
       branch(g,[pt(.23,0,u*.68),pt(1,.83,u),pt(1.46+.47*cos(i*4),1.91+.45*sin(i*3.76),u*1.5)],r*.57,i%2?gold:leaf)
     }
     g.rod(pt(0,0,0),pt(.89,-2,0),r,r*.68,oak||twig?bark:shade,8)
     g.rod(pt(.89,-2,0),pt(1.06,-3.56,1.73),r*1.01,r*.74,spirit?0x464099:leaf,9)
     for(let j=0;j<3;j++)g.rod(pt(.92,-2.14-.54*j,.16+.55*j),pt(.94,-2.27-.54*j,.29+.55*j),r*1.1,r*1.14,gold,9)
     if(k===40){
       if(d<0){
         g.rod(pt(.84,-3.56,1.89),pt(.84,-3.56,3),.38,.33,gold,8)
         g.rod(pt(.84,-3.56,3),pt(.84,-3.56,3.8),.32,.19,leaf,8)
         g.mode=4;g.ball(...pt(.84,-3.56,3.8),.11,.204,.077,mint,8,4)
       }else{
         g.rod(pt(1,-5,1.17),pt(1,-2,2.48),.04,.044,gold)
         g.rod(pt(-.48,-2.5,2.24),pt(2.48,-2.5,2.24),.036,.036,gold)
         g.rod(pt(1,-2.5,2.24),pt(1,6.45,6.75),.101,0,ivory,4)
       }
     }else for(let j=-1;j<=1;j++){
       branch(g,[pt(1+j*.53,-3.34,1.54),pt(1+j*.71,-4.24,2.71),pt(.24+j*.67,-4.44,3.08)],r*.34,ivory)
     }
   }
   const part=g.make(k===37?'Крыло':'Замах',s,mat)
   part.parent=root;part.position.set(d*(k===37?.041:w),k===37?1.26:h,beetle?.714:0);limbs.push(part)
 }
 g.mode=12
 if(k===37){
   g.ball(0,1.13,0,.166,.491,.16,shade,9,6,0,gold)
   for(const d of [-1,1])branch(g,[[0,1.441,0],[d*.109,1.676,0],[d*.392,1.778,.19]],.029,ivory)
   g.mode=4;g.ball(0,1.47,.118,.139,.129,.135,amber,9,6)
 }else if(beetle){
   g.ball(0,.733,-.22,.71,.543,.937,shade,12,7)
   for(const d of [-1,1]){
     g.ball(.346*d,.911,-.291,.348,.467,.848,leaf,12,7,0,0x51e9a1)
     for(let i=0;i<3;i++){
       const z=.42-i*.614
       g.mode=12;branch(g,[[.37*d,.63,z],[.911*d,.71,z],[1.176*d,.33,z*1.26],[1.27*d,0,z*1.37]],.139,gold)
       g.mode=4;g.ball(.425*d,1.324,-.75+.39*i,.066,.059,.084,mint,7,4)
     }
     g.ball(.211*d,.74,.895,.114,.057,.063,amber,9,4)
   }
   g.mode=12;g.ball(0,.656,.523,.507,.439,.441,shade,10,6,0,leaf)
   branch(g,[[0,.781,.827],[0,1.17,1.131],[0,1.81,1.054]],.166,gold)
 }else{
   const unit=oak?1.36:twig?.53:.91
   const pt=(x:number,y:number,z:number)=>vec(unit*x,h+unit*y,unit*z)
   if(oak||twig||spirit)for(let i=0;i<12;i++){
     const a=tau*i/12,b=i%2?.79:1.16
     branch(g,[pt(.187*cos(a),-.19,.187*sin(a)),pt(.316*cos(a+.8),-.94,.316*sin(a+.8)),[unit*.55*cos(a),.16,unit*.55*sin(a)],[unit*b*cos(a),.01,unit*b*sin(a)]],unit*.19,spirit?0x5384ac:i%2?bark:leaf)
   }
   if(k===40)for(const d of [-1,1]){
     g.tube(d*.18,0,0,.166,.124,1.25,shade,8)
     g.tube(d*.18,.12,0,.122,.157,.56,leaf,8)
     g.tube(d*.18,.676,0,.166,.174,.059,gold,8)
   }
   g.tube(0,h-.876*unit,0,.281*unit,.489*unit,unit*.93,spirit?0x3f3c81:shade,12,.77,0,leaf)
   g.ball(...pt(0,.285,0),unit*.265,unit*.354,unit*.259,shade,12,8,0,spirit?0x6697bd:leaf)
   for(const d of [-1,1]){
     const a=(x:number,y:number,z:number)=>pt(d*x,y,z)
     g.mode=12
     for(let j=0;j<5;j++){
       const y=-j*.125
       branch(g,[a(.411-j*.031,y,.166),a(.238,y-.079,.34),a(0,y-.201,.363)],.065*unit,j%2?leaf:gold)
     }
     g.rod(a(0,.156,.263),a(.313,.45,.136),.053*unit,.022*unit,gold)
     g.rod(a(.269,.299,.061),a(.127,-.038,.314),.074*unit,.009*unit,ivory)
     if(oak||twig){
       const horn=[a(.121,.426,0),a(.437,.709,-.09),a(.89,.79,-.216),a(1.203,1.109,-.21),a(1.31,1.57,-.09)]
       branch(g,horn,.115*unit,gold)
       for(let i=1;i<4;i++){
         const [x,y,z]=horn[i]
         branch(g,[horn[i],[x-.03*unit*d,y+unit*.293,z],[x-unit*.171*d,y+unit*.52,z+.13]],.074*unit,ivory)
         branch(g,[horn[i],[x+.26*unit*d,y+.14,z-.27],[x+.34*unit*d,y+.48,z-.42]],.065*unit,leaf)
         if(oak){g.mode=4;g.ball(x,y-.11,z,.059,.119,.059,mint,6,4);g.mode=12}
       }
     }else for(let i=0;i<5;i++){
       const u=i*.065
       g.rod(a(.174,.463,u-.14),a(.412+.166*sin(i),.824-i*.084,u-.2),.08,.003,spirit?mint:gold)
     }
     g.mode=4;g.tri(a(.026,.213,.274),a(.197,.307,.223),a(.114,.178,.265),twig?amber:mint)
   }
   g.ball(...pt(0,-.313,.364),.112*unit,.181*unit,.058*unit,twig?amber:mint,6,4)
   g.ball(...pt(0,.487,.22),.05*unit,.116*unit,.052*unit,amber,6,4)
   if(spirit)for(let i=0;i<12;i++){
     const a=i*tau/12
     g.rod(pt(.49*cos(a),.327+.49*sin(a),-.34),pt(.49*cos(a+.456),.327+.49*sin(a+.456),-.34),.023,.01,tone(mint,.8))
   }
 }
 g.mode=0
}
