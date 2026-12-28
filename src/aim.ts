import {Quaternion,type Vector3} from '@babylonjs/core/Maths/math.vector'
import {PI,mix,smooth} from './geo'

// Mesh axes are authored per weapon. Align the grip in actor space so
// footsteps and the sway of a shoulder cannot steer the shot off target.
export function sights(kind:string,release:number){
 const shaft=kind==='cannon'||kind==='harpoon',sideways=kind==='longbow'
 const string=!shaft&&kind!=='pistol'&&kind!=='crossbow'
 const parent=new Quaternion(),tmp=new Quaternion(),desired=new Quaternion(),grip=new Quaternion()
 function local(rotation:Vector3,q:Quaternion){
   Quaternion.RotationYawPitchRollToRef(rotation.y,rotation.x,rotation.z,q)
 }
 return (elapsed:number,body:Vector3,upper:Vector3,fore:Vector3,hand:Vector3,off:Vector3,elbow:Vector3,kick:number)=>{
   const age=elapsed-release
   const aim=smooth(0,.86*release,elapsed)*(1-smooth(.036,.202,age))
   if(aim<=0)return
   const draw=string?1-smooth(0,.125,age):0
   body.y=mix(body.y,string?-.42:-.186,aim)
   upper.x=mix(upper.x,(shaft?-1.056:-1.39)+.153*kick,aim)
   upper.z=mix(upper.z,string?.059:-.127,aim)
   fore.x=mix(fore.x,(shaft?-.94:-.326)-.24*kick,aim)
   fore.z=mix(fore.z,0,aim)
   off.x=mix(off.x,string?-.72-.19*draw:-1.11,aim)
   off.z=mix(off.z,string?.39:.43,aim)
   elbow.x=mix(elbow.x,string?-1.63-.43*draw:-.92,aim)
   elbow.z=mix(elbow.z,string?.32:-.1,aim)
   local(body,parent);local(upper,tmp);parent.multiplyInPlace(tmp)
   local(fore,tmp);parent.multiplyInPlace(tmp)
   parent.conjugateInPlace()
   const rise=kick*(shaft?.34:string?.08:.18)
   Quaternion.RotationYawPitchRollToRef(0,(shaft?PI*.5:0)-rise,0,tmp)
   parent.multiplyToRef(tmp,desired)
   if(sideways){
     Quaternion.RotationYawPitchRollToRef(-PI*.5,0,0,tmp)
     desired.multiplyInPlace(tmp)
   }
   local(hand,grip)
   Quaternion.SlerpToRef(grip,desired,aim,tmp)
   tmp.toEulerAnglesToRef(hand)
 }
}
