import {Geo,vec,abs,cos,sin,PI,tone,blend,type P} from './geo'
import type {palette} from './regalia'

type Colors=ReturnType<typeof palette>
const sides=[-1,1]
export function sculpt(g:Geo,skin:number,p:Colors,look:number,hair:number,role=-1){
 const npc=role>=0
 const jaw=(look===1||look===7||look===8?1.09:.89)*(npc?1+.056*sin(role*4.86):1)
 const cheek=npc?.006*cos(role*2.39):0
 const mature=npc&&(role===0||role===37||role%11===5)
 const tip=npc?.14+.005*cos(role*1.93):.14
 // Anatomical sections from chin to crown. The front is flatter at the
 // temples, with a depression behind the eyelids above the cheekbones.
 const shape=[
  [.011,.027,.039,.066,.79],[.022,.049*jaw,.054,.06,.94],
  [.041,.065*jaw,.079,.034,.95],[.061,.08*jaw,.095,.023,.97],
  [.081,.094*jaw,.105,.012,1],[.101,.103,.112,.006,1.02],
  [.119,.108,.115,.004,1.04],[.139,.109,.113,.002,.88],
  [.16,.11,.119,.001,1],[.189,.109,.12,0,1.04],
  [.227,.103,.111,-.002,1],[.26,.084,.093,-.012,.98],[.286,.019,.027,-.017,.91]]
 let prev:P[]=[]
 g.mode=18
 for(let i=0;i<shape.length;i++){
   const [y,rx,rz,z,t]=shape[i]
   const row=g.ring(0,y,z,rx+(y>.08&&y<.128?cheek:0),rz,g.compact?20:32)
   for(const pt of row)if(pt[2]>z){
     const u=abs(pt[0])/rx
     pt[2]+=.008*sin(u*PI)*u
     const orbit=(abs(pt[0])-.05)*27
     if(y>.08&&y<.165)pt[2]+=.0038*cos((y-.104)*83)*Math.max(0,1-orbit*orbit)
   }
   if(i)g.join(prev,row,tone(skin,shape[i-1][4]),tone(skin,t))
   prev=row
 }
 const lips=blend(skin,0x973b43,.62),dark=tone(skin,.48)
 const brow=blend(hair,0x281621,.76),iris=npc?[0x447f76,0x85512b,0x36688b,0x514575,0x998253,0x327673,0x74512b][role%7]:blend(0x222334,p.jewel,.51)
 for(const d of sides){
   const pt=(x:number,y:number,z:number)=>vec(x*d,y,z)
   g.mode=14
   // Round the nose with tapering cross-sections below the glabella.
   if(!g.compact&&d===1){
     let prev:P[]=[]
     for(const [y,w,z,r] of [[.088,.006,.12,.005],[.095,.015,.122,.01],[.101,.012,.124,tip-.122],[.109,.01,.123,tip-.126],[.139,.008,.119,.006],[.159,.013,.117,.006]]){
       const row=g.ring(0,y,z,w,r,12)
       if(prev.length)g.join(prev,row,tone(skin,y<.101?.75:.96),tone(skin,1.024))
       prev=row
     }
   }
   // Paired planes of the bridge, the nostril and Cupid's bow.
   g.quad(pt(0,.162,.123),pt(.011,.154,.118),pt(.013,.101,.128),pt(0,.1,tip),tone(skin,.98),tone(skin,1.09))
   g.tri(pt(0,.1,tip),pt(.019,.094,.12),pt(.013,.101,.128),skin,dark,skin)
   g.tri(pt(0,.1,tip),pt(.019,.094,.12),pt(0,.089,.12),tone(skin,.87),dark,tone(skin,.66))
   g.ball(.012*d,.094,.125,.005,.002,.004,dark,6,3)
   const m=pt(.012,.068,.126),c=pt(.032,.068,.115),lip=pt(.009,.074,.123)
   g.tri(pt(0,.072,.126),lip,pt(0,.066,.127),lips)
   g.tri(pt(0,.066,.127),lip,m,lips);g.tri(m,lip,c,lips,lips,skin)
   g.quad(pt(0,.066,.127),c,pt(.014,.059,.122),pt(0,.058,.123),tone(lips,1.11),blend(lips,skin,.61))
   g.rod(pt(0,.066,.127),c,.0016,.0007,0x5d292b,4)
   if(npc){
     // The alar folds shade the underside of the nose. A second lip plane
     // and temple creases stay on the head even during a nod.
     g.tri(pt(0,.1,tip),pt(.014,.092,.127),pt(.01,.105,.134),tone(skin,1.08),dark,skin)
     g.rod(pt(.007,.091,.127),pt(.014,.093,.127),.0014,.0022,0x5c3328,5)
     const edge=role%3===0?.071:.067
     g.tri(pt(.006,.064,.128),pt(.026,edge,.121),pt(.012,.06,.126),tone(lips,1.09),lips,skin)
     g.rod(pt(0,.067,.128),pt(.028,edge,.12),.0012,.0007,0x5d292b,4)
     if(!g.compact){
       for(let j=0;j<(mature?3:1);j++){
         const h=.126-.003*j
         g.rod(pt(.034,h,.116),pt(.054,h-.004,.112),.00084,.00062,blend(skin,dark,.49),4,false)
         g.rod(pt(.054,h-.004,.112),pt(.072,h,.098),.00062,.00036,blend(skin,dark,.43),4,false)
       }
       if(mature){
         g.rod(pt(.022,.094,.12),pt(.034,.079,.114),.00123,.0007,tone(skin,.69),5)
         g.rod(pt(.034,.079,.114),pt(.039,.061,.105),.00091,.0006,tone(skin,.81),5)
       }
     }
     if(role%9===2&&d===1){
       g.rod(pt(.049,.112,.117),pt(.069,.077,.095),.0026,.00071,tone(skin,.67),5)
       g.rod(pt(.051,.112,.118),pt(.071,.077,.095),.0013,.00051,tone(skin,1.12),4)
     }
     if(role%4===0){
       g.mode=12
       g.rod(pt(.12,.093,.012),pt(.129,.066,.023),.004,.003,p.gold,6)
       g.ball(d*.129,.058,.024,.006,.014,.006,p.jewel,8,5)
       g.mode=14
     }
   }
   if(p.tier===32){
     g.mode=12
     for(let i=0;i<4;i++){
       const u=i*.008
       g.tri(pt(.04+u,.116,.118-u*.55),pt(.05+u,.12,.116-u*.58),pt(.065+u,.085+.003*i,.108-u*.54),p.jewel,p.gold,p.base)
     }
   }
   if(p.tier===31){
     g.mode=12
     for(let i=0;i<5;i++){
       const u=i*.008
       g.rod(pt(.041+u,.117,.117-u*.65),pt(.043+u,.107-.022*sin(i*.74),.116-u*.54),.002,.0008,i%2?p.gold:p.jewel,4)
     }
   }
   if(p.tier===30){
     for(let j=0;j<3;j++){
       const x=.048+j*.009
       g.tri(pt(x,.118,.116-j*.005),pt(x+.012,.125,.11-j*.007),pt(x+.012,.098,.101-j*.006),0xd8455e,p.jewel,0xb63356)
     }
   }
   if(p.tier===29){
     g.mode=12
     for(let j=0;j<3;j++){
       const x=.058+.008*j,z=.109-.007*j
       g.tri(pt(x,.127,z),pt(x+.012,.13,z-.007),pt(x+.012,.096+.007*j,z-.011),p.gold,p.trim,p.jewel)
     }
     g.mode=14
   }
   if(p.tier===27){
     for(let j=0;j<4;j++){
       const x=.054+j*.009,y=.111-j*.003,z=.114-j*.008
       g.mode=12;g.tri(pt(x,y,z),pt(x+.009,y+.009,z-.007),pt(x+.007,y-.009,z-.004),p.gold,p.jewel,p.trim)
     }
     g.mode=14
   }
   if(p.tier===25){
     g.mode=12
     for(let j=0;j<3;j++){
       const pt=vec(d*(.064+.008*j),.11+.004*j,.1-.008*j)
       g.ball(...pt,.0028,.0038,.002,p.gold,6,3)
     }
     g.mode=14
   }
   if(p.tier===24){
     g.mode=12
     g.tri(pt(.058,.113,.105),pt(.085,.124,.081),pt(.061,.098,.101),p.gold,p.trim,p.jewel)
     g.rod(pt(.083,.121,.083),pt(.081,.091,.077),.0013,.0004,p.gold,5,false)
     g.mode=14
   }
   if(p.tier===23){
     // Inlaid cheek markings follow the z profile instead of floating above the face.
     g.mode=12
     g.tri(pt(.044,.109,.114),pt(.084,.125,.082),pt(.063,.093,.099),p.gold,p.trim,p.base)
     g.tri(pt(.083,.12,.083),pt(.095,.125,.064),pt(.078,.08,.08),p.gold,p.base,p.jewel)
     g.mode=17;g.ball(.065*d,.111,.098,.0032,.005,.003,p.jewel,6,3)
     g.mode=14
   }
   const ear=look===1||look===8?.138:.178
   g.tri(pt(.095,.157,0),pt(ear,.191,-.072),pt(.1,.081,-.025),skin,skin,tone(skin,.72))
   g.tri(pt(.105,.131,.009),pt(ear-.009,.179,-.063),pt(.11,.104,-.019),dark,skin,skin)
   g.rod(pt(.106,.152,.012),pt(ear,.191,-.072),.007,.001,tone(skin,1.1))
   g.mode=14
   // Hollow beneath the cheek and a curved fold following the upper lid.
   for(let j=0;j<6;j++){
     const t=j/6,u=(j+1)/6
     const crease=(v:number)=>pt(.022+.054*v,.146+.008*v+.009*sin(PI*v),.118-.027*v*v)
     g.rod(crease(t),crease(u),.00087,.00072,blend(dark,skin,.42),4,false)
   }
   g.mode=16
   const lid=(u:number,upper:boolean)=>pt(.022+.049*u,.136+.006*u+sin(u*PI)*(upper?.0105:-.007),.1175-.027*u*u+.002*sin(u*PI))
   for(let j=0;j<7;j++){
     const a=j/7,b=(j+1)/7
     g.quad(lid(a,false),lid(b,false),lid(b,true),lid(a,true),0xeedcd2,0xbca296)
     g.rod(lid(a,true),lid(b,true),.0014+.001*a,.0015+.001*b,0x24171a,4,false)
     g.rod(lid(a,false),lid(b,false),.0008,.0008,tone(lips,.88),4,false)
   }
   g.ball(.046*d,.14,.114,.0103,.0105,.0037,0x211c33,10,5)
   g.ball(.046*d,.139,.115,.0088,.0091,.004,iris,10,5)
   g.tri(lid(.63,true),lid(1,true),pt(.084,.15,.082),0x311427)
   for(let j=0;j<4;j++){
     const a=.56+.109*j
     g.tri(lid(a,true),lid(a+.1,true),pt(.034+.055*a,.157-.007*j/4,.117-.022*a*a),0x25111b)
   }
   for(let i=0;i<10;i++){
     const a=PI+i*PI/10
     g.tri(pt(.046,.14,.118),pt(.046+cos(a)*.008,.14+sin(a)*.008,.1187),pt(.046+cos(a+.165)*.008,.14+sin(a+.165)*.008,.1187),iris,blend(iris,p.trim,.48),iris)
   }
   if(npc&&!g.compact){
     for(let j=0;j<20;j++){
       const a=PI*j/10
       const c=blend(iris,p.trim,.09+.17*(1-sin(a)))
       g.tri(pt(.046+.0081*cos(a),.139+.0082*sin(a),.1194),
         pt(.046+.0043*cos(a-.13),.139+.0044*sin(a-.13),.1198),
         pt(.046+.0046*cos(a+.18),.139+.0047*sin(a+.18),.1198),iris,c,c)
     }
   }
   g.ball(.045*d,.141,.117,.0052,.0061,.003,0x19161a,8,4)
   g.mode=17;g.ball(.045*d-.003,.144,.121,.0019,.0017,.001,0xfff8e5,5,3)
   if(!g.compact){
     // The tear line follows the lower lid while the eye blinks.
     g.mode=16
     for(let j=0;j<7;j++){
       const a=j/7,b=(j+1)/7
       const fold=(u:number)=>pt(.022+.049*u,.133+.005*u-.009*sin(u*PI),.115-.027*u*u+.002*sin(u*PI))
       g.quad(fold(a),fold(b),lid(b,false),lid(a,false),tone(skin,.92),tone(skin,.72))
     }
   }
   g.mode=14
   // Taper individual brow hairs along the brow ridge.
   for(let j=0;j<14;j++){
     const t=j/13,x=.019+.064*t,h=.159+.009*sin(2.61*t),z=.122-.038*t*t
     g.tri(pt(x,h,z),pt(x+.004,h,z-.003*t),pt(x+.006+.004*t,h+.009-.005*t,z-.008*t),brow,brow,blend(skin,brow,.32))
   }
   g.rod(pt(.018,.161,.122),pt(.058,.17,.109),.0019,.0031,brow,6)
   g.rod(pt(.058,.17,.109),pt(.089,.164,.075),.0031,.0003,brow,6)
   g.mode=12
   g.rod(pt(.113,.097,-.012),pt(.115,.033,.004),.004,.003,p.gold)
   g.ball(.115*d,.036,.004,.007,.013,.008,p.trim,6,4)
 }
}

