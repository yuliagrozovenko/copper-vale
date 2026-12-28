import {Geo,vec,cos,sin,blend,tone,tau,type P} from './geo'
import {earth,path,left,right} from './land'

// Ferns share the existing grass cells and the same three wind weights.
// Their distribution never advances the world's scenery/obstacle generator.
export function ferns(g:Geo,low:boolean){
 for(let side of [-1,1])for(let i=0;i<18;i++){
   const z=i<10?-7.15-i*1.52:12.15+(i-10)*1.21
   const x=path(z)+side*(2.43+.75*sin(i*1.89+side)**2)
   const y=earth(x,z)-.028,span=.43+.19*cos(i*4.2)**2
   for(let j=0;j<(low?3:6);j++){
     const a=2.4*j+i*1.89,dx=cos(a),dz=sin(a)
     const blade=(u:number,v:number):P=>vec(x+(dx*u-dz*v)*span,y+span*(1.72*u-1.42*u*u+.34*Math.abs(v)),z+(dz*u+dx*v)*span)
     const accent=blend(0x639643,0xb4ca68,.5+.48*sin(j+i))
     const count=low?3:6
     for(let k=0;k<count;k++){
       const t=k/count,b=(k+1)/count,w=.122*(1-t*t)
       const stem=blade(t,0),tip=blade(b,0),base=blend(0x1d472c,accent,t*.72)
       const h=k===0?0:t<.59?1:2,end=b<.59?1:2
       for(const d of [-1,1]){
         const edge=blade(t+.11,d*w)
         const hue=tone(accent,d>0?.92:1.04)
         g.plant(stem,edge,tip,base,hue,tone(base,1.31),h,end,end)
         if(!low&&k<4)g.plant(stem,blade(t+.041,d*w*.79),edge,base,accent,hue,h,end,end)
       }
     }
   }
 }
}

// Buttercups and anemones at the forest edge. Each petal cups around
// the same centre as the stamens, with matching weights at their seam.
export function flowers(g:Geo,low:boolean){
 for(let side of [-1,1])for(let i=0;i<11;i++){
   const z=-7.19-i*1.52,x=path(z)+side*(2.5+.62*sin(i*1.89+side)**2)
   for(let j=0;j<(low?2:5);j++){
     const a=j*2.4+i*.94,b=x+.38*cos(a),c=z+.45*sin(a),h=.41+.163*sin(4.7*a)
     const y=earth(b,c)-.053,u=b+.077*cos(a),v=c+.103*sin(a)
     const center=vec(u,y+h,v)
     g.plant([b-.012,y,c],[b+.012,y,c],center,0x243b20,0x40572b,0x6d903b,0,0,2)
     g.plant([b,y,c-.011],[b,y,c+.011],center,0x29412a,0x4c6126,0x95ac33,0,0,2)
     const petals=low?5:7
     const ivory=(j+i)%3!==0
     for(let k=0;k<petals;k++){
       const t=a+tau*k/petals,dx=cos(t),dz=sin(t),r=.085+.017*cos(k*8.6)
       const pt=(d:number,w:number,rise:number)=>vec(u+dx*d-dz*w,y+h+rise+.023*dx+.008*dz,v+dz*d+dx*w)
       const root=pt(.018,0,.006),l=pt(.77*r,-.034,.028),right=pt(.77*r,.034,.028)
       const base=ivory?0xf9bd68:0xc1420c,tip=ivory?0xfffbea:0xff9813
       g.plant(center,l,right,base,ivory?0xeedcd9:0xef6b0f,tip)
       if(!low)g.plant(l,pt(r,0,.046),right,tip,ivory?0xffffff:0xffd24f,tip)
       g.plant([u,y+h+.038,v],root,pt(.011,.016,.006),0xffda28,0xee7e0b,0x913e04)
     }
   }
 }
}

