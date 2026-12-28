import {camps,foes} from './rules.mjs'
import {campId} from './dawn.mjs'

// A 0.5 client indexes a static table of 21 camps. It cannot decode new rows.
export function legacyFrame(frame){
 const grave=frame.grave?.shrine>=4?{...frame.grave,shrine:0}:frame.grave
 return {...frame,grave,mobs:frame.mobs.slice(0,21)}
}
// Far, undamaged creatures are displayed at their camp on the map.
// Include every fought or fallen creature so a respawn is visible immediately.
export function compact(frame,ack,revision,sparse=false,offsets=false,liveMobs){
 // Encode only the public fields of visible camps. Compute the warning
 // for the current player after the distance check, never send hit records.
 const mobs=[],source=liveMobs??frame.mobs
 for(let i=0;i<source.length;i++){
   const m=source[i]
   const marked=m.marks>0&&m.markEnd>frame.now&&m.hp>0
   const engaged=m.focus||m.wind||m.frozen>frame.now||m.fury||marked
   if(sparse&&!engaged&&m.hp===foes[m.kind].hp&&(m.x-frame.x)**2+(m.z-frame.z)**2>34**2)continue
   // Encode healthy mobs as centimetre offsets from the camp. The packet
   // remains self-contained, so a dropped reply never desynchronises the map.
   if(offsets&&!engaged&&m.hp===foes[m.kind].hp){
     const x=Math.round((m.x-camps[i][1])*100),z=Math.round((m.z-camps[i][2])*100)
     if(x||z)mobs.push([i,x,z])
     continue
   }
   const row=[Math.round(m.x*100),Math.round(m.z*100),m.hp]
   if(engaged){
     row.push(m.focus,m.wind,Math.round(m.ax*100),Math.round(m.az*100),m.radius,m.frozen||0,!!m.fury,liveMobs&&m.wind&&m.kind<4?frame.id in m.hits:m.threatens!==false)
     if(m.wind&&m.facets||m.open>frame.now)row.push(m.inner||0,marked?m.marks:0,marked?m.markEnd:0,m.wind?m.facets:0,m.open||0)
     else if(marked)row.push(m.inner||0,m.marks,m.markEnd)
     else if(m.inner)row.push(m.inner)
   }
   if(sparse)row.unshift(i)
   mobs.push(row)
 }
 const {profile,...other}=frame
 return {...other,mobs,sparse:sparse||undefined,revision,profile:ack===revision?undefined:profile}
}
const dormant=camps.map(([kind,x,z],i)=>Object.freeze({id:campId(i),kind,x,z,hp:foes[kind].hp,focus:'',wind:0,ax:0,az:0,radius:0,frozen:0,fury:false,threatens:true,inner:0}))
export function expand(frame,last){
 if(!frame.revision)return frame
 if(!frame.profile){
   if(last?.revision!==frame.revision||last.id!==frame.id)throw Error('Missing profile revision')
   frame.profile=last.profile
 }
 const list=frame.sparse?dormant.slice():[]
 for(const entry of frame.mobs){
   if(typeof entry==='number'){
     const i=entry>>>16,resting=dormant[i]
     list[i]={...resting,x:resting.x+((entry>>8&255)-128)/100,z:resting.z+((entry&255)-128)/100}
     continue
   }
   const row=entry
   const i=frame.sparse?row.shift():list.length
   if(frame.sparse&&row.length===2){
     const resting=dormant[i]
     list[i]={...resting,x:resting.x+row[0]/100,z:resting.z+row[1]/100}
     continue
   }
   const [x,z,hp,focus='',wind=0,ax=0,az=0,radius=0,frozen=0,fury=false,threatens=true,inner=0,marks,markEnd,facets,open]=row
   list[i]={id:campId(i),kind:camps[i][0],x:x/100,z:z/100,hp,focus,wind,ax:ax/100,az:az/100,radius,frozen,fury,threatens,inner,...(marks?{marks,markEnd}:{}),...(facets||open?{facets,open}:{})}
 }
 frame.mobs=list
 return frame
}

// Protocol 7 omits fields in their resting state. Retain the full packet shape
// for the game loop, including independent empty arrays for each snapshot.
const defaults={hostile:0,shelter:0,attacker:'',grave:null,group:'',ask:'',mana:100,
 duel:'',invite:'',dead:0,correct:false,message:'',member:false,anchor:0,ordinal:0,
 guard:0,slow:0,burn:0,expires:0,limit:0}
