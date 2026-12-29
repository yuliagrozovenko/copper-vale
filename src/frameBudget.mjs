// The first frame may exceed the network deadline on a software renderer.
// The regular adaptive sampler intentionally ignores frames longer than 1s.
export function softwareFallback(renderer,quality){
 return quality==='auto' && /SwiftShader|llvmpipe|softpipe|Microsoft Basic Render Driver/i.test(renderer||'')
}

// Measure wall time independently from the capped simulation step. A 45 Hz
// ceiling often presents at 30 Hz on 60 Hz displays. Do not penalise that.
export function frameBudget(){
 let frames=0,elapsed=0,good=0,slow=0
 function reset(){frames=elapsed=good=slow=0}
 function sample(seconds,cap,scale){
   if(!(seconds>0)||seconds>1){reset();return}
   frames++
   elapsed+=seconds
   if(seconds>1/24)slow++
   if(elapsed<2.4)return
   const fps=frames/elapsed,late=slow/frames
   frames=elapsed=slow=0
   let next=scale
   if(fps<26||late>.23){
     next=Math.max(.58,scale*(fps<20?.8:.9))
     good=0
   }else if(fps>=(cap===30||cap===45?28:50)&&late<.05){
     if(++good>=2){
       next=Math.min(1,scale*1.065)
       good=0
     }
   }else good=0
   return {fps,next}
 }
 return {reset,sample}
}
