import {ShaderMaterial} from '@babylonjs/core/Materials/shaderMaterial'
import type {Scene} from '@babylonjs/core/scene'
import type {RawTexture} from '@babylonjs/core/Materials/Textures/rawTexture'
const vertexSource=`
precision highp float;
attribute vec3 position,normal;
attribute vec4 color;
uniform mat4 world,worldViewProjection;
uniform float time;
varying vec3 p,N,base;
varying float mode;
void main(){
 vec3 a=position;
 mode=color.a;
 if(mode==3.) a.x+=.048*sin(2.1*time+a.x*.9+a.z*1.6)*sin(a.y*4.);
 if(mode==6.) a.z+=.044*sin(time*3.+a.x*2.)+.057*cos(time*2.7+a.y*1.13);
 p=(world*vec4(a,1.)).xyz;
 N=mat3(world)*normal; base=color.rgb;
 gl_Position=worldViewProjection*vec4(a,1.);
}`
const fragmentSource=`
precision highp float;
varying vec3 p,N,base;
varying float mode;
uniform vec3 eye,avatar;
uniform float time;
uniform sampler2D shadows;
float hash(vec2 p){
 vec3 p3=fract(vec3(p.xyx)*.1031);
 p3+=dot(p3,p3.yzx+33.33);
 return fract((p3.x+p3.y)*p3.z);
}
float noise(vec2 p){
 vec2 a=floor(p),t=fract(p);t=t*t*(3.-2.*t);
 return mix(mix(hash(a),hash(a+vec2(1,0)),t.x),mix(hash(a+vec2(0,1)),hash(a+1.),t.x),t.y);
}
float shade(vec2 uv,float bias){
 vec2 a=texture2D(shadows,uv).rg;
 return smoothstep(.0,.13,(a.x*256.+a.y)*64./257.-10.-p.y-bias);
}
float shadow(vec3 norm){
 vec2 uv=(p.xz+vec2(.73,.43)*p.y-vec2(0.,6.))/84.+.5;
 if(any(greaterThan(abs(uv-.5),vec2(.498))))return 0.;
 float b=.065+.135*(1.-abs(norm.y));
 vec2 dx=vec2(.00039,0.);
 return .25*(shade(uv-dx,b)+shade(uv+dx,b)+shade(uv-dx.yx,b)+shade(uv+dx.yx,b));
}
void main(){
 vec3 dir=p-eye;
 vec3 ray=normalize(dir);float dist=length(dir);
 vec3 sun=normalize(vec3(-.73,1.,-.43));
 vec3 mist=vec3(.84,.9,.98);
 if(mode>8.5){
    float h=max(.01,ray.y);
    vec3 sky=mix(vec3(1.,.934,.75),vec3(.195,.59,.87),smoothstep(-.06,.53,h));
    vec2 uv=ray.xz/(h+.09)*1.7+vec2(time*.013+.45,.86);
    float clouds=noise(uv)*.54+noise(uv*2.7)*.29+noise(uv*5.)*.13+noise(uv*9.)*.04;
    sky=mix(sky,mix(vec3(.92,.9,.9),vec3(1.,.995,.935),smoothstep(.48,.65,clouds)),smoothstep(.52,.61,clouds)*.97);
    sky+=vec3(.25,.135,.04)*pow(max(0.,dot(ray,normalize(vec3(-.68,.48,1.)))),6.);
    gl_FragColor=vec4(sky,1.);return;
 }
 vec3 n=normalize(N+vec3(.00001));
 if(dot(n,ray)>0.)n=-n;
 float lit=max(dot(sun,n),0.);
 float sh=dist<78.?shadow(n):0.;
 vec3 col=base*(vec3(.67,.70,.79)+n.y*.09+vec3(.48,.408,.28)*lit*(1.-sh));
 col*=1.-sh*vec3(.155,.105,.043);
 float rim=pow(1.-abs(dot(n,ray)),3.);
 col+=vec3(.07,.058,.035)*rim*max(n.y,0.);
 if(mode<.5){
    col*=.964+.074*noise((p.xz+p.y*.55)*7.);
 }else if(mode<1.5){
    vec2 q=p.xz*vec2(1.7,6.);
    float a=noise(q+time*.86)*.68+noise(q*1.7-time*1.23)*.32;
    float b=noise(p.xz*.65+time*.19);
    float shimmer=pow(max(0.,a*1.23),14.);
    col=mix(vec3(.025,.485,.54),vec3(.20,.82,.77),b*.75+a*.28);
    col=mix(col,vec3(.72,.93,.91),.49*pow(1.+ray.y,3.)+smoothstep(.68,.76,a)*.57);
    col*=1.-sh*.28;col+=vec3(.99,.88,.57)*shimmer*.64;
 }else if(mode<2.5){
    float water=noise(vec2(p.x*3.+p.z*2.,p.y*.45+time*3.));
    col=mix(base,vec3(1.),water*water);
 }else if(mode<3.5){
    col+=.065*base;
 }else if(mode<4.5){
    col=base*1.12;
 }else if(mode<5.5){
    col=base*(.85+.22*lit)+vec3(.38,.47,.6)*rim+vec3(1.,.77,.35)*pow(max(dot(reflect(ray,n),sun),0.),14.);
 }else if(mode>6.5&&mode<7.5){
    col=base;
 }else if(mode>7.5){
    col*=.90+.098*noise(p.xz*3.)+.085*noise(p.xz*27.);
 }
 float fog=1.-exp(-.0058*max(0.,dist-8.)-.008*max(0.,dist-53.));
 fog+=min(.14,max(0.,-p.y*.03))*smoothstep(20.,50.,dist);
 if(mode>7.5||mode<.5){
   vec2 off=p.xz-avatar.xz;
   float h=avatar.y-p.y;
   float k=clamp(dot(off,vec2(.73,.43))/.7178-h,0.,1.78);
   float d=length(off-vec2(.73,.43)*(k+h));
   float shadowWidth=.255+.094*sin(k*1.64);
   if(h>=-.055&&h<1.6)col*=1.-vec3(.39,.31,.15)*(1.-sh*.68)*(1.-smoothstep(shadowWidth-.06,shadowWidth+.13,d));
 }
 col=mix(col,mist,clamp(fog,0.,.97));
 gl_FragColor=vec4(col,1.);
}`
export function painter(scene:Scene,shadows:RawTexture){
 const mat=new ShaderMaterial('Летнее солнце',scene,{vertexSource,fragmentSource},
 {attributes:['position','normal','color'],uniforms:['world','worldViewProjection','eye','time','avatar'],samplers:['shadows']})
 mat.backFaceCulling=false;mat.setTexture('shadows',shadows)
 return mat
}
