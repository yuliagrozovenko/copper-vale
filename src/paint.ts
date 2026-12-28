import {stream} from './river'
import {finishes} from './surface'
import {ShaderMaterial} from '@babylonjs/core/Materials/shaderMaterial'
import type {Scene} from '@babylonjs/core/scene'
import type {RawTexture} from '@babylonjs/core/Materials/Textures/rawTexture'
import type {AbstractMesh} from '@babylonjs/core/Meshes/abstractMesh'
export const vertexSource=`
precision highp float;
attribute vec3 position;
attribute vec2 normal;
attribute vec4 color;
uniform mat4 world,worldViewProjection;
uniform mat4 jointPose[14];
uniform vec3 eye,avatar;
uniform float time;
varying vec3 p,N,base,rest;
uniform vec4 solar,climate;
varying float materialId,creature;
#define mode materialId
void main(){
 vec3 a=position;
 float tag=floor(color.a*255.+.5),index=0.;
 bool terrain=tag>=64.&&tag<96.;
 if(terrain){a*=32767./256.;tag-=64.;}
 if(tag>=96.){
    a*=32767./16384.;
    if(tag>=236.){
      index=1.+floor((tag-236.)*.5);
      tag=mod(tag,2.)<.5?36.:44.;
    }else{
      float joint=floor((tag-96.)/10.);
      index=joint+1.;
      tag-=96.+joint*10.;
      tag=tag>8.5?32.:tag<.5?0.:tag<1.5?4.:tag+10.;
    }
 }
 creature=step(31.5,tag);
 mode=tag-32.*creature;
 creature*=2.;
 // Keep the entire sky dome inside the far plane, even at the world edges.
 if(mode==9.)a+=eye;
 rest=a;
 if(mode==8.&&a.x< -260.){
   vec3 seed=a-vec3(color.rg*.0625,0.);
   float snow=step(.01,climate.y),fall=mix(13.2,1.04,snow);
   float mass=fract(seed.x*153.);
   // An integral of the wind keeps drops continuous as a squall builds.
   float gust=sin(.83*time);
   vec3 drift=vec3(1.81*time-1.42*cos(time*.83),0.,.46*time+.57*sin(time*.74));
   vec3 q=seed+drift+vec3(300.,-time*fall*(.87+.28*mass),0.);
   vec3 span=vec3(19.,11.,19.);
   q=mod(q-eye+span*.5,span)-span*.5;
   vec2 axis=normalize(q.xz+vec2(.0001));
   bool removeDrop=mass>climate.x+climate.y||length(q)<1.76;
   float r=mix(.012,.036,snow)*(.84+.38*mass);
   q.xz+=vec2(axis.y,-axis.x)*(color.r-.5)*r;
   q+=color.g*mix(vec3(-.042-.027*gust,.31,-.011-.009*cos(time*.74)),vec3(.014,.036,.014),snow);
   q.xz+=snow*.66*vec2(sin(time+seed.x),cos(time*1.72+seed.z));
   if(removeDrop)q=vec3(0.,-210.,0.);
   p=q+eye;mode=30.;base=mix(vec3(.55,.648,.738),vec3(.92,.948,1.),snow);N=vec3(0.,1.,0.);
   gl_Position=worldViewProjection*vec4(p,1.);return;
 }
 if(creature<.5&&index==10.)a*=vec3(.873,.878,.914);
 if(creature<.5&&(index==3.||index==7.))a.xz*=.916;
 if(creature<.5&&(index==4.||index==8.))a.xz*=.948;
 // Fade foreground branches, lanterns and pillars like creatures. Exclude
 // snow, leaves (separate cutout) and everything attached to the player.
 if(terrain&&(a.x+world[3].x< -85.&&a.z>8.||a.x+world[3].x>101.&&a.z>8.||a.z>47.||a.z< -34.&&abs(a.x)>28.)&&(mode==0.||mode==4.||mode==12.))creature=1.;
 bool floating=mode==16.&&index==0.&&!terrain;
 if((mode==1.&&abs(a.y)<.01&&abs(a.x)<50.&&a.z<=28.)||floating){
   float phase=time*climate.w;
   float strength=.029+.023*climate.x;
   float taper=1.-smoothstep(21.,45.,abs(a.x));
   a.y+=strength*taper*(sin(a.x*.86+a.z*.72+phase*1.13)+.52*sin(a.z*1.21-phase*1.67));
   if(floating)mode=0.;
 }
 if(mode==1.&&a.x< -80.)a.y+=.21*sin(a.x+a.z+time*1.14*climate.w);
 if(mode==25.&&a.z< -299.&&!terrain){
    float j=floor(-a.z-299.5),wing=a.x,tail=a.z+300.+j;
    float phase=j*2.39996+time*(.61+fract(j*.39)*.42)*climate.w;
    float side=mod(j,2.)<.5?-1.:1.;
    vec2 nest=vec2(side*(2.77+mod(j*1.73,3.8)),-8.17-mod(j*4.74,11.));
    vec2 pos=nest+vec2(cos(phase)*.93,sin(phase*1.65)*1.17);
    vec2 away=pos-avatar.xz;
    float lift=1.-smoothstep(.0,5.3,dot(away,away));
    float flap=.94*sin(time*17.*climate.w+j*4.);
    vec2 axis=vec2(cos(phase),sin(phase));
    pos+=axis*wing*cos(flap)+vec2(-axis.y,axis.x)*tail+away*lift*.5;
    float h=1.58+.25*sin(phase*2.4)+abs(wing)*sin(flap)+.52*lift;
    p=vec3(pos.x,h,pos.y);
    N=vec3(0.,1.,0.);mode=4.;base=color.rgb*(.85+.15*sin(phase));
    gl_Position=worldViewProjection*vec4(p,1.);return;
 }
 if(mode==31.){
    // Only the two contact patches use this tag. Never dither bird
    // silhouettes, rigged weapons or arena warning decals.
    rest.xz/=creature>.5?vec2(.312,.21):vec2(.24,.153);
    mode=7.;creature=-1.;
 }else if(mode>25.5){
    float j=mode-26.,angle=time*.147+j*.154;
    a.y=a.y*sin(time*5.+j*.7)+12.+j*.62+cos(time+j);
    a.xz=vec2(sin(angle)*(19.-a.x)+cos(angle)*a.z,22.+cos(angle)*(19.-a.x)-sin(angle)*a.z);
    mode=7.;
 }else if(mode>21.5){
    float j=mode-22.;
    if(a.x>180.&&a.z>6.&&a.z<44.){
      // Use the rounded layer and colour tag, never a per-vertex wrapped position.
      float layer=floor((a.y-13.)/.66+.15);
      a.x+=1.36*sin(.95*time+j+layer*.71);
      a.y=13.84+mod(layer*.66-time*1.1+j*2.7+1300.,12.5)+(a.y-13.-layer*.66);
      a.z+=1.41*cos(time*.7+j);
    }else if(a.x< -129.&&a.z>6.&&a.z<44.){
      // z and y stay fixed along the fish's spine.
      a.x+=3.8*sin(time*.51+j*1.77+a.z*.5);
      a.y+=.46*cos(.87*time+a.z);
      a.z+=.135*sin(4.5*time+a.x*5.);
    }else if(a.x< -84.&&a.z>6.&&a.z<44.){
      float phase=time*1.41+j*1.77+floor(a.x*.5);
      a+=vec3(cos(phase)*.82,.52*sin(phase*1.1),sin(phase)*.55);
    }else if(a.x>100.&&a.z>8.&&a.z<44.||(abs(a.x-42.)<21.||abs(a.x+7.)<20.)&&a.z>90.){
      vec3 center=floor(a*4.+.5)*.25,offset=a-center;
      center.x+=1.36*sin(.95*time+j+center.z*.7);
      center.y+=3.91-mod(.96*time+j*.83+center.x*.356,7.82);
      center.z+=1.41*cos(time*.7+j);
      a=center+offset*smoothstep(.88,2.1,distance(center,eye));
    }else if(a.x>=-75.&&a.x<=-36.&&a.z>90.){
      a.y+=mod(1.7*time+j*1.41+a.x*5.,7.1)-2.4;
      a.x+=.45*sin(j+time*2.7+a.z);
    }else if((a.x>80.&&a.z>82.)||(a.x< -75.&&a.z>47.)||(a.x>80.&&a.z< -80.)){
      a.x+=1.17*sin(time*.833+j+a.z*.7);
      a.y+=3.91-mod(1.16*time+j*.83+a.x*.356,7.82);
      a.z+=1.71*cos(time*.7+j);
    }else a+=vec3(1.4*sin(time*.71+j),1.65*sin(time*.4+j),1.2*cos(time*.62+j));
    mode=4.;
 }
 if(mode==13.&&terrain&&a.x+world[3].x< -75.){
   a.x+=.168*sin(time*2.6+a.y*.96+a.z*2.)+.105*cos(time*1.5+a.z*3.);
 }
 bool meadow=terrain&&mode>=16.&&mode<=18.;
 if(mode==3.||meadow){
   float tip=meadow?(mode-16.)*.5:clamp((color.g-.29)*3.2,0.,1.);
   mode=3.;
   if(tip>0.&&climate.w>0.){
     vec2 here=a.xz+world[3].xz;
     float wave=dot(here,vec2(.73,.41))-time*2.04;
     float sweep=sin(.43*here.x-.68*here.y+time*.94);
     wave+=.45*sweep;
     float gust=sin(wave);
     if(climate.z<.5)gust+=.29*sin(2.71*wave+.68*here.y+time);
     float flex=tip*(.073+.102*climate.x)*gust;
     a.xz+=flex*vec2(.91,.42+.21*sweep);
     a.y-=flex*flex*.86;
     if(terrain){
       vec2 d=here-avatar.xz;
       float bend=tip*(1.-smoothstep(.015,.68,dot(d,d)));
       a.xz+=d*bend*.63;
       a.y-=.133*bend;
     }
   }
 }
 if(terrain&&mode==13.&&a.x>84.&&a.z< -30.)a.z+=.065*sin(time*2.9+a.x*5.+a.y*2.);
 if(mode==10.) a.y+=.061*sin(time*10.+a.x*13.+a.y*6.);
 if(mode==13.){
   float loose=clamp(.32-a.y,0.,1.);
   a.z+=.042*loose*sin(time*2.89+a.x*6.+a.y*4.);
   if(index>0.&&a.z<-.16){
     a.x+=loose*loose*.026*sin(time*3.1+a.y*6.);
     a.z-=.028*loose*cos(a.x*38.+time*2.3+a.y*5.);
   }
 }
 if(mode==4.&&a.x< -132.&&a.x> -176.&&a.z>6.&&a.z<44.){
   a.y+=mod(time*1.45+a.x*5.,6.)-1.6;
   a.x+=.34*sin(time+a.z*2.);
 }
 if(mode==16.||mode==17.){
   float blink=1.-smoothstep(.012,.097,abs(mod(time+1.24+abs(world[3].x)*.41,4.27)-2.13));
   a.y=mix(a.y,.136+.077*abs(a.x),blink);
   a.z-=.006*blink;
   mode=mode==17.?4.:14.;
 }
 if(mode==15.)a.x+=.015*(1.-smoothstep(-.16,.19,a.y))*sin(time*2.58+a.z*6.);
 if(mode==11.){
    float bough=(.27*smoothstep(.15,.83,a.y)+.73*smoothstep(1.7,9.,a.y))*climate.w;
    float gust=sin(dot(a.xz+world[3].xz,vec2(.73,.41))-time*2.04-.21*a.y);
    a.x+=(.102+.216*climate.x)*gust*bough;
    if(climate.z<.5)a.z+=.048*sin(time*2.71+a.z*2.6+a.y)*bough;
 }
 if(mode==6.) a.z+=.044*sin(time*3.+a.x*2.)+.057*cos(time*2.7+a.y*1.13);

 vec3 local=vec3(normal,1.-dot(abs(normal),vec2(1.)));
 local.xy-=sign(local.xy)*max(-local.z,0.);
 local=normalize(local);
 if(mode==18.){
    vec2 cheek=vec2(abs(a.x)-.062,a.y-.106);
    float cheekbone=1.-smoothstep(.006,.054,length(cheek));
    local=normalize(vec3(a.x*1.07+sign(a.x)*cheek.x*.67*cheekbone,
          (a.y-.152)*.81+cheek.y*cheekbone,a.z-.013));
    mode=14.;
 }
 if(index>.5){
   mat4 joint=jointPose[int(index)-1];
   // The mantle and its stitching share a second transform at the hem.
   if(creature>1.5)creature+=jointPose[13][0].x;
   else if(index==11.){
     float w=1.-smoothstep(-.52,.36,a.y);
     joint=joint*(1.-w)+jointPose[11]*w;
   }
   a=(joint*vec4(a,1.)).xyz;
   local=mat3(joint)*local;
 }
 p=(world*vec4(a,1.)).xyz;
 N=mat3(world)*local; base=color.rgb;
 gl_Position=worldViewProjection*vec4(a,1.);
}`
// Keep the terrain, sky and telegraphs near the player together. Compiling all
// 30 regions as a single fragment program can time out on integrated GPUs.
export function landscape(x:number,z:number){
 if(z<-24)return 'south'
 if(z>45)return 'north'
 if(z>0&&x<-81)return 'west'
 if(z>0&&x>92)return 'east'
 return 'vale'
}
type Landscape=ReturnType<typeof landscape>
export const fragmentFor=(area:Landscape)=>`
precision highp float;
varying vec3 p,N,base,rest;
uniform vec4 solar,climate;
varying float materialId,creature;
uniform vec3 eye,avatar;
uniform vec4 stride;
uniform vec4 castPose[8];
float penumbra(vec2 q,vec2 a,vec2 b,float radius,float blur){
 vec2 axis=b-a;
 float u=clamp(dot(q-a,axis)/max(.0001,dot(axis,axis)),0.,1.);
 vec2 d=q-a-u*axis;
 float inner=max(0.,radius-blur),outer=radius+blur;
 return 1.-smoothstep(inner*inner,outer*outer,dot(d,d));
}
float beastShade(vec4 axis,vec4 params,vec2 light){
 if(params.z<=0.||abs(params.x-p.y)>.92)return 0.;
 vec2 q=p.xz+(p.y-params.x)*light;
 if(dot(q-axis.xy,q-axis.xy)>86.)return 0.;
 float shape=penumbra(q,axis.xy-vec2(params.w,0.),axis.zw+vec2(params.w,0.),params.y,.18);
 return shape*params.z;
}
uniform vec4 hazard;
uniform float time;
uniform sampler2D shadows,oasisDepth,snowDepth,groveDepth,tempestDepth,abyssDepth,clockDepth,lionDepth;
uniform float night;
uniform vec4 lightning;
uniform vec4 beaconLight;
${area==='vale'?'uniform vec3 westLamps,eastLamps;':''}
float hash(vec2 p){
 vec3 p3=fract(vec3(p.xyx)*.1031);
 p3+=dot(p3,p3.yzx+33.33);
 return fract((p3.x+p3.y)*p3.z);
}
float noise(vec2 p){
 vec2 a=floor(p),t=fract(p);t=t*t*(3.-2.*t);
 return mix(mix(hash(a),hash(a+vec2(1,0)),t.x),mix(hash(a+vec2(0,1)),hash(a+1.),t.x),t.y);
}
// Single, slowly fading cloud discharge. The stroke stays fixed in world space.
vec3 discharge(vec3 ray){
 float h=ray.y,face=dot(ray.xz,lightning.xy);
 vec3 light=vec3(.11,.145,.2)*(.3+max(0.,face));
 if(h>.012&&h<.81&&face>.46){
   float side=dot(ray.xz,vec2(lightning.y,-lightning.x));
   vec2 path=vec2(h*14.,lightning.w);
   float zig=.115*(noise(path)-.5)+.047*(noise(path*3.1)-.5);
   if(climate.z<.5)zig+=.023*(noise(path*9.7)-.5);
   float stroke=side-.15*(h-.26)-zig;
   float halo=exp(-19.*abs(stroke));
   float core=1.-smoothstep(.001,.004,abs(stroke));
   if(climate.z<.5&&h<.43){
     float fork=abs(stroke+(.43-h)*.51+.026*(noise(path*2.)-.5));
     core+=.68*(1.-smoothstep(.0008,.003,fork))*smoothstep(.14,.43,h);
   }
   float fade=smoothstep(.012,.065,h)*(1.-smoothstep(.43,.81,h));
   light+=fade*(vec3(.85,.96,1.)*core+vec3(.22,.35,.55)*halo);
 }
 return light*lightning.z;
}
${finishes}
${stream}
float shade(vec2 uv,float bias){
 vec2 a=texture2D(shadows,uv).rg;
 return smoothstep(.0,.13,(a.x*256.+a.y)*64./257.-10.-p.y-bias);
}
float shadow(vec3 norm){
 vec2 uv=(p.xz+vec2(.73,.43)*p.y+vec2(12.,-6.))/144.+.5;
 if(any(greaterThan(abs(uv-.5),vec2(.498))))return 0.;
 float b=.087+.18*(1.-abs(norm.y));
 // The 896 px shadow map already filters the edge in depth.
 if(climate.z>.5)return shade(uv,b);
 vec2 dx=vec2(.00043,0.);
 return .25*(shade(uv-dx,b)+shade(uv+dx,b)+shade(uv-dx.yx,b)+shade(uv+dx.yx,b));
}
${area==='south'?`float oasisShadow(vec2 uv){
 vec2 a=texture2D(oasisDepth,uv).rg;
 return smoothstep(.16,.42,(a.x*256.+a.y)*64./257.-10.-p.y);
}`:''}
void main(){
 // Perspective interpolation can drift by a few ULPs even for constant triangle tags.
 float mode=floor(materialId+.5);
 if(mode>29.){gl_FragColor=vec4(base*(1.-.44*night),1.);return;}
 vec3 dir=p-eye;
 vec3 ray=normalize(dir);float dist=length(dir);
 // Grain lives in bind space to stay glued to the falling limbs.
 if(creature>2.001){
    float fleck=hash(floor(rest.xy*49.)+floor(rest.z*47.)*vec2(.73,.41));
    if(fleck<creature-2.)discard;
 }
 // A creature between the camera and hero must not hide a wind-up or a dodge.
 if(creature>.5&&dist<12.){
    vec3 focus=avatar+vec3(0.,1.16,0.)-eye;
    float u=dot(dir,focus)/max(.001,dot(focus,focus));
    if(u<.93){
       float edge=smoothstep(.57,1.08,length(dir-u*focus));
       if(edge<=.001)discard;
       if(edge<1.&&hash(floor(gl_FragCoord.xy))>edge)discard;
    }
 }
 // Fade foreground foliage along the eye-to-hero line, including overhead leaves.
 if(mode>10.5&&mode<11.5){
    vec3 focus=avatar+vec3(0.,1.16,0.)-eye;
    float u=dot(dir,focus)/max(.001,dot(focus,focus));
    if(u<.96&&length(dir-u*focus)<1.17+.65*u)discard;
 }
 float heavens=step(80.,-avatar.x)*smoothstep(70.,84.,-avatar.z);
 float choir=step(78.,avatar.x)*smoothstep(70.,84.,-avatar.z);
 float town=smoothstep(78.,88.,avatar.x)*smoothstep(28.,33.,-avatar.z);
 // The noon vector matches the direction of the static depth maps.
 vec3 sun=normalize(vec3(-.73+.99*solar.x,.27+.85*abs(solar.y),-.43+.88*solar.z));
 float vitra=smoothstep(270.,278.,-avatar.x)*step(7.,avatar.z)*step(avatar.z,45.);
 float abbey=smoothstep(222.,230.,-avatar.x)*step(7.,avatar.z)*step(avatar.z,45.);
 float raven=smoothstep(174.,182.,-avatar.x)*step(7.,avatar.z)*step(avatar.z,45.)*(1.-abbey);
 float reef=smoothstep(126.,134.,-avatar.x)*step(7.,avatar.z)*step(avatar.z,45.)*(1.-raven)*(1.-abbey);
 float thicket=smoothstep(79.,86.,-avatar.x)*step(6.,avatar.z)*step(avatar.z,44.)*(1.-reef)*(1.-raven)*(1.-abbey);
 float portWind=smoothstep(318.,326.,avatar.x)*step(7.,avatar.z)*step(avatar.z,45.);
 float dream=(1.-portWind)*smoothstep(270.,278.,avatar.x)*step(7.,avatar.z)*step(avatar.z,45.);
 float hanami=smoothstep(222.,230.,avatar.x)*step(7.,avatar.z)*step(avatar.z,45.);
 float wyvern=smoothstep(174.,182.,avatar.x)*step(7.,avatar.z)*step(avatar.z,45.)*(1.-hanami);
 float solara=smoothstep(126.,134.,avatar.x)*step(7.,avatar.z)*step(avatar.z,45.)*(1.-wyvern)*(1.-hanami);
 float palace=smoothstep(96.,102.,avatar.x)*step(7.,avatar.z)*step(avatar.z,45.)*(1.-solara)*(1.-wyvern)*(1.-hanami);
 float polar=smoothstep(82.,90.,avatar.z)*step(abs(avatar.x+7.),22.);
 float garden=smoothstep(82.,90.,avatar.z)*step(abs(avatar.x-42.),22.);
 float kiln=smoothstep(82.,90.,avatar.z)*step(-76.,avatar.x)*step(avatar.x,-34.);
 float vale=(1.-kiln)*smoothstep(61.,77.,-avatar.x)*smoothstep(42.,49.,avatar.z);
 float city=smoothstep(61.,76.,avatar.x)*smoothstep(43.,49.,avatar.z);
 float lotus=vale*smoothstep(84.,90.,avatar.z);
 float autumn=city*smoothstep(82.,90.,avatar.z);
 float port=smoothstep(78.,88.,-avatar.x)*smoothstep(27.,31.,-avatar.z)*(1.-smoothstep(71.,78.,-avatar.z));
 float selene=(1.-smoothstep(18.1,21.8,abs(avatar.x)))*smoothstep(70.,84.,-avatar.z);
 float phoenix=(1.-town)*step(20.,avatar.x)*smoothstep(68.,80.,-avatar.z);
 float prism=(1.-heavens)*(1.-town)*(1.-step(-20.,avatar.x))*smoothstep(69.,80.,-avatar.z);
 float abyss=(1.-heavens)*(1.-port)*smoothstep(20.,34.,-avatar.x)*smoothstep(30.,36.,-avatar.z);
 float storm=(1.-phoenix)*(1.-town)*smoothstep(20.,34.,eye.x)*smoothstep(30.,41.,-eye.z);
 float moon=(1.-phoenix)*(1.-town)*(1.-storm)*smoothstep(42.,60.,eye.x)*(1.-smoothstep(-10.,-5.,eye.z));
 float grove=(1.-polar)*(1.-kiln)*(1.-vale)*smoothstep(40.,51.,eye.z)*(1.-smoothstep(-15.,12.,eye.x));
 float winter=(1.-polar)*(1.-garden)*(1.-kiln)*(1.-vale)*(1.-city)*smoothstep(40.,51.,eye.z)*(1.-grove);
 float bloom=(1.-city)*smoothstep(23.,35.,eye.x)*smoothstep(-11.,8.,eye.z)*(1.-winter);
 float astral=bloom*smoothstep(19.,31.,eye.z);
 float veil=(1.-city)*smoothstep(47.,59.,eye.x)*smoothstep(1.,11.,eye.z)*(1.-winter);
 float sanctuary=smoothstep(70.,81.,eye.x);
 float coast=(1.-polar)*(1.-kiln)*(1.-vale)*smoothstep(13.,31.,-eye.x)*smoothstep(0.,11.,eye.z)*(1.-grove);
 float forge=coast*smoothstep(50.,62.,-eye.x);
 float sands=(1.-selene)*(1.-phoenix)*(1.-abyss)*(1.-storm)*smoothstep(29.,41.,-eye.z)*(1.-smoothstep(24.,38.,abs(eye.x)));
 float woods=(1.-kiln)*(1.-heavens)*(1.-port)*(1.-vale)*(1.-abyss)*smoothstep(18.,39.,-eye.x)*(1.-coast)*(1.-grove);
 float tomb=(1.-kiln)*(1.-heavens)*(1.-port)*(1.-vale)*(1.-abyss)*smoothstep(52.,61.,-eye.x)*(1.-coast)*(1.-grove);
 float outdoors=(1.-abyss)*(1.-tomb)*(1.-moon);
 float dusk=solar.z*outdoors;
 float wet=climate.x;
 float air=solar.w+.52*wet+.38*climate.y;
 vec3 light=normalize(vec3(-.73+.99*solar.x,.025+max(solar.y,0.)*1.12,-.43+.88*solar.z));
 float glow=max(0.,dot(ray,light));
 vec3 mist=mix(vec3(.673,.694,.735),vec3(.19,.317,.36),woods);
 mist+=vec3(.43,.227,.072)*pow(glow,6.)*(1.-woods);
 mist=mix(mist,mix(vec3(1.,.736,.646),vec3(.375,.353,.625),astral),bloom);
 mist=mix(mist,vec3(.091,.059,.098),tomb);
 mist=mix(mist,vec3(.144,.185,.365),moon);
 mist=mix(mist,mix(vec3(.58,.866,.895),vec3(.53,.225,.21),forge),coast);
 mist=mix(mist,mix(vec3(.30,.33,.62),vec3(.39,.187,.412),sanctuary),veil);
 mist=mix(mist,vec3(1.,.693,.439),sands);
 mist=mix(mist,vec3(.817,.713,.825),winter);
 mist=mix(mist,vec3(.316,.671,.656),grove);
 mist=mix(mist,vec3(.967,.728,.758),storm);
 mist=mix(mist,mist*vec3(.21,.32,.54),night);
 mist=mix(mist,vec3(.036,.318,.476),abyss);
 mist=mix(mist,vec3(.148,.073,.309),prism);
 mist=mix(mist,mix(vec3(.714,.423,.433),vec3(.183,.136,.3),night),city);
 mist=mix(mist,mix(vec3(.942,.801,.675),vec3(.132,.14,.245),night),vale);
 mist=mix(mist,vec3(.978,.858,.723)*(1.-vec3(.836,.793,.664)*night),town);
 mist=mix(mist,mix(vec3(.931,.677,.508),vec3(.076,.199,.303),night),port);
 mist=mix(mist,mix(vec3(.839,.702,.958),vec3(.153,.196,.411),night),selene);
 mist=mix(mist,mix(vec3(.984,.745,.58),vec3(.117,.149,.257),night),phoenix);
 mist=mix(mist,vec3(.946,.483,.259),dusk*(.32+.41*glow));
 mist=mix(mist,vec3(.613,.711,.743)*(1.-.69*night),min(1.,air));
 mist=mix(mist,mix(vec3(.919,.469,.358),vec3(.236,.103,.257),night),choir);
 mist=mix(mist,mix(vec3(.94,.815,.872),vec3(.143,.168,.349),night),lotus);
 mist=mix(mist,mix(vec3(1.,.684,.351),vec3(.047,.231,.303),night),autumn);
 mist=mix(mist,mix(vec3(.943,.875,.831),vec3(.113,.198,.421),night),heavens);
 mist=mix(mist,vec3(.236,.118,.145),kiln);
 mist=mix(mist,mix(vec3(.48,.652,.803),vec3(.083,.175,.34),night),polar);
 mist=mix(mist,mix(vec3(.98,.802,.827),vec3(.184,.157,.362),night),garden);
 mist=mix(mist,mix(vec3(.028,.417,.541),vec3(.035,.117,.274),night),reef);
 mist=mix(mist,mix(vec3(1.,.844,.621),vec3(.084,.133,.295),night),solara);
 mist=mix(mist,mix(vec3(.995,.622,.421),vec3(.123,.094,.291),night),palace);
 mist=mix(mist,mix(vec3(.527,.887,.835),vec3(.118,.317,.442),night),thicket);
 mist=mix(mist,mix(vec3(.79,.858,.855),vec3(.091,.165,.247),night),raven);
 mist=mix(mist,mix(vec3(.985,.793,.806),vec3(.236,.161,.37),night),hanami);
 mist=mix(mist,mix(vec3(.384,.613,.703),vec3(.075,.17,.313),night),abbey);
 mist=mix(mist,mix(vec3(.985,.701,.528),vec3(.21,.156,.361),night),vitra);
 mist=mix(mist,mix(vec3(1.,.715,.424),vec3(.116,.195,.32),night),portWind);
 mist=mix(mist,mix(vec3(.479,.864,.819),vec3(.102,.244,.367),night),dream);
 if(mode>8.5&&mode<9.5){
    vec3 flare=lightning.z>0.?discharge(ray):vec3(0.);
${area==='east'?`    if(portWind>.98){
      float h=max(.01,ray.y);
      vec2 uv=ray.xz/(h+.216);
      vec2 q=uv*vec2(1.74,2.1)+vec2(.071*time,.014*time);
      float bank=noise(q)*.59+.27*noise(q*2.51)+.14*noise(q*5.87);
      float cloud=smoothstep(.43,.731,bank);
      vec3 sky=mix(mist,mix(vec3(.074,.36,.63),vec3(.012,.029,.141),night),smoothstep(.0,.58,h));
      float disk=length(ray-normalize(vec3(.14,.28,1.)));
      sky=mix(sky,mix(vec3(1.,.876,.744),vec3(.216,.195,.386),night),cloud*.78);
      float ribbon=sin(uv.x*2.2+uv.y*.519+time*.21)*.152+.37;
      float aurora=exp(-6.34*abs(h-ribbon))*(.36+.44*noise(uv*vec2(19.,2.55)+time*.124));
      sky+=night*vec3(.033,.74,.513)*aurora;
      sky+=mix(vec3(1.,.641,.19),vec3(.75,.87,1.),night)*(.57*exp(-5.71*disk)+.96*(1.-smoothstep(.066,.072,disk)));
      sky+=vec3(.89,.811,1.)*night*smoothstep(.992,1.,hash(floor(uv*177.)));
      gl_FragColor=vec4(sky+flare,1.);return;
    }