export function quiet(frame){
 for(const [k,v] of Object.entries(defaults))if(frame[k]===v)delete frame[k]
 for(const k of ['events','chat','others'])if(!frame[k].length)delete frame[k]
 if(!frame.moon?.phase&&!frame.moon?.report&&!(frame.moon?.ready>frame.now))delete frame.moon
 return frame
}
// Only protocol 8 uses tuple-encoded players. Keep the 0.7 response unchanged.
export function light(frame,latest=false){
 const out=quiet(frame)
 if(out.others)out.others=out.others.map(q=>[q.id,q.x,q.z,q.a,q.j,q.v,q.c,q.n,q.age,q.shelter,q.hp,q.max,q.lv,q.weapon,q.armor,q.path,q.duel,q.group,q.sale??null,!!q.plumes,...(latest&&q.look?[q.look]:[])])
 // One unsigned integer for a resting camp and two signed centimetre offsets.
 if(latest&&out.sparse)for(let k=0;k<out.mobs.length;k++){
   const r=out.mobs[k]
   // Base64 reserves one byte for the camp index. Keep later camps as offset tuples.
   if(r.length===3&&r[0]<256&&r[1]>=-128&&r[1]<128&&r[2]>=-128&&r[2]<128)out.mobs[k]=(r[0]<<16)|((r[1]+128)<<8)|(r[2]+128)
 }
 if(!Object.values(out.cd).some(t=>t>out.now))delete out.cd
 return out
}
// Group three-byte camp offsets into a single base64 string. Damaged and
// engaged creatures still have their full row in the same standalone frame.
export function packed(frame){
 const peers=frame.others,out=light(frame,true)
 if(out.others)out.others.forEach((tuple,j)=>{
   const fox=peers[j].fox
   if(fox){tuple[20]=peers[j].look||0;tuple[21]=fox}
   else if(!tuple[20]&&!tuple[19]&&!tuple[18]&&!tuple[17]&&!tuple[16])tuple.length=16
 })
 let data='',used=0
 for(const entry of out.mobs){
   if(typeof entry==='number')data+=String.fromCharCode(entry>>>16,entry>>8&255,entry&255)
   else out.mobs[used++]=entry
 }
 out.mobs.length=used
 if(data)out.mobs.push(btoa(data))
 return out
}
// A revision marker of 1 in protocol 12 acknowledges the exact profile
// that the client just sent. A missing or unrelated baseline cannot decode it.
export function breeze(frame,ack,revision,liveMobs){
 const out=packed(compact(frame,ack,revision,true,true,liveMobs))
 if(!out.profile)out.revision=1
 if(out.others)out.others.forEach((tuple,j)=>{
   if(frame.others[j].plumes===2)tuple[19]=2
 })
 return out
}
export function unpack(frame,last){
 if(frame.revision===1){
   if(!last?.profile||!last.revision||last.id!==frame.id)throw Error('Missing profile revision')
   frame.revision=last.revision
 }
 if(frame.sparse&&typeof frame.mobs.at(-1)==='string'){
   const data=atob(frame.mobs.pop())
   for(let j=0;j<data.length;j+=3)frame.mobs.push(data.charCodeAt(j)<<16|data.charCodeAt(j+1)<<8|data.charCodeAt(j+2))
 }
 if(Array.isArray(frame.others?.[0]))frame.others=frame.others.map(([id,x,z,a,j,v,c,n,age,shelter,hp,max,lv,weapon,armor,path,duel='',group='',sale,plumes,look,fox,crown,glow,livery])=>
   ({id,x,z,a,j,v,c,n,age,shelter,hp,max,lv,weapon,armor,path,duel,group,sale:sale??undefined,plumes:plumes||undefined,...(glow?{glow}:{}),...(livery?{livery:true}:{}),...(crown?{crown:true}:{}),...(look?{look}:{}),...(fox?{fox}:{})}))
 frame.cd??={attack:0,special:0,heal:0}
 return expand({...defaults,events:[],others:[],chat:[],moon:{actors:[],phase:0,ends:0,mode:0,ready:0},...frame},last)
}
// Older clients do not have the new materials, gear or class tables.
const oldGear=i=>i===24?9:i===21||i===23?1:i>=20?0:i
const legacyHero=p=>({...p,weapon:oldGear(p.weapon),armor:oldGear(p.armor),path:p.path>=4?0:p.path})
export function beforeTide(frame,wire){
 const p=frame.profile
 const q={...frame,mobs:frame.mobs.slice(0,28),others:frame.others.map(legacyHero),
   profile:{...legacyHero(p),bag:[...new Set(p.bag.map(oldGear))]},
   grave:frame.grave?.shrine>=5?{...frame.grave,kind:3,shrine:0}:frame.grave,
   events:frame.events.filter(e=>!(e.weapon>=20||e.item>=20||e.path>=4))}
 return wire===6?q:legacyFrame(q)
}

// A 0.7 client has no eastern quest rows, gear or classes.
export function beforeStars(f){
 const hero=h=>({...h,weapon:h.weapon>=26?0:h.weapon,armor:h.armor===30?9:h.armor,path:h.path>=6?0:h.path})
 const p=f.profile
 return {...f,mobs:f.mobs.slice(0,38),others:f.others.map(hero),
  profile:{...hero(p),bag:p.bag.filter(i=>i<26),tide:{...p.tide,active:p.tide.active>=6?-1:p.tide.active}},
  grave:f.grave?.kind>=18||f.grave?.shrine>=7?{...f.grave,kind:3,shrine:0}:f.grave,
  events:f.events.filter(e=>!(e.weapon>=26||e.item>=26||e.path>=6||['device','contractWin','sail'].includes(e.type)&&e.index>=6))}
}

export function beforeOasis(f){
 const hero=h=>({...h,weapon:h.weapon>=32?0:h.weapon,armor:h.armor===36?9:h.armor,path:h.path>=8?0:h.path})
 const p=f.profile,t=p.tide
 const mods=Object.fromEntries(Object.entries(t.mods).filter(([id,k])=>Number(id)<32&&k<4))
 return {...f,mobs:f.mobs.slice(0,48),others:f.others.map(hero),
  profile:{...hero(p),bag:p.bag.filter(i=>i<32),tide:{...t,mods,active:t.active>=12?-1:t.active,paused:t.paused?.active>=12?undefined:t.paused}},
  grave:f.grave?.kind>=24||f.grave?.shrine>=9?{...f.grave,kind:3,shrine:0}:f.grave,
  events:f.events.filter(e=>!(e.weapon>=32||e.item>=32||e.path>=8||['device','contractWin','sail'].includes(e.type)&&e.index>=12))}
}

export function beforeDragon(f){
 const hero=h=>({...h,look:h.look===3?0:h.look,weapon:h.weapon>=38?0:h.weapon,armor:h.armor===42?9:h.armor,path:h.path>=10?0:h.path})
 const p=f.profile,t=p.tide
 const mods=Object.fromEntries(Object.entries(t.mods).filter(([id,k])=>Number(id)<38&&k<5))
 return {...f,mobs:f.mobs.slice(0,58),others:f.others.map(hero),
  profile:{...hero(p),bag:p.bag.filter(i=>i<38),tide:{...t,mods,active:t.active>=18?-1:t.active,paused:t.paused?.active>=18?undefined:t.paused}},
  grave:f.grave?.kind>=30||f.grave?.shrine>=11?{...f.grave,kind:3,shrine:0}:f.grave,
  events:f.events.filter(e=>!(e.weapon>=38||e.item>=38||e.path>=10||['device','contractWin','sail'].includes(e.type)&&e.index>=18))}
}

