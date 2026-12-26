import {Geo,tau,PI,sin,cos,vec,tone,type P} from './geo'
import type {Scene} from '@babylonjs/core/scene'
import type {ShaderMaterial} from '@babylonjs/core/Materials/shaderMaterial'
import type {TransformNode} from '@babylonjs/core/Meshes/transformNode'

const sides=[-1,1],gold=0xffbd3f,bronze=0xb36721,cream=0xfff1cb,white=0xfff9ef,jade=0x125142,
 emerald=0x06c489,fire=0xffe878,leather=0x69362b,night=0x21172c,sage=0x99ac78,mint=0xb5ff89

function leaf(g:Geo,root:P,x:number,y:number,z:number,r:number,c:number){
 const at=(d:number,w:number,z0=0)=>vec(root[0]+x*d+w*r,root[1]+y*d-Math.sign(x)*w*r*.34,root[2]+z*d+z0)
 for(const s of sides){
   const b=at(.4,s),p=at(.54,0,r*.53)
   g.tri(root,b,p,bronze,c,gold)
   g.tri(p,b,at(1,0),gold,c,cream)
 }
}
export function antlers(g:Geo){
 g.mode=12
 for(const d of sides){
   const pt=(x:number,y:number,z:number)=>vec(d*x,y,z)
   const tip=pt(.264,.427,.034)
   g.rod(pt(.095,.21,.057),pt(.239,.282,.112),.031,.026,gold,7)
   g.rod(pt(.239,.282,.112),tip,.029,.003,bronze,7)
   g.rod(pt(.243,.318,.098),pt(.348,.391,.086),.021,.001,gold,6)
   for(let i=0;i<5;i++)leaf(g,pt(.018+.028*i,.174+.012*i,.195-.017*i),d*(.079+.013*i),.063+.017*i,-.029,.026,i%2?emerald:jade)
   g.rod(pt(0,.141,.201),pt(.167,.185,.13),.011,.023,gold)
 }
 g.mode=4;g.ball(0,.184,.206,.029,.056,.021,emerald,8,4,0,mint);g.mode=0
}
export function leafMantle(g:Geo,d:number){
 g.mode=12
 for(let j=0;j<3;j++){
   const x=d*(.024+j*.016),y=.04-j*.064
   g.tube(x,y,0,.196-j*.009,.161-j*.012,.076,jade,12,.92,0,emerald)
   g.tube(x,y,0,.199-j*.009,.197-j*.009,.018,gold,12,.92)
 }
 for(let i=0;i<9;i++){
   const t=i*.393
   leaf(g,[d*.048,.075,.096*cos(t)],d*(.207+.051*sin(t)),.19*sin(t)-.055,.122*cos(t),.077,i%3?jade:gold)
 }
 g.mode=4;g.ball(.131*d,.044,.152,.037,.047,.034,fire,7,5);g.mode=0
}
export function forestWeapon(g:Geo,isBow:boolean,gem:number){
 g.mode=12
 if(isBow){
   // The blade tapers from a bronze grip into two recurved wings.
   for(const d of sides){
     const edge=(u:number,w:number)=>vec(.37*u*u-.13*sin(PI*u)+(.103-.087*u)*w,d*u*.694,w===0?.049:0)
     for(let j=0;j<12;j++){
       const a=j/12,b=(j+1)/12
       for(const side of sides){
         g.quad(edge(a,0),edge(b,0),edge(b,side),edge(a,side),side===1?jade:bronze,side===1?emerald:gold)
         g.rod(edge(a,side),edge(b,side),.019-.011*a,.019-.011*b,side===1?gold:cream,5,false)
       }
       if(j%2===0&&j>1)leaf(g,edge(a,-1),-.136,d*.17,0,.054,gold)
     }
   }
   g.tube(0,-.165,0,.041,.041,.33,leather,9)
   g.ball(0,0,.046,.128,.145,.05,gold,11,6)
   g.mode=4;g.ball(0,0,.075,.089,.092,.057,gem,9,5,0,cream)
 }else{
   g.tube(0,-.79,0,.031,.023,1.67,leather,10)
   for(let j=0;j<21;j++){
     const v=j/21
     g.rod([.039*sin(j),v*1.67-.79,.039*cos(j)],[.039*sin(j+1),v*1.67-.71,.039*cos(j+1)],.014,.016,gold,5)
   }
   for(const d of sides){
     g.rod([0,.631,0],[.195*d,.947,0],.056,.033,gold)
     g.rod([.195*d,.947,0],[.146*d,1.21,.009],.04,.001,bronze)
     for(let i=0;i<5;i++)leaf(g,[d*.044*i,.719+i*.066,.017],d*(.205-.028*i),.114+.021*i,-.021,.053,i%2?jade:emerald)
   }
   g.mode=4;g.ball(0,.987,0,.117,.164,.125,gem,10,7,0,cream)
 }
 g.mode=0
}