export function plate(g:Geo,p:Colors){
 const {gold,base,trim}=p
 g.mode=12
 for(let i=0;i<4;i++){
   const y=.117+i*.05,w=.166+i*.006
   g.tube(0,y,.009,w,w-.007,.057,tone(base,.7+i*.09),20,.803,0,base,false)
   g.band(0,y,.009,w+.001,w+.001,.007,gold,20,.803)
 }
 const rows:P[][]=[],tones:number[]=[]
 for(const [y,x,z,c] of [[.267,.183,.148,.64],[.281,.19,.155,.8],[.37,.216,.17,1],[.443,.224,.16,1.12],[.506,.199,.129,1.17],[.552,.129,.094,.82]]){
   const row=g.ring(0,y,.012,x,z,22)
   for(const v of row)if(v[2]>0)v[2]+=.013*Math.exp(-32*abs(v[0]))
   rows.push(row);tones.push(tone(base,c))
 }
 g.shell(rows,tones)
 g.tube(0,.541,.01,.147,.105,.035,gold,22,.788,0,trim)
 g.tube(0,.572,.01,.105,.104,.018,p.cloth,22,.874)
 g.tube(0,.074,0,.189,.176,.065,0x522a1b,24,.82,0,0x301917)
 for(const y of [.072,.134])g.band(0,y,0,.19,.189,.007,gold,24,.82)
 g.box(0,.107,.158,.09,.069,.023,gold)
 g.box(0,.107,.172,.07,.045,.009,0x351b14)
 g.rod([0,.107,.18],[.047,.107,.18],.006,.005,trim,6)
 for(const d of sides){
   const pt=(x:number,y:number,z:number)=>vec(x*d,y,z)
   for(let j=0;j<3;j++){
     const y=.077-j*.057,z=.159+j*.013,w=.191+.009*j
     const a=pt(.042,y,z),b=pt(w,y,.085),c=pt(w+.018,y-.082,.093),e=pt(.052,y-.094,z+.023)
     g.quad(e,c,b,a,base,tone(base,.58));g.rod(e,c,.004,.004,gold,5)
     g.ball(.067*d,y-.068,z+.014,.005,.005,.005,trim,5,3)
   }
   if(p.tier===34){
     for(let i=0;i<6;i++){
       const y=.18+.042*i
       const a=pt(.013,y,.211),b=pt(.173,y+.054,.132)
       g.rod(a,b,.006,.003,p.gold,5,false)
       g.tri(a,b,pt(.083,y+.069,.187),p.trim,p.base,p.jewel)
     }
   }
   if(p.tier===33){
     for(let j=0;j<7;j++){
       const y=.199+.042*j
       const a=pt(.003,y,.211),b=pt(.094,y+.05,.192),c=pt(.194,y+.074,.107)
       g.quad(a,b,pt(.099,y+.072,.191),pt(.026,y+.044,.212),p.base,p.gold)
       g.rod(a,b,.006,.003,p.trim,6,false)
       g.rod(b,c,.005,.002,p.gold,5,false)
       g.ball(.027*d,y+.033,.213,.008,.012,.008,p.jewel,6,3)
     }
   }
   if(p.tier===32){
     for(let j=0;j<6;j++){
       const y=.268+j*.036,m=pt(.097,y+.074,.199),a=pt(.012,y,.218),b=pt(.181,y+.149,.136)
       g.tri(a,pt(.123,y+.04,.171),m,p.gold,p.base,p.trim)
       g.tri(m,pt(.123,y+.04,.171),b,p.trim,p.base,p.gold)
       g.rod(a,m,.005,.004,p.gold,5,false);g.rod(m,b,.005,.003,p.gold,5,false)
     }
     g.mode=4;g.ball(.018*d,.454,.213,.019,.036,.023,p.jewel,8,6);g.mode=12
   }
   if(p.tier===31){
     for(let j=0;j<8;j++){
       const t=j/8
       g.tri(pt(.001,.279+.147*t,.218),pt(.167,.351+.026*j,.147),pt(.183,.369+.026*j,.125),p.gold,p.trim,p.base)
       g.rod(pt(.005,.281+.146*t,.221),pt(.159,.345+.026*j,.146),.006,.002,j%3===0?p.jewel:p.gold,5,false)
     }
   }
   if(p.tier===30){
     for(let j=0;j<5;j++){
       const y=.302+.038*j
       g.rod(pt(.01,y,.21),pt(.156,y+.101,.127),.008,.007,p.gold,5,false)
       g.tri(pt(.034,y+.027,.21),pt(.121,y+.121,.169),pt(.098,y+.077,.179),p.jewel,p.gold,p.trim)
     }
   }
   if(p.tier===29){
     for(let i=0;i<5;i++){
       const y=.32+.033*i
       g.tri(pt(.011,y,.202),pt(.171,.473+.022*i,.122),pt(.061,y+.032,.191),p.gold,p.trim,p.base)
       g.rod(pt(.022,y,.201),pt(.142,.454+.015*i,.155),.003,.005,p.gold,5,false)
     }
     g.tri(pt(0,.32,.21),pt(.036,.409,.206),pt(0,.465,.196),p.jewel,base,p.trim)
   }
   if(p.tier===27)for(let j=0;j<5;j++)for(let i=0;i<4;i++){
     const x=.02+i*.041,y=.29+.033*j+.01*(i%2)
     const curve=(x:number,y:number)=>pt(x,y,.021+.187*Math.sqrt(Math.max(.01,1-(x/.225)**2))-.37*Math.max(0,y-.406))
     const a=curve(x-.021,y+.03),b=curve(x+.021,y+.03),c=curve(x,y-.009)
     g.tri(a,b,c,base,p.trim,p.base)
     g.rod(a,c,.002,.002,p.gold,4,false);g.rod(c,b,.002,.002,p.gold,4,false)
   }
   for(let i=0;i<5;i++){
     const h=i*.014
     const a=pt(.008,.329+h,.195),b=pt(.093,.381+h,.17),c=pt(.17-h*.5,.479,.106+h*.15)
     g.rod(a,b,.005,.002,gold,5,false);g.rod(b,c,.002,.0003,trim,5,false)
   }
   for(let j=0;j<4;j++)g.ball(.125*d,.154+.045*j,.112+j*.003,.006,.006,.006,trim,6,3)
   if(p.tier===25){
     for(let j=0;j<6;j++){
       const a=.016+j*.018,h=.474-.32*a
       const x=pt(a,h,.174-.17*a-.94*a*a)
       const y=pt(a+.038,h+.046,.15-.43*a)
       const z=pt(a+.012,h-.047,.182-.17*a-a*a)
       g.tri(x,y,z,p.gold,p.trim,base)
       g.rod(x,y,.0028,.001,p.trim,5,false)
     }
   }
   g.rod(pt(0,.269,.18),pt(.001,.476,.182),.003,.009,gold,6)
 }
 g.ball(0,.4,.196,.042,.049,.016,gold,12,6)
 g.ball(0,.4,.209,.029,.035,.014,p.jewel,10,5)
 g.mode=0
}
export function spaulder(g:Geo,d:number,p:Colors){
 g.mode=12
 for(let k=0;k<2;k++){
   const y=-.091+.057*k,w=.128+k*.012
   g.tube(.026*d,y,0,w,w-.008,.066,p.base,16,1.15)
   g.band(.026*d,y,0,w+.003,w,.008,p.gold,16,1.15)
 }
 g.ball(.022*d,.023,0,.137,.103,.166,p.base,16,7,0,tone(p.base,1.22))
 if(!g.compact){
   // Fluted ribs follow the ellipsoid, attached to the upper-arm joint.
   for(const a of [.39,.87,1.33,1.82,2.31,2.77]){
     const rib=(u:number)=>vec((.022+.14*cos(a)*sin(u))*d,.023+.105*cos(u),.169*sin(a)*sin(u))
     for(let j=0;j<5;j++)g.rod(rib(.27+.247*j),rib(.517+.247*j),.0036,.0032,blend(p.gold,0xd3a052,.66),5,false)
   }
   g.ball(.022*d,.038,.163,.019,.023,.011,0xa36c36,8,4)
   g.ball(.022*d,.038,.171,.011,.015,.008,p.jewel,8,4)
 }
 for(let i=0;i<12;i++){
   const knot=(u:number)=>vec((.021+.14*cos(u))*d,.024+.102*sin(u),.004)
   g.rod(knot(i*PI/12),knot((i+1)*PI/12),.009,.009,p.gold,5)
   const t=i*PI/11
   g.ball(d*(.022+.14*cos(t)),.001,.162*sin(t),.007,.007,.007,p.trim,5,3)
 }
 g.mode=0
}