// A cached Dragon Oath client only knows 68 camps, 12 classes and 44 items.
export function beforeGrove(f){
 const hero=h=>({...h,look:h.look===4?0:h.look,weapon:h.weapon>=44?0:h.weapon,armor:h.armor===48?9:h.armor,path:h.path>=12?0:h.path})
 const p=f.profile,t=p.tide
 const mods=Object.fromEntries(Object.entries(t.mods).filter(([id,k])=>Number(id)<44&&k<6))
 return {...f,mobs:f.mobs.slice(0,68),others:f.others.map(hero),
  profile:{...hero(p),bag:p.bag.filter(i=>i<44),tide:{...t,mods,active:t.active>=24?-1:t.active,paused:t.paused?.active>=24?undefined:t.paused}},
  grave:f.grave?.kind>=36||f.grave?.shrine>=13?{...f.grave,kind:3,shrine:0}:f.grave,
  events:f.events.filter(e=>!(e.weapon>=44||e.item>=44||e.path>=12||['device','contractWin','sail'].includes(e.type)&&e.index>=24))}
}

// The 1.1 client can render 78 camps. In particular its outfit panel indexes
// both class and gear tables, so hide presets with newer equipment as well.
export function beforeTempest(f){
 const hero=h=>({...h,look:h.look===5?0:h.look,weapon:h.weapon>=50?0:h.weapon,armor:h.armor===54?9:h.armor,path:h.path>=14?0:h.path})
 const p=f.profile,t=p.tide
 const mods=Object.fromEntries(Object.entries(t.mods).filter(([id,k])=>Number(id)<50&&k<7))
 const sets=p.sets&&Object.fromEntries(Object.entries(p.sets).filter(([,q])=>q.weapon<50&&q.path<14&&q.armor<50))
 return {...f,mobs:f.mobs.slice(0,78),others:f.others.map(q=>({...hero(q),plumes:q.plumes===true})),
  profile:{...hero(p),sets,bag:p.bag.filter(i=>i<50),tide:{...t,mods,active:t.active>=30?-1:t.active,paused:t.paused?.active>=30?undefined:t.paused}},
  grave:f.grave?.kind>=42||f.grave?.shrine>=15?{...f.grave,kind:3,shrine:0}:f.grave,
  events:f.events.filter(e=>!(e.weapon>=50||e.item>=50||e.path>=14||['device','contractWin','sail'].includes(e.type)&&e.index>=30))}
}

// 1.3 adds a visible pearl crown to the compact peer record. Keep the
// local authoritative position exact, round only display data of peers.
export function depths(frame,ack,revision,liveMobs){
 const out=breeze(frame,ack,revision,liveMobs)
 out.others?.forEach((r,j)=>{
   for(let k=1;k<=5;k++)r[k]=Math.round(r[k]*1000)/1000
   if(frame.others[j].crown)r[22]=1
   if(frame.others[j].glow)r[23]=frame.others[j].glow
   if(frame.others[j].livery)r[24]=1
 })
 return out
}
export function beforeAbyss(f){
 const hero=h=>({...h,look:h.look===6?0:h.look,weapon:h.weapon>=56?0:h.weapon,armor:h.armor===60?9:h.armor,path:h.path>=16?0:h.path})
 const p=f.profile,t=p.tide
 const mods=Object.fromEntries(Object.entries(t.mods).filter(([id,k])=>Number(id)<56&&k<8))
 const sets=p.sets&&Object.fromEntries(Object.entries(p.sets).filter(([,q])=>q.weapon<56&&q.path<16&&q.armor<56))
 return {...f,mobs:f.mobs.slice(0,88),others:f.others.map(hero),
  profile:{...hero(p),sets,bag:p.bag.filter(i=>i<56),tide:{...t,mods,active:t.active>=36?-1:t.active,paused:t.paused?.active>=36?undefined:t.paused}},
  grave:f.grave?.kind>=48||f.grave?.shrine>=17?{...f.grave,kind:3,shrine:0}:f.grave,
  events:f.events.filter(e=>!(e.weapon>=56||e.item>=56||e.path>=16||['device','contractWin','sail'].includes(e.type)&&e.index>=36))}
}

export function beforeClock(f){
 const hero=h=>({...h,look:h.look===7?0:h.look,weapon:h.weapon>=62?0:h.weapon,armor:h.armor===66?9:h.armor,path:h.path>=18?0:h.path})
 const p=f.profile,t=p.tide
 const mods=Object.fromEntries(Object.entries(t.mods).filter(([id,k])=>Number(id)<62&&k<9))
 const sets=p.sets&&Object.fromEntries(Object.entries(p.sets).filter(([,q])=>q.weapon<62&&q.path<18&&q.armor<62))
 return {...f,mobs:f.mobs.slice(0,98),others:f.others.map(hero),
  profile:{...hero(p),sets,bag:p.bag.filter(i=>i<62),tide:{...t,mods,active:t.active>=42?-1:t.active,paused:t.paused?.active>=42?undefined:t.paused}},
  grave:f.grave?.kind>=54||f.grave?.shrine>=19?{...f.grave,kind:3,shrine:0}:f.grave,
  events:f.events.filter(e=>!(e.type==='assembled'||e.weapon>=62||e.item>=62||e.path>=18||['device','contractWin','sail'].includes(e.type)&&e.index>=42))}
}

// Older clients do not have maps, profiles or quest definitions for Valgard.
export function beforeLion(f){
 const hero=h=>({...h,look:h.look>=8?0:h.look,weapon:h.weapon>=70?0:h.weapon,armor:h.armor===74?9:h.armor,path:h.path>=20?0:h.path})
 const p=f.profile,t=p.tide
 const mods=Object.fromEntries(Object.entries(t.mods).filter(([id,k])=>Number(id)<70&&k<10))
 const sets=p.sets&&Object.fromEntries(Object.entries(p.sets).filter(([,q])=>q.weapon<70&&q.path<20&&q.armor<70))
 const stories=Object.fromEntries(Object.entries(t.stories||{}).filter(([key])=>Number(key)<48))
 return {...f,mobs:f.mobs.slice(0,108),others:f.others.map(hero),
  profile:{...hero(p),sets,bag:p.bag.filter(i=>i<70),tide:{...t,mods,stories,active:t.active>=48?-1:t.active,paused:t.paused?.active>=48?undefined:t.paused}},
  grave:f.grave?.kind>=60||f.grave?.shrine>=21?{...f.grave,kind:3,shrine:0}:f.grave,
  events:f.events.filter(e=>!(e.weapon>=70||e.item>=70||e.path>=20||['device','contractWin','sail'].includes(e.type)&&e.index>=48))}
}

