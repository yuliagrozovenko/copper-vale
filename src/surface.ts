// Bind-space detail. Shading fades each frequency before it becomes subpixel.
// No extra image sampler is needed on devices with eight texture units.
export const finishes=`
vec3 complexion(vec3 color,vec3 n,vec3 ray,vec3 sun,float dist){
 vec2 face=vec2(abs(rest.x),rest.y);
 float weight=(1.-smoothstep(2.1,4.6,dist))*smoothstep(.028,.102,rest.z);
 // Avoid tinting lashes, brows, the whites of the eyes and face paint.
 weight*=smoothstep(.043,.17,base.r-base.b)*smoothstep(.19,.42,base.r);
 if(weight<.003)return color;
 vec2 plane=rest.xy+rest.z*vec2(.31,.17);
 vec2 cheek=(face-vec2(.062,.103))*vec2(18.,26.);
 vec2 chin=(face-vec2(.0,.038))*vec2(23.,58.);
 float warmth=exp(-dot(cheek,cheek))+.28*exp(-dot(chin,chin));
 float lower=1.-smoothstep(.057,.092,face.y);
 float slope=smoothstep(.024,.092,face.x);
 float nose=exp(-abs(face.y-.102)*113.-face.x*76.);
 float bridge=exp(-face.x*127.-abs(face.y-.123)*23.);
 float fold=abs(face.x-.017-max(0.,.094-face.y)*.45);
 float crease=(1.-smoothstep(.0,.007,fold))*(1.-smoothstep(.004,.023,abs(face.y-.081)));
 vec3 skin=color*vec3(1.025,1.005,.982);
 skin+=vec3(.067,.009,.012)*(warmth+nose*.78);
 skin*=1.-.088*crease-.143*slope*lower-.065*smoothstep(.068,.102,face.x);
 float halfLight=clamp(.48+.52*dot(n,sun),0.,1.);
 vec3 soft=vec3(.138,.061,.041)*pow(1.-abs(dot(n,ray)),2.);
 skin+=soft*halfLight+vec3(.059,.026,.015)*exp(-abs(halfLight-.38)*8.);
 if(climate.z<.5){
   float flush=noise(plane*57.);
   float pores=noise(plane*529.);
   float grain=(pores-.5)*(1.-smoothstep(.79,2.1,dist));
   skin+=vec3(.041,.019,.016)*(flush-.5)+grain*.039;
   // A narrow oily highlight across the bridge, with a much broader
   // reflection on the temples and cheekbone.
   vec3 h=normalize(sun-ray);
   float spec=pow(max(0.,dot(n,h)),39.);
   skin+=vec3(1.,.839,.71)*(.089*spec+.027*warmth+.05*bridge+.049*nose)*(.87+grain);
   float upper=1.-smoothstep(.003,.011,abs(face.y-.067));
   float lip=upper*(1.-smoothstep(.017,.032,face.x));
   skin*=1.-lip*vec3(.01,.102,.069);
 }
 return mix(color,skin,weight);
}
// Folded steel with fine abrasion running across the polishing direction.
// Inlay is laid out in mirrored arcs on the curved parts of each plate.
vec3 damascene(vec3 color,vec2 uv,float detail,float brass,vec3 n,vec3 ray){
 float blue=smoothstep(.015,.102,base.b-base.r);
 float amount=detail*max(blue,brass);
 vec3 steel=color*mix(vec3(.871,.886,.914),vec3(1.,.961,.836),brass);
 if(amount>.001&&climate.z<.5){
   vec2 atlas=vec2(abs(rest.x),rest.y)+rest.z*vec2(.089,.146);
   float bands=noise(uv*vec2(41.,98.));
   float nick=noise(vec2(dot(uv,vec2(353.,478.)),uv.x*27.));
   float folds=sin(uv.y*309.+bands*6.2+1.91*sin(uv.x*48.));
   float fine=1.-smoothstep(1.7,5.7,length(eye-p));
   float edge=pow(1.-abs(dot(n,ray)),2.);
   steel*=1.+amount*((bands-.5)*.256+fine*(folds*.048+(nick-.5)*.192));
   float cut=smoothstep(.815,.982,nick)*fine;
   steel+=amount*cut*mix(vec3(.32,.33,.32),vec3(.63,.48,.19),brass);
   float phase=atlas.x*83.;
   float fillet=atlas.y*16.+.21*sin(phase)+.09*sin(phase*2.);
   float line=abs(fract(fillet)-.5);
   float ink=1.-smoothstep(.008,.066,line);
   float bevel=1.-smoothstep(.018,.083,abs(line-.065));
   float leaf=smoothstep(.48,.91,cos(phase));
   float ornament=blue*detail*fine*smoothstep(.064,.12,abs(rest.z));
   steel=mix(steel,steel*vec3(.44,.49,.59),bevel*ornament*.43);
   steel=mix(steel,vec3(.936,.69,.34)*(.71+edge*.54),ornament*ink*(.21+.49*leaf));
 }
 // Soft shoulder rolloff retains the scratches in bright sunlight.
 vec3 excess=max(steel-.67,vec3(0.));
 return steel-excess+excess/(1.+excess*2.35);
}
`
