import {Geo,tau,PI,sin,cos,vec,tone,blend,type P} from './geo'
import type {Scene} from '@babylonjs/core/scene'
import type {ShaderMaterial} from '@babylonjs/core/Materials/shaderMaterial'
import type {TransformNode} from '@babylonjs/core/Meshes/transformNode'

const red=0xb5241c,coral=0xff4b19,gold=0xe6a751,cream=0xffe6af,ice=0x5fffe2,
 pearl=0xfff1de,ink=0x1a1524,bronze=0x8e482b,steel=0x254652,teal=0x0b9287,sides=[-1,1]

// A curved rachis with two differently shaded vanes. The point trails
// behind the shaft, so adjacent primaries overlap when the wing lifts.
function feather(g:Geo,a:P,b:P,w:number,base:number,end:number,flare=false){
 const mid=(t:number):P=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t+w*sin(PI*t),a[2]+(b[2]-a[2])*t]
 const pt=(t:number,d:number)=>{
   const [x,y,z]=mid(t),k=w*d*sin(t*PI)
   return vec(x+.23*k,y+.47*k,z+k-w*.47*Math.abs(d))
 }
 for(let j=0;j<4;j++)for(const d of sides){
   const u=j/4,v=u+.25
   const c=blend(base,end,u),f=blend(base,end,v)
   g.quad(mid(u),mid(v),pt(v,d),pt(u,d),d<0?c:tone(c,.85),d>0?f:tone(f,.7))
 }
 if(flare){
   const mode=g.mode;g.mode=4
   g.rod(mid(.51),mid(.82),w*.081,w*.044,cream,4)
   g.rod(mid(.82),b,w*.052,.001,end,4);g.mode=mode
 }
}
export function phoenixWeapon(g:Geo,blade:boolean,c:number){
 g.mode=12
 g.tube(0,-.69,0,.026,.024,1.43,ink,10)
 for(let j=0;j<14;j++)g.tube(0,-.612+.099*j,0,.03,.031,.013,j%3?bronze:gold,8)
 g.tube(0,-.82,0,.002,.048,.193,gold,7)
 if(blade){
   const at=(u:number,k:number,d:number):P=>{
     const radius=.066*(1-u)+.069*sin(u*PI)
     return [d*.032*(1-u),.48+u*1.07,.33*u**3+.044*sin(u*PI)+k*radius]
   }
   for(let j=0;j<15;j++){
     const a=j/15,b=a+1/15
     for(const d of sides){
       g.quad(at(a,-1,0),at(b,-1,0),at(b,0,d),at(a,0,d),steel,ink)
       g.quad(at(a,0,d),at(b,0,d),at(b,.74,d*.57),at(a,.74,d*.57),gold,steel)
       g.quad(at(a,.74,d*.57),at(b,.74,d*.57),at(b,1,0),at(a,1,0),cream,pearl)
     }
     g.mode=4;g.rod(at(a,1,0),at(b,1,0),.009,.008,c,4);g.mode=12
   }
   for(const d of sides)for(let i=0;i<5;i++){
     feather(g,[0,.423,0],[.045*d,.584+.065*i,d*(.29-.042*i)],.051,red,gold,i===1)
   }
   g.ball(0,.482,0,.064,.067,.067,c,8,4)
 }else{
   for(let j=0;j<8;j++){
     const a=j*PI/4
     const edge=(k:number,r:number,y:number)=>vec(r*cos(k),y,r*sin(k))
     const p=edge(a,.26,.84)
     g.rod([0,.409,0],p,.018,.009,gold,5)
     g.rod(p,edge(a,.184,1.231),.011,.019,gold,5)
     g.rod(edge(a,.184,1.231),[0,1.454,0],.017,.006,cream)
     g.rod(p,edge(a+PI/4,.26,.84),.014,.014,gold)
     g.rod(p,edge(a,.284,.661),.005,.014,red)
     g.mode=4;g.ball(...edge(a,.284,.655),.022,.052,.022,c,6,3)
     g.mode=12
   }
   g.tube(0,1.22,0,.304,.053,.166,teal,8,1,0,gold)
   g.mode=4;g.ball(0,1,0,.142,.21,.142,c,12,6,0,pearl)
   g.ball(0,1.47,0,.046,.069,.046,gold,8,4)
 }
 g.mode=0
}
export function phoenixArmor(g:Geo,d:number){
 g.mode=12
 for(let j=0;j<4;j++){
   const h=-.203+j*.065,w=.117+j*.019
   g.tube(.026*d,h,0,w,w-.019,.084,j%2?0x891816:0x492027,12,1,0,red)
   g.tube(.026*d,h,0,w+.006,w,.014,gold,12)
   for(let i=0;i<4;i++)g.ball(d*(.018+w*cos(i*.43)),h+.027,w*sin(i*.43),.006,.006,.006,gold,5,3)
 }
 g.ball(.024*d,.032,0,.143,.097,.149,bronze,14,7,0,gold)
 for(let k=0;k<8;k++){
   const t=k/7
   feather(g,[.041*d,.004,.119-.212*t],[d*(.133+.114*t),.117+.125*t,.115-.368*t],.061,red,gold,k===3)
 }
 g.mode=0
}
export function emberCrown(g:Geo){
 g.mode=12
 for(const d of sides){
   for(let j=0;j<6;j++){
     const u=j/5
     feather(g,[.056*d,.216,.121-.065*u],[(.096+.082*u)*d,.344+.051*sin(u*PI),.076-.237*u],.036,red,gold,j===1)
   }
   g.rod([0,.191,.144],[.112*d,.246,.089],.007,.014,gold,7)
 }
 g.ball(0,.215,.149,.019,.029,.009,red,8,5);g.mode=0
}
export function emberBeast(g:Geo,k:number,s:Scene,mat:ShaderMaterial,root:TransformNode,limbs:TransformNode[]){
 function limb(name:string,x:number,y:number,z:number){
   const m=g.make(name,s,mat)
   m.parent=root;m.position.set(x,y,z);limbs.push(m)
 }
 if(k===73||k===77){
   const fire=k===77,plume=fire?red:steel,tip=fire?gold:pearl
   for(const d of sides){
     g.mode=0
     for(let j=0;j<3;j++){
       for(let i=0;i<16-j*3;i++){
         const t=i/(15-j*3),u=1-.21*j
         const a=vec(d*(.053+1.23*t),.25+.64*t+.042*j,.21-.66*t)
         const b=vec(d*(.26+2.69*t)*u,.027+1.48*t-.819*sin(PI*t)+.196*j,-1.62+.861*t+.322*j)
         feather(g,a,b,.194-.032*j,tone(plume,.54+.39*t+.22*j),fire?(i%2?coral:tip):j?pearl:ink,fire&&i%3===0)
       }
     }
     g.rod([0,.036,.16],[1.22*d,.91,-.365],.186,.099,plume,8)
     g.rod([1.22*d,.91,-.365],[2.65*d,1.44,-.64],.131,.004,tip,8)
     limb('Маховые перья',d*.31,1.72,.012)
   }
   for(let j=-6;j<=6;j++){
     const u=j/6
     feather(g,[u*.259,.113,0],[1.424*u,-1.04+.9*u*u,-2.36+.84*u*u],.213,plume,j%2?tip:fire?coral:steel,fire&&j%2===0)
   }
   limb('Шлейф',0,1.46,-.472)
   g.ball(0,1.58,0,.538,.529,.918,plume,16,8,0,tip)
   for(let i=0;i<8;i++){
     const t=i/8,y=1.69+t*.94,z=.471+.54*t+.13*sin(t*PI),w=.32-.165*t
     g.ball(0,y,z,w,.24,w,plume,9,5,0,tip)
     if(fire)feather(g,[0,y,z-.16],[0,y+.34,z-.63],.117,coral,gold,true)
   }
   g.ball(0,2.64,.98,.253,.251,.354,plume,12,6,0,tip)
   g.mode=12;g.rod([0,2.633,1.214],[0,2.481,fire?1.79:2.08],.135,.002,gold,7)
   for(const d of sides){
     g.mode=4;g.ball(.208*d,2.68,1.146,.069,.048,.051,fire?cream:ice,8,4)
     g.mode=0
     for(let j=0;j<4;j++)feather(g,[d*.138,2.78,1.012],[d*(.116+.066*j),3.217-.112*j,.52-.092*j],.081,plume,tip,fire)
     g.rod([d*.244,1.41,.039],[d*.356,.73,.291],.107,.046,bronze,6)
     for(let j=-1;j<2;j++)g.rod([.356*d,.73,.291],[.356*d+j*.122,.613,.558],.049,.002,gold,6)
     for(let j=0;j<8;j++)feather(g,[.33*d,1.866,j*.096-.216],[.478*d,.98+j*.071,-.581+j*.134],.112,plume,tip,j===6&&fire)
   }
 }else if(k===72||k===74){
   const crown=k===74,c=crown?teal:0xdd5218,f=crown?gold:pearl
   for(const d of sides)for(const e of sides){
     g.rod([0,.026,0],[0,-.323,-.129*e],.138,.107,c,8)
     g.rod([0,-.323,-.129*e],[0,-.688,.036],.098,.046,ink,7)
     g.ball(0,-.712,.096,.102,.069,.153,crown?gold:ink,8,4)
     limb('Лапа',d*.213,.79,e*.442)
   }
   for(let j=-1;j<=1;j++){
     for(let i=0;i<7;i++){
       const t=i/7,pt=(u:number)=>vec(j*u*.52,.082+u*u*1.014,-u*1.251+.3*u*u)
       g.rod(pt(t),pt(t+1/7),.079+.107*sin(PI*t),.053+.131*sin(PI*t+.39),i>4?f:c,8)
     }
   }
   limb('Хвост',0,.887,-.515)
   g.ball(0,.906,0,.322,.336,.762,c,14,7,0,tone(c,1.23))
   g.ball(0,1.117,.453,.337,.448,.313,f,12,6,0,c)
   g.ball(0,1.397,.661,.289,.27,.39,c,12,6,0,f)
   g.rod([0,1.35,.831],[0,1.277,1.246],.161,.052,f,8)
   g.ball(0,1.286,1.249,.055,.047,.046,ink,7,4)
   for(const d of sides){
     g.tri([d*.064,1.51,.79],[d*.261,1.926,.521],[d*.278,1.446,.57],c,ink,f)
     g.mode=4;g.rod([d*.136,1.399,.995],[d*.257,1.495,.781],.03,.007,crown?ice:gold,6)
     g.mode=12
     if(crown){
       g.rod([d*.163,1.491,.534],[d*.384,1.946,.414],.084,.062,gold,7)
       for(let j=0;j<4;j++)g.rod([d*.384,1.946,.414],[d*(.066+.185*j),2.266+.216*sin(j),.193-j*.083],.055,.001,gold,6)
       for(let i=0;i<6;i++)g.ball(d*.313,1.025,.347-i*.153,.047,.16,.149,bronze,8,5,0,gold)
     }
   }
 }else if(k===75){
   for(const d of sides){
     g.mode=12
     for(let i=0;i<20;i++){
       const p=(j:number)=>vec(.871*sin(j*PI/10),.868*cos(j*PI/10),d*.263*sin(j*PI/10))
       g.rod(p(i),p(i+1),.023,.036,i%2?gold:teal,5)
       if(i%4===0)g.ball(...p(i),.079,.138,.079,ice,6,4)
     }
     limb('Орбита',0,1.228,0)
   }
   g.mode=4;g.ball(0,1.218,0,.364,.497,.35,ice,12,6,0,pearl)
   for(let i=0;i<9;i++){
     const a=i*tau/9
     feather(g,[.23*sin(a),1.27,.23*cos(a)],[.57*sin(a),2.381+.17*cos(3*a),.57*cos(a)],.133,teal,ice,true)
   }
 }else{
   for(const d of sides){
     g.mode=12;g.rod([0,0,0],[.094*d,-.73,.261],.172,.104,steel,8)
     g.rod([.094*d,-.62,-.13],[.094*d,-.62,1.481],.076,.007,gold,7)
     for(let i=0;i<4;i++)g.tube(0,-.244+.084*i,0,.19+i*.019,.17+i*.026,.109,i%2?red:gold,8)
     limb('Сабля',d*.457,1.639,0)
   }
   g.mode=12;g.tube(0,.68,0,.333,.468,1.084,steel,10,.63)
   for(const d of sides){
     g.rod([d*.23,.872,0],[d*.323,.113,0],.172,.111,ink,8)
     g.box(d*.333,.114,.072,.237,.19,.411,steel)
     for(let i=0;i<8;i++)g.box(d*.163,.621+i*.142,.267,.324,.116,.07,i%2?bronze:red)
     g.rod([d*.191,2.17,.23],[d*.622,2.627,.081],.076,.006,gold,7)
     g.mode=4;g.rod([d*.028,2.003,.253],[d*.234,2.078,.17],.026,.018,coral)
     g.mode=12
   }
   g.ball(0,2.019,0,.284,.335,.261,ink,10,6)
   g.tube(0,2.165,0,.419,.146,.271,red,12,1,0,gold)
 }
 g.mode=0
}