export function beforePrism(f){
 const hero=h=>({...h,glow:undefined,weapon:h.weapon>=76?0:h.weapon,armor:h.armor===80?9:h.armor,path:h.path>=22?0:h.path})
 const p=f.profile,t=p.tide
 const mods=Object.fromEntries(Object.entries(t.mods).filter(([id,k])=>Number(id)<76&&k<11))
 const sets=p.sets&&Object.fromEntries(Object.entries(p.sets).filter(([,q])=>q.weapon<76&&q.path<22&&q.armor<76))
 const stories=Object.fromEntries(Object.entries(t.stories||{}).filter(([key])=>Number(key)<54))
 return {...f,mobs:f.mobs.slice(0,118),others:f.others.map(hero),
  profile:{...hero(p),sets,bag:p.bag.filter(i=>i<76),tide:{...t,mods,stories,active:t.active>=54?-1:t.active,paused:t.paused?.active>=54?undefined:t.paused}},
  grave:f.grave?.kind>=66||f.grave?.shrine>=23?{...f.grave,kind:3,shrine:0}:f.grave,
  events:f.events.filter(e=>!(e.weapon>=76||e.item>=76||e.path>=22||['device','contractWin','sail'].includes(e.type)&&e.index>=54))}
}

// Protocol 16 has 128 camps. Keep old tabs playable during the deployment.
export function beforePhoenix(f){
 const hero=h=>({...h,glow:h.glow===10?0:h.glow,weapon:h.weapon>=82?0:h.weapon,armor:h.armor===86?9:h.armor,path:h.path>=24?0:h.path})
 const p=f.profile,t=p.tide
 const mods=Object.fromEntries(Object.entries(t.mods).filter(([id,k])=>Number(id)<82&&k<12))
 const sets=p.sets&&Object.fromEntries(Object.entries(p.sets).filter(([,q])=>q.weapon<82&&q.path<24&&q.armor<82))
 const stories=Object.fromEntries(Object.entries(t.stories||{}).filter(([key])=>Number(key)<60))
 return {...f,mobs:f.mobs.slice(0,128),others:f.others.map(hero),
  profile:{...hero(p),sets,bag:p.bag.filter(i=>i<82),tide:{...t,mods,stories,active:t.active>=60?-1:t.active,paused:t.paused?.active>=60?undefined:t.paused}},
  grave:f.grave?.kind>=72||f.grave?.shrine>=26?{...f.grave,kind:3,shrine:0}:f.grave,
  events:f.events.filter(e=>!(e.weapon>=82||e.item>=82||e.path>=24||['device','contractWin','sail'].includes(e.type)&&e.index>=60))}
}

// Protocol 17 has 138 camps. Keep old tabs playable during the deployment.
export function beforeSelene(f){
 const hero=h=>({...h,glow:h.glow===11?0:h.glow,weapon:h.weapon>=88?0:h.weapon,armor:h.armor===92?9:h.armor,path:h.path>=26?0:h.path})
 const p=f.profile,t=p.tide
 const mods=Object.fromEntries(Object.entries(t.mods).filter(([id,k])=>Number(id)<88&&k<13))
 const sets=p.sets&&Object.fromEntries(Object.entries(p.sets).filter(([,q])=>q.weapon<88&&q.path<26&&q.armor<88))
 const stories=Object.fromEntries(Object.entries(t.stories||{}).filter(([key])=>Number(key)<66))
 return {...f,mobs:f.mobs.slice(0,138),others:f.others.map(hero),
  profile:{...hero(p),sets,bag:p.bag.filter(i=>i<88),tide:{...t,mods,stories,active:t.active>=66?-1:t.active,paused:t.paused?.active>=66?undefined:t.paused}},
  grave:f.grave?.kind>=78||f.grave?.shrine>=28?{...f.grave,kind:3,shrine:0}:f.grave,
  events:f.events.filter(e=>!(e.weapon>=88||e.item>=88||e.path>=26||['device','contractWin','sail'].includes(e.type)&&e.index>=66))}
}

// Protocol 18 has 148 camps. Keep old tabs playable during the deployment.
export function beforePort(f){
 const hero=h=>({...h,weapon:h.weapon>=94?0:h.weapon,armor:h.armor===98?9:h.armor,path:h.path>=28?0:h.path})
 const p=f.profile,t=p.tide
 const mods=Object.fromEntries(Object.entries(t.mods).filter(([id,k])=>Number(id)<94&&k<14))
 const sets=p.sets&&Object.fromEntries(Object.entries(p.sets).filter(([,q])=>q.weapon<94&&q.path<28&&q.armor<94))
 const stories=Object.fromEntries(Object.entries(t.stories||{}).filter(([key])=>Number(key)<72))
 return {...f,mobs:f.mobs.slice(0,148),others:f.others.map(hero),
  profile:{...hero(p),sets,bag:p.bag.filter(i=>i<94),tide:{...t,mods,stories,active:t.active>=72?-1:t.active,paused:t.paused?.active>=72?undefined:t.paused}},
  grave:f.grave?.kind>=84||f.grave?.shrine>=30?{...f.grave,kind:3,shrine:0}:f.grave,
  events:f.events.filter(e=>!(e.weapon>=94||e.item>=94||e.path>=28||['device','contractWin','sail'].includes(e.type)&&e.index>=72))}
}

