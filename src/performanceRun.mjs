// A short opt-in measurement, independent of automatic resolution control.
// Use elapsed wall time and fixed 1 ms buckets. No frame history or uploads.
export function performanceRun(){
 const ms=new Uint16Array(1001)
 let active=false,prime=false,count=0,time=0,worst=0,long=0,rtt=0,replies=0,errors=0
 function begin(){
   active=prime=true
   count=time=worst=long=rtt=replies=errors=0
   ms.fill(0)
 }
 function pause(){prime=true}
 function sample(seconds){
   if(!active)return
   if(prime){prime=false;return}
   if(!Number.isFinite(seconds)||seconds<=0)return
   const gap=seconds*1000
   time+=seconds
   count++
   if(gap>50)long++
   worst=Math.max(worst,gap)
   ms[Math.min(1000,Math.ceil(gap))]++
   if(time<12)return
   active=false
   const rank=Math.ceil(.95*count)
   let p95=0,n=ms[0]
   while(n<rank&&p95<1000)n+=ms[++p95]
   return {fps:count/time,count,time,p95,worst,long,replies,errors,latency:replies?rtt/replies:null}
 }
 function network(duration){
   if(!active||prime)return
   if(!Number.isFinite(duration)||duration<0){errors++;return}
   replies++;rtt+=duration
 }
 return {begin,pause,sample,network,stop(){active=false},get active(){return active},get remaining(){return Math.ceil(12-time)}}
}