// Sparse in deep water, denser at the camera-facing bend. Adjacent water
// triangles share corners so the displacement produces no T-junctions.
export function riverbed(g:Geo,low:boolean){
 const rows=low?7:13,cols=low?21:40
 const at=(i:number,j:number):P=>vec(i===0?-48:i===cols?49:-24+48*(i-1)/(cols-2),
   0,j===0?-12:j===rows?28:-5+16*(j-1)/(rows-2))
 g.mode=1
 for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
   g.quad(at(i,j),at(i+1,j),at(i+1,j+1),at(i,j+1),0x2299a1)
 }
 // Prop tag 16 is only used outside a skeleton and outside a grass tile.
 g.mode=16
 for(const x of [-10.1,-7.2,-4.75,4.2,6.1,8.62,10.45]){
   for(const south of [true,false]){
     const z=south?left(x)+1.16:right(x)-1.12
     for(let k=0;k<(low?2:4);k++){
       const turn=x*2.12+k*2.47,u=x+cos(turn)*.48,v=z+sin(turn)*.36
       const r=k===0?.34:.24+.063*cos(turn)
       const center=vec(u,.052,v),green=blend(0x214f3a,0x557c3a,.5+.49*sin(turn))
       const n=low?7:12
       const outline=(j:number)=>vec(u+r*cos(turn+5.9*j/n),.073+.013*sin(j*2.72),v+r*.85*sin(turn+5.9*j/n))
       for(let j=0;j<n;j++)g.tri(center,outline(j),outline(j+1),tone(green,.71),tone(green,1.2),blend(green,0x98b952,.54))
       if(k)continue
       const count=low?6:14
       for(let j=0;j<count;j++){
         const a=j*2.4+turn,openness=j/count
         const petal=(t:number,d:number,h:number)=>vec(u+t*cos(a)-d*sin(a),.067+h,v+t*sin(a)+d*cos(a))
         const b=petal(.066,-.042,.057),c=petal(.066,.042,.057)
         const head=petal(.061+.104*openness,0,.159-.081*openness)
         g.tri(b,c,head,0xdf77a0,0xffcbcd,0xfff5ec)
         g.tri(center,b,c,0xffc257,0xdb6791,0xffe6d3)
       }
     }
   }
 }
 g.mode=0
}

export const stream=`
vec3 runningWater(vec3 ray,vec3 sun,vec3 mist,float sh,float dist){
 float tick=time*climate.w;
 vec2 flow=p.xz+vec2(tick*.82,0.);
 float bank=1.;
 if(abs(p.x)<27.&&abs(p.y)<.2){
   float nearZ=-3.6+.86*sin(p.x*.35)+.52*sin(p.x*.8);
   float farZ=9.4+.65*sin(p.x*.42)+.45*sin(p.x*.96);
   bank=smoothstep(-.5,2.1,min(p.z-nearZ,farZ-p.z));
 }
 float wash=noise(flow*vec2(.81,3.8));
 float sway=sin(flow.x*2.36+flow.y*1.31+wash*1.8);
 vec2 slope=vec2(.068*sway,.111*cos(7.7*flow.y+wash*6.28-tick*1.45));
 float foam=(1.-smoothstep(.0,.32,bank))*smoothstep(.54,.89,wash)*.56;
 if(dist<24.&&climate.z<.5){
   vec2 current=flow*vec2(2.84,8.71)+vec2(wash*2.,tick*.64);
   float eddy=noise(current);
   slope+=vec2(eddy-.5,noise(current*1.79)-.5)*.216;
   foam+=(1.-bank)*smoothstep(.59,.87,eddy*.44+wash*.56);
   if(climate.x>.02&&climate.w>.5){
     vec2 cell=p.xz*1.69;
     float seed=hash(floor(cell)),k=fract(tick*1.23+seed);
     vec2 radius=fract(cell)-.5+.09*vec2(sin(seed*17.),cos(seed*13.));
     float edge=abs(length(radius)-k*.41);
     float ring=(1.-smoothstep(.007,.036,edge))*(1.-k)*climate.x;
     slope+=.76*radius*ring;
     foam+=ring*.48;
   }
 }
 vec3 n=normalize(vec3(slope.x,1.,slope.y));
 vec3 refl=reflect(ray,n);
 float fresnel=.073+.83*pow(1.-clamp(-dot(ray,n),0.,1.),4.);
 float clear=1.-climate.x*.51;
 vec3 water=mix(vec3(.149,.498,.393),vec3(.017,.244,.269),bank);
 water+=vec3(.092,.188,.169)*(wash+.2*sway)*clear;
 vec3 sky=mix(vec3(.665,.775,.82),vec3(.16,.42,.69),smoothstep(.0,.83,refl.y));
 sky=mix(sky,mist,.28+.39*climate.x);
 if(abs(p.x)<21.&&p.z<13.&&p.z> -6.){
   // Approximate the silhouette of the raised bridge and its piers
   // along the reflected ray without a second camera or texture.
   vec2 meet=p.xz+refl.xz*(1.72/max(.14,refl.y));
   float bridge=(1.-smoothstep(1.69,1.96,abs(meet.x)))*step(-6.,meet.y)*step(meet.y,12.5);
   float poles=abs(abs(meet.x)-1.63);
   bridge=max(bridge,(1.-smoothstep(.031,.158,poles))*step(.18,fract(meet.y*.27)));
   sky=mix(sky,vec3(.126,.096,.073),bridge*.87);
   if(climate.z<.5){
     float bankLight=noise(vec2(meet.x*.44+refl.z*2.,refl.y*2.1));
     sky=mix(sky,vec3(.097,.181,.144),.73*(1.-smoothstep(.05,.46*bankLight+.14,refl.y)));
   }
 }
 float sheen=pow(max(0.,dot(refl,sun)),78.);
 vec3 col=mix(water,sky,fresnel);
 col+=vec3(1.,.817,.572)*sheen*1.18*clear*(1.-night);
 col+=vec3(.526,.648,.62)*foam;
 return col*(1.-sh*.32);
}
`