// Protocol 19 has 158 camps. Keep old tabs playable during the deployment.
export function beforeCrimson(f){
 const hero=h=>({...h,glow:h.glow===12?0:h.glow,weapon:h.weapon>=100?0:h.weapon,armor:h.armor===104?9:h.armor,path:h.path>=30?0:h.path})
 const p=f.profile,t=p.tide
 const mods=Object.fromEntries(Object.entries(t.mods).filter(([id,k])=>Number(id)<100&&k<15))
 const sets=p.sets&&Object.fromEntries(Object.entries(p.sets).filter(([,q])=>q.weapon<100&&q.path<30&&q.armor<100))
 const stories=Object.fromEntries(Object.entries(t.stories||{}).filter(([key])=>Number(key)<78))
 return {...f,mobs:f.mobs.slice(0,158),others:f.others.map(hero),
  profile:{...hero(p),sets,bag:p.bag.filter(i=>i<100),tide:{...t,mods,stories,active:t.active>=78?-1:t.active,paused:t.paused?.active>=78?undefined:t.paused}},
  grave:f.grave?.kind>=90||f.grave?.shrine>=32?{...f.grave,kind:3,shrine:0}:f.grave,
  events:f.events.filter(e=>!(e.weapon>=100||e.item>=100||e.path>=30||['device','contractWin','sail'].includes(e.type)&&e.index>=78))}
}

// Protocol 20 has 168 camps. Keep old tabs playable during the deployment.
export function beforeSky(f){
 const hero=h=>({...h,glow:h.glow===13?0:h.glow,weapon:h.weapon>=106?0:h.weapon,armor:h.armor===110?9:h.armor,path:h.path>=32?0:h.path})
 const p=f.profile,t=p.tide
 const mods=Object.fromEntries(Object.entries(t.mods).filter(([id,k])=>Number(id)<106&&k<16))
 const sets=p.sets&&Object.fromEntries(Object.entries(p.sets).filter(([,q])=>q.weapon<106&&q.path<32&&q.armor<106))
 const stories=Object.fromEntries(Object.entries(t.stories||{}).filter(([key])=>Number(key)<84))
 return {...f,mobs:f.mobs.slice(0,168),others:f.others.map(hero),
  profile:{...hero(p),sets,bag:p.bag.filter(i=>i<106),tide:{...t,mods,stories,active:t.active>=84?-1:t.active,paused:t.paused?.active>=84?undefined:t.paused}},
  grave:f.grave?.kind>=96||f.grave?.shrine>=34?{...f.grave,kind:3,shrine:0}:f.grave,
  events:f.events.filter(e=>!(e.weapon>=106||e.item>=106||e.path>=32||['device','contractWin','sail'].includes(e.type)&&e.index>=84))}
}

// Protocol 21 has 178 camps. Keep old tabs playable during the deployment.
export function beforeAmber(f){
 const hero=h=>({...h,glow:h.glow===14?0:h.glow,weapon:h.weapon>=112?0:h.weapon,armor:h.armor===116?9:h.armor,path:h.path>=34?0:h.path})
 const p=f.profile,t=p.tide
 const mods=Object.fromEntries(Object.entries(t.mods).filter(([id,k])=>Number(id)<112&&k<17))
 const sets=p.sets&&Object.fromEntries(Object.entries(p.sets).filter(([,q])=>q.weapon<112&&q.path<34&&q.armor<112))
 const stories=Object.fromEntries(Object.entries(t.stories||{}).filter(([key])=>Number(key)<90))
 return {...f,mobs:f.mobs.slice(0,178),others:f.others.map(hero),
  profile:{...hero(p),sets,bag:p.bag.filter(i=>i<112),tide:{...t,mods,stories,active:t.active>=90?-1:t.active,paused:t.paused?.active>=90?undefined:t.paused}},
  grave:f.grave?.kind>=102||f.grave?.shrine>=36?{...f.grave,kind:3,shrine:0}:f.grave,
  events:f.events.filter(e=>!(e.weapon>=112||e.item>=112||e.path>=34||['device','contractWin','sail'].includes(e.type)&&e.index>=90))}
}

// Protocol 22 has 188 camps. Keep old tabs playable during the deployment.
export function beforeLotus(f){
 const hero=h=>({...h,glow:h.glow===15?0:h.glow,weapon:h.weapon>=118?0:h.weapon,armor:h.armor===122?9:h.armor,path:h.path>=36?0:h.path})
 const p=f.profile,t=p.tide
 const mods=Object.fromEntries(Object.entries(t.mods).filter(([id,k])=>Number(id)<118&&k<18))
 const sets=p.sets&&Object.fromEntries(Object.entries(p.sets).filter(([,q])=>q.weapon<118&&q.path<36&&q.armor<118))
 const stories=Object.fromEntries(Object.entries(t.stories||{}).filter(([key])=>Number(key)<96))
 return {...f,mobs:f.mobs.slice(0,188),others:f.others.map(hero),
  profile:{...hero(p),sets,bag:p.bag.filter(i=>i<118),tide:{...t,seals:undefined,mods,stories,active:t.active>=96?-1:t.active,paused:t.paused?.active>=96?undefined:t.paused}},
  grave:f.grave?.kind>=108||f.grave?.shrine>=38?{...f.grave,kind:3,shrine:0}:f.grave,
  events:f.events.filter(e=>!(e.weapon>=118||e.item>=118||e.path>=36||['device','contractWin','sail'].includes(e.type)&&e.index>=96))}
}

// Protocol 23 has 198 camps. Keep old tabs playable during the deployment.
export function beforeCrucible(f){
 const hero=h=>({...h,glow:h.glow===16?0:h.glow,weapon:h.weapon>=124?0:h.weapon,armor:h.armor===128?9:h.armor,path:h.path>=38?0:h.path})
 const p=f.profile,t=p.tide
 const mods=Object.fromEntries(Object.entries(t.mods).filter(([id,k])=>Number(id)<124&&k<19))
 const sets=p.sets&&Object.fromEntries(Object.entries(p.sets).filter(([,q])=>q.weapon<124&&q.path<38&&q.armor<124))
 const stories=Object.fromEntries(Object.entries(t.stories||{}).filter(([key])=>Number(key)<102))
 return {...f,mobs:f.mobs.slice(0,198),others:f.others.map(hero),
  profile:{...hero(p),sets,bag:p.bag.filter(i=>i<124),tide:{...t,seals:(t.seals||0)%64,mods,stories,active:t.active>=102?-1:t.active,paused:t.paused?.active>=102?undefined:t.paused}},
  grave:f.grave?.kind>=114||f.grave?.shrine>=40?{...f.grave,kind:3,shrine:0}:f.grave,
  events:f.events.filter(e=>!(e.weapon>=124||e.item>=124||e.path>=38||['device','contractWin','sail'].includes(e.type)&&e.index>=102))}
}

