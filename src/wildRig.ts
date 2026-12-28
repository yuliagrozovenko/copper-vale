import {Matrix,Vector3} from '@babylonjs/core/Maths/math.vector'
import {BoundingInfo} from '@babylonjs/core/Culling/boundingInfo'
import type {Mesh} from '@babylonjs/core/Meshes/mesh'
import {cos,sin,smooth,PI} from './geo'

export const skinned=(kind:number)=>kind<=6||kind>=9&&kind<=11
// The local vertex origins in the model builders are the bind pivots. A single
// uniform palette drives the entire creature, including luminous details.
// Joint 13 carries the dissolution threshold and is never a bone.
export function wildRig(mesh:Mesh,kind:number){
 const palette=new Float32Array(14*16)
 const bones=Array.from({length:kind===4?12:kind===9?11:kind===11?10:kind===10?7:kind>=2?8:4},()=>Matrix.Identity())
 const local=Matrix.Identity()
 mesh.metadata={palette}
 const reach=kind===11?3.62:kind===10?2.16:1.81
 mesh.setBoundingInfo(new BoundingInfo(new Vector3(-reach,-1.58,-reach-.51),new Vector3(reach,kind===11?5.07:3.26,reach+.34)))
 function joint(i:number,parent:number,x:number,y:number,z:number,rx=0,ry=0,rz=0){
   const b=bones[i]
   Matrix.RotationYawPitchRollToRef(ry,rx,rz,local)
   local.setTranslationFromFloats(x,y,z)
   if(parent<0)b.copyFrom(local)
   else local.multiplyToRef(bones[parent],b)
   b.copyToArray(palette,i*16)
 }
 let pace=0
 return function animate(age:number,dt:number,running:boolean,strike:number,hit:number,down:number,reduced:boolean){
   const sink=smooth(.03,.61,down),rest=smooth(.37,.78,down),live=1-sink
   const move=live*(reduced?.34:1),wind=strike*move,impact=hit*move
   const breathe=move*sin(age*2.83)
   palette[13*16]=smooth(.69,1,down)
   if(kind===5||kind===6){
     // The shoulder opens, elbow lifts, then the wrist sends the focus forward.
     const left=kind===6?.21:.07
     joint(0,-1,0,.052*breathe-.24*sink,0,-.092*wind+.171*impact+.27*sink,.09*breathe)
     joint(1,0,0,1.59,0,.054*breathe-.239*wind+.47*sink,.14*cos(age*1.39)*move)
     for(let i=0;i<2;i++){
       const d=i*2-1,reach=wind*(1+left*d),cast=impact*(1-left*d)
       joint(2+i,0,d*.336,1.478,0,-.21*move-1.11*reach-.87*cast+.35*rest,d*(.184*move-.4*cast),d*(.102+.051*breathe+.56*reach))
       joint(4+i,2+i,d*.235,-.341,.14,-.17*move-.55*reach+1.24*cast+.65*sink,0,d*.14*move)
       joint(6+i,4+i,d*.071,.337+.048*breathe+.17*wind,.4+.122*impact,
         .46*sin(age*2.83)*move,d*age*2.61*(reduced?.34:1),1.39*reach)
     }
   }else if(kind===9){
     pace+=((running?1:0)-pace)*(1-Math.exp(-dt*12))
     const run=move*pace
     joint(0,-1,0,.039*breathe-.455*sink,0,.035*breathe+.093*wind-.128*impact)
     joint(1,0,0,1.06,.511,.047*breathe+.49*wind-.23*impact+.615*sink,.21*move*sin(age*1.71)*(1-pace))
     joint(10,0,0,1.208,-.63,.18*breathe,.33*move*cos(age*4.38))
     for(let i=0;i<4;i++){
       const d=i<2?-1:1,fore=i%2?1:-1,leg=2+i*2
       const cycle=age*9.3+(i===0||i===3?0:PI),lift=Math.max(0,cos(cycle))*run
       const stride=.468*sin(cycle)*run
       joint(leg,0,d*.215,.89,fore*.485,stride+fore*(.24*lift+.94*sink+.25*wind-.41*impact),0,d*(.081*run+.31*rest))
       joint(leg+1,leg,0,-.415,fore<0?-.22:.073,-fore*(lift*.82+sink*1.89+wind*.44)-stride*.41)
     }
   }else if(kind===10){
     const beat=age*9.8
     joint(0,-1,0,.027*breathe,0,.13*breathe+.33*impact-.36*wind,0,.112*move*cos(age*3.1))
     for(let i=0;i<2;i++){
       const d=i*2-1
       for(let j=0;j<2;j++){
         const sweep=move*sin(beat-.55*j)
         joint(1+i+j*2,0,0,0,0,.12*sweep,d*(.21+.811*sweep-.43*wind+.514*impact+1.08*sink),d*(.23*wind+.152*sweep-j*.21*rest))
       }
       joint(5+i,0,0,0,0,.14*breathe-.26*wind,0,d*.131*cos(beat*.41)*move)
     }
   }else if(kind===11){
     const beat=age*3.44,flap=sin(beat)*move
     joint(0,-1,0,.092*breathe-.42*sink,0,.087*breathe-.26*wind+.32*impact)
     joint(9,0,0,1.34,0)
     joint(5,0,0,1.46,.13,.114*breathe-.36*wind+.52*impact+.76*sink,.18*move*cos(1.57*age))
     joint(6,0,0,1.159,.062,.28*flap-.22*wind,.29*move*cos(beat*.64))
     for(let i=0;i<2;i++){
       const d=i*2-1
       joint(1+i,0,d*.353,1.72,.026,.13*flap,d*(.174+.169*breathe+.847*sink),d*(.146+.521*flap+.49*wind-.4*impact-.58*sink))
       joint(3+i,1+i,d*.74,.61,.038,0,d*(.086*breathe+.35*sink),d*(.314*sin(beat-.83)*move+.157*wind-.57*sink))
       joint(7+i,0,d*.255,1.02,.024,.242*move+.28*flap-.77*impact+.84*sink)
     }
   }else if(kind===4){
     // Diagonal support pairs. Only the swinging legs tuck at the hock.
     pace+=((running?1:0)-pace)*(1-Math.exp(-dt*12))
     const run=move*pace
     joint(0,-1,0,.014*breathe-.031*wind-.492*sink,0,.035*breathe-.14*wind+.125*impact,0,.04*run*sin(age*12)+.38*rest)
     joint(1,0,0,1.213,.785,.056*breathe-.33*wind+.362*impact+.409*sink,
       .164*sin(age*1.61)*(1-pace)*move-.28*rest,.06*move*cos(age*1.5)-.396*rest)
     joint(2,1,0,-.146,.146,.039+.042*(1+breathe)+.45*wind+.11*run-.054*impact)
     joint(3,0,0,.981,-.583,.078*breathe-.21*wind+.37*sink,.34*move*cos(age*2.9)+.22*run*sin(age*5.8)+.39*rest)
     for(let i=0;i<4;i++){
       const fore=i%2?1:-1,d=i<2?-1:1,hip=4+i*2
       const step=age*12+(i===0||i===3?0:PI),lift=Math.max(0,cos(step))*run
       const arc=.47*run*sin(step)
       joint(hip,0,.207*d,.814,fore*.504,arc+.19*lift*fore+fore*(.13*wind-.256*impact+.95*sink),0,d*(.07*run+.53*sink))
       joint(hip+1,hip,0,-.35,fore===1?-.083:.138,-fore*(.52*lift+.21*wind+1.79*sink)-arc*.36)
     }
   }else if(kind===0||kind===1){
     const owl=kind===0,beat=age*(owl?3.7:12)
     joint(0,-1,0,.014*breathe,0,-.16*wind+.32*impact,.063*breathe)
     for(let i=0;i<2;i++){
       const d=i?1:-1
       const sweep=owl?.192+.199*cos(beat)*move-impact*.61:.214+.918*cos(beat)*move-impact*.316
       const lift=owl?.134+.131*cos(beat)*move+wind*.95-impact*.52:.078*sin(beat)*move+.344*wind
       joint(1+i,0,d*(owl?.171:.149),owl?.716:.079,owl?0:-.04,.077*breathe,d*(sweep+rest*.91),d*(lift-sink*(owl?1.18:.82)))
     }
     if(owl)joint(3,0,0,.846,0,.042*breathe-.093*wind+.28*impact+.47*sink,.283*sin(age*1.43)*move,.11*move*cos(age*2.1))
     else joint(3,0,0,.036,0,-.185*breathe+.42*wind-.44*impact+.51*sink,0,.158*sin(age*4.76)*move)
   }else{
     joint(0,-1,0,-.09*wind-.28*sink,0,-.117*wind+.21*impact+.34*sink)
     for(let i=0;i<2;i++){
       const d=i?1:-1
       // Shoulder and elbow rotate in sequence. The punch starts on
       // the outside, then turns inwards and lands below the shoulder.
       const beat=move*sin(age*2.79+d)
       joint(1+i,0,d*.64,1.405+.057*beat,0,-.25-.101*beat-1.42*wind-.32*impact+.56*rest,d*(.14-.35*wind),d*(.102+.211*wind+.58*sink))
       joint(3+i,1+i,d*.074,-.218,.026,-.283-.14*beat-.51*wind+.155*impact-.85*sink,0,d*.103*breathe)
       joint(5+i,0,d*.246,.502,0,d*(.26*move*Number(running)*sin(age*6.7)+.254*wind)+1.08*sink,0,d*.33*sink)
     }
     joint(7,0,0,1.586,0,-.145*wind+.242*impact+.36*sink,.149*breathe)
   }
 }
}

