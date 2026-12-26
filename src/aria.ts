import {Geo,tau,PI,sin,cos,vec,blend,type P} from './geo'
import type {Scene} from '@babylonjs/core/scene'
import type {ShaderMaterial} from '@babylonjs/core/Materials/shaderMaterial'
import type {TransformNode} from '@babylonjs/core/Meshes/transformNode'

const sides=[-1,1],warm=0xffe6ac,gold=0xe7a454,bronze=0x994826,ink=0x111335
const teal=0x027d83,turquoise=0x52edcc,violet=0x8147b6,ivory=0xfff9df,blue=0x2d42b7

// The feather and its eye share a curved coordinate system. The central
// ridge catches a second colour when the articulated fan turns.
function feather(g:Geo,x:number,y:number,z:number,a:number,r:number,w:number,c:number,eye=false){
 const u=sin(a),v=cos(a)
 const p=(t:number,d:number,h=0)=>vec(x+r*t*u+w*d*v,y+r*t*v-w*d*u,z+w*(h-.66*t*t))
 const steps=eye?10:5
 for(let j=0;j<steps;j++){
   const t=j/steps,b=(j+1)/steps
   const edge=(q:number)=>Math.pow(Math.max(0,sin(PI*q)),.53)*(.58+q*.72)
   for(const d of sides){
     g.quad(p(t,0,.22),p(t,d*edge(t)),p(b,d*edge(b)),p(b,0,.22),d===1?blend(ink,c,t):c,blend(c,warm,.21))
     if(eye&&j>0&&j<7)g.tri(p(t,0,.246),p(b,d*edge(b),.08),p(b+.027,d*edge(b),.072),gold,c,warm)
   }
 }
 if(!eye)return
 const ring=(j:number,s:number,h:number)=>p(.764+.134*s*cos(tau*j/14),s*.673*sin(tau*j/14),h)
 for(let j=0;j<14;j++){
   g.quad(ring(j,1,.25),ring(j+1,1,.25),ring(j+1,.81,.31),ring(j,.81,.31),bronze,warm)
   g.quad(ring(j,.81,.31),ring(j+1,.81,.31),ring(j+1,.52,.36),ring(j,.52,.36),turquoise,blue)
   g.tri(ring(j,.52,.36),ring(j+1,.52,.36),p(.74,0,.61),ink,ink,blue)
 }
 g.rod(p(.018,0,.27),p(.63,0,.262),w*.046,w*.02,gold,5,false)
 g.mode=4;g.ball(...p(.794,-.093,.57),w*.113,w*.14,w*.081,ivory,6,3)
 g.mode=12
}
export function plumeCrown(g:Geo,c:number){
 g.mode=12
 for(const d of sides){
   for(let j=0;j<4;j++)feather(g,d*(.1+.011*j),.185,.039-.046*j,d*(.294+j*.22),.209-.012*j,.031,j%2?gold:teal)
   g.rod([0,.197,.133],[.117*d,.227,.075],.008,.012,gold,6)
   g.rod([0,.188,.132],[.072*d,.216,.12],.005,.004,ivory,5)
   g.rod([.114*d,.224,.081],[.102*d,.139,.057],.011,.004,bronze,6)
 }
 g.ball(0,.204,.137,.021,.034,.013,gold,10,5)
 g.mode=4;g.ball(0,.204,.144,.014,.025,.014,c,8,4);g.mode=0
}
export function plumePlate(g:Geo,d:number,c:number){
 g.mode=12
 for(let j=0;j<5;j++){
   const x=d*(.047+.017*j),h=.084-.041*j
   g.ball(x,h,-.007,.163-.014*j,.084,.173-j*.009,j%2?0x273753:0x23505b,12,5,0,j%2?blue:teal)
   g.band(x,h-.026,-.007,.162-.014*j,.169-.009*j,.013,gold,12)
 }
 for(let j=0;j<6;j++)feather(g,.039*d,.042,.101-.042*j,d*(.756+.096*j),.177+.061*sin(j*.7),.051,j%2?gold:teal)
 g.mode=4;g.ball(.077*d,.056,.168,.026,.034,.018,c,8,4)
 g.mode=0
}
export function ariaWeapon(g:Geo,lute:boolean,c:number){
 g.mode=12
 if(lute){
   // Hollow pear-shaped soundbox, bridge, frets and paired tuning pegs.
   let lo=g.ring(0,-.572,0,.042,.032,20)
   for(const [h,w] of [[-.54,.143],[-.46,.209],[-.33,.23],[-.205,.204],[-.059,.121],[.053,.052]]){
     const hi=g.ring(0,h,0,w,.49*w,20)
     g.join(lo,hi,0x55233c,bronze);lo=hi
   }
   for(let i=0;i<32;i++){
     const pt=(j:number,s:number)=>vec(.218*s*cos(PI*j/16)*(1-.24*sin(PI*j/16)),-.279+.309*s*sin(PI*j/16),.101)
     g.tri([0,-.26,.105],pt(i,1),pt(i+1,1),0xe5a55e,bronze,0xbb5c34)
     g.rod(pt(i,1),pt(i+1,1),.012,.011,gold,5,false)
   }
   g.ball(0,-.262,.113,.1,.1,.014,ink,18,4)
   g.box(0,.32,.052,.095,.722,.089,ink)
   for(let j=0;j<14;j++)g.box(0,.037+.045*j,.102,.107,.008,.01,gold)
   g.box(0,-.425,.132,.231,.031,.023,ink)
   g.box(0,.73,0,.106,.226,.139,bronze)
   for(let j=0;j<6;j++){
     const d=j%2?1:-1,y=.656+.031*j,x=(j-2.5)*.014
     g.rod([x,-.436,.154],[x,y,.121],.0025,.0017,warm,4,false)
     g.rod([0,y,0],[.091*d,y,0],.014,.016,gold)
     g.ball(.091*d,y,0,.023,.023,.03,ivory,6,4)
   }
   feather(g,0,.764,0,-.44,.221,.067,c,true)
 }else{
   g.rod([0,-.213,0],[0,.208,0],.023,.027,ink,8)
   g.ball(0,-.214,0,.051,.081,.051,gold,9,5)
   for(let j=0;j<13;j++)g.band(0,-.18+j*.027,0,.027,.028,.007,j%3?bronze:gold,8)
   for(const d of sides){
     const edge=(j:number)=>vec(d*.164*sin(PI*j/14),-.134+.344*j/14,.093*cos(PI*j/14))
     for(let j=0;j<14;j++)g.rod(edge(j),edge(j+1),.009,.01,j%3?gold:warm,5,false)
     feather(g,0,.18,0,d*.942,.274,.053,teal,true)
     g.rod([0,.19,0],[.231*d,.236,0],.02,.007,gold,8)
     const mid:P=[.053*d,.42,0]
     for(const side of sides){
       g.quad([0,.212,.031*side],[.044*d,.212,0],mid,[0,.42,.039*side],ink,side===1?warm:blue)
       g.tri([0,.42,.039*side],mid,[0,1.597,0],side*d>0?ivory:0x53749b,c,ivory)
     }
   }
   g.mode=4;g.rod([0,.289,.039],[0,1.597,0],.006,.001,c,5,false)
 }
 g.mode=0
}
export function ariaGlow(g:Geo){
 g.mode=12
 feather(g,0,.071,.061,.55,.72,.127,teal,true)
 g.mode=4
 for(let i=0;i<18;i++){
   const x=.207*cos(i*2.7),z=.207*sin(i*2.7)
   g.rod([x,i*.048,z],[x+.017,i*.048+.049,z],.016,0,i%2?warm:turquoise,4,false)
 }
}
export function ariaEnemy(g:Geo,k:number,s:Scene,mat:ShaderMaterial,root:TransformNode,parts:TransformNode[]){
 function part(name:string,x:number,y:number,z:number){
   const m=g.make(name,s,mat)
   m.parent=root;m.position.set(x,y,z);parts.push(m);g.mode=0
 }
 const king=k===191,lion=k===188,griffin=k===190
 if(king||griffin){
   for(const d of sides){
     g.mode=12
     if(king){
       for(let j=0;j<12;j++)feather(g,0,0,-.03*j,d*(j+.5)*.129,3.37+.673*cos(.17*j),.367,j%2?teal:0x135b85,true)
       for(let j=0;j<8;j++)feather(g,0,0,.01*j,d*(j+.52)*.19,2.38+.17*cos(j*2.4),.256,j%2?blue:teal,true)
       part('Веер Вейра',.026*d,1.17,-.41)
     }else{
       for(let j=0;j<9;j++)feather(g,0,0,-.098*j,d*(.56+.112*j),1.43+.4*sin(j*.45),.164,j%2?ivory:bronze)
       part('Крыло грифона',.218*d,1.34,.174)
     }
   }
 }
 if(king||lion||griffin){
   const c=king?blue:lion?0xb99281:bronze,tip=king?turquoise:lion?ivory:gold
   for(let j=0;j<(king?2:4);j++){
     const d=j%2?1:-1
     g.rod([0,0,0],[0,-.414,-.091],king?.046:.145,king?.031:.1,c,8)
     g.rod([0,-.414,-.091],[0,-.85,.063],king?.037:.112,king?.024:.085,tip,8)
     for(let t=-1;t<=1;t++)g.rod([0,-.85,.063],[t*.118,-.917,.28],king?.041:.086,.018,gold)
     part('Когти',d*(king?.19:.301),.92,king?.03:j<2?-.46:.467)
   }
   g.mode=12;g.ball(0,0,0,king?.273:.423,king?.268:.453,king?.35:.441,c,14,9,0,tip)
   if(lion){
     for(let j=0;j<24;j++)feather(g,0,0,-.12,j*PI/12,.79+.09*sin(j*2.1),.183,j%2?bronze:gold)
     for(const d of sides)g.ball(.109*d,-.114,.394,.156,.121,.121,ivory,9,5)
     g.ball(0,-.028,.51,.092,.063,.071,ink)
   }else{
     g.rod([0,-.041,.203],[0,-.168,.74],.145,0,gold,8)
     for(let j=-2;j<=2;j++){
       const t=.071*j
       g.rod([0,.193,0],[t,.534,-.15],.011,.013,gold,5,false)
       g.ball(t,.534,-.15,.049,.097,.046,teal,7,5,0,turquoise)
     }
   }
   for(const d of sides){
     const x=(king?.147:.193)*d,z=king?.261:.347
     g.ball(x,.043,z,.081,.079,.053,ink,9,5)
     g.mode=4;g.ball(x,.043,z+.044,.035,.049,.03,warm,8,4)
     g.mode=12;g.rod([x*.49,.074,z+.024],[x*1.72,.143,z-.089],.041,.018,gold,6)
   }
   part('Голова Витры',0,king?2.66:1.55,king?.47:.787)
   if(king){
     g.mode=12
     let prev=g.ring(0,1.07,0,.4,.4,14)
     for(const [x,y,r] of [[.33,1.36,.436],[.478,1.73,.272],[.392,2,.19],[.3,2.3,.157],[.412,2.63,.163]]){
       const hi=g.ring(0,y,x,r,r,14);g.join(prev,hi,0x113071,teal);prev=hi
     }
     for(const d of sides)for(let j=0;j<8;j++)feather(g,.32*d,1.39,.33-j*.105,d*(2.44+.05*j),.58,.13,j%2?blue:teal)
   }
   g.mode=12
   g.ball(0,1.163,0,king?.499:.46,.471,.822,c,14,8,0,tip)
   if(!king)g.ball(0,1.38,.476,.442,.455,.456,c,11,7,0,tip)
   for(const d of sides)g.rod([0,1,.756],[d*.465,1.54,.409],.059,.067,gold,7)
   g.mode=0;return
 }
 const bee=k===186,mask=k===189
 for(const d of sides){
   g.mode=12
   for(let j=0;j<(mask?6:2);j++)feather(g,0,0,-.081*j,d*(.62+.54*j),bee?.79:1.31,mask?.189:.216,mask?violet:turquoise)
   part('Шёлковое крыло',.154*d,.182,0)
 }
 if(mask){
   g.ball(0,.034,0,.432,.566,.248,ivory,12,8)
   for(const d of sides){
     g.mode=12;feather(g,.061*d,.24,.218,d*.88,.825,.187,teal,true)
     g.ball(.166*d,.102,.216,.151,.093,.041,ink)
   }
 }else{
   for(let j=0;j<7;j++){
     const r=bee?.27+.107*sin(PI*j/6):.18-.014*j
     g.ball(0,0,.22-(bee?.128:.247)*j,r,r,.247,bee?(j%2?ink:gold):teal,9,6)
   }
   for(const d of sides){
     g.rod([.108*d,.13,.282],[.323*d,.508,.28],.022,.012,ink,6)
     g.mode=4;g.ball(.147*d,.076,.403,.073,.105,.065,bee?ivory:turquoise)
   }
 }
 g.mode=0
}