// Protocol 24 has 208 camps. Keep old tabs playable during the deployment.
export function beforeGarden(f){
 const hero=h=>({...h,glow:h.glow===17?0:h.glow,weapon:h.weapon>=130?0:h.weapon,armor:h.armor===134?9:h.armor,path:h.path>=40?0:h.path})
 const p=f.profile,t=p.tide
 const mods=Object.fromEntries(Object.entries(t.mods).filter(([id,k])=>Number(id)<130&&k<20))
 const sets=p.sets&&Object.fromEntries(Object.entries(p.sets).filter(([,q])=>q.weapon<130&&q.path<40&&q.armor<130))
 const stories=Object.fromEntries(Object.entries(t.stories||{}).filter(([key])=>Number(key)<108))
 return {...f,mobs:f.mobs.slice(0,208),others:f.others.map(hero),
  profile:{...hero(p),sets,bag:p.bag.filter(i=>i<130),tide:{...t,seals:(t.seals||0)%4096,mods,stories,active:t.active>=108?-1:t.active,paused:t.paused?.active>=108?undefined:t.paused}},
  grave:f.grave?.kind>=120||f.grave?.shrine>=42?{...f.grave,kind:3,shrine:0}:f.grave,
  events:f.events.filter(e=>!(e.weapon>=130||e.item>=130||e.path>=40||['device','contractWin','sail'].includes(e.type)&&e.index>=108))}
}

// Protocol 25 has 218 camps. Keep old tabs playable during the deployment.
export function beforeFjord(f){
 const hero=h=>({...h,glow:h.glow===18?0:h.glow,weapon:h.weapon>=136?0:h.weapon,armor:h.armor===140?9:h.armor,path:h.path>=42?0:h.path})
 const p=f.profile,t=p.tide
 const mods=Object.fromEntries(Object.entries(t.mods).filter(([id,k])=>Number(id)<136&&k<21))
 const sets=p.sets&&Object.fromEntries(Object.entries(p.sets).filter(([,q])=>q.weapon<136&&q.path<42&&q.armor<136))
 const stories=Object.fromEntries(Object.entries(t.stories||{}).filter(([key])=>Number(key)<114))
 return {...f,mobs:f.mobs.slice(0,218),others:f.others.map(hero),
  profile:{...hero(p),sets,bag:p.bag.filter(i=>i<136),tide:{...t,seals:(t.seals||0)%262144,mods,stories,active:t.active>=114?-1:t.active,paused:t.paused?.active>=114?undefined:t.paused}},
  grave:f.grave?.kind>=126||f.grave?.shrine>=44?{...f.grave,kind:3,shrine:0}:f.grave,
  events:f.events.filter(e=>!(e.weapon>=136||e.item>=136||e.path>=42||['device','contractWin','sail'].includes(e.type)&&e.index>=114))}
}

// Protocol 26 has 228 camps. Keep old tabs playable during the deployment.
export function beforeVesper(f){
 const hero=h=>({...h,glow:h.glow===19?0:h.glow,weapon:h.weapon>=142?0:h.weapon,armor:h.armor===146?9:h.armor,path:h.path>=44?0:h.path})
 const p=f.profile,t=p.tide
 const mods=Object.fromEntries(Object.entries(t.mods).filter(([id,k])=>Number(id)<142&&k<22))
 const sets=p.sets&&Object.fromEntries(Object.entries(p.sets).filter(([,q])=>q.weapon<142&&q.path<44&&q.armor<142))
 const stories=Object.fromEntries(Object.entries(t.stories||{}).filter(([key])=>Number(key)<120))
 return {...f,mobs:f.mobs.slice(0,228),others:f.others.map(hero),
  profile:{...hero(p),sets,bag:p.bag.filter(i=>i<142),tide:{...t,seals:(t.seals||0)%16777216,mods,stories,active:t.active>=120?-1:t.active,paused:t.paused?.active>=120?undefined:t.paused}},
  grave:f.grave?.kind>=132||f.grave?.shrine>=46?{...f.grave,kind:3,shrine:0}:f.grave,
  events:f.events.filter(e=>!(e.weapon>=142||e.item>=142||e.path>=44||['device','contractWin','sail'].includes(e.type)&&e.index>=120))}
}

// Protocol 27 has 238 camps. Keep old tabs playable during the deployment.
export function beforeMist(f){
 const hero=h=>({...h,glow:h.glow===20?0:h.glow,weapon:h.weapon>=148?0:h.weapon,armor:h.armor===152?9:h.armor,path:h.path>=46?0:h.path})
 const p=f.profile,t=p.tide
 const mods=Object.fromEntries(Object.entries(t.mods).filter(([id,k])=>Number(id)<148&&k<23))
 const sets=p.sets&&Object.fromEntries(Object.entries(p.sets).filter(([,q])=>q.weapon<148&&q.path<46&&q.armor<148))
 const stories=Object.fromEntries(Object.entries(t.stories||{}).filter(([key])=>Number(key)<126))
 return {...f,mobs:f.mobs.slice(0,238),others:f.others.map(hero),
  profile:{...hero(p),sets,bag:p.bag.filter(i=>i<148),tide:{...t,seals:(t.seals||0)%1073741824,mods,stories,active:t.active>=126?-1:t.active,paused:t.paused?.active>=126?undefined:t.paused}},
  grave:f.grave?.kind>=138||f.grave?.shrine>=48?{...f.grave,kind:3,shrine:0}:f.grave,
  events:f.events.filter(e=>!(e.weapon>=148||e.item>=148||e.path>=46||['device','contractWin','sail'].includes(e.type)&&e.index>=126))}
}