`:''}${area==='west'?`    if(vitra>.98){
      float h=max(.01,ray.y);
      vec2 uv=ray.xz/(h+.19),q=uv*vec2(1.71,4.2)+vec2(.041*time,0.);
      float cloud=.61*noise(q)+.29*noise(q*2.7)+.1*noise(q*8.);
      vec3 sky=mix(mist,mix(vec3(.11,.312,.625),vec3(.021,.017,.106),night),smoothstep(.0,.54,h));
      float disk=length(ray-normalize(vec3(.0,.224,1.)));
      sky=mix(sky,mix(vec3(.96,.812,.818),vec3(.39,.227,.427),night),smoothstep(.48,.81,cloud)*.68);
      sky+=mix(vec3(1.,.693,.3),vec3(.76,.815,1.),night)*(.714*exp(-6.34*disk)+.96*(1.-smoothstep(.089,.093,disk)));
      sky+=vec3(.89,.811,1.)*night*smoothstep(.991,1.,hash(floor(uv*197.)));
      gl_FragColor=vec4(sky+flare,1.);return;
    }
`:''}${area==='east'?`    if(dream>.98){
      float h=max(.01,ray.y);
      vec2 uv=ray.xz/(h+.159),q=uv*vec2(1.7,5.6)+vec2(time*.061,0.);
      float cloud=.61*noise(q)+.29*noise(q*2.7)+.1*noise(q*8.);
      vec3 sky=mix(mist,mix(vec3(.038,.303,.482),vec3(.034,.013,.112),night),smoothstep(.0,.63,h));
      float disk=length(ray-normalize(vec3(.09,.348,1.)));
      sky+=vec3(.71,.99,.777)*(.665*exp(-5.4*disk)+.96*(1.-smoothstep(.123,.125,disk)));
      sky=mix(sky,mix(vec3(.573,.885,.829),vec3(.136,.17,.412),night),smoothstep(.501,.847,cloud)*.68);
      sky+=vec3(.075,.647,.551)*exp(-9.*abs(h-.347-.116*sin(8.*ray.x+time*.19)-.095*noise(q*.8)))*noise(q*.84);
      sky+=vec3(.88,.961,1.)*(night+.27)*smoothstep(.995,1.,hash(floor(uv*205.)));
      gl_FragColor=vec4(sky+flare,1.);return;
    }
`:''}${area==='west'?`    if(abbey>.98){
      float h=max(.01,ray.y);
      vec2 uv=ray.xz/(h+.159);
      vec2 q=uv*vec2(1.7,5.6)+vec2(time*.083,0.);
      float cloud=.61*noise(q)+.29*noise(q*2.7)+.1*noise(q*8.);
      vec3 sky=mix(mist,mix(vec3(.07,.258,.49),vec3(.02,.041,.107),night),smoothstep(.0,.68,h));
      float disk=length(ray-normalize(vec3(-.564,.412,1.)));
      sky+=mix(vec3(1.,.693,.36),vec3(.61,.97,1.),night)*(.72*exp(-5.4*disk)+1.-smoothstep(.093,.096,disk));
      sky=mix(sky,mix(vec3(1.,.90,.759),vec3(.158,.211,.363),night),smoothstep(.481,.798,cloud)*.89);
      sky+=night*smoothstep(.991,1.,hash(floor(uv*205.)));
      gl_FragColor=vec4(sky+flare,1.);return;
    }
`:''}${area==='east'?`    if(hanami>.98){
      float h=max(.01,ray.y);
      vec2 uv=ray.xz/(h+.159);
      vec2 q=uv*vec2(1.7,5.6)+vec2(time*.083,0.);
      float cloud=.61*noise(q)+.29*noise(q*2.7)+.1*noise(q*8.);
      vec3 sky=mix(mist,mix(vec3(.213,.505,.866),vec3(.04,.023,.137),night),smoothstep(.0,.68,h));
      float disk=length(ray-normalize(vec3(.335,.435,1.)));
      sky+=mix(vec3(1.,.693,.36),vec3(.91,.67,.91),night)*(.72*exp(-5.4*disk)+1.-smoothstep(.099,.102,disk));
      sky=mix(sky,mix(vec3(1.,.943,.886),vec3(.283,.149,.338),night),smoothstep(.481,.798,cloud)*.89);
      sky+=night*vec3(.72,.531,.93)*exp(-9.*abs(h-.29-.116*sin(8.*ray.x+time*.19)-.095*noise(q*.8)))*noise(q*.84);
      sky+=night*smoothstep(.991,1.,hash(floor(uv*205.)));
      gl_FragColor=vec4(sky+flare,1.);return;
    }
`:''}${area==='west'?`    if(raven>.98){
      float h=max(.01,ray.y);
      vec2 uv=ray.xz/(h+.19);
      vec2 q=uv*vec2(1.42,3.8)+vec2(time*.061,0.);
      float cloud=.61*noise(q)+.29*noise(q*2.7)+.1*noise(q*8.);
      vec3 sky=mix(mist,mix(vec3(.034,.32,.509),vec3(.01,.021,.082),night),smoothstep(.0,.68,h));
      float disk=length(ray-normalize(vec3(.336,.418,1.)));
      sky+=mix(vec3(1.,.693,.36),vec3(.51,.81,1.),night)*(.72*exp(-5.4*disk)+1.-smoothstep(.052,.055,disk));
      sky=mix(sky,mix(vec3(.99,.961,.886),vec3(.133,.169,.278),night),smoothstep(.419,.778,cloud)*.89);
      float aurora=h-.295-.073*sin(8.*ray.x+time*.19)-.095*noise(q*.8);
      sky+=night*vec3(.054,.88,.751)*exp(-9.*abs(aurora))*noise(vec2(ray.x*48.+time*.17,.7));
      sky+=night*smoothstep(.994,1.,hash(floor(uv*205.)));
      gl_FragColor=vec4(sky+flare,1.);return;
    }
    if(reef>.99){
      float h=max(.01,ray.y);
      vec2 uv=ray.xz/(h+.15);
      vec3 sky=mix(mist,mix(vec3(.252,.94,.898),vec3(.063,.473,.705),night),smoothstep(.0,.89,h));
      float rip=noise(uv*7.+time*.22);
      float film=sin(uv.x*21.+time*.87+rip*4.)+cos(uv.y*26.+time*1.22+rip*5.);
      float rays=noise(vec2(12.*(ray.x+.35*ray.y),1.+time*.065));
      sky+=vec3(.294,.772,.828)*(rays*.19+pow(1.-min(1.,abs(film)),4.)*smoothstep(.1,.77,h)*.47);
      gl_FragColor=vec4(sky+flare,1.);return;
    }
    if(thicket>.99){
      float h=max(.01,ray.y);
      vec2 uv=ray.xz/(h+.22);
      float sunDisk=length(ray-normalize(vec3(.215,.47,1.)));
      vec3 sky=mix(mist,mix(vec3(.121,.55,.72),vec3(.021,.055,.142),night),smoothstep(.0,.8,h));
      sky+=vec3(1.,.876,.545)*(1.-.75*night)*(1.15*exp(-5.3*sunDisk)+1.-smoothstep(.053,.056,sunDisk));
      sky+=vec3(.304,.268,.181)*smoothstep(.35,.76,noise(uv*3.1+time*.026))*(1.-night);
      sky+=smoothstep(.998,1.,hash(floor(uv*171.)))*(.21+.74*night);
      gl_FragColor=vec4(sky+flare,1.);return;
    }
`:''}${area==='east'?`    if(wyvern>.98){
      float h=max(.001,ray.y);
      vec2 uv=ray.xz/(h+.16);
      vec2 st=uv*vec2(1.43,3.8)+vec2(time*.061,0.);
      float cloud=.61*noise(st)+.27*noise(st*2.7)+.12*noise(st*7.4);
      vec3 sky=mix(vec3(1.,.693,.421),vec3(.143,.267,.518),smoothstep(.0,.68,h));
      sky=mix(sky,vec3(1.,.858,.649),smoothstep(.475,.731,cloud)*smoothstep(.0,.22,h));
      sky=mix(sky,vec3(.058,.034,.116)+cloud*vec3(.142,.088,.172),night);
      float sunDist=length(ray-normalize(vec3(-.311,.41,1.)));
      sky+=vec3(1.,.614,.233)*(1.26*exp(-5.4*sunDist)+1.-smoothstep(.074,.077,sunDist))*(1.-.94*night);
      sky+=night*smoothstep(.991,1.,hash(floor(uv*230.)));
      gl_FragColor=vec4(sky+flare,1.);return;
    }
    if(solara>.99){
      float h=max(.001,ray.y);
      vec2 uv=ray.xz/(h+.22);
      vec2 st=uv*3.6+vec2(time*.083,0.);
      float plume=noise(st)*.61+noise(2.84*st)*.27+.12*noise(7.*st);
      vec3 sky=mix(mist,mix(vec3(.076,.389,.72),vec3(.025,.013,.082),night),smoothstep(.0,.56,h));
      sky=mix(sky,mix(vec3(1.,.932,.82),vec3(.14,.143,.314),night),smoothstep(.526,.746,plume)*smoothstep(.01,.13,h));
      float size=length(ray-normalize(vec3(.403,.53,1.)));
      sky+=vec3(1.,.731,.323)*(1.12*exp(-5.41*size)+1.-smoothstep(.077,.081,size))*(1.-.86*night);
      sky+=smoothstep(.993,1.,hash(floor(uv*205.)))*(.036+.84*night);
      gl_FragColor=vec4(sky+flare,1.);return;
    }
    if(palace>.99){
      float h=max(.001,ray.y);
      vec2 uv=ray.xz/(h+.28);
      vec2 st=uv*3.3+vec2(time*.061,0.);
      float plume=noise(st)*.62+noise(2.84*st)*.27+.11*noise(7.*st);
      vec3 sky=mix(mist,mix(vec3(.276,.189,.556),vec3(.024,.017,.103),night),smoothstep(.0,.66,h));
      sky=mix(sky,mix(vec3(1.,.616,.508),vec3(.31,.14,.483),night),smoothstep(.48,.76,plume)*smoothstep(.02,.17,h));
      float size=length(ray-normalize(vec3(-.30,.376,1.)));
      sky+=vec3(1.,.56,.235)*(1.46*exp(-7.3*size)+1.-smoothstep(.09,.092,size));
      sky+=vec3(.531,.34,.131)*(1.-smoothstep(.0008,.0029,abs(size-.112)));
      sky+=smoothstep(.997,1.,hash(floor(uv*149.)))*(.23+.69*night);
      gl_FragColor=vec4(sky+flare,1.);return;
    }
`:''}${area==='north'?`    if(polar>.99){
      float a=atan(ray.x,ray.z+.00001),h=ray.y;
      vec3 sky=mix(mist,mix(vec3(.053,.21,.457),vec3(.008,.015,.083),night),smoothstep(.0,.56,h));
      float ribbon=h-.287-.086*sin(a*7.+time*.36)-.118*sin(a*2.7-time*.11);
      float glowBand=exp(-abs(ribbon)*(ribbon<0.?54.:6.3));
      float rays=noise(vec2(68.*a+1.17*time-2.8*h,1.3*h));
      sky+=mix(vec3(.123,1.,.809),vec3(.64,.281,1.),smoothstep(.0,.235,ribbon))*glowBand*(.25+.75*rays)*(.91+.17*night);
      float disk=length(ray-normalize(vec3(-.337,.288,1.)));
      sky+=vec3(.94,.722,.413)*(exp(-8.*disk)+1.-smoothstep(.074,.077,disk));
      sky+=smoothstep(.996,1.,hash(floor(ray.xz/(abs(h)+.46)*171.)))*smoothstep(.03,.38,h)*(.33+.56*night);
      gl_FragColor=vec4(sky+flare,1.);return;
    }
    if(garden>.99){
      float h=ray.y;
      vec2 uv=ray.xz/(max(.0,h)+.22)*1.48+vec2(time*.013+.45,.86);
      float cloud=.61*noise(uv)+.28*noise(uv*2.7)+.11*noise(uv*6.9);
      vec3 high=mix(vec3(.204,.476,.79),vec3(.029,.026,.162),night);
      vec3 sky=mix(mist,high,smoothstep(-.05,.55,h));
      float distMoon=length(ray-normalize(vec3(.317,.405,1.)));
      sky+=vec3(.95,.74,.65)*exp(-5.3*distMoon);
      sky+=night*vec3(.85,.71,.88)*smoothstep(.995,1.,hash(floor(ray.xz/(max(.0,h)+.4)*243.)));
      sky=mix(sky,vec3(1.,.94,.823),1.-smoothstep(.11,.113,distMoon));
      sky=mix(sky,mix(vec3(1.,.878,.85),vec3(.286,.18,.46),night),smoothstep(.49,.81,cloud)*.85);
      gl_FragColor=vec4(sky+flare,1.);return;
    }
    if(kiln>.99){
      float f=noise(ray.xy*5.6+vec2(.31,time*.04));
      gl_FragColor=vec4(mix(vec3(.051,.035,.086),vec3(.7,.163,.051),f*f),1.);return;
    }
`:''}${area==='south'?`    if(heavens>.99){
      float h=ray.y;
      vec2 uv=ray.xz/(abs(h)+.096)*.73+vec2(time*.021,-.45);
      float billow=noise(uv)*.56+noise(uv*2.47)*.27+noise(uv*5.7)*.12+noise(uv*13.8)*.05;
      float plume=smoothstep(.435,.67,billow+.18*(1.-smoothstep(.01,.16,abs(h))));
      vec3 high=mix(vec3(.045,.425,.749),vec3(.014,.019,.099),night);
      vec3 sky=mix(mist,high,smoothstep(-.04,.485,h));
      vec3 cloud=mix(vec3(.97,.94,.93),vec3(.98,.759,.651),dusk)*(.61+billow*.72);
      cloud=mix(cloud,vec3(.134,.197,.384)*(.28+billow),night);
      sky=mix(sky,cloud,h<0.?1.:plume);
      float r=distance(ray,normalize(vec3(.39,.337,-1.)));
      sky+=vec3(1.,.79,.453)*(.52*exp(-5.3*r)+.49*exp(-20.*r))*(1.-night);
      float moon=1.-smoothstep(.096,.099,r);
      sky=mix(sky,mix(vec3(1.,.976,.86),vec3(.87,.971,1.),night),moon);
      sky+=night*vec3(.42,.731,1.)*exp(-19.*abs(r-.094))*.412;
      vec2 stars=ray.xy*193.;
      sky+=night*step(.993,hash(floor(stars)))*(1.-smoothstep(.04,.31,length(fract(stars)-.5)));
      gl_FragColor=vec4(sky+flare,1.);return;
    }
`:''}    float h=max(.01,ray.y);
${area==='south'?`    if(choir>.99){
      vec2 uv=ray.xz/(h+.15)*1.48+vec2(time*.013+.45,.86);
      float cloud=.61*noise(uv)+.28*noise(uv*2.7)+.11*noise(uv*6.9);
      vec3 high=mix(vec3(.174,.132,.344),vec3(.028,.021,.111),night);
      vec3 sky=mix(mist,high,smoothstep(-.13,.48,h));
      float distMoon=length(ray-normalize(vec3(.463,.406,-1.)));
      sky+=vec3(.92,.17,.086)*exp(-4.3*distMoon);
      sky+=night*vec3(.85,.71,.88)*smoothstep(.995,1.,hash(floor(ray.xz/(h+.4)*243.)));
      vec3 disk=mix(vec3(1.,.51,.18),vec3(1.,.94,.671),smoothstep(.05,.151,distMoon));
      sky=mix(sky,disk*(.94+.08*noise(ray.xy*81.)),1.-smoothstep(.15,.153,distMoon));
      sky=mix(sky,high+vec3(.32,.092,.063)*(.9+.69*cloud),smoothstep(.49,.81,cloud)*.85);
      gl_FragColor=vec4(sky+flare,1.);return;
    }
