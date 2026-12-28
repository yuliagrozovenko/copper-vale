import {PI,abs,clamp,smooth,tau} from './geo'
import {temperRank,type Profile} from './kinetics'

// Normalised visual load. No influence on travel distance or attack timing.
const weight:Record<string,number>={dual:.66,music:.70,release:.73,focus:.75,blade:.81,thrust:.9,heavy:1.04}
const stance=.685
const floor=.016

// One sampler per actor. Contact belongs to the last pose, not to an
// input event, so the sound, ground particles and planted leg agree.
export class Footwork {
 contact=0
 phase=0
 amount=0
 land=0
 stop=0
 settle=0
 plant=0
 lead=1
 mass:number
 reduced=false
 private readonly base:number
 private rank=0
 private previousTime=NaN
 private x=0
 private z=0
 private speed=0
 private grounded=false
 private peak=0
 private launch=0
 private stopAge=1
 private landAge=1
 private speedPeak=0
 private brake=0
 private strength=0
 constructor(profile:Profile){
   this.base=this.mass=(weight[profile.family]??.81)+.14*profile.level
 }
 loadout(rank:number,reduced:boolean){
   if(rank!==this.rank){
     this.rank=rank
     this.mass=this.base+.16*temperRank(rank)
   }
   this.reduced=reduced
 }
 reset(){
   this.contact=this.amount=this.phase=this.speed=this.speedPeak=this.peak=this.launch=0
   this.stop=this.land=this.settle=this.plant=this.brake=this.strength=0
   this.landAge=this.stopAge=1
   this.grounded=false;this.lead=1;this.previousTime=NaN
 }
 sample(x:number,z:number,jump:number,v:number,t:number,dt:number){
   this.contact=0
   const gap=t-this.previousTime,dx=x-this.x,dz=z-this.z
   const distance2=dx*dx+dz*dz
   if(dt>.18||gap>.2||gap<0||distance2>2.56)this.reset()
   const fresh=Number.isNaN(this.previousTime)
   this.previousTime=t;this.x=x;this.z=z
   // Loading an already airborne character must not simulate a takeoff.
   if(fresh)this.grounded=jump<=floor
   if(dt<=0)return
   if(!v&&!this.amount&&!jump&&!this.peak&&!this.brake&&!this.strength){
     this.speed=this.speedPeak=0
     this.grounded=true
     return
   }
   this.stopAge+=dt;this.landAge+=dt
   const target=clamp(v/3.5)
   this.amount+=(target-this.amount)*(1-Math.exp(-dt*(target<this.amount?10:14)))
   if(this.amount<.0001)this.amount=0
   const before=this.phase
   const travel=dt*(6.4+1.19*v)*clamp(v/1.6)
   this.phase=(before+travel)%tau
   if(jump>floor){
     if(this.grounded){
       this.peak=Math.max(this.peak,jump)
       this.launch=Math.max(this.launch,v)
     }
     this.strength=this.brake=this.speedPeak=0
   }else if(!this.grounded||this.peak){
     if(this.grounded&&this.peak>.095){
       this.contact=2
       this.landAge=0
       this.strength=clamp(Math.sqrt(this.peak/1.08))*(.92+.08*clamp(this.launch/7))
     }
     this.grounded=true;this.peak=this.launch=0
     this.speedPeak=v
   }else{
     // The leg touches down just before passing under the pelvis. Check
     // the unwrapped interval first, including the step across 2π.
     const previous=Math.floor((before+stance)/PI)
     const next=Math.floor((before+travel+stance)/PI)
     if(!fresh&&v>.22&&distance2>1e-10&&previous!==next&&this.landAge>.115){
       this.contact=next%2?-1:1
       this.lead=this.contact
     }
     // Detect a real loss of speed rather than differentiating one frame.
     // The deceleration from a released joystick spans several updates.
     this.speedPeak=Math.max(v,this.speedPeak-.32*dt)
     if(this.speedPeak>1.3&&v<this.speedPeak*.79&&v<this.speed&&this.stopAge>.31&&this.landAge>.18){
       this.stopAge=0
       this.brake=clamp(this.speedPeak/5.6)
       this.speedPeak=0
     }
     if(v<.18)this.speedPeak=0
   }
   this.speed=v
   if(this.stopAge>=.39)this.brake=0
   if(this.landAge>=.46)this.strength=0
   const scale=this.mass*(this.reduced?.32:1)
   const a=this.landAge,b=this.stopAge
   this.land=this.strength?scale*this.strength*smooth(0,.093,a)*(1-smooth(.093,.382,a)):0
   // Bring both boots underneath the pelvis before a landing, including
   // the case where the running cycle happens to be in its flight phase.
   this.plant=this.strength?1-smooth(.015,.149,a):this.peak>.38?1-smooth(.016,.37,jump):0
   this.stop=this.brake?scale*this.brake*smooth(0,.106,b)*(1-smooth(.106,.39,b)):0
   this.settle=this.strength?scale*this.strength*smooth(.074,.21,a)*(1-smooth(.21,.46,a)):0
 }
}