// Protocol 28 has 248 camps. Keep old tabs playable during the deployment.
export function beforeSolara(f){
 const hero=h=>({...h,glow:h.glow===21?0:h.glow,weapon:h.weapon>=154?0:h.weapon,armor:h.armor===158?9:h.armor,path:h.path>=48?0:h.path})
 const p=f.profile,t=p.tide
 const mods=Object.fromEntries(Object.entries(t.mods).filter(([id,k])=>Number(id)<154&&k<24))
 const sets=p.sets&&Object.fromEntries(Object.entries(p.sets).filter(([,q])=>q.weapon<154&&q.path<48&&q.armor<154))
 const stories=Object.fromEntries(Object.entries(t.stories||{}).filter(([key])=>Number(key)<132))
 return {...f,mobs:f.mobs.slice(0,248),others:f.others.map(hero),
  profile:{...hero(p),sets,bag:p.bag.filter(i=>i<154),tide:{...t,seals:(t.seals||0)%68719476736,mods,stories,active:t.active>=132?-1:t.active,paused:t.paused?.active>=132?undefined:t.paused}},
  grave:f.grave?.kind>=144||f.grave?.shrine>=50?{...f.grave,kind:3,shrine:0}:f.grave,
  events:f.events.filter(e=>!(e.weapon>=154||e.item>=154||e.path>=48||['device','contractWin','sail'].includes(e.type)&&e.index>=132))}
}

// Protocol 29 has 258 camps. Keep old tabs playable during the deployment.
export function beforeReef(f){
 const hero=h=>({...h,glow:h.glow===22?0:h.glow,weapon:h.weapon>=160?0:h.weapon,armor:h.armor===164?9:h.armor,path:h.path>=50?0:h.path})
 const p=f.profile,t=p.tide
 const mods=Object.fromEntries(Object.entries(t.mods).filter(([id,k])=>Number(id)<160&&k<25))
 const sets=p.sets&&Object.fromEntries(Object.entries(p.sets).filter(([,q])=>q.weapon<160&&q.path<50&&q.armor<160))
 const stories=Object.fromEntries(Object.entries(t.stories||{}).filter(([key])=>Number(key)<138))
 return {...f,mobs:f.mobs.slice(0,258),others:f.others.map(hero),
  profile:{...hero(p),sets,bag:p.bag.filter(i=>i<160),tide:{...t,seals:(t.seals||0)%4398046511104,mods,stories,active:t.active>=138?-1:t.active,paused:t.paused?.active>=138?undefined:t.paused}},
  grave:f.grave?.kind>=150||f.grave?.shrine>=52?{...f.grave,kind:3,shrine:0}:f.grave,
  events:f.events.filter(e=>!(e.weapon>=160||e.item>=160||e.path>=50||['device','contractWin','sail'].includes(e.type)&&e.index>=138))}
}

// Protocol 30 has 268 camps. Keep old tabs playable during the deployment.
export function beforeWyvern(f){
 const hero=h=>({...h,glow:h.glow===23?0:h.glow,weapon:h.weapon>=166?0:h.weapon,armor:h.armor===170?9:h.armor,path:h.path>=52?0:h.path})
 const p=f.profile,t=p.tide
 const mods=Object.fromEntries(Object.entries(t.mods).filter(([id,k])=>Number(id)<166&&k<26))
 const sets=p.sets&&Object.fromEntries(Object.entries(p.sets).filter(([,q])=>q.weapon<166&&q.path<52&&q.armor<166))
 const stories=Object.fromEntries(Object.entries(t.stories||{}).filter(([key])=>Number(key)<144))
 return {...f,mobs:f.mobs.slice(0,268),others:f.others.map(hero),
  profile:{...hero(p),sets,bag:p.bag.filter(i=>i<166),tide:{...t,wings:undefined,mods,stories,active:t.active>=144?-1:t.active,paused:t.paused?.active>=144?undefined:t.paused}},
  grave:f.grave?.kind>=156||f.grave?.shrine>=54?{...f.grave,kind:3,shrine:0}:f.grave,
  events:f.events.filter(e=>!(e.weapon>=166||e.item>=166||e.path>=52||['device','contractWin','sail'].includes(e.type)&&e.index>=144))}
}

// Protocol 31 has 278 camps. Keep old tabs playable during the deployment.
export function beforeRaven(f){
 const hero=h=>({...h,glow:h.glow===24?0:h.glow,weapon:h.weapon>=172?0:h.weapon,armor:h.armor===176?9:h.armor,path:h.path>=54?0:h.path})
 const p=f.profile,t=p.tide
 const mods=Object.fromEntries(Object.entries(t.mods).filter(([id,k])=>Number(id)<172&&k<27))
 const sets=p.sets&&Object.fromEntries(Object.entries(p.sets).filter(([,q])=>q.weapon<172&&q.path<54&&q.armor<172))
 const stories=Object.fromEntries(Object.entries(t.stories||{}).filter(([key])=>Number(key)<150))
 return {...f,mobs:f.mobs.slice(0,278),others:f.others.map(hero),
  profile:{...hero(p),sets,bag:p.bag.filter(i=>i<172),tide:{...t,wings:(t.wings||0)%64,mods,stories,active:t.active>=150?-1:t.active,paused:t.paused?.active>=150?undefined:t.paused}},
  grave:f.grave?.kind>=162||f.grave?.shrine>=56?{...f.grave,kind:3,shrine:0}:f.grave,
  events:f.events.filter(e=>!(e.weapon>=172||e.item>=172||e.path>=54||['device','contractWin','sail'].includes(e.type)&&e.index>=150))}
}

// Protocol 32 has 288 camps. Keep old tabs playable during the deployment.
export function beforeHanami(f){
 const hero=h=>({...h,glow:h.glow===25?0:h.glow,weapon:h.weapon>=178?0:h.weapon,armor:h.armor===182?9:h.armor,path:h.path>=56?0:h.path})
 const p=f.profile,t=p.tide
 const mods=Object.fromEntries(Object.entries(t.mods).filter(([id,k])=>Number(id)<178&&k<28))
 const sets=p.sets&&Object.fromEntries(Object.entries(p.sets).filter(([,q])=>q.weapon<178&&q.path<56&&q.armor<178))
 const stories=Object.fromEntries(Object.entries(t.stories||{}).filter(([key])=>Number(key)<156))
 return {...f,mobs:f.mobs.slice(0,288),others:f.others.map(hero),
  profile:{...hero(p),sets,bag:p.bag.filter(i=>i<178),tide:{...t,wings:(t.wings||0)%4096,mods,stories,active:t.active>=156?-1:t.active,paused:t.paused?.active>=156?undefined:t.paused}},
  grave:f.grave?.kind>=168||f.grave?.shrine>=58?{...f.grave,kind:3,shrine:0}:f.grave,
  events:f.events.filter(e=>!(e.weapon>=178||e.item>=178||e.path>=56||['device','contractWin','sail'].includes(e.type)&&e.index>=156))}
}

