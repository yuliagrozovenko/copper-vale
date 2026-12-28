// All clients derive the same phase from the server clock. Local overrides
// affect the observer's view only. One world hour lasts 40 seconds.
export const dayLength=960000
const clamp=x=>Math.max(0,Math.min(x,1))
const smooth=x=>{const u=clamp(x);return u*u*(3-2*u)}
const fixed={dawn:6.25,day:12,sunset:17.65,night:0}
const pattern=['clear','mist','clear','rain','clear','clear','storm','mist']
const label={clear:'Ясно',rain:'Дождь',storm:'Гроза',mist:'Туман',snow:'Снег'}
export function weatherAt(ms,lighting='auto',weather='auto',x=0,z=0){
 const hour=Object.hasOwn(fixed,lighting)?fixed[lighting]:(ms/dayLength*24+12)%24
 const angle=(hour-6)*Math.PI/12
 const height=Math.sin(angle)
 const night=1-smooth((height+.27)/.49),amber=1-smooth(Math.abs(height)*2.65)
 const submerged=x<=-130&&x>=-178&&z>6&&z<44
 const underground=submerged||(x< -54&&z>=-27&&z< -11)||(x<=-23&&z< -34&&!(x< -80&&z<=-72))||(x>52&&x<82&&z< -6&&z> -32)
 const snow=x>=14&&x<69&&z>=49
 const tick=ms/155000,slot=Math.floor(tick)
 const current=pattern[slot%pattern.length],prev=pattern[(slot+pattern.length-1)%pattern.length]
 const mix=smooth((tick-slot)*11)
 const factor=t=>underground?0:weather!=='auto'?+(weather===t):+(prev===t)*(1-mix)+ +(current===t)*mix
 const storm=factor('storm'),rain=factor('rain')+storm,fog=factor('mist')
 const name=rain>.36?snow?'snow':storm>.36?'storm':'rain':fog>.36?'mist':'clear'
 const minutes=Math.floor(hour*60)
 return {hour,angle,height,night,amber,storm:snow?0:storm,rain:snow?0:rain,snow:snow?rain:0,fog,
  title:String(Math.floor(hour)).padStart(2,'0')+':'+String(minutes%60).padStart(2,'0')+' · '+(submerged?'Под водой':underground?'Под сводами':label[name])}
}

// One event per 14 s window with a deterministic offset. Reuse out on the render path.
export function stormAt(ms,amount,reduced=false,out={id:0,strength:0,angle:0,seed:0,delay:0}){
 const id=Math.floor(ms/14000)
 const seed=(Math.imul(id,1597334677)+8131)>>>0
 const age=ms-id*14000-(620+(seed%3961))
 out.id=id
 out.angle=(seed>>>8)*Math.PI*2/16777216
 out.seed=seed%137
 out.delay=age-(1100+(seed%1327))
 out.strength=reduced?0:amount*smooth(age/170)*(1-smooth((age-170)/690))
 return out
}
