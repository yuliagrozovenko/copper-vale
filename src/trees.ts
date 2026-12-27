import {Geo,vec,cos,sin,tone,tau,blend,r as drawSample,type P} from './geo'

// Use a separate deterministic seed so a quality change does not move trunks.
export function broadleaf(g:Geo,x:number,y:number,z:number,h:number,color:number,low=false){
 let seed=(x*98231+z*132541)|0
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const bark=0x5d4434
 const pt=(a:number,r:number,k:number)=>vec(x+cos(a)*r*h,y+k*h,z+sin(a)*r*h)
 g.mode=0
 const lean=pt(1,.044,.39)
 g.rod([x,y-.35,z],lean,h*.05,h*.026,bark,8,false)
 const canopy=(p:P,a:number,r:number)=>{
   const [u,v,w]=p
   // Smooth the solid crown so adjoining faces share vertices. The folded
   // leaves below retain separate colours and normals along the silhouette.
   g.mode=11
   for(let j=0;j<(low?2:3);j++){
     const t=a+j*(low?2.99:2.15),s=r*((low?.64:.53)+.22*rand())
     // The first lobe carries the outer contour. Its upper neighbours
     // overlap it, so they need fewer latitude rings. Jittered soft
     // ellipsoids consume 4*sides*bands global samples, preserve the
     // exact world seed for the next tree and its collision footprint.
     const sides=low?5:6,full=low?3:4,bands=j?full-1:full
     g.ball(u+.46*r*cos(t),v+.26*j*r,w+.46*r*sin(t),s,s*(j?.805:.73),s,tone(color,.49),sides,bands,.27,tone(color,1.14+.26*rand()),j>0&&bands>2,true)
     for(let k=4*sides*bands;k<4*sides*full;k++)drawSample()
   }
   for(let i=0;i<(low?15:62);i++){
     const t=rand()*tau,d=r*(.54+.71*rand()),k=(rand()-.44)*r
     const root=vec(u+cos(t)*d,v+k,w+sin(t)*d)
     const end=vec(root[0]+.39*cos(t),root[1]-.11+.24*rand(),root[2]+.39*sin(t))
     const c=tone(color,.58+.74*rand()+k/r*.29)
     // Keep the folded leaves on the silhouette. Use one wider blade
     // for leaves buried in the crown instead of two overlapping faces.
     // Do not draw a second layer of individual leaves inside the
     // solid crown. Consume the same samples to preserve its outline.
     if(d<r*.803||d<r*.984&&i%3!==0)continue
     const folded=!low&&d>r*1.175,width=folded||low?.174:.254
     g.tri(root,[root[0]-width*sin(t),root[1]+width*1.21,root[2]+width*cos(t)],end,tone(c,.57),c,blend(c,0xffcf6b,.186))
     if(folded)g.tri(root,end,[end[0]+.128*sin(t),end[1]-.136,end[2]-.128*cos(t)],tone(c,.72),c,tone(c,.82))
   }
 }
 for(let i=0;i<(low?7:9);i++){
   const a=i*2.399+rand()*.32,layer=low?i*4/3:i
   const middle=pt(a,.14,.49+.034*layer),tip=pt(a,.336-.012*layer,.54+.041*layer+.055*rand())
   g.mode=0
   // Fine shoots end under the crown. Leave the outline and all leaf
   // samples untouched while reducing the cross section of buried twigs.
   g.rod(pt(a,.136,.003),[x,y+h*.153,z],.018,h*.038,bark,4,false)
   g.rod(lean,middle,h*.024,h*.014,bark,low?4:5,false)
   g.rod(middle,tip,h*.015,h*.004,bark,3,false)
   if(!low&&i%2===0)for(const side of [-1,1]){
     const twig=pt(a+side*.4,.26,.55+i*.04)
     g.rod(middle,twig,.054,.005,bark,4,false)
   }
   canopy(tip,a,h*(.107+.059*rand()))
 }
 canopy(pt(1,.061,.942),0,h*.184)
 g.mode=0
}
export function fir(g:Geo,x:number,y:number,z:number,h:number,c:number,remote:boolean){
 // Branch ends are embedded in the trunk and needles. Sample the tapered
 // tips more sparsely and keep the base silhouette on distant trees.
 const boughs=remote?12:40
 for(let i=0;i<boughs;i++){
   const q=i/boughs,a=2.4*i,r=h*(.221-.19*q)*(.9+.12*sin(43*i)),b=y+h*(.294+.744*q)
   const tip=vec(x+r*cos(a),b-.033*h,z+r*sin(a))
   g.mode=0
   if(!remote&&q<.28)g.rod([x,b,z],tip,.027,.003,0x56372b,4,false)
   g.mode=11
   // Broaden the outer sprays rather than stacking multiple coplanar
   // faces under the same needles. Preserve full detail at the tree base.
   const steps=remote?(q>.19?1:2):q>.79?1:q>.48?2:q>.16?3:4
   const hue=tone(c,.83+.27*sin(i*31.7)+.39*q)
   const co=cos(a),si=sin(a)
   for(let j=0;j<steps;j++){
     const d=(j+.2)/steps,w=(remote?.207:.176)*(1.-d)*h+.043
     const at=(u:number,v:number,t:number)=>vec(x+(r*d+t)*co-u*si,b+v-.038*d*h,z+(r*d+t)*si+u*co)
     for(const side of [-1,1]){
       g.tri(at(0,.37*w,0),at(w*.68*side,-.51*w,w*.68),at(0,0,.92*w),tone(c,.44),hue,tone(hue,1.24))
     }
   }
 }
 g.mode=0
}
