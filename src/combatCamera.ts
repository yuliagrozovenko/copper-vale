const {abs,atan2,cos,exp,hypot,max,min,sin}=Math
function follow(delta:number,rate:number,speed:number,dt:number){
 if(abs(delta)<.00015)return delta
 const limit=speed*min(.05,dt)
 return max(-limit,min(limit,delta*(1-exp(-dt*rate))))
}

// Only the selected, visible opponent can guide the view. Inputs and movement
// remain in the player's coordinate system. Never write back the distance.
export function combatCamera(){
 let hold=0,previous='',lastX=0,lastZ=0,vx=0,vz=0
 return {
   angle:0,pitch:0,extra:0,
   manual(){hold=2.3;previous=''},
   step(dt:number,angle:number,pitch:number,zoom:number,id:string,dx:number,dz:number,height:number,portrait:boolean,moving:boolean){
     hold=max(0,hold-dt)
     this.angle=angle;this.pitch=pitch
     const range=id?hypot(dx,dz):0
     let extra=0
     if(!hold&&!moving&&range>=.55&&range<=22&&dt>0){
       if(id===previous&&hypot(dx-lastX,dz-lastZ)<1.2){
         // Short prediction compensates for interpolation of a circling opponent.
         const k=1-exp(-dt*9)
         vx+=((dx-lastX)/dt-vx)*k
         vz+=((dz-lastZ)/dt-vz)*k
       }else vx=vz=0
       previous=id;lastX=dx;lastZ=dz
       const lead=min(.105,.18*range/max(.001,hypot(vx,vz)))
       const bearing=atan2(dx+lead*vx,dz+lead*vz)-angle
       const error=atan2(sin(bearing),cos(bearing))
       const margin=portrait?.034:.064
       if(abs(error)>margin+.0001)this.angle+=follow(error-Math.sign(error)*margin,portrait?6:5,2.52,dt)
       const giant=max(0,height-2.25)
       extra=min(2.4,max(0,9.7-zoom),giant*.42+(portrait?.44:0)+max(0,4-zoom)*.38)
       const elevation=max(.08,(portrait?.24:.205)+min(.09,range*.008)-giant*.029)
       this.pitch+=follow(elevation-pitch,3.8,.74,dt)
     }else previous=''
     this.extra+=follow(extra-this.extra,4.7,3.1,dt)
   }
 }
}