// Protocol 33 has 298 camps. Keep old tabs playable during the deployment.
export function beforeAbbey(f){
 const hero=h=>({...h,glow:h.glow===26?0:h.glow,weapon:h.weapon>=184?0:h.weapon,armor:h.armor===188?9:h.armor,path:h.path>=58?0:h.path})
 const p=f.profile,t=p.tide
 const mods=Object.fromEntries(Object.entries(t.mods).filter(([id,k])=>Number(id)<184&&k<29))
 const sets=p.sets&&Object.fromEntries(Object.entries(p.sets).filter(([i,q])=>+i<3&&q.weapon<184&&q.path<58&&q.armor<184))
 const stories=Object.fromEntries(Object.entries(t.stories||{}).filter(([key])=>Number(key)<162))
 return {...f,mobs:f.mobs.slice(0,298),others:f.others.map(hero),
  profile:{...hero(p),sets,bag:p.bag.filter(i=>i<184),tide:{...t,wings:(t.wings||0)%262144,mods,stories,active:t.active>=162?-1:t.active,paused:t.paused?.active>=162?undefined:t.paused}},
  grave:f.grave?.kind>=174||f.grave?.shrine>=60?{...f.grave,kind:3,shrine:0}:f.grave,
  events:f.events.filter(e=>!(e.weapon>=184||e.item>=184||e.path>=58||['device','contractWin','sail'].includes(e.type)&&e.index>=162))}
}

// Protocol 34 has 308 camps. Keep old tabs playable during the deployment.
export function beforeDream(f){
 const hero=h=>({...h,glow:h.glow===27?0:h.glow,weapon:h.weapon>=190?0:h.weapon,armor:h.armor===194?9:h.armor,path:h.path>=60?0:h.path})
 const p=f.profile,t=p.tide
 const mods=Object.fromEntries(Object.entries(t.mods).filter(([id,k])=>Number(id)<190&&k<30))
 const sets=p.sets&&Object.fromEntries(Object.entries(p.sets).filter(([i,q])=>+i<4&&q.weapon<190&&q.path<60&&q.armor<190))
 const stories=Object.fromEntries(Object.entries(t.stories||{}).filter(([key])=>Number(key)<168))
 return {...f,mobs:f.mobs.slice(0,308),others:f.others.map(hero),
  profile:{...hero(p),sets,bag:p.bag.filter(i=>i<190),tide:{...t,wings:(t.wings||0)%16777216,mods,stories,active:t.active>=168?-1:t.active,paused:t.paused?.active>=168?undefined:t.paused}},
  grave:f.grave?.kind>=180||f.grave?.shrine>=62?{...f.grave,kind:3,shrine:0}:f.grave,
  events:f.events.filter(e=>!(e.weapon>=190||e.item>=190||e.path>=60||['device','contractWin','sail'].includes(e.type)&&e.index>=168))}
}

// Protocol 35 has 318 camps. Keep old tabs playable during the deployment.
export function beforeIris(f){
 const hero=h=>({...h,glow:h.glow===28?0:h.glow,weapon:h.weapon>=196?0:h.weapon,armor:h.armor===200?9:h.armor,path:h.path>=62?0:h.path})
 const p=f.profile,t=p.tide
 const mods=Object.fromEntries(Object.entries(t.mods).filter(([id,k])=>Number(id)<196&&k<31))
 const sets=p.sets&&Object.fromEntries(Object.entries(p.sets).filter(([i,q])=>+i<4&&q.weapon<196&&q.path<62&&q.armor<196))
 const stories=Object.fromEntries(Object.entries(t.stories||{}).filter(([key])=>Number(key)<174))
 return {...f,mobs:f.mobs.slice(0,318),others:f.others.map(hero),
  profile:{...hero(p),sets,bag:p.bag.filter(i=>i<196),tide:{...t,wings:(t.wings||0)%1073741824,mods,stories,active:t.active>=174?-1:t.active,paused:t.paused?.active>=174?undefined:t.paused}},
  grave:f.grave?.kind>=186||f.grave?.shrine>=64?{...f.grave,kind:3,shrine:0}:f.grave,
  events:f.events.filter(e=>!(e.weapon>=196||e.item>=196||e.path>=62||['device','contractWin','sail'].includes(e.type)&&e.index>=174))}
}

// Protocol 36 has 328 camps. Keep old tabs playable during the deployment.
export function beforeZephyr(f){
 const hero=h=>({...h,glow:h.glow===29?0:h.glow,weapon:h.weapon>=202?0:h.weapon,armor:h.armor===206?9:h.armor,path:h.path>=64?0:h.path})
 const p=f.profile,t=p.tide
 const mods=Object.fromEntries(Object.entries(t.mods).filter(([id,k])=>Number(id)<202&&k<32))
 const sets=p.sets&&Object.fromEntries(Object.entries(p.sets).filter(([i,q])=>+i<4&&q.weapon<202&&q.path<64&&q.armor<202))
 const stories=Object.fromEntries(Object.entries(t.stories||{}).filter(([key])=>Number(key)<180))
 return {...f,mobs:f.mobs.slice(0,328),others:f.others.map(hero),
  profile:{...hero(p),sets,bag:p.bag.filter(i=>i<202),tide:{...t,wings:(t.wings||0)%68719476736,mods,stories,active:t.active>=180?-1:t.active,paused:t.paused?.active>=180?undefined:t.paused}},
  grave:f.grave?.kind>=192||f.grave?.shrine>=66?{...f.grave,kind:3,shrine:0}:f.grave,
  events:f.events.filter(e=>!(e.weapon>=202||e.item>=202||e.path>=64||['device','contractWin','sail'].includes(e.type)&&e.index>=180))}
}