export function forestCreature(g:Geo,k:number,s:Scene,mat:ShaderMaterial,root:TransformNode,parts:TransformNode[]){
 function limb(name:string,x:number,y:number,z:number){
   const m=g.make(name,s,mat)
   m.parent=root;m.position.set(x,y,z);parts.push(m);g.mode=0
 }
 const stag=k===107,fox=k===102,moth=k===105
 if(k===103||moth){
   const c=moth?0x64ced5:0xff9d1c
   for(const d of sides){
     const pt=(a:number,r:number)=>vec(d*r*(.661+.625*cos(a)),r*sin(a)*.23,r*(.224+.67*sin(a)))
     for(let i=0;i<20;i++){
       const a=i*PI/10,b=(i+1)*PI/10
       g.tri([0,0,0],pt(a,.87),pt(b,.87),night,c,i%2?cream:c)
       g.quad(pt(a,.87),pt(a,1),pt(b,1),pt(b,.87),moth?jade:gold,night)
       if(i%3===0)g.rod([0,0,0],pt(a,1),.012,.003,cream,4)
     }
     if(moth){
       g.ball(.833*d,.092,.51,.193,.046,.213,night)
       g.mode=4;g.ball(.833*d,.1,.51,.123,.051,.15,mint)
     }
     limb('Крыло',.127*d,.156,-.06)
   }
   g.ball(0,0,0,.251,.217,.57,night,11,6)
   for(let i=0;i<4;i++)g.ball(0,0,-.084-i*.119,.248-.022*i,.246-.026*i,.061,c,9,4)
   g.rod([0,0,-.46],[0,-.072,-.841],.091,.001,gold)
   for(const d of sides){
     g.rod([0,.154,.44],[d*.231,.442,.67],.023,.008,night)
     g.mode=4;g.ball(.138*d,.088,.44,.109,.147,.106,c,9,5);g.mode=0
   }
   return
 }
 if(k===104){
   for(const d of sides){
     g.rod([0,0,0],[d*.37,-.81,0],.31,.24,leather,9)
     g.rod([d*.37,-.81,0],[d*.24,-1.47,.52],.31,.41,leather,9)
     for(let i=0;i<4;i++)g.ball(.22*d,-1.35+.098*i,.54,.421,.131,.366,i%2?bronze:jade)
     for(let i=0;i<6;i++)leaf(g,[0,0,0],d*.44,.65-.047*i,.21-i*.14,.175,sage)
     limb('Кулак',.54*d,1.76,0)
   }
   for(const d of sides)g.tube(.321*d,0,0,.34,.275,1.1,leather,9)
   g.tube(0,.68,0,.457,.889,1.21,leather,12,.73,0,jade)
   g.ball(0,2,0,.541,.492,.47,leather)
   for(const d of sides){
     for(let i=0;i<5;i++)leaf(g,[.17*d,2.1,0],d*(.37+.1*i),1-.137*i,.06*i,.158,i%2?jade:sage)
     g.mode=4;g.ball(.17*d,2.081,.416,.091,.041,.057,fire)
   }
   g.ball(0,1.48,.546,.156,.246,.156,emerald)
   return
 }
 // Four independently articulated limbs with hocks, fetlocks and hooves.
 const base=stag?0xeedbb3:fox?0xd45117:0x58312e,top=stag?white:fox?0xff901a:0x916345
 const hip=stag?.948:fox?.556:.67
 for(const back of sides)for(const d of sides){
   const knee=vec(0,-.44*hip,back*.128),heel=vec(.018*d,-.73*hip,-.017)
   g.rod([0,0,0],knee,stag?.172:.138,.077,base,8)
   g.ball(0,knee[1],knee[2],.085,.103,.071,top)
   g.rod(knee,heel,.074,.047,base,7)
   g.rod(heel,[.015*d,-hip+.063,.047],.054,.041,stag?bronze:night,7)
   g.ball(.012*d,-hip+.068,.068,.072,.062,.105,night,8,4)
   if(stag)g.tube(.011*d,-.71,0,.063,.078,.11,gold,8)
   limb('Копыто',d*(fox?.153:.198),hip,.43*back)
 }
 const neck=stag?.39:.18
 g.rod([0,-.06,-.061],[0,neck,.28],stag?.295:.244,.173,base,11)
 g.ball(0,neck,.31,.215,.255,.273,base,14,9,0,top)
 g.ball(0,neck-.101,.516,.144,.146,.191,cream,11,6)
 g.ball(0,neck-.059,.669,.107,.071,.074,night,10,6)
 for(const d of sides){
   const point=(x:number,y:number,z:number)=>vec(x*d,neck+y,z)
   g.rod(point(.128,.128,.27),point(.383,.392,.253),.108,.005,base,8)
   g.tri(point(.108,.17,.362),point(.253,.119,.296),point(.36,.368,.273),0x6f3a29,0xffbb87,top)
   g.ball(...point(.165,.033,.458),.054,.061,.048,night,9,6)
   g.mode=4;g.ball(...point(.183,.049,.491),.021,.026,.018,stag?emerald:fire,8,4);g.mode=0
   if(stag){
     const branch=[point(.132,.156,.22),point(.237,.43,.12),point(.573,.664,.03),point(.781,1.011,-.091),point(.73,1.359,-.071)]
     for(let i=0;i<4;i++){
       g.rod(branch[i],branch[i+1],.072-i*.015,.056-.017*i,gold,9)
       const end=point(i===2?.377:.16+i*.305,.647+i*.242,.155-i*.142)
       g.rod(branch[i+1],end,.043-.006*i,.002,gold,8)
       g.mode=4;g.ball(...end,.035,.052,.035,fire);g.mode=0
     }
     g.rod(point(.02,.197,.507),point(.189,.087,.466),.023,.018,gold)
     for(let j=0;j<5;j++)leaf(g,point(.064,-.15-j*.089,.397-.076*j),d*.296,-.309,.047,.102,j%2?cream:gold)
   }else if(!fox)g.rod(point(.113,-.183,.53),point(.246,.066,.78),.079,.004,cream,9)
 }
 if(stag){g.mode=4;g.ball(0,.537,.546,.054,.096,.043,emerald);g.mode=0}
 limb('Голова',0,hip+(stag?.466:.149),.437)
 if(fox){
   g.rod([0,0,0],[0,.34,-.65],.067,.212,base,10)
   g.rod([0,.34,-.65],[0,.58,-1.02],.22,.014,cream,10)
   limb('Хвост',0,hip+.04,-.47)
 }
 g.ball(0,hip,0,fox?.238:.341,fox?.247:.397,.782,base,14,10,0,top)
 if(stag){
   g.rod([0,hip,.38],[0,1.483,.53],.34,.268,base,13)
   for(const d of sides){
     for(let j=0;j<8;j++){
       const z=.467-.111*j
       leaf(g,[.212*d,hip+.273,z],.171*d,-.36+.158*cos(j*.8),-.091,.088,j%3?jade:emerald)
     }
   }
 }else if(!fox){
   for(let i=0;i<11;i++)g.rod([0,.85,.58-i*.11],[0,1.246-.021*i,.349-i*.111],.151,.003,night)
 }
}