// Pivot the character around its centre of mass during the fall. The
// height of a box crossing the ground changes with its angle.
export function collapse(kind:number,body:{position:Vector3,rotation:Vector3},floor:number,size:number,height:number,t:number,quiet:boolean,lift:number){
 const fall=smooth(.04,.66,t),settle=smooth(.57,.72,t)-smooth(.72,.86,t)
 const flying=lift>.35
 if(quiet){
   body.position.y-=fall*Math.min(.18,height*.081)
   body.rotation.x=fall*.12;body.rotation.z=0
   return
 }
 const turn=fall*(kind===4?.76:flying?1.12:kind===0?1.43:kind===2||kind===3?.96:1.24)
 const depth=size*(kind===4?.286:kind===0?.266:kind===1?.26:.37)
 const centre=kind===4?size*.42:kind===0?size*.71:kind===1?0:kind<4?size*.66:height*.381
 body.rotation.z=(kind%2?-1:1)*turn
 body.rotation.x=.11*Math.sin(t*PI*2)*(1-fall)
 body.position.y=floor+lift*(1-fall)+depth*sin(turn)+settle*.057*size
 // Rotate about the chest instead of orbiting an ankle.
 const shift=centre*sin(body.rotation.z)
 body.position.x+=shift*cos(body.rotation.y)
 body.position.z-=shift*sin(body.rotation.y)
}