`:''}    vec3 sky=mix(vec3(1.,.835,.633),vec3(.11,.31,.52),smoothstep(-.06,.53,h));
    vec2 uv=ray.xz/(h+.09)*1.7+vec2(time*.013+.45,.86);
    float clouds=noise(uv)*.54+noise(uv*2.7)*.29+noise(uv*5.)*.13+noise(uv*9.)*.04;
    sky=mix(sky,mix(vec3(.92,.9,.9),vec3(1.,.995,.935),smoothstep(.48,.65,clouds)),smoothstep(.42,.72,clouds)*.8);
    sky+=vec3(.25,.135,.04)*pow(max(0.,dot(ray,normalize(vec3(-.68,.48,1.)))),6.);
    sky+=vec3(.82,.59,.21)*pow(glow,22.)+vec3(1.,.84,.77)*smoothstep(.9988,.9994,glow);
    sky=mix(sky,vec3(.135,.249,.29),woods*.82);
    if(coast>0.){
      vec3 sea=mix(vec3(.89,.97,.94),vec3(.043,.39,.66),smoothstep(.0,.63,h));
      vec3 smoke=mix(vec3(1.,.50,.22),vec3(.082,.066,.215),smoothstep(.0,.62,h));
      vec3 band=mix(sea,smoke,forge);
      band=mix(band,mix(vec3(1.),vec3(.532,.289,.264),forge),.82*smoothstep(.43,.64,clouds));
      sky=mix(sky,band+vec3(1.,.61,.39)*pow(glow,36.),coast);
    }
    if(bloom>0.){
      vec3 dawn=mix(vec3(1.,.644,.431),vec3(.258,.34,.657),smoothstep(.0,.49,h));
      dawn=mix(dawn,mix(vec3(.81,.43,.4),vec3(.036,.054,.21),smoothstep(.02,.51,h)),astral);
      dawn+=vec3(.99,.78,.62)*step(.991,hash(floor(ray.xz/(h+.35)*162.)))*astral;
      dawn=mix(dawn,vec3(1.,.774,.684),.54*smoothstep(.55,.79,clouds));
      sky=mix(sky,dawn+vec3(1.,.48,.21)*pow(glow,18.),bloom);
    }
    if(moon>0.){
      vec3 night=mix(vec3(.33,.31,.57),vec3(.008,.015,.092),smoothstep(.0,.54,h));
      vec2 star=ray.xz/(h+.48)*176.;
      float lightness=hash(floor(star));
      night+=vec3(.81,.9,1.)*step(.987,lightness)*(1.-smoothstep(.02,.23,length(fract(star)-.5)))*(.69+.31*sin(time*2.+93.*lightness));
      vec2 arc=ray.xz*2.7;
      float band=h-.41-.15*sin(arc.x+arc.y+time*.15)-.12*noise(arc*4.);
      float ribbon=exp(-abs(band)*8.)*(.44+.56*noise(arc*21.+time*.17));
      night+=mix(vec3(.37,.131,.72),vec3(.07,.82,.86),smoothstep(-.4,.74,ray.z))*ribbon;
      float disk=length(ray-normalize(vec3(.39,.54,.88)));
      night+=vec3(.36,.7,.98)*exp(-7.*disk);
      night=mix(night,vec3(.72,.94,1.)*(.82+.24*clouds),1.-smoothstep(.130,.133,disk));
      sky=mix(sky,night,moon);
    }
    if(veil>0.){
      vec3 dusk=mix(vec3(.092,.135,.316),vec3(.034,.009,.12),sanctuary);
      vec3 firmament=mix(mist,dusk,smoothstep(-.05,.46,h));
      vec2 uv=ray.xz/(1.14+h);
      float band=uv.y+.26*sin(4.5*uv.x+time*.057)+.096*sin(13.*uv.x+time*.19);
      float silk=exp(-abs(band-.39)*7.)+exp(-abs(band+.48)*10.);
      firmament+=mix(vec3(.038,.63,.61),vec3(.64,.12,.48),sanctuary)*silk*(.35+.66*noise(uv*vec2(136.,8.)+time*.12));
      vec2 field=uv*163.;
      float star=hash(floor(field));
      firmament+=vec3(.91,.83,1.)*step(.913,star)*max(0.,1.-length(fract(field)-.5)*5.)*(.76+.23*sin(time*2.+star*490.));
      vec3 sunDir=normalize(vec3(-.26,.45,1.));
      float size=length(ray-sunDir);
      firmament+=vec3(.91,.482,.48)*(.34*exp(-abs(size-.168)*12.)+1.26*exp(-abs(size-.168)*186.));
      firmament*=.28+.72*smoothstep(.155,.169,size);
      sky=mix(sky,firmament,veil);
    }
${area==='south'?`    if(sands>0.){
      float disk=max(0.,dot(ray,normalize(vec3(.43,.246,-1.))));
      vec3 desert=mix(vec3(1.,.695,.368),vec3(.143,.369,.538),smoothstep(.0,.54,h));
      desert=mix(desert,vec3(1.,.793,.573),.72*smoothstep(.43,.72,clouds));
      desert+=vec3(.62,.343,.142)*pow(disk,26.)+vec3(1.,.8,.57)*smoothstep(.9973,.9978,disk);
      sky=mix(sky,desert,sands);
    }
`:''}${area==='north'?`    if(winter>0.){
      float disk=max(0.,dot(ray,normalize(vec3(-.25,.236,1.))));
      vec3 dusk=mix(vec3(1.,.616,.447),vec3(.186,.25,.486),smoothstep(.0,.56,h));
      dusk=mix(dusk,vec3(.972,.642,.697),.69*smoothstep(.43,.75,clouds));
      dusk+=vec3(.74,.227,.157)*pow(disk,29.)+vec3(1.,.73,.54)*smoothstep(.9957,.9963,disk);
      sky=mix(sky,dusk,winter);
    }
    if(grove>0.){
      float g=max(0.,dot(ray,normalize(vec3(-.25,.36,1.))));
      vec3 dawn=mix(vec3(.929,.945,.723),vec3(.057,.376,.468),smoothstep(.0,.69,h));
      dawn+=vec3(.92,.66,.29)*pow(g,18.)+.31*smoothstep(.35,.68,clouds);
      sky=mix(sky,dawn,grove);
    }
`:''}${area==='south'?`    if(storm>0.){
      float g=max(0.,dot(ray,normalize(vec3(1.,.51,.624))));
      vec3 high=mix(vec3(1.,.677,.514),vec3(.155,.238,.593),smoothstep(.0,.63,h));
      high=mix(high,vec3(1.,.82,.794),smoothstep(.43,.621,clouds)*.81);
      high+=vec3(1.,.83,.47)*(pow(g,25.)*.65+smoothstep(.995,.996,g));
      sky=mix(sky,high,storm);
    }
`:''}${area==='north'?`    if(vale>.001){
      float g=max(0.,dot(ray,normalize(vec3(-.84,.464,.427))));
      vec3 high=mix(vec3(1.,.809,.586),vec3(.084,.349,.66),smoothstep(.0,.69,h));
      high=mix(high,vec3(1.,.942,.848),smoothstep(.38,.688,clouds)*.98);
      high+=vec3(.914,.69,.38)*pow(g,18.)+.83*smoothstep(.996,.997,g);
      sky=mix(sky,high,vale*(1.-night));
      if(lotus>.0){
        float s=max(0.,dot(ray,normalize(vec3(.358,.362,1.))));
        vec3 blue=mix(vec3(1.,.76,.81),vec3(.092,.565,.816),smoothstep(.0,.63,h));
        blue=mix(blue,vec3(1.,.92,.892),smoothstep(.35,.71,clouds));
        sky=mix(sky,blue,lotus*(1.-night))+lotus*vec3(1.,.707,.548)*(pow(s,60.)*.56+.98*smoothstep(.997,.998,s));
      }
    }
    if(city>.001){
      float k=max(0.,dot(ray,normalize(vec3(.87,.285,-.39))));
      vec3 dusk=mix(vec3(1.,.51,.224),vec3(.205,.153,.391),smoothstep(.0,.63,h));
      dusk=mix(dusk,vec3(.89,.36,.33),smoothstep(.41,.694,clouds)*.79);
      dusk+=vec3(1.,.58,.218)*pow(k,14.)+vec3(1.,.96,.694)*smoothstep(.993,.994,k);
      sky=mix(sky,dusk,city*(1.-night));
      if(autumn>.0){
        float s=max(0.,dot(ray,normalize(vec3(-.427,.391,1.))));
        vec3 blue=mix(vec3(1.,.83,.64),vec3(.142,.465,.604),smoothstep(.0,.63,h));
        blue=mix(blue,vec3(1.,.894,.821),smoothstep(.37,.79,clouds));
        sky=mix(sky,blue,autumn*(1.-night))+autumn*vec3(1.,.76,.26)*(pow(s,43.)*.51+.9*smoothstep(.997,.998,s));
      }
    }
`:''}${area==='south'?`    if(abyss>.001){
      float a=atan(ray.x,ray.z+.00001)*8.+time*.09;
      float beams=pow(max(0.,cos(a+h*.63+.41*sin(4.*a+time*.3))),6.);
      vec3 deep=mix(vec3(.015,.104,.33),vec3(.18,.97,.98),smoothstep(-.2,.96,h)+beams*.16);
      sky=mix(sky,deep+.058*vec3(.21,.64,1.)*sin(a*14.),abyss);
    }
    if(phoenix>.001){
      float g=max(0.,dot(ray,normalize(vec3(.32,.33,-.94))));
      vec3 high=mix(vec3(1.,.693,.405),vec3(.049,.309,.434),smoothstep(.0,.56,h));
      high=mix(high,vec3(.964,.794,.661),smoothstep(.35,.68,clouds)*.81);
      high+=vec3(.98,.724,.421)*(.75*pow(g,48.)+smoothstep(.994,.996,g));
      sky=mix(sky,high,phoenix);
    }
    if(prism>.001){
      float a=atan(ray.x,ray.z+.00001)*8.;
      vec2 uv=ray.xz/(1.32+ray.y);
      float ribbons=.5+.5*cos(a+5.*sin(4.*h+time*.19)+.8*sin(3.*a+time*.3));
      vec3 vault=mix(vec3(.145,.042,.308),vec3(.015,.352,.512),ribbons*max(.0,h+.25));
      vault+=vec3(.37,.14,.62)*pow(ribbons,6.)*smoothstep(.15,.83,h);
      vault+=smoothstep(.991,1.,hash(floor(uv*230.)))*vec3(.86,.64,1.);
      sky=mix(sky,vault,prism);
    }
`:''}    if(night>.001&&outdoors>.001){
      float disk=max(0.,dot(ray,normalize(vec3(-solar.x,.19-.48*solar.y,1.))));
      vec2 st=ray.xz/(max(.0,ray.y)+.41)*97.;
      float stars=step(.987,hash(floor(st)))*(1.-smoothstep(.018,.19,length(fract(st)-.5)));
      vec3 lunar=vec3(.026,.061,.17)+vec3(.137,.202,.299)*(clouds+pow(1.-h,3.));
      lunar+=vec3(.539,.765,1.)*(.44*pow(disk,51.)+smoothstep(.9961,.9967,disk)+stars);
      sky=mix(sky,lunar,night*outdoors);
    }
    if(outdoors>.001){
      float layer=noise(uv*1.8+clouds*1.72+time*.011);
      float vapour=smoothstep(.417,.743,clouds*.65+layer*.35);
      vec3 embers=mix(vec3(1.,.559,.267),vec3(.318,.226,.398),smoothstep(.0,.48,h));
      embers=mix(embers,vec3(.843,.389,.286),vapour*.72);
      sky=mix(sky,embers,dusk*.84);
      sky+=vec3(1.,.684,.283)*(1.-night)*(.57*pow(glow,16.)+2.7*pow(glow,240.))*(1.-vapour*.8);
      sky=mix(sky,mix(vec3(.28,.337,.394),vec3(.811,.867,.903),clouds+.136*layer)*(1.-.79*night),min(1.,1.43*air));
      sky=mix(sky,mist,(1.-smoothstep(.0,.16+air*.27,h))*.79*outdoors);
    }
${area==='south'?`    if(port>.001){
      float sunset=dot(ray,normalize(vec3(-1.,.207,-.21)));
      float moonrise=dot(ray,normalize(vec3(-1.,.36,-.278)));
      vec3 zenith=mix(vec3(.08,.336,.527),vec3(.015,.039,.127),night);
      vec3 duskSky=mix(mist,zenith,smoothstep(.04,.77,h));
      float vapor=smoothstep(.43,.75,clouds+.08*sin(h*31.+uv.y));
      duskSky=mix(duskSky,mix(vec3(1.,.74,.51),vec3(.19,.366,.46),night),vapor*.82);
      duskSky+=(1.-night)*vec3(1.,.49,.18)*(.69*pow(max(0.,sunset),16.)+2.*smoothstep(.9981,.9986,sunset));
      duskSky+=night*(vec3(.72,.91,1.)*(.31*pow(max(.0,moonrise),43.)+smoothstep(.998,.9985,moonrise))+smoothstep(.997,1.,hash(floor(ray.xz/(max(.0,h)+.51)*370.))));
      sky=mix(sky,duskSky,port);
    }
    if(selene>.001){
      float a=atan(ray.x,ray.z+.00001);
      float aurora=sin(9.*a+sin(h*5.+time*.13)+2.32*sin(a*5.+time*.19));
      float ribbon=exp(-19.*abs(h-.391-.147*aurora))*(.721+.219*sin(a*231.+time));
      vec3 horizon=mix(vec3(1.,.817,.873),vec3(.15,.16,.434),night);
      vec3 high=mix(horizon,mix(vec3(.196,.487,.726),vec3(.01,.02,.128),night),smoothstep(.0,.68,h));
      high+=vec3(.137,.831,.883)*ribbon*(.22+.66*night);
      high+=vec3(.27,.16,.33)*clouds+smoothstep(.997,1.,hash(floor(ray.xz/(max(.0,h)+.41)*258.)));
      sky=mix(sky,high,selene);
    }
`:''}    if(port<.001){gl_FragColor=vec4(mix(sky+flare,mist,tomb),1.);return;}
    // The light sweeps across the horizon and silhouettes the rigging.
    vec3 origin=vec3(-137.,26.66,-42.)-eye;
    vec3 beam=normalize(vec3(cos(time*.71),-.096,sin(time*.71)));
    vec3 shine=vec3(1.,.85,.54);
    if(beaconLight.w>0.){
      beam=normalize(beaconLight.xyz-eye-origin);
      shine=mix(shine,vec3(.29,1.76,1.69),beaconLight.w);
    }
    float proj=dot(beam,ray);
    float along=clamp(dot(origin,proj*ray-beam)/max(.001,1.-proj*proj),0.,89.);
    vec3 point=origin+along*beam;
    float radial=length(point-ray*dot(ray,point))/(1.29+.059*along);
    sky+=port*shine*exp(-radial*radial-.024*along)*(.45+night);
    gl_FragColor=vec4(sky+flare,1.);return;
 }
 vec3 n=normalize(N+vec3(.00001));
 if(dot(n,ray)>0.)n=-n;
 float lit=max(dot(sun,n),0.)*(1.-.59*air);
 float sh=0.;
${area==='south'?` if(p.z> -76.&&p.z< -39.8&&abs(p.x)<28.&&mode>20.5){
   vec2 uv=(p.xz+vec2(.73,.43)*p.y+vec2(-7.,51.))/74.+.5;
   vec2 d=vec2(.00067,0.);
   sh=.25*(oasisShadow(uv-d)+oasisShadow(uv+d)+oasisShadow(uv-d.yx)+oasisShadow(uv+d.yx));
 }else `:' '}if(abyss<.98&&storm<.98&&(mode<4.||mode>7.5&&mode<9.5||mode==11.)&&p.x<60.&&p.x> -94.&&p.z> -82.&&p.z<79.&&dist<66.)sh=dist<24.?shadow(n):shade((p.xz+vec2(.73,.43)*p.y+vec2(12.,-6.))/144.+.5,.17);
${area==='south'?` bool street=p.x>=77.91&&p.z< -30.&&p.z> -74.;
 if(choir>.0&&p.x>78.&&p.z<=-74.&&mode!=4.){
   vec2 uv=(p.xz+vec2(.73,.43)*p.y+vec2(-127.,91.))/74.+.5;
   vec2 depth=texture2D(clockDepth,uv).rg;
   sh=smoothstep(.115,.36,(depth.x*256.+depth.y)*64./257.-10.-p.y);
 }
 if(heavens>.0&&p.x< -80.&&p.z<=-74.&&mode!=4.){
   vec2 uv=(p.xz+vec2(.73,.43)*p.y+vec2(97.,102.))/74.+.5;
   vec2 d=texture2D(clockDepth,uv).rg;
   sh=smoothstep(.119,.37,(d.x*256.+d.y)*64./257.-10.-p.y);
 }
 if(port>.0&&p.x< -78.&&p.z> -74.&&mode!=4.){
   vec2 uv=(p.xz+vec2(.73,.43)*p.y+vec2(101.,47.))/74.+.5;
   vec2 depth=texture2D(clockDepth,uv).rg;
   sh=smoothstep(.115,.36,(depth.x*256.+depth.y)*64./257.-10.-p.y);
 }
 if(selene>.0&&p.z< -79.&&abs(p.x)<19.&&mode!=4.){
   vec2 uv=(p.xz+vec2(.73,.43)*p.y+vec2(-13.,94.))/65.+.5;
   vec2 depth=texture2D(clockDepth,uv).rg;
   sh=smoothstep(.15,.43,(depth.x*256.+depth.y)*64./257.-10.-p.y);
 }
 if(phoenix>.0&&p.x>21.&&p.z< -79.&&mode!=4.){
   vec2 uv=(p.xz+vec2(.73,.43)*p.y+vec2(-57.,110.))/74.+.5;
   vec2 depth=texture2D(clockDepth,uv).rg;
   sh=smoothstep(.15,.43,(depth.x*256.+depth.y)*64./257.-10.-p.y);
 }
 if(street&&mode!=4.){
   vec2 tex=(p.xz+vec2(.73,.43)*p.y+vec2(-120.,43.))/72.+.5;
   vec2 depth=texture2D(clockDepth,tex).rg;
   sh=smoothstep(.136,.38,(depth.x*256.+depth.y)*64./257.-10.-p.y);
 }
