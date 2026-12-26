import {Geo,tau,PI,sin,cos,vec,tone,type P} from './geo'
import type {Scene} from '@babylonjs/core/scene'
import type {ShaderMaterial} from '@babylonjs/core/Materials/shaderMaterial'
import type {TransformNode} from '@babylonjs/core/Meshes/transformNode'

const sides=[-1,1],jade=0x187769,jewel=0x78ffca,leaf=0xb8e552,bark=0x522722,bronze=0xad5829
const silver=0xd4f4ed,night=0x152634,gold=0xffc15d,ivory=0xffefb4
// Fold each leaf along its spine. Small facets catch the moving light.
function blade(g:Geo,a:P,b:P,w:number,base:number,c:number){
 const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1
 const at=(u:number,d:number,h=0)=>vec(a[0]+u*dx+d*w*dy/l,a[1]+u*dy-d*w*dx/l,a[2]+u*(b[2]-a[2])+h*w)
 const spine=at(.49,0,.61)
 for(const d of sides){
   const f=at(.31,d*.88),j=at(.61,d)
   g.tri(a,f,spine,base,base,c);g.tri(f,j,spine,base,c,c);g.tri(j,b,spine,c,ivory,c)
 }
 g.tri(at(0,-.093,.47),at(0,.093,.47),at(.91,0,.24),gold,ivory,ivory)
}
export function laurels(g:Geo,c:number){
 g.mode=12
 for(const d of sides){
   const pt=(x:number,y:number,z:number)=>vec(d*x,y,z)
   for(let j=0;j<6;j++){
     const a=j*.24,b=(j+1)*.24
     const at=(v:number)=>pt(.137*sin(v),.169+.036*v+.035*sin(3*v),.135*cos(v))
     g.rod(at(a),at(b),.009,.008,gold,6,false)
     blade(g,at(a),pt(.14*sin(a)+.045,.22+.116*sin(a),.136*cos(a)-.059),.017,bronze,j%2?gold:jade)
   }
   for(let j=0;j<3;j++){
     const a=pt(.127,.146+j*.018,.034)
     blade(g,a,pt(.178+.019*j,.215+j*.062,-.121),.025,jade,j?gold:silver)
   }
 }
 blade(g,[0,.184,.146],[0,.313,.117],.024,jade,gold)
 g.mode=4;g.ball(0,.204,.155,.012,.02,.008,c,9,5);g.mode=0
}
export function mantle(g:Geo,d:number,c:number){
 g.mode=12
 const pt=(x:number,y:number,z:number)=>vec(d*x,y,z)
 for(let i=0;i<4;i++){
   const h=-.135+.056*i,r=.139+.01*i
   g.tube(d*.055,h,0,r,r-.013,.066,i%2?night:jade,12,1,0,jade,false)
   g.band(d*.055,h,0,r+.004,r+.001,.011,gold,12)
 }
 g.ball(d*.057,.091,0,.17,.078,.164,jade,12,5,0,gold,true)
 for(let j=0;j<6;j++){
   blade(g,pt(.043,.061-j*.023,.161),pt(.257+.053*cos(j),.277-.085*j,-.116),.053,night,j%2?gold:jade)
   blade(g,pt(.01,.024-j*.017,-.167),pt(.263,.302-j*.087,-.149),.049,jade,j%2?gold:silver)
 }
 for(let i=0;i<8;i++){
   const a=tau*i/8
   blade(g,pt(.089,.025,.173),pt(.089+.087*cos(a),.025+.101*sin(a),.173),.016,bronze,gold)
 }
 g.mode=4;g.ball(...pt(.089,.025,.182),.025,.036,.027,c,8,4);g.mode=0
}
export function mistWeapon(g:Geo,flute:boolean,c:number){
 g.mode=12
 if(flute){
   g.tube(0,-.237,0,.037,.039,1.095,night,12,1,0,jade)
   for(const y of [-.227,-.157,.126,.326,.528,.718,.827])g.band(0,y,0,.044,.044,.022,gold,10)
   for(let j=0;j<7;j++){
     const y=.171+j*.078
     g.ball(0,y,.034,.016,.028,.009,bronze,7,3)
     g.ball(0,y,.039,.012,.018,.009,night,7,3)
   }
   g.tube(0,.83,0,.043,.082,.135,gold,10,1,0,ivory)
   for(const d of sides)for(let i=0;i<3;i++)blade(g,[0,.66+i*.064,0],[d*(.184-.034*i),.982+.067*i,.02],.038,jade,i?c:gold)
   g.mode=4;g.ball(0,1.041,0,.046,.078,.046,c,9,5)
 }else{
   g.tube(0,-.231,0,.031,.026,.419,night,8)
   for(let j=-4;j<=3;j++)g.band(0,j*.048,0,.033,.034,.013,bronze,8)
   const profile=[[.166,0,.049],[.368,-.042,.059],[.52,-.126,.074],[.732,-.163,.126],[.904,-.094,.12],[1.089,.052,.002]]
   for(const d of sides){
     const at=(j:number,u:number)=>vec(profile[j][1]+u*profile[j][2],profile[j][0],d*.037*(1-Math.abs(u)))
     for(let j=1;j<profile.length;j++){
       for(const edge of [-1,1]){
         g.quad(at(j-1,edge),at(j,edge),at(j,0),at(j-1,0),edge<0?silver:jade,edge<0?0x5587aa:night)
         g.rod(at(j-1,edge),at(j,edge),.008,.008,edge>0?gold:ivory,5,false)
       }
       g.mode=4;g.rod(at(j-1,0),at(j,0),.006,.004,c,4,false);g.mode=12
     }
     blade(g,[0,.129,.034],[d*.231,.312,.032],.056,bronze,gold)
     blade(g,[0,.181,.036],[d*.098,.377,.032],.027,jade,gold)
   }
   g.ball(0,-.237,0,.053,.08,.056,gold,8,5)
   g.mode=4;g.ball(0,.214,.062,.032,.055,.025,c,8,4)
 }
 g.mode=0
}
export function fireflies(g:Geo){
 g.mode=4
 for(let j=0;j<10;j++){
   const a=j*2.39,y=.074+j*.105,x=.2*cos(a),z=.19*sin(a)
   blade(g,[x,y,z],[x+.076*cos(a+.8),y+.128,z+.117*sin(a+.8)],.026,jade,jewel)
   g.ball(x,y,z,.017,.024,.017,ivory,5,3)
 }
}
export function woodCreature(g:Geo,k:number,s:Scene,mat:ShaderMaterial,root:TransformNode,parts:TransformNode[]){
 function limb(name:string,x:number,y:number,z:number){
   const m=g.make(name,s,mat)
   m.parent=root;m.position.set(x,y,z);parts.push(m);g.mode=0
 }
 const bear=k===140
 if(k===143){
   for(const d of sides){
     const pt=(x:number,y:number,z:number)=>vec(d*x,y,z)
     g.mode=0
     g.rod([0,0,0],pt(.376,-.507,.112),.258,.195,bark,9)
     g.rod(pt(.376,-.507,.112),pt(.309,-1.318,.432),.209,.271,bronze,10)
     for(let j=0;j<5;j++){
       const x=.308+(j-2)*.094
       g.rod(pt(x,-1.25,.416),pt(x*1.14,-1.641,.602+.062*sin(j)),.087,.057,bark,6,false)
       g.rod(pt(x*1.14,-1.641,.602+.062*sin(j)),pt(x-.074,-1.793,.776),.061,.003,ivory,6)
       blade(g,pt(.19,-.17,.155),pt(.6+.22*sin(j),.55-j*.237,.15),.14,jade,leaf)
     }
     g.mode=12;g.band(.315*d,-1.262,.406,.267,.285,.109,gold,10)
     limb('Когти корней',d*.68,2.035,0)
   }
   for(const d of sides){
     const pt=(x:number,y:number,z:number)=>vec(d*x,y,z)
     const antler=[pt(.189,.16,0),pt(.509,.43,-.109),pt(.916,.567,-.12),pt(1.038,.947,-.13),pt(1.15,1.129,-.17)]
     for(let j=1;j<antler.length;j++){
       const a=antler[j]
       g.rod(antler[j-1],a,.165-.032*j,.157-.037*j,bronze,8,false)
       g.rod(a,[a[0]-.119*d,a[1]+.386,a[2]],.071,.001,gold,6)
       for(let i=0;i<4;i++)blade(g,a,pt(Math.abs(a[0])+.235*cos(i),a[1]+.28+.182*sin(i),-.23),.098,i%2?jade:0x284932,leaf)
     }
     for(let j=0;j<4;j++)blade(g,pt(.239,.24-j*.053,.169),pt(.416+.176*j,.137-.148*j,.085),.094,bark,bronze)
     blade(g,pt(.023,.017,.401),pt(.448,.36,.158),.068,bark,gold)
     g.mode=4;g.ball(d*.136,-.022,.328,.085,.037,.058,jewel,8,4);g.mode=0
   }
   g.ball(0,.04,0,.389,.464,.346,bark,12,9,.14,bronze)
   for(let j=-4;j<=4;j++)g.rod([j*.065,-.076,.276],[j*.041,-.696+.064*Math.abs(j),.395],.069,.012,j%2?bark:bronze,6,false)
   blade(g,[0,-.19,.384],[0,.679,.231],.104,jade,leaf)
   limb('Лик Тёрна',0,2.445,.164)
   for(let j=0;j<12;j++){
     const a=tau*j/12,pt=(r:number,h:number,t=0)=>vec(r*cos(a+t),h,r*sin(a+t))
     g.rod(pt(1.08,0),pt(.559,.71),.199,.181,bark,7)
     g.rod(pt(.559,.71),pt(.361,1.364,.603),.192,.166,j%2?bark:bronze,7,false)
     g.rod(pt(.361,1.364,.603),pt(.675,2.15),.145,.112,bronze,7,false)
     g.rod(pt(1.08,.14),pt(1.72,.003,.34),.191,.012,jade,6)
     blade(g,pt(.327,1.754),pt(1.14,2.33+.31*sin(j)),.201,jade,leaf)
   }
   g.tube(0,.219,0,.47,.51,1.78,bark,12)
   for(let j=0;j<16;j++){
     const a=tau*j/16
     blade(g,[.177*cos(a),1.68+.21*sin(a),.722],[.543*cos(a),1.68+.53*sin(a),.624],.07,bronze,gold)
   }
   g.mode=4;g.ball(0,1.68,.64,.221,.247,.165,jewel,12,8)
 }else if(bear||k===142){
   const fur=bear?0x8b4524:0x70849a,shade=bear?0x3f2021:0x293d54
   for(const f of [-1,1])for(const d of sides){
     g.rod([0,0,0],[0,-.41,-.119*f],bear?.22:.16,.101,fur,8)
     g.rod([0,-.41,-.119*f],[0,-.812,.013],.123,.082,shade,7)
     g.ball(0,-.793,.085,.128,.108,.226,shade,9,4)
     for(let i=-1;i<=1;i++)g.rod([i*.077,-.767,.225],[i*.071,-.859,.337],.044,.004,ivory,5)
     limb('Лапа',d*.252,.878,f*.48)
   }
   g.ball(0,.22,.266,bear?.433:.321,bear?.396:.31,.41,shade,12,7,.065,fur)
   g.ball(0,.124,.571,.214,.167,bear?.228:.326,silver,10,6)
   g.ball(0,.201,bear?.765:.841,.139,.077,.102,night,9,5)
   for(const d of sides){
     if(bear)g.ball(.307*d,.523,.175,.131,.148,.11,shade,8,5)
     else g.rod([.188*d,.394,.174],[.282*d,.824,.074],.163,.005,shade,7)
     g.mode=4;g.ball(d*.167,.297,.561,.039,.046,.059,bear?gold:jewel,8,5);g.mode=0
     g.rod([.103*d,.09,.672],[.12*d,-.061,.721],.037,.001,ivory,6)
     for(let j=0;j<6;j++)blade(g,[d*.162,.209-j*.041,.341],[d*(.36+.128*sin(j)),.293-.106*j,.211],.095,shade,fur)
   }
   limb('Морда',0,1.09,.628)
   g.ball(0,.975,0,bear?.544:.378,bear?.566:.402,.898,shade,12,8,.092,fur,false,true)
   g.rod([0,.956,-.586],[0,.655,-1.356],.139,.038,fur,9)
   for(let j=0;j<9;j++){
     const a=j*.435
     g.mode=bear?12:0
     g.rod([.26*cos(a),1.224,.106+.448*sin(a)],[.44*cos(a),1.53+.312*sin(2.48*j),.103+.55*sin(a)],.133,.008,bear?gold:silver,6)
   }
 }else{
   for(const d of sides){
     if(k===139){
       for(let i=0;i<10;i++){
         const a=-1.24+.238*i,h=.679+.44*sin(1.8*a+.8)
         const u=vec(d*(.42+h*cos(a)),h*sin(a),-.195)
         blade(g,[0,0,0],u,.173,i%2?jade:0x473b99,i%3?0x71eaff:0xff9aec)
         g.mode=4;g.ball(...u,.054,.064,.043,jewel,6,3);g.mode=0
       }
     }else if(k===138){
       for(let j=-1;j<2;j++){
         g.rod([0,0,j*.185],[.344*d,.18,j*.31],.058,.039,night,5)
         g.rod([.344*d,.18,j*.31],[.46*d,-.271,j*.414],.047,.012,bronze,5)
       }
     }else for(let j=0;j<5;j++)blade(g,[0,-.65,0],[.514*d*cos(j),.84+.16*sin(j),.37*sin(j)],.099,jade,0x71c8ff)
     limb('Лепесток',d*.117,k===138?.296:0,0)
   }
   if(k===138){
     g.ball(0,.357,0,.423,.361,.606,jade,12,7,0,leaf)
     g.ball(0,.367,.424,.267,.242,.339,night,10,6)
     for(const d of sides)g.rod([d*.16,.389,.579],[d*.252,.718,.812],.081,.002,gold)
   }else if(k===139)g.ball(0,0,0,.114,.166,.516,night,9,6)
   else {g.mode=4;g.ball(0,0,0,.243,.383,.243,0x37a0ff,12,7,.121,jewel)}
   g.mode=4
   for(const d of sides)g.ball(d*.132,k===138?.464:.041,k===138?.672:.19,.04,.05,.043,ivory,6,4)
 }
 g.mode=0
}
