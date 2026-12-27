import {Geo,PI,blend,cos,sin,tone,vec,type P} from './geo'
import type {palette} from './regalia'

type Colors=ReturnType<typeof palette>

// All details are part of the existing indexed skin. The ridge normals
// catch highlights from opposite sides as a bracer turns in the light.
export function vambrace(g:Geo,p:Colors,side:number){
 g.mode=12
 const dark=tone(p.base,.52),light=blend(p.base,p.trim,.43)
 for(let row=0;row<3;row++){
   const h=-.211+.058*row,r=.066+.011*row
   const pt=(u:number,y:number,offset:number)=>vec(side*(r*cos(u)+offset),h+y,r*sin(u))
   const root=pt(0,-.015,.009),peak=pt(0,.068,.035)
   for(const d of [-1,1]){
     const lip=pt(.89*d,.039,.005),rim=pt(.69*d,.079,.011)
     g.tri(root,lip,peak,dark,p.base,d<0?light:p.gold)
     g.tri(peak,lip,rim,light,dark,p.base)
     g.tri(root,lip,pt(.87*d,.047,.005),p.trim,p.gold,p.trim)
   }
   g.rod(root,peak,.003,.0045,p.gold,4,false)
 }
 g.mode=0
}

// A raised collar with a pair of articulated clasps. Preserve the central
// motif of every armour set, especially the late-game breastplates.
export function clasps(g:Geo,p:Colors){
 g.mode=12
 for(const d of [-1,1]){
   const at=(u:number,y:number,z:number)=>vec(d*u,y,z)
   const top=at(.149,.564,.105),base=at(.131,.437,.181)
   const gem=at(.137,.502,.185),tip=at(.137,.502,.199)
   const left=at(.095,.516,.166),right=at(.18,.495,.133)
   g.tri(top,right,gem,p.trim,p.base,p.gold)
   g.tri(top,left,gem,p.trim,tone(p.base,.47),p.gold)
   g.tri(base,right,gem,p.gold,p.base,p.trim)
   g.tri(base,left,gem,p.gold,p.base,p.trim)
   const ring:P[]=[at(.137,.534,.183),at(.16,.502,.181),at(.137,.473,.187),at(.113,.502,.183)]
   for(let j=0;j<4;j++){
     g.rod(ring[j],ring[(j+1)%4],.0035,.0035,p.gold,4,false)
     g.tri(ring[j],ring[(j+1)%4],tip,tone(p.jewel,j<2?.53:.84),p.jewel,p.trim)
   }
   let last=at(.136,.471,.184)
   for(let j=1;j<=9;j++){
     const u=j/9,next=at(.136-.124*u,.471-.034*u-.017*sin(u*PI),.184+.035*u)
     g.rod(last,next,.003,.003,j%2?p.trim:p.gold,4,false)
     last=next
   }
 }
 g.mode=0
}

export function looseStrands(g:Geo,p:Colors,look:number){
 if(look===9)return // Closed visor.
 const c=[p.hair,0x462331,0xa63626,0x1e1e3a,0xb7dcf6,0xf9ead9,0xd4c7ff,0x682418,0x271d21][look]??p.hair
 const long=look===6||look===7||look===8
 g.mode=15
 for(const d of [-1,1])for(let i=0;i<5;i++){
   const q=i*.25,x=d*(.117-.075*q)
   // Each tapered lock has two differently shaded faces. Its roots are
   // inside the existing hair mass and its tips use the hair wind shader.
   const spine=[
     vec(x*.47,.289,-.051),vec(x,.246,-.15+.036*(1-q)),
     vec(x*1.1,.111,-.189+.052*(1-q)),
     vec(x*1.26,.008-.077*q,-.221+.073*(1-q)),
     vec(x*1.19+.016*sin(4*i),long?-.24-.122*q:-.07-.084*q,long?-.363+.07*(1-q):-.235+.075*(1-q))
   ]
   let a=spine[0],b=a,ridge=a
   const glint=blend(c,p.trim,.1+.17*q)
   for(let j=1;j<spine.length;j++){
     const [u,y,z]=spine[j],w=[0,.011,.014,.009,0][j]
     const left=vec(u-w,y,z),right=vec(u+w,y,z),tip=vec(u,y,z-w)
     g.quad(a,ridge,tip,left,c,glint);g.quad(ridge,b,right,tip,tone(c,.57),c)
     a=left;b=right;ridge=tip
   }
 }
 g.mode=0
}

// Match the folds and hem of mantle() so the embroidery shares the same
// wind deformation, cape joint and train weights in both renderers.
export function brocade(g:Geo,p:Colors){
 g.mode=13
 function at(x:number,t:number):P{
   return [x*(.177+.136*t),.523-1.177*t+.199*x*x*t-.07*Math.abs(x)*t,
     -.217-.177*t-(.012+t*.011)*cos(3.14159*(4*x+.14*t))+x*x*.016]
 }
 for(let i=0;i<16;i++){
   const x=(i+.5)/8-1,span=i%2?.028:.041
   const a=at(x,.903-span),b=at(x+.056,.903),c=at(x,.903+span),d=at(x-.056,.903)
   const center=at(x,.903)
   g.tri(a,b,center,p.gold,p.trim,p.cape);g.tri(b,c,center,p.gold,p.trim,p.cloth)
   g.tri(d,c,center,p.gold,p.trim,p.cloth);g.tri(a,d,center,p.gold,p.trim,p.cape)
 }
 for(const d of [-1,1])for(let j=0;j<7;j++){
   const t=.114+j*.099
   g.quad(at(.884*d,t),at(.903*d,t),at(.903*d,t+.099),at(.884*d,t+.099),p.gold,p.trim)
   g.tri(at(.897*d,t),at(.897*d,t+.058),at(.82*d,t+.094),p.gold,p.trim,p.cape)
 }
 g.mode=0
}

// Omit caps hidden under the next ring. Only one mesh for the entire LOD.
export function silhouette(g:Geo,p:Colors,weaponColor:number){
 g.mode=0
 g.band(0,.066,0,.197,.133,.82,p.cloth,5,.65)
 g.band(0,.866,0,.162,.263,.54,p.base,6,.71)
 g.band(0,1.376,0,.28,.119,.172,p.gold,6,.73)
 g.tube(0,1.513,0,.119,.121,.302,p.hair,5,1.07,0,p.hair,false)
 g.tube(0,1.815,0,.121,0,.063,p.hair,5,1.07,0,p.hair,false)
 g.quad([-.296,.283,-.324],[.296,.283,-.324],[.18,1.452,-.155],[-.18,1.452,-.155],p.cloth,p.cape)
 for(const d of [-1,1]){
   g.rod([d*.229,1.4,0],[d*.35,.87,.17],.131,.082,p.base,4,false)
   g.tri([d*.173,1.446,-.067],[d*.407,1.58,-.054],[d*.329,1.312,.064],p.gold,p.trim,p.base)
 }
 if(weaponColor)g.rod([.35,.85,.155],[.91,1.6,.47],.056,.002,weaponColor,3,false)
}