`:' bool street=false;'}
 vec3 col=base*(vec3(.48,.54,.67)+n.y*.105+vec3(.76,.552,.323)*lit*(1.-sh));
 col*=1.-sh*vec3(.155,.105,.043);
 float rim=pow(1.-abs(dot(n,ray)),3.);
 col+=vec3(.07,.058,.035)*rim*max(n.y,0.);
 if(mode<.5&&creature>1.5){
    // Local coordinates keep the pelt attached to moving limbs. The
    // masonry pattern below belongs to architecture only.
    float nap=.5;
    if(dist<15.&&climate.z<.5){
      vec2 uv=vec2(rest.x+rest.z*.669,rest.y+.12*abs(rest.x));
      float fibre=noise(uv*vec2(123.,18.));
      if(dist<6.){
        vec2 groom=vec2(uv.x+.31*rest.y+.023*fibre,uv.y);
        float wisp=noise(groom*vec2(346.,26.));
        fibre+=.76*(wisp-.5)*(1.-smoothstep(3.,6.,dist));
      }
      nap=mix(fibre,.5,smoothstep(8.,15.,dist));
    }
    col=base*(vec3(.573,.614,.701)+vec3(.42,.36,.25)*lit+.23*nap);
    col+=vec3(.287,.251,.182)*rim*(.48+nap);
 }else if(mode<.5){
    vec2 uv=abs(n.y)>.71?p.xz:vec2(abs(n.z)>.65?p.x:p.z,p.y);
    float grain=noise(uv*16.)*.21+noise(uv*2.7)*.18;
    col*=.765+grain;
    if(base.r>.46&&base.b>.37&&base.r-base.b<.27&&abs(n.y)<.64){
      vec2 brick=uv*vec2(1.34,2.95);brick.x+=floor(brick.y)*.5;
      vec2 edge=abs(fract(brick)-.5);
      col*=(1.-.26*smoothstep(.435,.496,max(edge.x,edge.y)))*(.885+hash(floor(brick))*.185);
    }
    col+=pow(max(0.,dot(reflect(ray,n),sun)),24.)*rim*.22;
 }else if(mode<1.5&&p.x< -80.&&p.z< -77.){
    vec2 flow=vec2(p.x*3.1,p.y*.46+time*3.6);
    float foam=noise(flow)+.44*noise(2.36*flow);
    col=mix(vec3(.018,.462,.726),vec3(.783,1.,1.),smoothstep(.13,1.12,foam));
    col+=.22*rim;
 }else if(mode<1.5&&p.x< -80.){
    vec2 sea=p.xz*vec2(2.21,.69);
    float crest=.72*noise(sea+vec2(time*1.42,.51*time))+.28*noise(sea*5.87-time);
    float glint=pow(max(0.,.77*crest+.26),13.)*2.;
    col=mix(vec3(.011,.158,.231),vec3(.11,.735,.722),crest);
    col=mix(col,mist,.41*pow(1.+min(0.,ray.y),3.));
    col+=mix(vec3(1.,.74,.39),vec3(.33,.9,1.),night)*glint;
 }else if(mode<1.5){
    col=runningWater(ray,sun,mist,sh,dist);
 }else if(mode<2.5){
    float water=noise(vec2(p.x*3.+p.z*2.,p.y*.45+time*3.*climate.w));
    if(p.x>12.&&p.x<20.&&p.z<11.&&p.y>.12&&climate.z<.5){
      float spray=noise(vec2(p.x*15.3,p.y*1.77+time*7.82*climate.w));
      water=.76*water+.37*spray;
    }
    col=mix(base,vec3(1.),water*water);
    if(p.x< -52.&&p.z<48.)col=vec3(1.4,.15,.02)+vec3(.75,.78,.09)*water*water;
 }else if(mode<3.5){
    col*=climate.z>.5?.925:.81+.21*noise(p.xz*.87);
    float backlight=max(0.,dot(-ray,sun));
    col+=base*backlight*backlight*.27*(1.-night)*(1.-sh);
    if(climate.z<.5&&dist<8.){
       float vein=noise(rest.xz*21.+rest.y*37.);
       col*=.83+.28*vein+.076*sin(rest.y*53.+rest.x*21.);
       col+=vec3(.064,.094,.023)*backlight*vein*(1.-night);
       col+=vec3(.128,.165,.193)*climate.x*pow(max(0.,dot(n,normalize(sun-ray))),17.);
    }
 }else if(mode<4.5){
    col=base*1.18;
 }else if(mode<5.5){
    col=base*(.85+.22*lit)+vec3(.38,.47,.6)*rim+vec3(1.,.77,.35)*pow(max(dot(reflect(ray,n),sun),0.),14.);
 }else if(mode>6.5&&mode<7.5){
    if(creature<-.5){
      float coverage=.81*(1.-smoothstep(.04,.93,dot(rest.xz,rest.xz)));
      if(hash(floor(gl_FragCoord.xy))>coverage)discard;
    }
    // Ground decals must not conceal the inner danger disk or the safe band.
    if((reef>.5||wyvern>.5||raven>.5||hanami>.5||abbey>.5)&&hazard.z>=36.)discard;
    col=base;
 }else if(mode==6.&&p.x< -85.&&p.z>40.&&p.z<45.){
    vec2 uv=vec2(p.x*7.7,p.y*1.4+time*8.6);
    float foam=noise(uv)*.7+noise(uv*2.35)*.3;
    col=mix(vec3(.031,.456,.484),vec3(.721,1.,.947),foam+smoothstep(.4,.96,8.65-p.y)*.45);
${area==='west'?` }else if(mode==21.&&p.x<=-277.98&&p.z>1.&&p.z<44.){
    vec2 uv=p.xz-vec2(-298.,37.);
    float d=length(uv);
    vec2 grid=abs(fract(p.xz*vec2(.625,1.)+vec2(.5*mod(floor(p.z),2.),0.))-.5);
    float crack=smoothstep(.454,.496,max(grid.x,grid.y));
    float stone=noise(p.xz*1.6);
    float fine=climate.z>.5||dist>18.?stone:noise(p.xz*8.7);
    vec3 vein=mix(vec3(.435,.254,.317),vec3(.996,.81,.617),.45*stone+.41*fine);
    vec3 gild=vec3(.991,.694,.292);
    float path=abs(uv.x);
    col=mix(vein,mix(vec3(.121,.237,.205),vec3(.343,.35,.143),stone),smoothstep(2.44,2.77,path)*(1.-smoothstep(22.7,25.,p.z)));
    if(d<11.26){
      float a=atan(uv.x,uv.y+.00001);
      float tip=2.62+6.92*pow(abs(cos(a*6.)),3.);
      float ring=min(min(abs(d-10.14),abs(d-10.63)),min(abs(d-tip),abs(d-2.04)));
      col=mix(col,mix(vec3(.196,.104,.284),vec3(.095,.396,.421),.62*stone+.29*fine),.81*step(d,tip));
      col=mix(col,gild,1.-smoothstep(.033,.098,ring));
    }else if(path<2.63){
      float band=abs(path-2.32);
      float diamond=abs(band+abs(fract(p.z)-.5)-.38);
      col=mix(col,gild,1.-smoothstep(.014,.064,min(abs(band-.21),diamond)));
    }
    col*=1.-.33*crack;
    float shadow=abs(abs(uv.x)-4.5-1.11*(13.3-p.z));
    col*=1.-.36*(1.-smoothstep(.14,1.12,shadow))*(1.-smoothstep(13.2,14.,p.z));
    if(hazard.z>=48.&&d<15.){
      float line=abs(d-(hazard.z==48.?5.5:8.5));
      float w=.5+.5*sin(d*6.-time*6.7);
      col=mix(col,line<=1.5?vec3(.98,.627,.073):vec3(.77+.21*w,.018,.128),.81);
      col+=vec3(.99,.976,.77)*(1.-smoothstep(.023,.124,abs(line-1.5)));
      if(line<=1.5)col+=vec3(.32,.33,.2)*pow(abs(cos(16.*atan(uv.y,uv.x)+time*1.3)),16.);
    }else if(hazard.z>0.&&hazard.z<48.){
      float r=distance(p.xz,hazard.xy);
      if(r<hazard.z)col=mix(col,r<hazard.w?vec3(.02,1.,.79):vec3(1.,.025,.074),.81);
    }
 }else if(mode==21.&&p.x<=-229.98&&p.z>1.&&p.z<44.){
    vec2 uv=p.xz-vec2(-250.,37.);
    float d=length(uv);
    float v=noise(p.xz*1.41),grain=noise(p.xz*7.64);
    vec2 grid=abs(fract(p.xz*vec2(.67,1.)+vec2(.5*mod(floor(p.z),2.),0.))-.5);
    float cracks=smoothstep(.462,.499,max(grid.x,grid.y));
    col=mix(vec3(.069,.13,.176),vec3(.307,.411,.435),.78*v+.22*grain)*(1.-.56*cracks);
    float band=abs(uv.x);
    vec3 gild=vec3(.981,.643,.27);
    if(d<9.56){
      float a=atan(uv.x,uv.y+.001);
      float organ=min(abs(d-8.67),abs(d-7.77));
      float rose=min(abs(d-1.6),abs(d-(3.85+2.79*abs(cos(6.*a)))));
      col=mix(col,gild,1.-smoothstep(.021,.097,min(rose,organ)));
      if(d>7.93&&d<8.51)col+=gild*step(.81,cos(72.*a))*.75;
      col+=vec3(.04,.44,.69)*exp(-6.*rose)*(.7+.3*sin(time*2.));
    }else if(band<3.96){
      col+=gild*(1.-smoothstep(.0,.067,abs(mod(band+.121,.25)-.12)))*smoothstep(3.12,3.8,band);
    }
    float range=length(p.xz-hazard.xy);
    if(hazard.z>=44.&&range<15.){
      float v0=uv.y+4.,u=uv.x-(hazard.z==44.?.6:-.6)*v0;
      float sd=max(abs(abs(u)-5.)-1.97,abs(v0)-6.8);
      vec3 safe=mix(vec3(.049,.737,.917),vec3(1.,.643,.087),step(0.,u))*(.91+.22*cos(v0*5.-time*6.));
      vec3 flame=vec3(.686,.014,.078)+vec3(.264,.047,.061)*(.5+.5*cos(range*4.+time*5.));
      col=mix(col,mix(safe,flame,smoothstep(-.046,.046,sd)),.85);
      col+=vec3(.994,.958,.78)*exp(-8.*abs(sd));
    }else if(hazard.z>0.&&hazard.z<44.&&range<hazard.z)col=mix(col,range<hazard.w?vec3(.157,.941,.831):vec3(1.,.043,.08),.77);
 }else if(mode==21.&&p.x< -174.02&&p.z>2.&&p.z<44.){
    vec2 uv=p.xz-vec2(-202.,37.);
    float d=length(uv),v=noise(p.xz*.617);
    float grain=noise(p.xz*4.35);
    vec2 cell=p.xz*vec2(.673,1.367)+.018*grain;
    cell.x+=.5*mod(floor(cell.y),2.);
    vec2 q=abs(fract(cell)-.5);
    float edge=max(q.x,q.y);
    float stone=.67+.31*hash(floor(cell))+.28*grain-.32*smoothstep(.439,.499,edge);
    vec3 tiles=mix(vec3(.179,.24,.319),vec3(.591,.638,.627),v)*stone;
    vec3 brass=vec3(.937,.584,.222),slate=vec3(.09,.21,.237),gem=vec3(.173,.916,.852);
    col=mix(tiles,vec3(.09,.27,.189)*(.72+.51*v),smoothstep(3.,4.,abs(uv.x)+v*1.72)*(1.-smoothstep(19.,26.,p.z)));
    if(abs(uv.x)<2.78&&p.z<26.){
      float border=abs(uv.x),chevron=abs(fract(p.z*.82+border*.81)-.5);
      col=mix(tiles,slate,.51);
      col=mix(col,brass,1.-smoothstep(.026,.062,min(abs(border-2.67),abs(border-2.22))));
      if(border>2.3&&border<2.61)col+=brass*(1.-smoothstep(.06,.16,chevron));
    }
    if(d<9.34){
      float a=atan(uv.x,uv.y+.001);
      float petal=3.12+3.1*abs(sin(6.*a));
      col=mix(slate,tiles,.22+.38*step(petal,d));
      float band=min(min(abs(d-8.94),abs(d-7.61)),min(abs(d-1.82),abs(d-petal)));
      col=mix(col,brass,1.-smoothstep(.05,.121,band));
      if(d>7.93&&d<8.57)col+=gem*step(.33,cos(48.*a))*.75;
      col+=gem*(1.-smoothstep(.034,.129,abs(d-6.64)))*(.69+.26*cos(a*18.-time*2.));
    }
    float range=length(p.xz-hazard.xy);
    if(hazard.z>=40.&&range<15.){
      float pad=length(vec2(abs(uv.x)-4.,uv.y+(hazard.z==40.?3.:7.)));
      bool captured=hazard.w==(uv.x<0.?1.:2.);
      vec3 safe=captured?vec3(1.,.64,.13):vec3(.062,.978,.944);
      vec3 flame=vec3(.697,.016,.056)+vec3(.27,.105,.043)*(.5+.5*cos(range*4.+time*5.));
      col=mix(col,mix(safe,flame,smoothstep(2.31,2.38,pad)),.804);
      col+=vec3(.84,.923,.876)*exp(-9.*abs(pad-2.35));
      if(pad<2.35)col+=.22*cos(pad*9.-time*7.);
    }else if(hazard.z>0.&&hazard.z<40.&&range<hazard.z)col=mix(col,range<hazard.w?gem:vec3(1.,.043,.08),.77);
 }else if(mode==21.&&p.x< -126.05&&p.z>2.&&p.z<44.){
    vec2 uv=p.xz+vec2(154.,-37.);
    float d=length(uv),sand=noise(uv*2.7),v=noise(uv*.51);
    float path=abs(uv.x);
    vec2 cell=p.xz*vec2(.6,1.08)+.013*sand;
    cell.x+=.5*mod(floor(cell.y),2.);
    vec2 q=abs(fract(cell)-.5);
    float gap=smoothstep(.444,.5,max(q.x,q.y));
    vec3 tiles=mix(vec3(.09,.253,.34),vec3(.237,.656,.693),.55*hash(floor(cell))+.42*v)*(.96-gap*.52);
    vec3 dune=mix(vec3(.13,.27,.39),vec3(.698,.75,.648),v*.64+sand*.37);
    dune+=vec3(.104,.129,.114)*sin(uv.y*15.+v*9.+sand*.63);
    col=mix(tiles,dune,smoothstep(2.07,2.4,path)*smoothstep(10.,10.4,d));
    float trim=min(abs(path-2.),abs(path-1.85));
    if(d<10.36){
      float angle=atan(uv.x,uv.y+.00001);
      trim=min(abs(d-10.),min(abs(d-6.1),abs(d-(5.1+2.01*cos(angle*8.)))));
      trim=min(trim,abs(d-(3.26+1.6*sin(angle*8.))));
    }
    col=mix(col,vec3(.911,.721,.37),1.-smoothstep(.03,.094,trim));
    if(hazard.z==36.||hazard.z==37.){
      float edge=abs(d-(hazard.z==36.?4.:8.))-1.8;
      if(d<14.){
        vec3 safe=mix(vec3(.025,.53,.555),vec3(.07,.96,.89),.48+.38*sin(12.*edge+time*5.));
        col=mix(col,mix(safe,vec3(.84,.05,.106),smoothstep(-.06,.06,edge)),.83);
        col+=vec3(.69,.97,1.)*(1.-smoothstep(.02,.132,abs(edge)));
      }
    }else if(hazard.z>0.){
      float r=distance(p.xz,hazard.xy);
      if(r<hazard.z)col=mix(col,r<hazard.w?vec3(.06,.89,.79):vec3(.98,.06,.12),.65);
    }
 }else if(mode>20.5&&p.x< -85.&&p.z>2.&&p.z<44.){
    vec2 uv=p.xz+vec2(106.,-37.);
    float d=length(uv),v=noise(p.xz*1.54);
    float path=abs(uv.x+.64*sin(p.z*.57));
    float stone=1.-smoothstep(1.47,2.44,path-v*.7)*smoothstep(8.7,9.3,d);
    vec2 floorUV=p.xz*vec2(.81,1.27)+.054*v;
    floorUV.x+=.5*mod(floor(floorUV.y),2.);
    vec2 edge=abs(fract(floorUV)-.5);
    float gap=smoothstep(.417,.495,max(edge.x,edge.y)+.018*v);
    vec3 rock=mix(vec3(.218,.31,.31),vec3(.65,.665,.461),.37*v+.58*hash(floor(floorUV)));
    vec3 moss=mix(vec3(.016,.15,.138),vec3(.44,.67,.15),v);
    col=mix(moss,rock,stone*(1.-.81*gap))*(.86+.25*noise(p.xz*17.));
    if(d<9.){
      float a=atan(uv.x,uv.y+.00001);
      float seal=min(abs(d-8.5),min(abs(d-7.9),abs(d-(5.58+1.54*cos(a*8.)))));
      seal=min(seal,abs(d-3.55));
      col=mix(col,vec3(.78,.597,.222),1.-smoothstep(.039,.099,seal));
    }
    if(hazard.z==32.||hazard.z==33.){
      vec2 flower=vec2(hazard.z==32.?-113.:-99.,32.);
      float range=length(p.xz-hazard.xy);
      bool carry=hazard.w>.5;
      float ring=carry?range-3.55:length(p.xz-flower)-2.24;
      if(range<13.)col=mix(col,vec3(.89,.123,.216),.43+.094*sin(range*3.-7.*time));
      vec2 delta=hazard.xy-flower;
      float u=clamp(dot(p.xz-flower,delta)/dot(delta,delta),0.,1.);
      float line=length(p.xz-flower-delta*u);
      col+=vec3(.26,.65,.441)*(1.-smoothstep(.044,.107,line))*(.68+.307*cos(u*34.-time*6.));
      col=mix(col,vec3(.06,.918,.811),1.-smoothstep(-.06,.02,ring));
      col+=vec3(.97,.91,.448)*exp(-9.*abs(ring));
    }else if(hazard.z>0.){
      float range=length(p.xz-hazard.xy);
      if(range<hazard.z)col=mix(col,range<hazard.w?vec3(.09,.88,.761):vec3(1.,.067,.151),.72);
    }
`:''}${area==='east'?` }else if(mode==21.&&p.x>=325.98&&p.z>1.&&p.z<44.){
    vec2 uv=p.xz-vec2(346.,37.);
    float d=length(uv);
    float path=abs(uv.x);
    vec2 planks=p.xz*vec2(2.4,.225);
    planks.y+=.37*floor(planks.x);
    float n=hash(floor(planks));
    float grain=noise(planks*vec2(3.21,1.18));
    float streak=dist>16.||climate.z>.5?grain:noise(planks*vec2(61.,4.)+grain);
    vec3 gild=vec3(.997,.693,.251);
    vec2 grid=abs(fract(planks)-.5);
    float gaps=max(smoothstep(.442,.496,grid.x),smoothstep(.484,.51,grid.y));
    col=mix(vec3(.225,.101,.098),vec3(.947,.593,.318),.34*n+.39*grain+.27*streak);
    col*=1.-.48*gaps;
    if(path<2.87&&p.z<26.){
      float border=min(min(abs(path-2.67),abs(path-2.34)),abs(abs(path-2.41)+abs(fract(p.z*.73)-.5)-.28));
      col=mix(vec3(.084,.262,.312),vec3(.167,.392,.495),streak);
      col=mix(col,gild,1.-smoothstep(.018,.056,border));
    }
    if(d<11.38){
      float a=atan(uv.x,uv.y+.00001);
      float tip=2.2+6.85*pow(abs(cos(a*4.)),6.);
      float ring=min(min(abs(d-10.43),abs(d-9.78)),min(abs(d-tip),abs(d-2.18)));
      float dial=abs(sin(a*32.));
      col=mix(vec3(.045,.127,.21),vec3(.087,.456,.504),grain*.38+.45*step(d,tip));
      col=mix(col,gild,1.-smoothstep(.023,.096,min(ring,d>9.77&&d<10.43?dial:1.)));
    }
    vec2 nearest=vec2(path-5.,uv.y+4.);
    float lightDist=length(nearest);
    if(hazard.z>=50.&&d<15.){
      bool warm=(uv.x<0.)==(hazard.z==50.);
      vec3 glow=warm?vec3(1.,.527,.037):vec3(.027,.83,1.);
      float w=.5+.5*sin(d*7.-time*6.7);
      col=mix(col,lightDist<=2.65?glow:vec3(.73+.19*w,.015,.127),.85);
      col+=vec3(.88,.97,1.)*(1.-smoothstep(.019,.117,abs(lightDist-2.65)));
      if(lightDist<2.65){
        float mark=warm?min(abs(abs(nearest.x)-.746*nearest.y-.48),abs(abs(nearest.x)-.746*nearest.y+.26)):min(abs(nearest.x),abs(nearest.y));
        col+=vec3(1.)*(1.-smoothstep(.095,.197,mark))*(1.-smoothstep(1.22,1.48,lightDist));
      }
    }else if(hazard.z>0.&&hazard.z<50.){
      float r=distance(p.xz,hazard.xy);
      if(r<hazard.z)col=mix(col,r<hazard.w?vec3(.02,1.,.79):vec3(1.,.025,.074),.81);
    }else col+=.24*gild*(1.-smoothstep(.014,.096,abs(lightDist-2.65)));
 }else if(mode==21.&&p.x>=277.98&&p.z>1.&&p.z<44.){
    vec2 uv=p.xz-vec2(298.,37.);
    float d=length(uv),shore=p.z-24.8+.42*sin(uv.x*1.67)+.12*sin(uv.x*5.);
    vec3 aqua=vec3(.29,1.,.817),gold=vec3(1.,.797,.344);
    float v=noise(p.xz*1.37),edge=abs(uv.x)-2.11-.48*sin(uv.y);
    if(shore<0.){
      vec3 turf=mix(vec3(.047,.154,.144),vec3(.291,.513,.199),v);
      vec2 tile=fract((p.xz+vec2(floor(p.z)*.5,0.))*1.31)-.5;
      float joint=1.-smoothstep(.39,.5,max(abs(tile.x),abs(tile.y))+.09*noise(p.xz*9.));
      vec3 path=mix(vec3(.147,.22,.209),vec3(.519,.475,.379),joint*(.42+.59*v));
      col=mix(path,turf,smoothstep(-.77,.68,edge+.6*v));
      col*=.77+.39*noise(p.xz*7.37);
      col+=gold*.35*pow(max(0.,1.-abs(edge+.93)),5.);
    }else{
      float w=noise(p.xz*vec2(1.19,3.54)+time*.39);
      float wave=sin(9.71*d-2.85*time+3.1*w);
      float reflection=pow(1.-abs(ray.y),3.);
      col=mix(vec3(.018,.122,.179),vec3(.022,.476,.489),.11+.54*v+.23*w+.078*wave);
      col+=reflection*vec3(.183,.376,.462)*smoothstep(.35,.76,w);
      col+=aqua*.51*pow(.5+.5*wave,15.)*(.46+.47*reflection);
      col+=gold*(1.-smoothstep(.036,.131,abs(d-7.8+.066*wave)));
      col+=aqua*(1.-smoothstep(.02,.13,abs(d-8.4+.043*wave)))*.74;
      col+=vec3(1.,.862,.55)*exp(-.241*abs(uv.x+2.35*wave))*pow(max(0.,w),4.)*2.;
      col+=aqua*.46*(1.-smoothstep(.06,.29,shore));
    }
    if(hazard.z>=46.&&d<15.){
      float a=length(uv-vec2(hazard.z==46.?-4.6:4.6,-4.));
      float pulse=.5+.5*sin(time*6.-d*3.);
      vec3 danger=vec3(.74+.24*pulse,.017,.127);
      col=mix(col,a<=1.28?gold:a<=3.15?vec3(.038,.78,.689):danger,.812);
      col+=vec3(.92,.916,.73)*(1.-smoothstep(.024,.146,min(abs(a-3.15),abs(a-1.28))));
    }else if(hazard.z>0.&&hazard.z<46.){
      float r=distance(p.xz,hazard.xy);
      if(r<hazard.z)col=mix(col,r<hazard.w?aqua:vec3(1.,.043,.08),.81);
    }
 }else if(mode==21.&&p.x>=229.98&&p.z>1.&&p.z<44.){
    vec2 uv=p.xz-vec2(250.,37.);
    float d=length(uv);
    vec3 tiles=mix(vec3(.163,.19,.265),vec3(.432,.314,.392),noise(p.xz*1.88));
    vec2 line=abs(fract(p.xz*vec2(.6667,1.))-.5);
    tiles*=1.-.38*smoothstep(.455,.499,max(line.x,line.y));
    vec3 turf=mix(vec3(.075,.207,.185),vec3(.34,.441,.241),noise(p.xz*3.89));
    float path=abs(uv.x);
    float edge=min(path-3.68,d-9.63);
    vec3 gold=vec3(1.,.683,.303),rose=vec3(.99,.52,.65);
    col=mix(tiles,turf,smoothstep(.0,.41,edge));
    if(edge<.2)col+=gold*(1.-smoothstep(.018,.056,abs(edge+.15)));
    if(d<9.5){
      float a=atan(uv.x,uv.y+.001);
      float petals=3.12+3.4*abs(sin(4.5*a));
      float band=min(min(abs(d-8.94),abs(d-7.91)),min(abs(d-1.82),abs(d-petals)));
      col=mix(col,rose*(.95+.13*sin(time*2.)),1.-smoothstep(.03,.113,band));
      if(d>8.12&&d<8.73)col+=gold*step(.62,cos(54.*a))*.75;
      col+=rose*(1.-smoothstep(.025,.099,abs(d-7.34)))*(.69+.26*cos(a*18.-time*2.));
    }else if(climate.z<.5){
      vec2 tile=p.xz*5.;
      vec2 petal=fract(tile)-.5;
      petal.x+=.63*petal.y;
      float flake=1.-smoothstep(.11,.35,length(petal*vec2(1.6,.88)));
      col=mix(col,rose,flake*smoothstep(.852,.987,hash(floor(tile))));
    }
    float range=length(p.xz-hazard.xy);
    if(hazard.z>=42.&&range<15.){
      vec2 moon=uv+vec2(0.,4.);
      float sd=max(length(moon)-6.,5.-length(moon+vec2(hazard.z==42.?2.7:-2.7,0.)));
      vec3 glow=vec3(.19,.872,1.)+vec3(.49,.24,.0)*(.5+.5*sin(sd*7.+time*4.));
      vec3 flame=vec3(.704,.02,.119)+vec3(.24,.114,.061)*(.5+.5*cos(range*4.+time*5.));
      col=mix(col,mix(glow,flame,smoothstep(-.046,.046,sd)),.84);
      col+=vec3(.994,.891,.643)*exp(-8.*abs(sd));
    }else if(hazard.z>0.&&hazard.z<42.&&range<hazard.z)col=mix(col,range<hazard.w?vec3(.157,.941,.831):vec3(1.,.043,.08),.77);
 }else if(mode>20.5&&p.x>174.09&&p.z>1.&&p.z<45.){
    vec2 uv=p.xz-vec2(202.,37.);
    float d=length(uv),sand=noise(uv*3.71),v=noise(uv*.553);
    vec2 cell=p.xz*vec2(.52,1.22)+.028*sand;
    cell.x+=.5*mod(floor(cell.y),2.);
    vec2 q=abs(fract(cell)-.5);
    float gap=smoothstep(.427,.499,max(q.x,q.y));
    vec3 tiles=mix(vec3(.149,.097,.132),vec3(.74,.508,.352),.42*hash(floor(cell))+.4*v+.18*sand);
    tiles*=.97-gap*.55;
    vec3 earth=mix(vec3(.197,.101,.082),vec3(.647,.291,.092),v*.64+sand*.37);
    earth+=vec3(.335,.142,.025)*smoothstep(.57,.72,noise(uv*13.));
    col=mix(tiles,earth,smoothstep(2.4,3.4,abs(uv.x)+v*1.33)*smoothstep(10.,11.,d));
    if(p.x<182.)col=tiles;
    if(abs(uv.x)<2.13&&abs(uv.x)>1.87)col=mix(col,vec3(.98,.6,.16),.75);
    if(d<10.){
      float a=atan(uv.x,uv.y+.00001);
      float border=min(min(abs(d-8.6),abs(d-7.99)),abs(d-3.98));
      float radial=abs(d-(5.97+1.87*cos(a*8.)));
      float runes=max(abs(d-8.27),abs(sin(a*32.))*.32);
      float ring=min(min(radial,border),runes*.51);
      col=mix(col,vec3(1.,.54,.148),1.-smoothstep(.045,.106,ring));
      col+=vec3(.21,.046,.006)*exp(-9.*ring)*(.78+.216*sin(time*2.4));
    }
    if(hazard.z>=38.&&d<14.){
      float edge=(hazard.z==38.?uv.x:-uv.x)-1.2-.48*abs(uv.y);
      float wave=sin(edge*4.-time*6.);
      vec3 safe=mix(vec3(.05,.313,.615),vec3(.087,.879,1.),.55+.33*wave);
      vec3 heat=mix(vec3(.67,.031,.023),vec3(1.,.231,.012),v+.12*wave);
      col=mix(col,mix(heat,safe,smoothstep(-.05,.05,edge)),.83);
      col+=vec3(.97,.887,.52)*(1.-smoothstep(.04,.137,abs(edge)));
    }else if(hazard.z>0.&&hazard.z<38.){
      float r=distance(p.xz,hazard.xy);
      if(r<hazard.z)col=mix(col,r<hazard.w?vec3(.06,.89,.99):vec3(.98,.06,.12),.76);
    }
 }else if(mode>20.5&&p.x>126.05&&p.z>1.&&p.z<45.){
    vec2 uv=p.xz-vec2(154.,34.);
    vec2 grid=abs(fract(p.xz*.72)-.5);
    float r=length(uv),a=atan(uv.x,uv.y+.001);
    float grain=noise(p.xz*1.71);
    float vein=sin(noise(p.xz*.65+grain*.154)*22.+grain*3.);
    vec3 ivory=vec3(.93,.789,.647),lapis=vec3(.051,.216,.291),gilt=vec3(1.,.679,.242);
    col=mix(ivory,vec3(.658,.489,.384),grain*.43+.24*smoothstep(.86,1.,vein));
    float path=abs(uv.x);
    if(p.z<24.&&path<2.8){
      float scroll=abs(fract((path+p.z)*.65)-.5)+abs(fract((path-p.z)*.65)-.5);
      col=mix(lapis,vec3(.029,.461,.511),.36+.63*grain);
      col=mix(col,gilt,1.-smoothstep(.033,.065,min(abs(scroll-.43),abs(path-2.67))));
    }else if(r<9.){
      float waves=cos(a*12.);
      float arc=abs(r-(4.31+1.52*waves));
      float outline=min(arc,min(abs(r-6.57),min(abs(r-7.33),abs(r-8.67))));
      col=mix(lapis,col,step(4.31+1.52*waves,r));
      if(r>6.56&&r<7.34)col=mix(lapis,gilt,step(.6,cos(48.*a)));
      col=mix(col,gilt,1.-smoothstep(.042,.114,outline));
    }
    col*=1.-.216*smoothstep(.481,.498,max(grid.x,grid.y));
    float shade=abs(sin((p.z+.28*uv.x)*.622));
    col*=.81+.19*smoothstep(.02,.22,shade);
    float range=length(p.xz-hazard.xy);
    if(hazard.z>=34.&&range<14.){
      float pad=hazard.z==34.?length(vec2(abs(uv.x)-5.,uv.y)):length(vec2(uv.x,abs(uv.y-.25)-4.75));
      col=mix(col,mix(vec3(.771,.038,.061),vec3(.05,.926,.826),1.-smoothstep(2.27,2.32,pad)),.764);
      col+=vec3(1.,.84,.522)*exp(-9.*abs(2.3-pad));
      col+=vec3(.238,.133,.056)*pow(.5+.5*cos(pad*8.-time*6.),7.);
    }else if(hazard.z>0.&&hazard.z<34.&&range<hazard.z)col=mix(col,range<hazard.w?vec3(.07,.87,.79):vec3(1.,.041,.079),.74);
 }else if(mode>20.5&&p.x>96.&&p.z>1.&&p.z<43.){
    vec2 uv=p.xz-vec2(114.,34.);
    vec2 tile=(p.xz-vec2(104.,24.))*.25;
    float chess=mod(floor(tile.x)+floor(tile.y),2.);
    float stone=noise(p.xz*1.83),grain=noise(p.xz*.825+.21*stone);
    float vein=smoothstep(.86,1.,sin(grain*19.+stone*2.7));
    vec2 cell=abs(fract(tile)-.5);
    float edge=max(cell.x,cell.y);
    float dist=length(uv);
    vec3 ivory=vec3(.941,.771,.62),wine=vec3(.193,.097,.192),gold=vec3(.989,.641,.214);
    col=mix(vec3(.125,.109,.212),ivory,chess);
    if(p.z<24.||p.x<102.){
      float a=atan(uv.x,uv.y+12.001),r=length(uv+vec2(0.,12.));
      float flower=abs(r-(2.56+1.21*cos(8.*a)));
      float border=abs(abs(uv.x)-2.39);
      col=mix(wine,ivory,.74+.143*chess);
      if(abs(uv.x)<2.24)col=mix(vec3(.376,.029,.1),vec3(.676,.115,.274),grain);
      if(r<4.2)col=mix(wine,vec3(.72,.213,.361),step(r,2.54+1.21*cos(8.*a)));
      float outline=min(abs(r-4.1),min(flower,border));
      col=mix(col,gold,1.-smoothstep(.038,.082,outline));
      col*=1.-.24*smoothstep(.48,.5,edge);
    }else{
      col=mix(col,gold,1.-smoothstep(.002,.015,abs(.455-edge)));
      col*=1.-.61*smoothstep(.486,.5,edge);
      float diamond=abs(cell.x+cell.y-.123);
      col=mix(col,gold,1.-smoothstep(.005,.017,diamond));
    }
    col*=.81+.213*stone+.084*vein;
    col+=pow(max(dot(reflect(ray,vec3(0.,1.,0.)),normalize(vec3(-.386,.345,1.))),0.),14.)*vec3(1.,.635,.314)*(.53+.33*stone);
    col=col*(1.-.57*night)+vec3(.53,.19,.037)*exp(-length(vec2(abs(uv.x)-5.25,mod(p.z+1.,5.5)-2.75))*.91);
    float pot=length(vec2(abs(uv.x)-5.,p.z-11.));
    float pathShadow=length(vec2(abs(uv.x)-5.25,min(abs(p.z-14.),min(abs(p.z-20.),abs(p.z-25.)))));
    col*=1.-.41*exp(-pathShadow*1.1)-.37*exp(-pot*.82);
    col+=.203*vec3(1.,.471,.104)*exp(-1.6*abs(pathShadow-1.6));
    if(hazard.z>=30.&&p.z>=24.&&p.x>=102.){
       bool safe=chess==mod(hazard.z,2.);
       col=mix(col,safe?vec3(.086,.924,.807):vec3(.965,.022,.104),.7+.094*sin(time*6.));
       if(safe)col+=vec3(.31,.65,.59)*(1.-smoothstep(.015,.033,abs(length(cell)-.231)));
       else col*=.97-.4*(1.-smoothstep(.013,.029,abs(cell.x-cell.y)));
    }else if(hazard.z>0.&&hazard.z<30.&&length(p.xz-hazard.xy)<hazard.z){
       col=mix(col,length(p.xz-hazard.xy)<hazard.w?vec3(.08,.982,.769):vec3(1.,.072,.187),.72);
    }
`:''}${area==='south'?` }else if(mode>20.5&&p.x< -80.&&p.z< -71.){
    vec2 uv=p.xz-vec2(-105.,-116.);
    float r=length(uv),a=atan(uv.y,uv.x);
    vec2 q=vec2(uv.x+uv.y,uv.y-uv.x)*.494;
    vec2 edge=abs(fract(q)-.5);
    float seam=smoothstep(.467,.496,max(edge.x,edge.y));
    float veining=noise(p.xz*1.7)+.33*noise(p.xz*7.7);
    vec3 ivory=vec3(.99,.88,.718)*(.793+.22*veining+.093*hash(floor(q)));
    vec3 azure=vec3(.056,.373,.527)*(.81+.46*veining);
    vec3 gilt=vec3(1.,.686,.201);
    float d=abs(uv.x);
    vec3 tile=ivory;
    if(r<9.6){
      float feather=abs(r-4.9-2.95*cos(a*8.));
      float radial=min(abs(r-8.74),min(abs(r-8.31),abs(r-1.43)));
      tile=mix(azure,ivory,smoothstep(1.34,1.63,feather));
      tile=mix(tile,gilt,1.-smoothstep(.048,.116,min(radial,feather)));
    }else if(d<3.21){
      float braid=min(abs(d-2.71),abs(d-2.28-.214*sin(uv.y*3.8)));
      tile=mix(d>1.92?azure:ivory,gilt,1.-smoothstep(.053,.102,braid));
    }else if(edge.x+edge.y>.762)tile=azure;
    float glint=pow(max(0.,dot(reflect(ray,n),normalize(vec3(.411,.29,-1.)))),16.);
    col=(tile*(1.-seam*.31)+vec3(1.,.87,.6)*glint*.49)*(1.-.44*sh);
    if(hazard.z>0.&&distance(p.xz,hazard.xy)<hazard.z){
      vec2 delta=p.xz-hazard.xy;
      float point=hazard.z==23.?length(vec2(abs(delta.x)-5.,delta.y-4.)):length(delta);
      float size=hazard.z==23.?2.65:hazard.w;
      bool safe=point<=size;
      vec3 tint=safe?vec3(0.,.865,1.):vec3(1.,.054,.031);
      col=mix(col,tint,.67+.09*sin(point*6.-time*9.));
      if(size>0.)col+=vec3(.58,1.,1.)*exp(-7.*abs(point-size));
    }
 }else if(mode>20.5&&p.x>78.&&p.z< -71.){
    vec2 uv=p.xz-vec2(105.,-116.);
    float r=length(uv),a=atan(uv.y,uv.x);
    vec2 stone=vec2(uv.x*1.14,uv.y*1.94);
    stone.x+=.5*mod(floor(stone.y),2.);
    vec2 edge=abs(fract(stone)-.5);
    float seam=smoothstep(.438,.489,max(edge.x,edge.y));
    float sweep=.68+.24*noise(floor(stone))+.09*noise(p.zx*24.);
    vec3 inlay=vec3(.97,.51,.24);
    float medallion=abs(r-(4.91+1.84*cos(a*8.)));
    vec3 tile=mix(vec3(.319,.226,.306),vec3(.177,.159,.246),step(1.,mod(floor(stone.x)+floor(stone.y),2.)));
    if(r>9.&&abs(uv.x)<2.57){
      tile=vec3(.54,.075,.132);
      float hem=abs(abs(uv.x)-2.34);
      tile+=inlay*(1.-smoothstep(.04,.087,min(hem,abs(hem-.139*sin(p.z*6.)))));
    }
    if(r<9.)tile+=inlay*(1.-smoothstep(.062,.127,min(medallion,min(abs(r-7.86),abs(r-8.32)))));
    float shine=pow(max(0.,dot(reflect(ray,n),normalize(vec3(.46,.29,-1.)))),12.);
    col=(tile*sweep+vec3(.97,.41,.25)*shine*.59)*(1.-seam*.51)*(1.-.39*sh);
    if(hazard.z>0.&&distance(p.xz,hazard.xy)<hazard.z){
      float dx=abs(p.x-hazard.x);
      bool lane=hazard.z==22.;
      bool safe=lane?dx<=2.1:distance(p.xz,hazard.xy)<hazard.w;
      vec3 glow=safe?(lane?vec3(1.,.71,.19):vec3(.09,1.,.84)):vec3(1.,.036,.068);
      col=mix(col,glow,.56+.108*sin(time*6.+p.z*2.));
      if(lane)col+=vec3(1.,.88,.41)*exp(-8.*abs(dx-2.1));
    }
 }else if(street&&mode>18.5){
    vec2 uv=mode>19.5?p.xz:vec2(dot(p.xz,vec2(.86,.95)),p.y);
    vec2 grid=uv*(mode>19.5?vec2(1.59,2.52):vec2(3.83,6.1));
    float rr=length(p.xz-vec2(105.,-51.));
    if(mode>19.5&&rr<7.6)grid=vec2(atan(p.x-105.,p.z+51.)*8.91,rr*2.68);
    grid.x+=mod(floor(grid.y),2.)*.5;
    float grain=hash(floor(grid)),dust=noise(uv*6.)+(climate.z>.5?.18:.37*noise(uv*23.));
    vec2 edge=abs(fract(grid)-.5);
    float gap=max(edge.x,edge.y)+.033*(dust-.51);
    col*=.636+.348*grain+.227*dust;
    col*=1.-.45*smoothstep(.436,.494,gap);
    col+=.059*(1.-smoothstep(.013,.029,abs(gap-.411)));
    if(mode>19.5&&rr<7.6){
      float rim=abs(fract((rr-1.)*.763)-.5);
      col*=mix(vec3(.56,.64,.79),vec3(1.),step(.083,rim));
      if(abs(rr-6.49)<.099||abs(rr-3.69)<.085)col=vec3(.815,.532,.236);
    }
 }else if(mode>20.5&&p.x< -77.99&&p.z< -28.&&p.z> -75.){
    vec2 uv=p.xz+vec2(121.,51.);
    float r=length(uv),a=atan(uv.x,uv.y+.0001);
    float wood=step(abs(uv.y),3.17);
    vec2 t=mix(p.xz*vec2(1.11,2.4),p.xz*vec2(2.3,.32),wood);
    t.y+=wood*.48*mod(floor(t.x),2.);
    t.x+=(1.-wood)*.47*mod(floor(t.y),2.);
    vec2 seam=abs(fract(t)-.5);
    float grain=noise(t*vec2(8.,1.4))*.47+noise(p.xz*11.)*.23;
    vec3 paving=mix(vec3(.213,.284,.319),vec3(.615,.673,.681),.5*hash(floor(t))+grain);
    vec3 plank=mix(vec3(.231,.107,.081),vec3(.922,.661,.409),.49*hash(floor(t))+grain);
    col=mix(paving,plank,wood)*(1.-.62*smoothstep(.429,.499,max(seam.x,seam.y)));
    if(r>7.){
      if(abs(abs(uv.y)-3.08)<.073)col=vec3(.978,.628,.209);
    }else{
      float rim=min(abs(r-6.64),abs(r-6.41));
      float compass=abs(r-(1.4+4.77*pow(abs(cos(a*4.)),6.)));
      col=mix(paving*vec3(.51,.68,.78),vec3(1.,.736,.29),1.-smoothstep(.048,.121,min(rim,compass)));
      col+=vec3(.24,.84,1.)*exp(-21.*abs(r-6.16))*(.78+.22*sin(time*2.7));
    }
    col*=vec3(.776,.832,.919)*(1.-sh*.44)*(.854+lit*.521);
    col+=pow(max(.0,dot(reflect(ray,n),normalize(vec3(-1.,.207,-.21)))),48.)*vec3(.58,.365,.171)*grain;
    if(hazard.z>0.){
      float d=distance(hazard.xy,p.xz);
      if(d<hazard.z)col=mix(col,d<hazard.w?vec3(.01,1.,.68):vec3(1.,.032,.011),.61+.083*sin(d*8.-time*9.));
    }
 }else if(mode>20.5&&(p.z< -84.&&abs(p.x)<18.01||p.z< -70.&&abs(p.x)<2.78)){
    vec2 uv=p.xz-vec2(0.,-120.);
    float r=length(uv),a=atan(uv.x,uv.y+.00001);
    float grain=noise(p.xz*1.41)+.29*noise(p.xz*11.);
    vec2 q=vec2(p.x+p.z,p.z-p.x)*.71;
    float seam=max(abs(fract(q.x)-.5),abs(fract(q.y)-.5));
    float edge=abs(abs(p.x)-2.36);
    float marble=.5+.5*sin(p.z*3.+grain*9.);
    vec3 tiles=mix(vec3(.422,.527,.646),vec3(.91,.859,.932),.46*hash(floor(q))+.17*marble+.31*grain);
    tiles*=1.-.41*smoothstep(.471,.50,seam);
    vec3 groundColor=tiles;
    if(r<10.){
      float rose=min(abs(r-6.2-2.33*sin(8.*a)),abs(r-6.2+2.33*sin(8.*a)));
      edge=min(rose,min(abs(r-9.69),min(abs(r-3.06),abs(r-2.85))));
      groundColor*=.48+.34*abs(cos(a*8.));
    }else if(abs(p.x)>2.35&&abs(p.x)<4.3){
      float ripple=noise(p.xz*vec2(3.,1.62)+vec2(0.,time*.66));
      float wave=sin(p.z*21.+ripple*8.+time*2.4);
      groundColor=mix(vec3(.029,.22,.35),vec3(.269,.929,.863),ripple);
      groundColor+=vec3(.6,.9,1.)*pow(max(0.,wave),14.)*.47;
      edge=min(edge,abs(abs(p.x)-4.25));
    }else if(abs(p.x)>=4.3){
      groundColor=mix(vec3(.073,.182,.264),vec3(.198,.612,.58),grain);
      groundColor+=vec3(.896,.163,.489)*smoothstep(.97,1.183,grain);
    }
    groundColor=mix(groundColor,vec3(1.,.768,.33),1.-smoothstep(.029,.068,edge));
    col=groundColor*(.66+.48*lit)*(1.-.45*sh)+vec3(.17,.61,.64)*night*exp(-9.*edge);
    if(hazard.z>0.){
      float d=distance(hazard.xy,p.xz);
      if(d<hazard.z)col=mix(col,d<hazard.w?vec3(.024,1.,.66):vec3(1.,.014,.092),.66+.091*sin(d*7.-time*9.));
    }
 }else if(mode>20.5&&p.z< -79.&&p.x>18.){
    vec2 uv=p.xz-vec2(46.,-117.);
    float r=length(uv);
    float grain=noise(p.xz*4.4)+.44*noise(p.xz*19.);
    float grove=smoothstep(2.,2.34,abs(uv.x))*smoothstep(9.45,9.78,r);
    vec2 grid=p.xz*vec2(1.47,2.52);
    grid.x+=.5*mod(floor(grid.y),2.);
    vec2 seam=abs(fract(grid)-.5);
    float edge=max(seam.x,seam.y)+.043*(grain-.71);
    vec3 tiles=mix(vec3(.256,.226,.255),vec3(.737,.584,.473),hash(floor(grid))*.51+grain*.29);
    tiles*=1.-.56*smoothstep(.418,.5,edge);
    vec3 grass=mix(vec3(.156,.26,.139),vec3(.671,.341,.125),noise(p.xz*.529))*grain;
    grass+=vec3(.55,.21,.03)*smoothstep(.94,1.13,grain);
    vec3 floorColor=mix(tiles,grass,grove);
    if(r<9.5){
      float turn=atan(uv.x,uv.y+.0001);
      float ray=abs(r-(5.67+2.18*cos(turn*12.+.11*r)));
      float border=min(min(abs(r-9.14),abs(r-8.72)),min(ray,abs(r-3.37)));
      floorColor=mix(tiles*.82,vec3(1.,.65,.21),1.-smoothstep(.04,.1,border));
      floorColor+=vec3(.91,.228,.046)*exp(-9.*border)*(.5+.5*sin(time*1.6+r));
    }else if(abs(abs(uv.x)-2.11)<.111)floorColor=vec3(.291,.129,.116);
    col=floorColor*(.72+.57*lit)*(1.-.47*sh);
    if(hazard.z>0.){
      float d=distance(hazard.xy,p.xz);
      if(d<hazard.z)col=mix(col,d<hazard.w?vec3(.01,1.,.68):vec3(1.,.026,.016),.63+.098*sin(d*8.-time*9.));
    }
 }else if(mode>20.5&&p.z< -79.){
    vec2 uv=p.xz+vec2(48.,117.);
    float r=length(uv);
    vec2 tile=vec2(uv.x+.5*uv.y,uv.y*.866)*.75;
    float seam=max(abs(fract(tile.x)-.5),abs(fract(tile.y)-.5));
    float path=1.-smoothstep(2.6,3.,abs(uv.x));
    float flakes=noise(tile*3.);
    vec3 rock=mix(vec3(.046,.025,.132),vec3(.255,.193,.431),.22*hash(floor(tile))+.5*flakes+.25*path);
    rock*=.65+.35*smoothstep(.0,.076,.5-seam);
    float v=.5+.5*sin(p.z*1.78+time*1.45+uv.x*.65);
    float bank=abs(abs(uv.x)-3.06-.22*sin(uv.y*.85));
    rock+=vec3(.064,.702,.86)*(.31+.69*v)*exp(-bank*6.2)*smoothstep(10.,15.,r);
    if(r<10.){
      float phase=atan(uv.x,uv.y+.001);
      float cut=abs(r-6.1-.99*cos(phase*8.+time*.15));
      float ink=min(min(abs(r-9.2),abs(r-3.4)),min(cut,abs(r-8.6)));
      rock+=mix(vec3(.8,.19,1.),vec3(.2,.94,.91),v)*exp(-23.*ink);
    }
    float light=sin(uv.y*1.08+time*.26+sin(uv.x))*.5+.5;
    col=rock+vec3(.18,.044,.225)*light*light+vec3(.03,.125,.129)*noise(uv*.74);
    if(hazard.z>0.){
      float d=distance(hazard.xy,p.xz);
      if(d<hazard.z)col=mix(col,d<hazard.w?vec3(.01,1.,.62):vec3(1.,.035,.051),.66+.077*sin(d*8.-time*9.));
    }
 }else if(mode>20.5&&p.x<=-33.9&&p.z< -31.){
    vec2 uv=p.xz+vec2(74.,51.);
    float r=length(uv);
    float path=abs(p.z+48.+3.*smoothstep(48.,57.,-p.x));
    vec2 grid=p.xz*.87;
    grid.x+=mod(floor(grid.y),2.)*.5;
    vec2 seam=abs(fract(grid)-.5);
    float ink=noise(uv*.74);
    vec3 tiles=mix(vec3(.053,.108,.26),vec3(.35,.601,.72),.4*hash(floor(grid))+.46*ink);
    tiles*=1.-.56*smoothstep(.459,.495,max(seam.x,seam.y));
    vec2 a=p.xz*2.7;
    vec2 b=sin(a.yx+time*.57+2.3*ink)+.62*sin(a*.65-time*.7);
    float web=pow(max(0.,1.-abs(b.x+b.y)*1.52),4.);
    vec3 pool=mix(vec3(.018,.094,.251),vec3(.035,.67,.67),ink)+web*vec3(.11,.33,.31);
    float edge=min(path-1.7,r-5.67);
    col=mix(tiles,pool,smoothstep(.18,.26,edge));
    float metal=min(abs(edge),abs(abs(edge)-.151));
    if(r<5.4){
      float v=atan(uv.x,uv.y+.00001);
      metal=min(metal,min(abs(r-3.8-.98*cos(9.*v)),min(abs(r-2.73),abs(r-1.21-.92*cos(3.*v)))));
    }
    col=mix(col,vec3(1.,.72,.308),1.-smoothstep(.021,.067,metal));
    vec2 tex=(p.xz+vec2(.73,.43)*p.y+vec2(52.,48.))/74.+.5;
    vec2 depth=texture2D(abyssDepth,tex).rg;
    float cover=smoothstep(.139,.36,(depth.x*256.+depth.y)*64./257.-10.-p.y);
    col*=mix(vec3(1.),vec3(.339,.496,.751),cover);
    if(hazard.z>0.){
      float range=distance(hazard.xy,p.xz);
      if(range<hazard.z)col=mix(col,range<hazard.w?vec3(.12,1.,.739):vec3(1.,.032,.04),.77+.1*sin(range*9.-time*9.));
    }
 }else if(mode>20.5&&p.x>=33.9&&p.z< -30.){
    vec2 uv=p.xz-vec2(74.,-51.);
    float r=length(uv);
    float path=min(abs(uv.y),r*.38);
    vec2 grid=p.xz*.78;
    grid.x+=mod(floor(grid.y),2.)*.5;
    vec2 f=abs(fract(grid)-.5);
    float grain=noise(vec2(uv.x*2.+3.*noise(uv),uv.y*3.));
    vec3 stone=mix(vec3(.459,.441,.611),vec3(.883,.787,.699),.22*grain+.52*hash(floor(grid)));
    stone=mix(stone,vec3(.168,.233,.452),.7*(1.-smoothstep(1.63,1.66,path)));
    float band=abs(path-1.6);
    float metal=min(abs(band-.16),min(band,abs(r-4.21)));
    if(r<4.){
      float petal=3.12+.79*cos(8.*atan(uv.y,uv.x+.0002));
      metal=min(metal,min(abs(r-petal),abs(r-2.21)));
    }
    col=mix(stone,vec3(1.,.731,.268),1.-smoothstep(.026,.066,metal));
    col*=1.-.33*smoothstep(.454,.486,max(f.x,f.y));
    vec2 tex=(p.xz+vec2(.73,.43)*p.y+vec2(-69.,43.))/81.+.5;
    vec2 depth=texture2D(tempestDepth,tex).rg;
    float cover=smoothstep(.139,.36,(depth.x*256.+depth.y)*64./257.-10.-p.y);
    col*=mix(vec3(1.),vec3(.456,.568,.841),cover);
    col+=.17*vec3(.324,.836,1.)*smoothstep(.44,.67,noise(uv*.2+time*.12));
    if(hazard.z>0.){
      float range=distance(hazard.xy,p.xz);
      if(range<hazard.z)col=mix(col,range<hazard.w?vec3(.12,1.,.739):vec3(1.,.032,.04),.73+.1*sin(range*9.-time*9.));
    }
`:''}${area==='north'?` }else if(mode>20.5&&p.x< -80.&&p.z>84.){
    vec2 uv=p.xz-vec2(-105.,117.);
    float r=length(uv),a=atan(uv.x,uv.y+.0001);
    float grain=noise(uv*1.49);
    vec2 grid=p.xz*vec2(.88,1.34);
    grid.x+=.5*mod(floor(grid.y),2.);
    vec2 tile=abs(fract(grid)-.5);
    float path=abs(uv.x);
    vec3 stone=mix(vec3(.23,.396,.44),vec3(.95,.916,.785),.48*grain+.52*hash(floor(grid)));
    col=stone*(1.-.33*smoothstep(.442,.499,max(tile.x,tile.y)));
    float pond=min(abs(path-5.8)-2.84,abs(path-14.4)-3.36);
    if(p.z<90.)col=mix(vec3(.29,.061,.07),vec3(.89,.273,.173),(.68+.32*grain)*(1.-smoothstep(.43,.48,abs(fract(p.z*2.)-.5))));
    else if(r<6.56){
      float glyph=min(abs(r-5.72),abs(r-3.78-1.42*cos(9.*a)));
      col=mix(col*vec3(.32,.68,.74),vec3(1.,.836,.37),1.-smoothstep(.046,.117,glyph));
    }else if(pond<.12&&p.z<113.){
      float wave=noise(vec2(uv.x*2.+time*.43,uv.y*13.+time*.64))+.39*sin(uv.y*8.6+uv.x*3.1+time);
      vec3 pool=mix(vec3(.013,.295,.355),vec3(.064,.845,.782),.42*grain+.29*wave+.34);
      pool+=vec3(.93,.88,.62)*pow(max(0.,wave*.716),6.);
      pool=mix(pool,vec3(.99,.615,.69),.51*smoothstep(.68,.92,noise(uv*.588+.29*wave)));
      col=mix(pool,vec3(.95,.738,.347),smoothstep(-.11,.05,pond));
    }
    vec2 tex=(p.xz+vec2(.73,.43)*p.y+vec2(94.,-112.))/77.+.5;
    vec2 depth=texture2D(lionDepth,tex).rg;
    float cover=smoothstep(.139,.36,(depth.x*256.+depth.y)*64./257.-10.-p.y);
    col*=mix(vec3(1.),vec3(.49,.54,.79),cover);
    if(hazard.z>0.){
      float d=distance(hazard.xy,p.xz);
      if(d<hazard.z){
        float wave=.11*sin(5.*d-10.*time);
        col=mix(col,d<hazard.w?vec3(.09,1.,.7):vec3(1.,.046,.03),.66+wave);
        if(hazard.z==25.)col=mix(col,vec3(.01,.614,1.),.71)+vec3(.42,.91,1.)*pow(.5+.5*cos(3.28*d+6.6*time),14.);
      }
    }
 }else if(mode>20.5&&p.x<=-75.99&&p.z>=47.){
    vec2 grid=p.xz*vec2(1.29,1.98);
    float rad=distance(p.xz,vec2(-118.,64.));
    float path=abs(p.z-63.);
    if(rad<7.91)grid=p.xz*vec2(.817,.95);
    grid.x+=.5*mod(floor(grid.y),2.);
    float brick=hash(floor(grid));
    vec2 edge=abs(fract(grid)-.5);
    float seam=max(edge.x,edge.y);
    float grain=noise(p.xz*16.)*.15+.21*noise(p.xz*1.22);
    vec3 slate=mix(vec3(.218,.248,.291),vec3(.72,.639,.588),.583*brick+grain);
    slate*=1.-.361*smoothstep(.429,.489,seam);
    float rug=1.-smoothstep(2.42,2.52,path);
    float stitching=abs(path-2.214-.103*sin(p.x*7.9));
    if(p.x< -100.&&rad>7.93){
      slate=mix(slate,vec3(.479,.04,.089)*(.88+grain),rug);
      if(stitching<.046||abs(path-1.891)<.038)slate=vec3(.92,.599,.212);
    }
    float band=min(min(abs(rad-7.82),abs(rad-7.19)),abs(rad-3.74));
    if(rad<7.85){
      slate*=vec3(.64,.682,.793);
      band=min(band,abs(rad-5.3-.89*abs(sin(6.*atan(p.z-64.,p.x+118.0001)))));
    }
    col=mix(slate,vec3(.949,.671,.29),1.-smoothstep(.039,.071,band));
    vec2 tex=(p.xz+vec2(.73,.43)*p.y+vec2(92.,-72.))/77.+.5;
    vec2 depth=texture2D(lionDepth,tex).rg;
    float cover=smoothstep(.156,.386,(depth.x*256.+depth.y)*64./257.-10.-p.y);
    col*=mix(vec3(1.1,1.012,.929),vec3(.493,.568,.789),cover);
    col+=.183*pow(max(0.,dot(reflect(ray,normalize(n+vec3(.034*grain,.0,.029*brick))),sun)),17.);
    if(hazard.z>0.){
      float r=distance(p.xz,hazard.xy);
      if(r<hazard.z)col=mix(col,r<hazard.w?vec3(.09,.94,.748):vec3(1.,.057,.069),.651+.09*sin(r*6.-time*9.));
    }
 }else if(mode>20.5&&p.x>=-76.&&p.x<=-36.&&p.z>82.){
    vec2 uv=p.xz-vec2(-56.,117.);
    float r=length(uv),a=atan(uv.x,.0001+uv.y);
    vec2 g=p.xz*vec2(.92,1.48);
    g.x+=.5*mod(floor(g.y),2.);
    float edge=max(abs(fract(g.x)-.5),abs(fract(g.y)-.5));
    float flow=abs(abs(uv.x)-4.25);
    bool falls=base.r>.9;
    vec2 q=falls?vec2(uv.x*2.65,p.y*.31+1.6*time):uv*vec2(1.76,.75)+vec2(0.,-.59*time);
    float lava=noise(q)*.65+noise(q*3.23)*.35;
    vec3 coal=mix(vec3(.89,.049,.008),vec3(1.,.79,.138),smoothstep(.247,.846,lava));
    if(falls){
      col=coal*(.94+.28*sin(p.x*11.+lava*5.));
    }else{
      float grit=noise(p.xz*3.);
      vec3 granite=mix(vec3(.12,.119,.152),vec3(.34,.351,.407),.5*hash(floor(g))+.5*grit);
      col=granite*(1.-.49*smoothstep(.441,.493,edge));
      float vein=abs(flow-.68);
      float rimLight=exp(-1.41*flow);
      col+=coal*(.32*rimLight+.13*exp(-abs(abs(uv.x)-1.93)*7.));
      if(p.z>89.9&&r>8.22){
        col=mix(col,coal,.91*(1.-smoothstep(.37,.478,flow))*step(.109,fract(p.z*1.56)));
        col+=vec3(.74,.348,.042)*(1.-smoothstep(.018,.056,vein));
      }
      float rail=abs(abs(uv.x)-1.33);
      if(p.z<108.5)col=mix(col,vec3(.67,.415,.179),1.-smoothstep(.03,.086,rail));
      if(r<8.24){
        float bossRune=min(abs(r-7.9),min(abs(r-6.75),abs(r-5.3-.94*cos(8.*a))));
        col+=vec3(1.,.42,.053)*(1.-smoothstep(.031,.097,bossRune));
        col+=vec3(.84,.186,.01)*.63*pow(.5+.5*cos(a*18.+.92*time),12.)*step(6.88,r);
      }
      float range=length(p.xz-hazard.xy);
      if(hazard.z>0.&&range<hazard.z){
        col=mix(col,range<hazard.w?vec3(.04,1.,.83):vec3(1.,.012,.052),.64+.096*sin(range*8.-time*9.));
        if(hazard.z==26.)col+=vec3(1.,.6,.15)*pow(.5+.5*cos(range*2.9+time*6.),12.);
      }
    }
 }else if(mode>20.5&&p.z>=49.9&&p.x< -12.&&!(abs(p.x+7.)<22.&&p.z>82.)){
    vec2 uv=p.xz;
    float wave=noise(uv*vec2(2.4,6.)+vec2(time*.31,time*.54));
    float foam=noise(uv*vec2(4.5,15.)-time*.43);
    float path=abs(p.x+41.)+.51*noise(uv*1.52);
    float radius=distance(uv,vec2(-41.,78.));
    float shore=min(path-2.37,abs(radius-6.1)-.56);
    vec3 stream=mix(vec3(.029,.288,.286),vec3(.17,.695,.599),.34*wave+.66*foam);
    float shaft=.5+.5*sin(p.x*1.12+.61*wave+sin(p.z*.54));
    stream+=vec3(.57,.81,.65)*pow(wave*.65+foam*.35,5.)+.12*shaft;
    vec2 st=uv*vec2(.743,1.07);st.x+=.5*mod(floor(st.y),2.);
    float edge=max(abs(fract(st.x)-.5),abs(fract(st.y)-.5));
    float grain=noise(uv*12.);
    vec3 tile=mix(vec3(.256,.326,.358),vec3(.579,.589,.465),.44*grain+.5*hash(floor(st)));
    tile*=1.-.393*smoothstep(.444,.484,edge);
    float inlay=min(abs(path-1.935),abs(radius-6.12));
    tile=mix(tile,vec3(1.,.738,.237),1.-smoothstep(.027,.064,inlay));
    col=mix(tile,stream,smoothstep(-.32,.19,shore+wave*.24));
    vec2 tex=(uv+vec2(.73,.43)*p.y+vec2(34.,-66.))/77.+.5;
    vec2 depth=texture2D(groveDepth,tex).rg;
    float cover=smoothstep(.139,.36,(depth.x*256.+depth.y)*64./257.-10.-p.y);
    col*=mix(vec3(1.),vec3(.37,.547,.664),cover);
    col+=.071*vec3(.17,1.,.981)*smoothstep(.39,.66,wave);
    if(hazard.z>0.){
      float range=distance(hazard.xy,p.xz);
      if(range<hazard.z)col=mix(col,range<hazard.w?vec3(.12,1.,.739):vec3(1.,.032,.04),.71+.1*sin(range*9.-time*9.));
    }
 }else if(mode>20.5&&p.x>80.&&p.z>82.){
    vec2 uv=p.xz-vec2(105.,117.);
    float r=length(uv),a=atan(uv.x,uv.y+.00001);
    float grain=noise(uv*1.67),leaf=noise(uv*9.);
    float trail=min(abs(uv.x+.63*sin(p.z*.53))-2.,r-6.);
    vec3 bed=mix(vec3(.16,.263,.102),vec3(.67,.584,.133),.54*grain+.39*leaf);
    vec3 soil=mix(vec3(.404,.26,.13),vec3(.88,.704,.35),.69*grain+.31*leaf);
    float gap=max(abs(fract(p.x*.65+mod(floor(p.z),2.)*.5)-.5),abs(fract(p.z)-.5));
    col=mix(soil*(1.-.29*smoothstep(.41,.5,gap)),bed,smoothstep(-.77,.57,trail+.8*grain));
    if(p.z<90.)col=mix(vec3(.17,.061,.027),vec3(.82,.46,.17),(.67+.24*leaf)*(1.-smoothstep(.43,.48,abs(fract(p.z*2.)-.5))));
    if(r<6.4){
      float glyph=min(abs(r-5.62),abs(r-3.78-1.24*cos(7.*a)));
      col=mix(col,vec3(1.,.746,.126),1.-smoothstep(.04,.107,glyph));
    }
    vec2 tex=(p.xz+vec2(.73,.43)*p.y-vec2(117.,112.))/74.+.5;
    vec2 depth=texture2D(clockDepth,tex).rg;
    float cover=smoothstep(.139,.36,(depth.x*256.+depth.y)*64./257.-10.-p.y);
    col*=mix(vec3(1.),vec3(.54,.55,.761),cover);
    if(hazard.z>0.){
      float d=distance(hazard.xy,p.xz);
      if(d<hazard.z){
        float pulse=.11*sin(5.*d-10.*time);
        col=mix(col,d<hazard.w?vec3(.09,1.,.7):vec3(1.,.046,.03),.66+pulse);
        if(hazard.z==24.)col+=vec3(.66,.38,.103)*pow(.5+.5*cos(2.4*d-7.5*time),8.);
      }
    }
 }else if(mode>20.5&&p.x>=75.99&&p.z>=47.){
    vec2 grid=p.xz*vec2(.831,1.31);
    grid.x+=mod(floor(grid.y),2.)*.5;
    vec2 edge=abs(fract(grid)-.5);
    float grain=hash(floor(grid));
    vec2 uv=p.xz-vec2(116.,64.);
    float r=length(uv);
    float lane=abs(p.z-58.-6.*smoothstep(83.,105.,p.x));
    float path=min(lane-1.91,r-5.67);
    float vein=noise(p.xz*2.7+.129*noise(p.xz*9.));
    vec3 slate=mix(vec3(.172,.127,.208),vec3(.69,.431,.378),.69*grain+.31*vein);
    col=mix(slate,slate*vec3(.43,.58,.841),1.-smoothstep(.13,.21,path));
    col*=1.-.49*smoothstep(.424,.481,max(edge.x,edge.y));
    float inlay=min(abs(path),abs(abs(path)-.223));
    if(r<5.35){
      float a=atan(uv.x,uv.y+.0001);
      inlay=min(inlay,min(abs(r-3.72),abs(r-2.37-1.25*cos(12.*a))));
      if(r>3.97&&r<5.22)inlay=min(inlay,abs(sin(a*30.))*.66);
    }
    col=mix(col,vec3(1.,.643,.183),1.-smoothstep(.014,.064,inlay));
    col+=vec3(.613,.368,.172)*pow(max(0.,dot(reflect(ray,n),normalize(vec3(.89,.32,-.38)))),9.)*vein;
    vec2 tex=(p.xz+vec2(.73,.43)*p.y-vec2(109.,73.))/74.+.5;
    vec2 depth=texture2D(clockDepth,tex).rg;
    float cover=smoothstep(.139,.36,(depth.x*256.+depth.y)*64./257.-10.-p.y);
    col*=mix(vec3(1.),vec3(.51,.56,.831),cover);
    if(hazard.z>0.){
      float range=distance(hazard.xy,p.xz);
      if(range<hazard.z)col=mix(col,range<hazard.w?vec3(.12,1.,.739):vec3(1.,.032,.04),.77+.1*sin(range*9.-time*9.));
    }
 }else if(mode>20.5&&abs(p.x+7.)<22.&&p.z>82.){
    vec2 uv=p.xz-vec2(-7.,117.);
    float r=length(uv),a=atan(uv.x,.0001+uv.y);
    float frost=noise(.39*uv),grain=noise(uv*4.32),t=abs(uv.x);
    vec2 q=uv+.14*frost;
    float crack=1.-smoothstep(.012,.061,abs(noise(q*1.71)-.54));
    col=mix(vec3(.043,.185,.294),vec3(.146,.503,.631),frost+.34*grain);
    col+=.126*crack+vec3(.086,.232,.207)*pow(.5+.5*cos(.94*uv.x+.38*time+3.*frost),5.);
    if((p.z<90.&&p.x< -20.)||(t<2.64&&uv.y< -8.)){
       float edge=abs(fract(p.z*2.31)-.5);
       col=mix(vec3(.108,.065,.067),vec3(.466,.303,.195),noise(vec2(p.x*1.77,p.z*54.))*.53+.38*hash(vec2(floor(p.z*2.31))));
       col*=1.-.4*smoothstep(.43,.5,edge);
       col+=vec3(.72,.428,.136)*(1.-smoothstep(.024,.068,abs(t-2.27)));
       col+=vec3(.64,.74,.85)*smoothstep(1.37,2.52,t+.64*frost)*smoothstep(.35,.68,grain);
    }else if(r<8.5){
       float line=min(abs(r-7.91),abs(r-6.82));
       float star=min(abs(r-4.9-1.6*cos(a*8.)),abs(r-3.64-.68*sin(a*8.)));
       col*=.67;
       col+=vec3(.217,.81,.788)*(1.-smoothstep(.031,.094,min(line,star)));
       if(r>6.87&&r<7.86)col+=vec3(.97,.611,.241)*pow(.5+.5*sin(a*42.+time*.96),12.);
    }else if(t>3.){
       float shore=smoothstep(.29,.64,frost+.21*grain);
       col=mix(col,vec3(.66,.823,.92)+.128*grain,shore);
    }
    float lantern=length(vec2(t-4.84,mod(uv.y+26.5,7.)-3.5));
    float poles=length(vec2(t-4.84,mod(uv.y+26.5,7.)-3.5)*vec2(.67,1.19));
    col*=.55+.45*smoothstep(.0,1.41,poles);
    col*=.864+.136*noise(uv*.78+.11*time);
    col=col*(1.-.56*night)+vec3(.986,.406,.043)*exp(-lantern*.64)*step(p.z,111.);
    float range=length(p.xz-hazard.xy);
    if(hazard.z>0.&&range<hazard.z){
      bool safe=hazard.z==29.?(abs(t-6.)<2.15&&p.z<113.6&&p.z>=90.):range<hazard.w;
      col=mix(col,safe?vec3(.033,.963,.782):vec3(.984,.029,.081),.69+.089*sin(range*7.-time*9.));
      if(hazard.z==29.&&safe)col+=vec3(.3,.51,.524)*pow(.5+.5*cos(p.z*3.+time*5.),9.);
    }
 }else if(mode>20.5&&abs(p.x-42.)<22.&&p.z>82.){
    vec2 uv=p.xz-vec2(42.,117.);
    float r=length(uv),a=atan(uv.x,.0001+uv.y);
    float stream=abs(abs(uv.x)-11.72-.54*cos(p.z*.8));
    bool falls=p.z>125.6&&base.g>.8;
    if(falls||stream<1.46){
      vec2 q=falls?vec2(uv.x*3.,p.y*.26+2.17*time):uv*vec2(1.7,.96)+vec2(0.,-.59*time);
      float water=noise(q)*.65+noise(q*3.23)*.35;
      col=mix(vec3(.038,.314,.423),vec3(.646,1.,.944),smoothstep(.21,.89,water));
      col+=falls?.22:.36*smoothstep(.86,1.49,stream);
    }else{
      vec2 q=p.xz*1.11;
      q.x+=.5*mod(floor(q.y),2.);
      float edge=max(abs(fract(q.x)-.5),abs(fract(q.y)-.5));
      float fleck=noise(uv*2.2);
      float roll=noise(uv*.6);
      float marble=smoothstep(.782,.94,noise(uv*vec2(3.2,1.62)+1.2*roll));
      col=mix(vec3(.228,.427,.534),vec3(.812,.811,.765),.31*fleck+.22*hash(floor(q))+.47*roll);
      col=col*(1.-.41*smoothstep(.437,.491,edge))+.18*marble;
      float gold=min(abs(abs(uv.x)-2.15),abs(abs(uv.x)-1.87));
      if(p.z>90.&&r>8.3&&abs(uv.x)>2.24){
        col=mix(col,vec3(.09,.27,.25)+vec3(.19,.42,.297)*fleck,smoothstep(.21,.57,roll));
        float flowers=smoothstep(.79,.943,noise(uv*11.));
        col=mix(col,vec3(.99,.713,.91),flowers);
      }
      if(r<8.3){
        gold=min(abs(r-7.81),min(abs(r-6.75),abs(r-4.8-1.42*cos(10.*a))));
        col=mix(col,vec3(.12,.28,.42),.59);
        col+=vec3(.22,.62,.65)*.54*pow(.5+.5*cos(a*20.+.92*time),12.)*step(6.88,r);
      }
      col=mix(col,vec3(1.,.764,.353),1.-smoothstep(.032,.077,gold));
      float shade=noise(uv*.52+.06*sin(time*.95)+.43*roll);
      col*=.65+.42*smoothstep(.33,.56,shade);
    }
    col*=1.-night*.53;
    float range=length(p.xz-hazard.xy);
    if(!falls&&hazard.z>0.&&range<hazard.z){
      col=mix(col,range<hazard.w?vec3(.025,.98,.79):vec3(.987,.035,.192),.71+.075*sin(range*8.-time*9.));
      col+=vec3(1.,.952,.733)*(1.-smoothstep(.03,.176,abs(range-hazard.w)))*step(.01,hazard.w);
    }
 }else if(mode>20.5&&p.z>=49.9){
    vec2 uv=p.xz;
    float grain=noise(uv*1.52);
    float frost=noise(uv*21.);
    vec2 tex=(uv+vec2(.73,.43)*p.y-vec2(49.,67.))/74.+.5;
    float cover=0.;
    for(int i=0;i<4;i++){
      vec2 off=vec2(float(i/2),mod(float(i),2.))-.5;
      vec2 a=texture2D(snowDepth,tex+.0015*off).rg;
      cover+=.25*smoothstep(.19,.42,(a.x*256.+a.y)*64./257.-10.-p.y);
    }
    float d=distance(uv,vec2(42.,78.));
    float path=abs(p.x-42.)+.31*grain;
    col=mix(vec3(.693,.748,.901),vec3(1.,.957,.924),.287+grain*.59+frost*.163);
    col+=.156*step(.813,frost)*max(0.,sin(uv.x*13.+time*2.15));
    if(path<2.1||d<7.36||p.z>71.5){
      vec2 u=uv*vec2(.89,1.47);u.x+=.5*mod(floor(u.y),2.);
      float border=max(abs(fract(u.x)-.5),abs(fract(u.y)-.5));
      vec3 stone=vec3(.273,.319,.422)*(.75+grain*.34+.25*hash(floor(u)))+.116*frost;
      stone*=1.-.39*smoothstep(.432,.48,border);
      float rim=abs(d-5.824);
      stone=mix(stone,vec3(1.,.486,.144),1.-smoothstep(.04,.081,min(rim,abs(rim-.29))));
      stone+=vec3(.26,.177,.149)*pow(max(0.,dot(reflect(ray,n),normalize(vec3(-.25,.22,1.)))),15.);
      col=mix(stone,col,smoothstep(.38,.84,grain*.54+frost*.23+.44*smoothstep(1.46,2.1,path)*smoothstep(6.76,7.36,d)));
    }
    col*=mix(vec3(1.),vec3(.561,.64,.823),cover);
    if(hazard.z>0.){
      float range=distance(hazard.xy,p.xz);
      if(range<hazard.z)col=mix(col,range<hazard.w?vec3(.02,1.,.79):vec3(1.,.042,.05),.66+.084*sin(range*8.-time*9.));
    }
`:''}${area==='south'?` }else if(mode>20.5){
    vec2 uv=p.xz;
    float grain=noise(uv*1.6)+.27*noise(uv*16.);
    float sand=.52+.21*grain+.044*sin(uv.y*14.+sin(uv.x*3.)+grain*3.);
    col=mix(vec3(.775,.426,.207),vec3(1.,.901,.609),sand);
    float radius=length(uv-vec2(0.,-66.));
    float path=abs(p.x-7.+2.*sin(p.z*.42));
    if(p.z< -52.||path<1.6||abs(p.z+50.)<1.3){
      vec2 u=abs(fract(uv*.78)-.5);
      float diamond=u.x+u.y;
      float star=max(max(u.x,u.y),diamond*.707);
      float border=smoothstep(.31,.33,star)-smoothstep(.37,.39,star);
      vec3 tile=mix(vec3(.83,.565,.313),vec3(.98,.832,.595),.28+grain*.36);
      float lane=abs(abs(p.x)-4.5);
      bool mosaic=lane<.83||abs(radius-4.)<.44||abs(radius-6.)<.277||abs(p.z+55.)<.64||path<.51;
      if(mosaic)tile=mix(vec3(.047,.326,.398),vec3(.047,.586,.615),smoothstep(.28,.306,star));
      tile=mix(tile,vec3(1.,.716,.347),border*(mosaic?1.:.43));
      tile*=1.-.211*smoothstep(.473,.497,max(u.x,u.y));
      col=mix(col,tile,p.z< -53.?1.:.66);
    }
    col*=mix(vec3(1.),vec3(.57,.631,.745),sh);
    float basin=length(uv-vec2(6.6,-49.7));
    col*=.81+.19*smoothstep(1.48,2.77,basin);
    col*=.78+.22*smoothstep(.27,1.66,abs(p.z+55.));
    if(hazard.z>0.){
      float d=distance(hazard.xy,p.xz);
      if(d<hazard.z)col=mix(col,d<hazard.w?vec3(.02,1.,.79):vec3(1.,.035,.051),.63+.098*sin(d*8.-time*9.));
    }
`:''} }else if(mode>19.5){
    vec2 grid=mat2(.707,.707,-.707,.707)*p.xz*.78;
    float edge=max(abs(fract(grid.x)-.5),abs(fract(grid.y)-.5));
    float pool=noise(p.xz*.61)+noise(p.xz*2.35)*.19;
    float vein=abs(pool-.58);
    col=base*(.71+.28*hash(floor(grid))+.31*pool-.43*smoothstep(.463,.499,edge));
    col+=mix(vec3(.22,.62,.94),vec3(.96,.41,.69),sanctuary)*(.13*exp(-vein*61.)+.22*rim);
    col+=vec3(.24,.23,.09)*smoothstep(.449,.466,edge)*(1.-smoothstep(.466,.485,edge));
    float path=abs(p.z-22.);
    col+=vec3(.65,.38,.21)*exp(-abs(path-1.42)*53.);
    vec2 center=p.x<74.?vec2(63.,22.):vec2(86.,35.);
    float d=distance(center,p.xz);
    col+=vec3(.23,.12,.37)*exp(-.034*d*d)*(.92+.08*cos(4.*d-time*2.));
    if(hazard.z>0.){
      float a=distance(hazard.xy,p.xz);
      if(a<hazard.z)col=mix(col,a<hazard.w?vec3(.02,1.,.79):vec3(1.,.055,.097),.59+.09*sin(a*8.-time*9.));
    }
 }else if(mode>18.5){
    vec2 grid=p.xz*vec2(.75,1.45);
    grid.x+=floor(grid.y)*.5;
    vec2 edge=abs(fract(grid)-.5);
    float joint=max(edge.x,edge.y);
    float grain=hash(floor(grid));
    col*=(.85+.22*grain+.082*noise(p.xz*18.))*(1.-.39*smoothstep(.454,.499,joint));
    float wet=pow(max(0.,dot(reflect(ray,n),sun)),15.)*(.46+.33*grain);
    col+=mix(vec3(.39,.66,.72),vec3(.76,.19,.05),forge)*wet;
    col+=vec3(.083,.066,.049)*smoothstep(.41,.451,joint)*(1.-smoothstep(.453,.47,joint));
 }else if(mode>11.5){
    vec3 fill=normalize(vec3(.32,.68,.79));
    float bounce=max(dot(n,fill),0.);
    float key=clamp(.65*lit+.35*bounce,.0,1.);
    if(mode<12.5){
      vec3 refl=reflect(ray,n);
      float polish=pow(max(0.,dot(refl,sun)),43.);
      float stripe=pow(max(0.,1.-abs(refl.y-.38)),10.);
      vec2 uv=rest.xy+rest.z*vec2(.71,.473);
      // Preserve plate reflections but drop subpixel engraving sooner on compact screens.
      float detail=1.-smoothstep(7.,13.,dist+climate.z*4.);
      float patina=detail>0.?mix(.5,noise(uv*92.),detail):.5;
      float scuff=climate.z>.5||dist>7.?0.:detail*smoothstep(.764,.943,noise(uv*vec2(17.,432.)+patina*.63));
      float gilt=smoothstep(.046,.27,base.r-base.b);
      vec3 metal=mix(base,vec3(.89,.71,.372),.15*gilt);
      vec3 horizon=mix(vec3(.092,.066,.059),vec3(.454,.57,.723),smoothstep(-.21,.34,refl.y));
      horizon+=.22*exp(-16.*abs(refl.y-.08));
      float groove=.3125;
      if(detail>0.&&climate.z<.5)groove=mix(groove,(.5+.5*sin(uv.y*233.+5.*sin(uv.x*115.)))*(.25+.75*patina),detail);
      vec3 warm=vec3(1.,.86,.64),cool=vec3(.57,.74,1.);
      col=metal*(.235+key*.53+.138*patina+.068*groove);
      // Blue steel reflects a cool sky and a warm ground. Brass tints
      // the reflection itself, including the grazing edge of a plate.
      vec3 specColor=mix(cool,warm,gilt);
      col+=specColor*(.205*stripe+.62*polish+.184*rim+.124*scuff);
      col+=metal*horizon*(.72+.65*rim);
      float edgeLight=1.-smoothstep(.0,.11,abs(refl.y-.136));
      float brush=.84+.16*patina;
      col+=specColor*(edgeLight*.158+.078*rim)*brush;
      col*=.88+.12*smoothstep(-.76,.11,n.y);
      if(detail>.0&&climate.z<.5){
        float bevel=abs(fract(uv.y*13.+.22*sin(uv.x*31.))-.5);
        float thread=(1.-smoothstep(.004,.051,bevel))*smoothstep(.53,.96,gilt);
        col+=thread*vec3(.176,.115,.043)*(1.-smoothstep(2.,6.,dist));
        float sweep=abs(refl.x+.35*refl.y+sin(uv.y*24.)*.039);
        col+=detail*mix(cool,warm,gilt)*.32*exp(-16.*sweep)*smoothstep(-.22,.21,refl.y);
      }
      if(dist<15.)col+=pow(max(dot(refl,sun),0.),106.)*specColor*.64;
      if(gilt>.38&&climate.z<.5&&dist<5.){
        float etch=abs(cos(145.*abs(rest.x)+rest.z*44.)-sin(rest.y*91.));
        col+=vec3(.195,.126,.047)*gilt*(1.-smoothstep(.021,.165,etch))*(1.-smoothstep(2.4,5.,dist));
      }
      if(palace>.0){
        float band=1.-smoothstep(.021,.18,abs(refl.y-.18));
        col+=vec3(.45,.151,.078)*band*palace*(.53+.47*gilt);
      }
      if(climate.z<.5&&dist<10.){
        // GGX highlight for etched plate, using the existing sun and view.
        vec3 h=normalize(sun-ray);
        float nv=max(.02,abs(dot(n,ray))),nl=max(.001,dot(n,sun)),nh=max(0.,dot(n,h));
        float a2=mix(.008,.048,patina);
        float den=nh*nh*(a2-1.)+1.;
        float D=a2/(3.14159*den*den);
        vec3 f0=mix(vec3(.45,.5,.56),vec3(.93,.57,.189),gilt);
        vec3 F=f0+(1.-f0)*pow(1.-clamp(dot(h,sun),0.,1.),5.);
        float G=nl/(nl*.84+.16)/(nv*.84+.16);
        col=mix(col,col*(.806+.09*patina)+min(vec3(.79),D*F*G*.182),detail);
      }
      col=damascene(col,uv,detail,gilt,n,ray)*(1.-sh*.28);
    }else if(mode<13.5){
      float stitch=.5;
      float cloth=1.-smoothstep(3.,7.,dist+climate.z*2.);
      if(cloth>0.){
        float weave=noise(vec2(rest.x*125.+rest.z*180.,rest.y*300.));
        if(climate.z<.5){
          // A herringbone weave follows the garment through the whole stride.
          vec2 loom=vec2(rest.x+.53*rest.z,rest.y);
          float seam=abs(fract(loom.x*21.)-.5);
          float yarn=sin(loom.y*316.+6.28*seam);
          weave+=cloth*(.224*yarn+.183*(1.-smoothstep(.0,.08,seam)));
        }
        stitch=mix(.5,weave,cloth);
      }
      col=base*(.57+key*.7+.125*stitch)+.1*rim;
      col+=mix(base,vec3(.74,.82,.98),.35)*(.192*rim*(1.-key)+.049*cloth*stitch);
    }else if(mode<14.5){
      float veins=dist<5.&&climate.z<.5?noise(rest.xy*196.+rest.z*31.):.5;
      float scatter=max(0.,dot(n,-sun));
      float softKey=clamp(.34+.68*dot(n,sun),0.,1.);
      col=base*(.642+.25*key+.243*softKey+.026*veins);
      col+=vec3(.149,.061,.041)*(rim+.31*scatter);
      // Soft shadow under the brow and at the hairline, anchored on the skull.
      float temple=smoothstep(.058,.107,abs(rest.x))*.17;
      col*=1.-(temple+.18*smoothstep(.165,.228,rest.y))*smoothstep(.045,.109,rest.z);
      if(dist<5.&&rest.z>.04){
        vec2 cheek=(vec2(abs(rest.x),rest.y)-vec2(.064,.102))*vec2(23.,31.);
        float blush=(1.-smoothstep(.13,1.,dot(cheek,cheek)))*(1.-smoothstep(2.,5.,dist));
        col+=blush*(vec3(.047,-.021,-.014)-vec3(.067,.041,.039)*smoothstep(.735,.93,veins));
        // Fine freckles follow the local geometry while the character moves.
        if(dist<2.8&&climate.z<.5){
          vec2 uv=rest.xy*253.+rest.z*39.;
          vec2 cell=floor(uv);
          vec2 seed=vec2(hash(cell),hash(cell+21.48));
          vec2 r=fract(uv)-.24-.52*seed;
          float freckles=(1.-smoothstep(.004,.057,dot(r,r)))*smoothstep(.52,.92,seed.y);
          col-=vec3(.105,.077,.054)*freckles*blush*(1.-smoothstep(1.7,2.8,dist));
          vec2 iris=vec2(abs(rest.x)-.046,rest.y-.14);
          float glint=(1.-smoothstep(.002,.009,length(iris)))*smoothstep(.113,.118,rest.z);
          col+=glint*vec3(.07,.121,.133)*smoothstep(.001,.008,-iris.y);
        }
        vec2 orbit=(vec2(abs(rest.x),rest.y)-vec2(.047,.149))*vec2(26.,49.);
        float ao=(1.-smoothstep(.14,1.22,dot(orbit,orbit)))*.21;
        float jaw=.178*(1.-smoothstep(.013,.052,rest.y));
        col*=1.-(ao+jaw)*(1.-smoothstep(2.,5.,dist));
        vec2 mouth=vec2(abs(rest.x),rest.y-.064)*vec2(26.,103.);
        float lip=(1.-smoothstep(.25,1.3,dot(mouth,mouth)))*(1.-smoothstep(2.,4.,dist));
        col=mix(col,col*vec3(1.,.813,.797)+.143*vec3(1.,.83,.77)*max(0.,-mouth.y),lip);
        float noseShine=(1.-smoothstep(.007,.023,abs(rest.x)))*(1.-smoothstep(.007,.055,abs(rest.y-.108)));
        vec2 socket=vec2(abs(rest.x)-.048,rest.y-.133)*vec2(31.,71.);
        col*=1.-.113*(1.-smoothstep(.083,1.71,dot(socket,socket)));
        float bounceLight=max(0.,-n.y)*smoothstep(.068,.116,rest.z);
        col+=vec3(.075,.023,.009)*bounceLight;
        col+=vec3(.051,.029,.023)*noseShine*(1.-smoothstep(2.4,5.,dist));
        col+=vec3(.079,.058,.053)*pow(max(0.,dot(n,normalize(sun-ray))),25.);
      }
      if(dist<4.6)col=complexion(col,n,ray,sun,dist);
    }else{
      float strand=.5;
      if(dist<9.&&climate.z<.5){
        float curl=.003*sin(rest.y*34.+rest.x*47.);
        strand=mix(noise(vec2((rest.x+rest.z+curl)*418.,rest.y*16.)),.5,smoothstep(6.,9.,dist));
        if(climate.z<.5&&dist<4.)strand+=.16*sin((rest.x+rest.z+curl)*1820.);
      }
      col=base*(.43+key*.49+.364*strand)+vec3(.15,.16,.19)*pow(max(0.,1.-abs(n.y-.28)),5.)*strand+.1*rim;
      if(dist<5.&&climate.z<.5){
        vec3 flow=normalize(vec3(.42*rest.x,.72,rest.y-.11)-n*.31);
        float roots=smoothstep(.165,.305,rest.y);
        col*=.99-.165*roots;
        col+=vec3(.067,.041,.018)*rim*(1.-roots);
        float band=dot(flow,normalize(sun-ray));
        col+=vec3(.25,.193,.154)*pow(max(0.,1.-band*band),38.)*strand;
      }
    }
    col*=mix(vec3(1.),vec3(.73,.82,1.),moon);
 }else if(mode>10.5){
    // Leaf cut-outs stay anchored to the branch as it sways.
    vec3 canopy=rest+vec3(p.x-rest.x,0.,p.z-rest.z)*step(1.,abs(p.x-rest.x)+abs(p.z-rest.z));
    float leaf=noise(canopy.xz*5.+canopy.y*4.);
    if(climate.z<.5&&dist<13.){
      // Small overlapping pointed leaves on the edges of the crown.
      vec2 uv=vec2(rest.x-rest.z*.74,rest.y+rest.z*.82)*6.7;
      vec2 lattice=floor(uv);
      vec2 f=fract(uv)-.5;
      f.x+=f.y*(hash(lattice)-.5);
      float blade=(1.-smoothstep(.34,.52,abs(f.y)+f.x*f.x*3.1));
      leaf+=.23*(blade-.37)*(1.-smoothstep(8.,13.,dist));
      col*=.83+.25*blade+.17*hash(lattice+7.);
    }
    if(climate.z<.5&&dist<21.)leaf+=.42*noise(canopy.xy*15.+canopy.z*6.);
    else leaf+=.21;
    if(leaf<mix(.531,.659,thicket))discard;
    col*=.34+.81*leaf;
    col+=vec3(.177,.133,.05)*smoothstep(.41,.89,leaf)*max(0.,dot(sun,-ray));
    col+=base*max(0.,-dot(ray,sun))*.45;
 }else if(mode>9.5){
    col=base*1.5+vec3(.21,.14,.03);
 }else if(mode>7.5){
    col*=.595+.35*noise(p.xz*.7)+.22*noise(p.xz*7.)+.18*noise(p.xz*34.);
    if(p.x< -58.||p.x>25.){
     vec2 grid=p.xz*vec2(.91,1.56);grid.x+=floor(grid.y)*.5;
     vec2 edge=abs(fract(grid)-.5);
     col*=(1.-.32*smoothstep(.435,.495,max(edge.x,edge.y)))*(.82+hash(floor(grid))*.3);
    }
 }
 float fog=1.-exp(-(.012+.037*woods)*max(0.,dist-5.)-.013*max(0.,dist-53.));
 fog+=min(.14,max(0.,-p.y*.03))*smoothstep(20.,50.,dist);
 if((mode==8.||mode<.5||street&&mode==20.)&&creature<.5&&n.y>.34&&dist<31.){
   vec2 off=p.xz-avatar.xz;
   float h=avatar.y-p.y;
   vec2 axis=-sun.xz/max(.49,sun.y);
   float dark=0.;
   if(h>=-.085&&h<2.1&&dot(off,off)<35.){
     vec2 q=off-axis*h;
     if(climate.z>.5){
       dark=penumbra(q,axis*.16,axis*1.63,.244,.157);
     }else{
       vec4 trunk=castPose[0],feet=castPose[1],hands=castPose[2],blade=castPose[3];
       dark=penumbra(q,trunk.xy,trunk.zw,.269,.129);
       dark=max(dark,penumbra(q,trunk.zw,feet.xy,.164,.118));
       dark=max(dark,penumbra(q,trunk.xy,feet.zw,.109,.081));
       dark=max(dark,penumbra(q,trunk.xy,hands.xy,.109,.081));
       dark=max(dark,penumbra(q,trunk.zw,hands.zw,.118,.115));
       dark=max(dark,penumbra(q,trunk.zw,blade.xy,.118,.115));
       dark=max(dark,.84*penumbra(q,blade.xy,blade.zw,.058,.103));
     }
     dark*=stride.w;
   }
   if(climate.z<.5){
     dark=max(dark,beastShade(castPose[4],castPose[5],axis));
     dark=max(dark,beastShade(castPose[6],castPose[7],axis));
   }
   col*=1.-vec3(.445,.367,.258)*(1.-sh*.68)*dark*(1.-.55*night)*(1.-.49*air);
 }
 if(bloom>0.){
   col*=mix(vec3(1.),mix(vec3(1.09,.944,.92),vec3(.877,.83,1.08),astral),bloom);
   if(mode>7.5&&mode<8.5&&p.z>=12.)col+=vec3(.116,.059,.02)*noise(p.xz*4.)*bloom;
   if(p.z>23.&&hazard.z>0.&&p.y<5.55&&mode<8.5){
     float d=distance(hazard.xy,p.xz);
     if(d<hazard.z)col=mix(col,d<hazard.w?vec3(.11,.91,.76):vec3(1.,.084,.124),.52+.08*sin(d*6.-time*9.));
   }
 }
 float luma=dot(col,vec3(.27,.60,.13));
 if(mode<3.5||mode>5.5&&mode<9.5||mode>10.5&&mode<11.5){
    col=mix(vec3(luma),col,.72);
    col=mix(col,col*vec3(.50,.75,.9)+vec3(.008,.025,.048),woods);
    col=mix(col,col*vec3(.77,.51,.63),tomb);
    if(moon>0.){
      vec3 dusk=col*vec3(.51,.62,.97)+vec3(.044,.045,.086)+vec3(.19,.29,.45)*rim*.72;
      if(mode>.5&&mode<1.5)dusk*=vec3(.41,.44,.74);
      float rings=length(p.xz-vec2(70.,-19.));
      if(abs(p.y-3.2)<.075&&rings<12.){
        if(hazard.z>0.){
          float d=distance(hazard.xy,p.xz);
          if(d<hazard.z&&d>=hazard.w){
            dusk=mix(dusk,vec3(.98,.084,.093),.48+.085*sin(d*7.-time*9.));
          }else if(d<hazard.w)dusk=mix(dusk,vec3(.054,1.,.75),.42);
        }
        dusk+=vec3(.07,.24,.31)*exp(-abs(rings-3.8)*3.);
        dusk+=vec3(.11,.29,.46)*exp(-abs(rings-9.12)*2.);
        dusk+=vec3(.11,.18,.27)*pow(max(0.,dot(reflect(ray,n),normalize(vec3(1.,.34,0.)))),57.);
      }
      col=mix(col,dusk,moon);
    }
    if(p.x< -53.&&p.z<0.){
      vec2 dz=vec2(mod(p.x+2.5,5.)-2.5,abs(p.z+19.)-4.75);
      float halo=1./(1.+.48*dot(dz,dz)+.21*pow(abs(p.y+.7),2.));
      col+=mix(vec3(.99,.33,.13),vec3(.08,.63,1.),mod(floor((p.x+2.5)/5.)+1.,2.))*halo*(.86+.06*sin(time*5.));
    }
 }
 if(coast>0.){
    col*=mix(vec3(1.),vec3(.97,1.056,1.103),coast);
    if(forge>0.){
      float heat=1./(1.+.014*dot(p.xz-vec2(-67.,41.),p.xz-vec2(-67.,41.)));
      col=mix(col,col*vec3(.99,.74,.77)+vec3(.72,.19,.031)*heat*(.68+rim+.08*sin(time*4.+p.x)),forge);
    }
    if(abbey<.1&&hanami<.1&&raven<.1&&wyvern<.1&&reef<.1&&solara<.1&&thicket<.1&&palace<.1&&hazard.z>0.&&mode>18.5){
      float d=distance(hazard.xy,p.xz);
      if(d<hazard.z)col=mix(col,d<hazard.w?vec3(.02,1.,.79):vec3(1.,.055,.097),.54+.082*sin(d*8.-time*9.));
    }
 }
 if(veil>0.){
    vec3 gleam=mix(vec3(.16,.42,.71),vec3(.54,.18,.41),sanctuary);
    if(mode<3.5||mode>10.5&&mode<12.5)col=mix(col,col*vec3(.79,.81,1.14)+gleam*(.48*rim+.07),veil);
    fog+=veil*(1.-exp(-.031*max(0.,dist-22.)));
 }
${area==='south'?` if(sands>0.){
   col*=mix(vec3(1.),vec3(1.08,1.008,.93),sands);
   fog+=sands*(1.-exp(-.022*max(0.,dist-28.)));
 }
`:''}${area==='north'?` if(winter>0.){
   if(mode<3.5||mode>10.5&&mode<12.5)col=mix(col,col*vec3(.91,.929,1.089)+vec3(.147,.058,.068)*rim,winter);
   fog+=winter*(1.-exp(-.027*max(0.,dist-19.)));
 }
 if(grove>0.){
    float rayband=ray.x+ray.y*.57;
    float shaft=pow(.5+.5*sin(rayband*20.+.15*sin(time*.8)+sin(rayband*45.)),5.);
    float aerial=1.-exp(-.027*max(0.,dist-3.));
    col+=grove*(1.-night)*vec3(.591,.471,.173)*shaft*aerial*.57;
    fog+=grove*(1.-exp(-.039*max(.0,dist-13.)));
 }
`:''} if(night>0.&&mode!=4.&&mode!=10.){
    float k=mode>11.5&&mode<18.5?.7:mode>18.5&&hazard.z>0.?.33:1.;
    col=mix(col,col*vec3(.34,.48,.731)+vec3(.081,.134,.18)*rim,night*k*(1.-abyss*.72));
 }
${area==='south'?` if(abyss>.001&&prism<.999){
   float shaft=sin(dot(p,vec3(.91,.42,-.57))+1.68*sin(p.x*.217+time*.29));
   float light=smoothstep(.34,1.,shaft);
   col*=mix(vec3(1.),vec3(.74,.906,1.093),abyss);
   col+=abyss*(.036+.22*light)*vec3(.146,.817,.94)*(.24+rim+smoothstep(3.,16.,dist));
   fog+=abyss*(1.-exp(-.029*max(.0,dist-9.)));
 }
`:''}${area==='north'?` if(vale>.001){
    float rayband=ray.z+.51*ray.y;
    float shaft=smoothstep(.63,.995,sin(rayband*18.+.4*sin(time*.27+rayband*48.)));
    col+=vale*(1.-night)*vec3(.31,.22,.102)*(.23*rim+.37*shaft*smoothstep(3.,39.,dist));
    fog*=1.-.37*vale;
 }
 if(city>.001){
   float shaft=smoothstep(.646,.949,sin(p.x*.62-p.y*.827+p.z*.51+.33*sin(.42*time)));
   col+=city*(1.-.53*night)*vec3(1.,.536,.186)*(.16*rim+.137*shaft*smoothstep(4.,27.,dist));
   fog+=city*(1.-exp(-.009*max(.0,dist-11.)));
 }
`:''}${area==='south'?` if(storm>0.){
   float haze=1.-exp(-.026*max(0.,dist-17.));
   float spark=pow(max(0.,sin(time*.916+.571*sin(time*1.77))),26.);
   col+=storm*(.071+.132*spark)*vec3(.373,.721,1.)*rim;
   fog+=storm*haze;
 }
 fog+=moon*(1.-exp(-.037*max(0.,dist-21.)));
 if(prism>.001){
    if(mode<3.5||mode>4.5&&mode<18.5){
      col*=mix(vec3(1.),vec3(.94,.892,1.16),prism);
      col+=prism*rim*vec3(.23,.054,.4);
    }
    fog+=prism*(1.-exp(-.027*max(0.,dist-13.)));
 }
`:''} if(outdoors>.01){
    float facing=clamp(dot(n,sun)*.53+.47,0.,1.);
    col*=mix(vec3(1.),mix(vec3(.73,.579,.631),vec3(1.269,.936,.654),facing),dusk);
    col+=vec3(.834,.387,.124)*dusk*pow(glow,8.)*(.44*rim+.15*smoothstep(2.,39.,dist));
    if(air>0.){
      fog+=max(0.,(1.-exp(-.05*air*max(0.,dist-3.))))*(1.-fog);
      if(mode!=4.&&mode!=10.)col*=1.-air*vec3(.24,.17,.13);
      if(wet>.01&&n.y>.53&&mode!=4.&&mode!=7.&&dist<31.){
        float pool=smoothstep(.363,.68,noise(p.xz*1.56)+(climate.z>.5?.06:noise(p.xz*14.)*.117))*wet;
        float ring=0.;
        if(climate.z<.5&&climate.w>.5&&pool>.01&&dist<16.){
          vec2 cell=p.xz*1.73;
          float seed=hash(floor(cell));
          float age=fract(time*(1.12+seed*.57)+seed*4.);
          vec2 rel=fract(cell)-.5+.2*vec2(seed-.5,fract(seed*17.)-.5);
          float delta=length(rel)-.384*age;
          ring=(1.-age)*(1.-smoothstep(.007,.052,abs(delta))+.51*(1.-smoothstep(.0,.038,abs(delta+.092))));
        }
        float gloss=pow(max(0.,dot(reflect(ray,n),sun)),47.)*(1.-night);
        col=mix(col,mist*.79,pool*(.132+rim*.674));
        col+=pool*(ring*vec3(.29,.387,.435)+gloss*vec3(.68,.56,.39));
      }
      if(climate.y>.01&&n.y>.52&&dist<27.&&mode!=4.&&mode!=7.&&creature<.5){
        float dust=climate.y*smoothstep(.57,.98,n.y)*smoothstep(.27,.75,noise(p.xz*1.54));
        col=mix(col,vec3(.706,.798,.913)*(.71+.34*lit-.24*sh)*(1.-.65*night),dust*.69);
      }
      if(solar.w>.01&&climate.z<.5&&dist>5.){
        float drift=noise(p.xz*.114+vec2(.068,.021)*time*climate.w);
        float bank=1.-smoothstep(-.4,2.1,p.y-avatar.y-drift*2.);
        fog+=solar.w*.46*bank*drift*(1.-fog)*smoothstep(5.,23.,dist);
      }
    }
 }
${area==='south'?` if(port>.001){
   fog+=port*(1.-exp(-.009*max(0.,dist-19.)))*(1.-fog);
   col+=vec3(.976,.453,.135)*rim*.124*port;
   if(mode==4.)col*=1.+.63*night;
   float halo=distance(p,vec3(-137.,26.62,-42.));
   col+=port*vec3(.95,.5,.122)*exp(-.32*halo);
   // Light the actual moving target. Keep the beam off the HUD and out
   // of the other regions, with no transparent geometry or added pass.
   if(beaconLight.w>0.){
     vec3 light=vec3(-137.,26.66,-42.);
     vec3 axis=beaconLight.xyz-light;
     float u=clamp(dot(p-light,axis)/dot(axis,axis),0.,1.);
     float d=distance(p,light+u*axis);
     float band=abs(distance(p.xz,beaconLight.xz)-4.5-.25*sin(time*4.));
     col+=vec3(.12,.95,.89)*beaconLight.w*(exp(-.14*d*d)+.69*exp(-11.*band*band));
   }
 }
 if(selene>.001){
   fog+=selene*(1.-exp(-.017*max(0.,dist-16.)))*(1.-fog);
   if(mode==4.)col*=1.+.47*night;
   col+=vec3(.054,.196,.22)*night*exp(-.94*abs(abs(p.x)-3.36));
 }
 if(phoenix>.001){
   fog+=phoenix*(1.-exp(-.019*max(0.,dist-14.)))*(1.-fog);
   if(mode==4.)col*=1.+.42*night;
   if(p.z< -79.&&abs(p.x-46.)<6.){
     float lamp=abs(abs(p.x-46.)-3.33);
     col+=vec3(1.,.364,.086)*night*exp(-lamp*1.13)*(.67+.33*sin(p.z*1.64))*.63;
   }
 }
`:''}${area==='north'?` if(lotus>.0){
   col+=vec3(1.,.211,.057)*exp(-1.32*abs(abs(p.x+105.)-3.86))*.53*night*lotus;
   fog*=1.-.58*lotus;
 }
 if(autumn>.0){
   float shaft=sin(dot(ray,vec3(19.,5.,-7.))+.72*sin(49.*ray.x+time*.23));
   col+=vec3(1.,.672,.204)*smoothstep(.41,.99,shaft)*smoothstep(3.,28.,dist)*.228*autumn*(1.-night);
   float path=abs(abs(p.x-105.)-4.3);
   col+=night*vec3(1.,.561,.095)*exp(-1.43*path)*.42*autumn;
   fog*=1.-.41*autumn;
 }
`:''}${area==='south'?` if(heavens>.0){
   col+=heavens*vec3(.146,.33,.365)*rim*.35;
   float shaft=sin(dot(ray,vec3(15.,-7.5,4.7))+.8*sin(ray.x*35.+time*.22));
   col+=heavens*(1.-night)*smoothstep(.35,1.,shaft)*smoothstep(4.,38.,dist)*vec3(.162,.143,.112);
   vec2 lamp=vec2(abs(abs(p.x+105.)-6.66),mod(p.z+91.,8.)-4.);
   col+=heavens*night*vec3(.075,.694,1.)*max(0.,1.-dot(lamp,lamp)*.133)*.53;
   fog*=1.-.43*heavens;
 }
 if(choir>.0){
   float glow=abs(abs(p.x-105.)-6.6);
   vec2 lamp=vec2(glow,mod(p.z+91.,8.)-4.);
   col+=vec3(.96,.338,.11)*max(0.,1.-dot(lamp,lamp)*.138)*.61*choir;
   col+=vec3(1.,.31,.24)*rim*.16*choir;
   if(mode==4.)col*=1.+.45*night;
   fog*=1.-.54*choir;
 }
 if(street){
   vec2 lamp=vec2(abs(abs(p.x-105.)-6.),abs(abs(p.z+51.)-4.1));
   float nearLamp=max(0.,1.-dot(lamp,lamp)*.082);
   col+=vec3(1.,.541,.156)*night*nearLamp*nearLamp*.66*(1.-smoothstep(22.,25.,p.y));
   if(mode==4.)col*=.91+.39*night;
   if(climate.z<.5&&mode==20.){
     // Warm lamp pools stretch across the paving towards the observer.
     vec2 source=vec2(p.x<105.?99.:111.,p.z< -51.?-55.1:-46.9)-p.xz;
     vec3 toLamp=normalize(vec3(source.x,3.55,source.y));
     float streak=pow(max(0.,dot(toLamp,reflect(ray,n))),45.);
     float broken=.41+.59*noise(p.xz*vec2(8.,53.));
     col+=vec3(.984,.555,.183)*wet*(.21+night)*broken*streak;
   }
   fog*=.73;
 }
`:''}${area==='east'?` if(portWind>.001){
   bool storm=mode==21.&&hazard.z>0.;
   if(!storm){
     vec2 b=vec2(abs(p.x-346.)-4.29,mod(p.z-10.27,3.46)-1.73);
     float occlusion=1.-smoothstep(.07,.59,abs(b.x+b.y*.53));
     if(mode==21.)col*=1.-.27*occlusion*step(b.y,.02)*step(p.z,23.91);
     if(mode!=4.)col*=mix(vec3(1.061,.921,.77),vec3(.598,.734,1.04),night);
     col+=vec3(.174,.683,.965)*(.42+.66*night)/(1.+dot(b,b)+1.4*pow(abs(p.y-19.41),2.))*step(p.z,23.82);
   }
   fog=mix(fog,(storm?.105:.83)*(1.-exp(-.0253*max(0.,dist-10.))),portWind);
 }else if(dream>.001){
   bool alarm=mode==21.&&hazard.z>0.;
   if(!alarm){
     float shaft=.5+.5*sin(1.59*(p.x+p.y*.47)+.56*p.z+1.25*sin(p.x*3.1+.36*time));
     vec2 lights=vec2(abs(p.x-298.)-3.76,mod(p.z-9.85,2.3)-1.15);
     float h=p.y-14.4;
     float lamp=(1.-smoothstep(21.,26.,p.z))/(1.+dot(lights,lights)+.81*h*h);
     if(mode==21.&&p.z<25.)col*=.67+.47*shaft;
     if(mode==11.){
       col*=vec3(.65,1.126,1.05)*(.78+.36*shaft);
       col+=vec3(.421,.461,.075)*rim*(1.-night);
     }
     if(mode==12.)col+=vec3(.51,1.,.805)*pow(max(0.,dot(reflect(ray,n),normalize(vec3(-.23,.57,.79)))),16.)*.632;
     if(mode==4.)col*=1.32+.26*sin(time*2.69+p.y*1.24);
     else col+=vec3(1.,.58,.22)*lamp*lamp*1.43;
     col+=vec3(.18,.292,.219)*pow(shaft,5.)*smoothstep(5.,29.,dist)*(1.-.76*night);
   }
   fog=mix(fog,(alarm?.1:.89)*(1.-exp(-.041*max(0.,dist-8.))),dream);
 }else if(hanami>.001){
   bool storm=mode==21.&&hazard.z>0.;
   if(!storm){
      vec2 lamps=vec2(abs(p.x-250.)-3.95,abs(p.z-20.35)-3.65);
      float glow=1./(1.+.38*dot(lamps,lamps)+.38*(21.7-p.y)*(21.7-p.y));
      if(mode==21.){
        col*=.94-.36*(1.-smoothstep(.18,1.,abs(lamps.y+1.31*sun.z)));
        if(climate.z<.5){
          float wet=.47+.31*noise(p.xz*2.17)+.41*climate.x;
          col+=vec3(.364,.287,.448)*pow(1.-abs(ray.y),3.)*wet;
        }
      }
      if(mode==11.){
        col+=vec3(.285,.103,.15)*(.72+rim*.32);
        if(climate.z<.5&&dist<19.)col*=.91+.28*noise(p.xy*8.14+p.z*4.12);
      }
      if(mode!=4.)col+=vec3(.96,.41,.13)*glow*glow*(1.39+.22*sin(time*6.));
      else col*=1.08+.39*night;
   }
   fog=mix(fog,(storm?.12:.87)*(1.-exp(-.029*max(0.,dist-10.))),hanami);
 }
`:''}${area==='west'?` if(vitra>.001){
   bool alarm=mode==21.&&hazard.z>0.;
   if(!alarm){
     float lamp=1./(1.+dot(vec2(abs(p.x+298.)-3.22,p.y-7.94),vec2(abs(p.x+298.)-3.22,p.y-7.94))+pow(abs(mod(p.z-8.495,2.61)-1.305),2.));
     float halo=pow(max(0.,dot(ray,normalize(vec3(.0,.224,1.)))),12.);
     if(mode==4.)col*=1.35+.19*sin(time*2.56+p.y*1.32);
     if(mode==12.)col+=vec3(.987,.672,.377)*pow(max(0.,dot(reflect(ray,n),normalize(vec3(-.32,.56,.77)))),12.)*.441;
     if(mode==11.)col+=vec3(.34,.156,.05)*rim*(1.-night);
     col+=vec3(.949,.48,.156)*lamp*lamp*1.73*(1.-smoothstep(20.,24.,p.z));
     col+=vec3(.84,.424,.244)*halo*rim*(1.-.64*night)*.418;
     col+=vec3(.994,.561,.244)*halo*smoothstep(9.,44.,dist)*.283;
     col=mix(col,col*vec3(.79,.81,1.09),.51*night);
   }
   fog=mix(fog,(alarm?.1:.77)*(1.-exp(-.027*max(0.,dist-9.))),vitra);
 }
 if(abbey>.001&&vitra<1.){
   bool storm=mode==21.&&hazard.z>0.;
   if(!storm){
      vec2 lp=vec2(abs(p.x+250.)-4.86,mod(p.z-.1,6.98)-3.49);
      float glow=1./(1.+.49*dot(lp,lp));
      float coast=abs(p.x+250.);
      if(mode==21.){
        float w=sin(p.x*3.1+time*.73)*sin(p.z*4.47+time*.92);
        float lake=smoothstep(5.1,10.36,coast+w*.17);
        float stripe=sin(9.9*(p.x+250.)+w*.38);
        col=mix(col,vec3(.019,.203,.271)+.061*w,lake*.86);
        float polished=pow(1.-abs(ray.y),3.);
        col+=vec3(.341,.604,.74)*polished*(.36+.24*stripe+.12*w);
        if(climate.z<.5&&dist<24.){
           float ridges=noise(p.xz*26.7+.093*stripe);
           col*=.79+.41*ridges;
           col+=vec3(.48,.33,.13)*pow(.5+.5*stripe,6.)*polished*(.61+.39*w);
        }
        col*=.94-.39*(1.-smoothstep(.52,1.47,abs(mod(p.z+p.x*.18,6.98)-3.3)));
        if(climate.z<.5){
          vec2 light=(p.xz+vec2(250.,-34.))*.201;
          float rosette=cos(12.*atan(light.y,light.x+.001)+.03*w);
          col+=vec3(.13,.41,.62)*(.68+.32*rosette)*exp(-5.*abs(length(light)-1.));
        }
      }
      if(mode==12.)col+=vec3(.92,.59,.22)*pow(clamp(dot(reflect(ray,n),normalize(vec3(.6,.81,-.427))),0.,1.),22.)*.61;
      if(mode!=4.)col+=vec3(.96,.41,.095)*glow*glow*(1.12+.14*sin(time*6.))*exp(-.51*abs(p.y-4.3));
      else col*=1.02+.18*night;
      if(dist>5.)col+=vec3(.096,.192,.29)*pow(.5+.5*cos(1.6*(p.x+.54*p.y)),6.)*smoothstep(5.,29.,dist);
   }
   fog=mix(fog,(storm?.12:.87)*(1.-exp(-.032*max(0.,dist-11.))),abbey*(1.-vitra));
 }
 if(raven>.001){
   bool storm=mode==21.&&hazard.z>0.;
   if(!storm){
     vec2 cell=vec2(abs(p.x+202.)-6.6,abs(p.z-18.75)-3.95);
     float lamp=1./(1.+.25*dot(cell,cell)+.34*(11.61-p.y)*(11.61-p.y));
     if(mode==21.){
        col*=.91-.33*(1.-smoothstep(.5,2.1,length(cell+1.66*sun.xz)));
        if(climate.z<.5){
          float wet=.5+.4*noise(p.xz*3.54)+.33*climate.x;
          col+=vec3(.24,.373,.38)*pow(1.-abs(ray.y),3.)*wet;
        }
     }
     if(mode!=4.){
       col=mix(col,col*vec3(.942,1.024,1.046)+rim*vec3(.103,.227,.253),raven);
       col+=vec3(.96,.41,.13)*lamp*lamp*(1.39+.22*sin(time*6.));
     }else col*=1.08+.39*night;
   }
   fog=mix(fog,(storm?.12:.87)*(1.-exp(-.034*max(0.,dist-9.))),raven);
 }
 if(reef>.001){
   bool storm=mode==21.&&hazard.z>0.;
   if(!storm&&mode!=4.){
     vec2 st=p.xz+vec2(.372,.148)*p.y;
     vec2 wav=st*1.66+vec2(time*.48,time*.257);
     float wave=sin(wav.x+cos(wav.y*.81+time*.33))+sin(wav.y+.6*cos(wav.x*1.62));
     float caustic=pow(max(0.,1.-abs(wave)*.97),6.);
     vec3 under=col*vec3(.786,.986,1.056)+vec3(.024,.135,.156)*(rim+.31*caustic);
     under+=vec3(.083,.328,.315)*caustic*(.35+.65*max(n.y,0.))*(1.-.6*night);
     if(mode==12.)under+=vec3(.21,.56,.628)*rim;
     if(mode==14.)under+=vec3(.204,.096,.037);
     col=mix(col,under,reef);
     if(climate.z<.5){
       float shaft=noise(vec2(19.2*(ray.x+ray.y*.35)+time*.079,eye.z*.067));
       col+=vec3(.115,.489,.487)*smoothstep(.48,.91,shaft)*reef*smoothstep(3.,25.,dist)*(1.-.7*night);
     }
   }
   fog=mix(fog,(storm?.24:.93)*(1.-exp(-.054*max(0.,dist-6.))),reef);
 }
 if(thicket>.001){
   bool storm=mode>18.5&&hazard.z>0.;
   if(!storm&&mode!=4.){
     vec2 st=p.xz+vec2(.44,.26)*p.y;
     float cloud=noise(st*.41+time*.042);
     float sunpatch=smoothstep(.38,.72,cloud+.21*noise(st*1.78+vec2(time*.23,0.)));
     vec3 cool=col*vec3(.652,.846,.947)+vec3(.012,.036,.053);
     vec3 warm=col*vec3(1.18,1.125,.871)+vec3(.163,.132,.047);
     float back=pow(max(0.,dot(ray,normalize(vec3(.215,.47,1.)))),5.);
     vec3 under=mix(cool,warm,sunpatch*(1.-night));
     if(mode==11.)under+=vec3(.179,.276,.038)*back*(1.-night);
     if(mode==12.)under+=vec3(.32,.68,.581)*(.76*rim+.31*sunpatch);
     if(mode==14.)under+=vec3(.157,.088,.047);
     col=mix(col,under,thicket);
     if(climate.z<.5&&night<.95){
       float shaft=noise(vec2(8.6*(ray.x-ray.y*.54)+time*.05,eye.z*.067));
       col+=vec3(.478,.376,.173)*smoothstep(.43,.88,shaft)*back*thicket*smoothstep(4.,25.,dist)*(1.-night);
     }
   }
   fog=mix(fog,(storm?.24:.93)*(1.-exp(-.044*max(0.,dist-6.))),thicket);
 }
`:''}${area==='east'?` if(wyvern>.001){
   bool storm=mode==21.&&hazard.z>0.;
   if(!storm){
     vec2 cell=vec2(abs(p.x-202.)-5.88,abs(p.z-20.4)-4.);
     float flame=1./(1.+.118*dot(cell,cell)+.22*(18.-p.y)*(18.-p.y));
     if(mode==21.){
       // The iron pylons and ramparts cast long afternoon shadows.
       vec2 post=cell+sun.xz*2.;
       float u=clamp(dot(post,sun.xz)/max(.01,dot(sun.xz,sun.xz)),-2.,4.);
       float shade=1.-smoothstep(.54,1.28,length(post-u*sun.xz));
       col*=1.-.38*shade;
     }
     if(mode!=4.)col=mix(col,col*vec3(1.06,.953,.881)+vec3(.92,.304,.071)*(.22*rim+.39*flame),wyvern);
     if(climate.z<.5){
       float beam=noise(vec2(17.*(ray.x+ray.y*.549)+time*.044,eye.x*.07));
       col+=vec3(.34,.186,.078)*smoothstep(.42,.91,beam)*smoothstep(3.,29.,dist)*(1.-night);
     }
   }
   fog=mix(fog,(storm?.12:.87)*(1.-exp(-.034*max(0.,dist-10.))),wyvern);
   mist=mix(mist,mix(vec3(1.,.655,.466),vec3(.173,.109,.237),night),wyvern);
 }
 if(solara>.001){
   if(mode<18.5&&mode!=4.)col=mix(col,col*vec3(.98,.924,.877)+(.032+.387*rim)*vec3(.914,.613,.244),solara);
   fog=mix(fog,.89*(1.-exp(-.029*max(0.,dist-10.))),solara);
 }
 if(palace>.001){
   if(mode<18.5&&mode!=4.)col=mix(col,col*vec3(.993,.807,.796)+(.043+.488*rim)*vec3(.864,.392,.243),palace);
   fog=mix(fog,.92*(1.-exp(-.034*max(0.,dist-9.))),palace);
 }
`:''}${area==='north'?` if(polar>.001){
   if(mode<18.5&&mode!=4.)col=mix(col,col*vec3(.91,.957,1.)+(.15+.65*rim)*vec3(.209,.366,.49),polar);
   fog=mix(fog,.92*(1.-exp(-.027*max(0.,dist-8.))),polar);
 }
 if(garden>.001){
   if(mode<18.5&&mode!=4.){
      vec3 reflected=vec3(.298,.148,.373)*(.17+.47*rim);
      col=mix(col,col*vec3(.944,.914,1.)+reflected+.19*rim*vec3(.225,.732,.995),garden);
   }
   fog=mix(fog,.88*(1.-exp(-.027*max(.0,dist-9.))),garden);
 }
 if(kiln>.001){
   float heat=1.-smoothstep(0.,6.,abs(abs(p.x+56.)-4.25));
   float back=max(0.,1.-abs(p.z-124.)*.08);
   if(mode<18.5&&mode!=4.){
      vec3 reflected=vec3(1.,.31,.075)*(.28*heat*(1.-n.y)+.67*back)*(.33+.67*rim);
      col=mix(col,col*vec3(.86,.78,.85)+reflected+.42*rim*vec3(.187,.573,.995),kiln);
   }
   fog=mix(fog,.69*(1.-exp(-.029*max(.0,dist-9.))),kiln);
 }
`:''}${area==='vale'?`
 // Only the nearest pair can reach this fragment. The bridge has six
 // coloured lamps, but no shadow-casting point lights or extra terrain pass.
 if(abs(p.x)<5.5&&p.z> -10.5&&p.z<16.5&&p.y>-.6&&p.y<6.){
   bool nearBank=p.z< -1.75,farBank=p.z>7.75;
   vec2 watts=nearBank?vec2(westLamps.x,eastLamps.x):farBank?vec2(westLamps.z,eastLamps.z):vec2(westLamps.y,eastLamps.y);
   vec3 west=nearBank?vec3(1.,.34,.08):farBank?vec3(1.,.17,.29):vec3(.62,.27,1.);
   vec3 east=nearBank?vec3(.08,.75,1.):farBank?vec3(.25,.49,1.):vec3(.16,.92,.41);
   vec2 delta=vec2(nearBank||farBank?2.64:3.74,nearBank?-6.5:farBank?12.5:3.)-p.yz;
   vec2 reach=vec2(-2.35,2.35)-p.x;
   vec2 d2=reach*reach+dot(delta,delta);
   vec2 fall=max(vec2(0.),1.-d2*.078)/(1.+d2*.62);
   vec2 incidence=clamp(.46+.49*(reach*n.x+dot(delta,n.yz))*inversesqrt(d2+.001),.18,1.);
   vec2 light=watts*fall*(mode==4.?vec2(.93):incidence)*(.56+.55*night);
   col+=west*light.x+east*light.y;
 }
`:''} col=mix(col,mist,clamp(fog,0.,.975));
 col+=vec3(.25,.148,.065)*pow(glow,12.)*(1.-woods)*(1.-moon)*(1.-veil)*(1.-abyss)*(1.-night)*(.32+fog);
 col=(col-vec3(.36))*1.12+vec3(.349,.35,.36);
 if(lightning.z>0.&&mode<18.5&&mode!=4.){
   float incidence=max(0.,.61*n.y+.77*dot(n.xz,lightning.xy));
   col+=lightning.z*(.21+incidence)*vec3(.077,.116,.176)*(.4+col);
 }
 if(creature>2.001&&climate.w>.5)col+=vec3(.558,.26,.061)*sin(3.14159*(creature-2.));
 gl_FragColor=vec4(col,1.);
}`
export function painter(scene:Scene,shadows:RawTexture){
 let area:Landscape='vale'
 const options={attributes:['position','normal','color'],uniforms:['world','worldViewProjection','eye','time','avatar','stride','castPose','hazard','jointPose','night','lightning','solar','climate','beaconLight','westLamps','eastLamps'],samplers:['shadows','oasisDepth','snowDepth','groveDepth','tempestDepth','abyssDepth','clockDepth','lionDepth']}
 const mat=new ShaderMaterial('Летнее солнце',scene,{vertexSource,fragmentSource:fragmentFor(area)},options)
 mat.backFaceCulling=false;mat.setTexture('shadows',shadows);mat.setTexture('oasisDepth',shadows);mat.setTexture('snowDepth',shadows);mat.setTexture('groveDepth',shadows);mat.setTexture('tempestDepth',shadows);mat.setTexture('abyssDepth',shadows);mat.setTexture('clockDepth',shadows);mat.setTexture('lionDepth',shadows);mat.setFloat('night',0)
 mat.onBindObservable.add(mesh=>{
   const palette=mesh?.metadata?.palette
   if(mesh&&palette)mesh.subMeshes[0].effect?.setMatrices('jointPose',palette)
 })
 // Keep drawing with the current effect during a cold parallel shader compile.
 // The reference tile has the same vertex layout as the visible geometry.
 const programs=new Map<Landscape,ShaderMaterial>()
 return {mat,selectLandscape(x:number,z:number,tile:AbstractMesh){
   const next=landscape(x,z)
   if(area===next)return
   let program=programs.get(next)
   if(!program){
     program=new ShaderMaterial('Пейзаж '+next,scene,{vertexSource,fragmentSource:fragmentFor(next)},options,false)
     program.setDefine('VALE_AREA',next==='vale'?false:next)
     programs.set(next,program)
   }
   if(!program.isReady(tile))return
   area=next
   mat.shaderPath=program.shaderPath
   mat.setDefine('VALE_AREA',area==='vale'?false:area)
 }}
}
