import {cap,level,moonSite,onMoon,trials,runes,threat} from './shared/rules.mjs'

const {x,z}=moonSite
const eligible=(p,now)=>p.hp>0&&!p.duel&&now-p.seen<4500&&onMoon(p.x,p.z)
const actor=(id,kind,z,hp)=>({id,kind,x,z,hp,max:hp,ax:x,az:z,focus:'',wind:0,inner:0,radius:0,until:0})
const empty=()=>({mode:0,ends:0,ready:0,phase:0,actors:[],damage:{},next:0,turn:0})
export const attackable=(m)=>m.hp>0&&!m.shield
export const enemiesFor=(w,p)=>onMoon(p.x,p.z)?w.moon.actors:w.mobs
export function moonFrame(w,p){
 const {mode,ends,ready,phase,actors}=w.moon
 const report=reportFor(w,p)
 return {mode,ends,ready,phase,actors:p.x>47?actors:[],report}
}
function reportFor(w,p){
 const r=w.moon.report
 if(!r||w.clock>=w.moon.ready||!r.rows.some(q=>q.id===p.id))return
 return r
}
function finish(w,won,emit,reward){
 const r=w.moon,mode=trials[r.mode]
 const time=mode.limit*1000-(r.ends-w.clock)
 const rows=Object.entries(r.damage).map(([id,line])=>({id,...line})).sort((a,b)=>b.points-a.points)
 if(won){
   for(const q of Object.values(w.players)){
     if(!eligible(q,w.clock)||!r.damage[q.id])continue
     const p=q.profile
     q.battle=0
     const key=r.mode?'eclipseBest':'moonBest'
     p.stats[key]=Math.min(p.stats[key]||Infinity,time)
     p.stats.moon++;if(r.mode)p.stats.eclipse++
     p.moonDust+=mode.shards
     reward(w,q,mode.xp,mode.coins,2,1)
     emit(w,'moonWin',q.id,q.id,{points:mode.shards})
   }
 }else emit(w,'moonLost','m21','')
 w.moon={...empty(),mode:r.mode,ready:w.clock+(won?24000:8000),report:won?{time,rows}:null}
}
export function moonHit(w,a,b,damage,emit,reward){
 const r=w.moon
 if(!eligible(a,w.clock)||!r.phase||!r.actors.includes(b)||!attackable(b))return
 // Stop even a finishing move at half health. The seals must be broken first.
 const floor=b.kind===7&&r.phase===1?b.max/2:0
 const points=Math.min(b.hp-floor,Math.round(damage))
 b.hp-=points
 const line=r.damage[a.id]??={n:a.n,points:0}
 line.points+=points
 emit(w,'hit',a.id,b.id,{points})
 if(b.kind===7){
   if(!b.hp){finish(w,true,emit,reward);return}
   if(b.hp!==floor)return
   b.shield=true;b.wind=0;r.phase=2;r.next=w.clock+1350
   for(const seal of r.actors.slice(1))seal.hp=seal.max
   emit(w,'seals',b.id,'')
 }else if(!b.hp){
   emit(w,'shatter',a.id,b.id)
   if(r.actors.slice(1).some(q=>q.hp))return
   r.phase=3
   const boss=r.actors[0]
   boss.shield=false;boss.wind=0;boss.fury=true
   r.next=w.clock+1750
   emit(w,'moonFury',boss.id,'')
 }
}
export function moonCommand(w,a,t,i,emit){
 const p=a.profile,r=w.moon,now=w.clock
 if(a.duel)return 'Сначала завершите дуэль'
 if(t==='rune'||t==='attune'){
   if(!Number.isInteger(i)||!runes[i])return 'Неизвестная руна'
   if(now-a.battle<5300)return 'Руны можно менять вне боя'
   const rank=p.runes[i]
   if(t==='rune'){
     if(rank>=3||p.moonDust<rank+1)return 'Улучшение недоступно'
     p.moonDust-=rank+1;p.runes[i]++
   }else if(!rank)return 'Сначала откройте руну'
   p.rune=i;a.hp=Math.min(cap(p),a.hp)
   return 'Активна руна «'+runes[i].name+'»'
 }
 if(!r.phase&&r.ready>now)return 'Разлом восстанавливается'
 if(!onMoon(a.x,a.z)&&now-a.battle<5300)return 'Перенос доступен вне боя'
 if(!r.phase){
   if(!Number.isInteger(i)||!trials[i])return 'Выберите сложность'
   const m=trials[i]
   if(level(p.xp)<m.lv)return 'Для запуска нужен уровень '+m.lv
   Object.assign(r,empty(),{report:null,mode:i,ends:now+m.limit*1000,next:now+3200,phase:1,
     actors:[actor('m21',7,z,m.hp),actor('m22',8,z-5.6,m.seal),actor('m23',8,z+5.6,m.seal)]})
   for(const seal of r.actors.slice(1))seal.hp=0
 }
 if(!onMoon(a.x,a.z)){
   const count=Object.values(w.players).filter(q=>eligible(q,now)).length
   a.x=x-8;a.z=z+[0,1.8,-1.8,3.6,-3.6][count%5];a.j=a.v=0;a.a=Math.PI/2;a.revive=now
 }
 emit(w,'arrive',a.id,a.id)
}
export function advanceMoon(w,hit,emit){
 const r=w.moon??=empty(),now=w.clock
 if(!r.phase)return
 if(now>=r.ends){finish(w,false,emit);return}
 const m=trials[r.mode],b=r.actors[0]
 const participants=Object.values(w.players).filter(p=>eligible(p,now))
 if(b.wind){
   if(now<b.wind)return
   emit(w,'slam',b.id,b.focus,{x:b.ax,z:b.az,radius:b.radius,inner:b.inner})
   for(const q of participants)if(threat(b,q.x,q.z))hit(w,b,q,m.hit,true)
   b.wind=0;r.next=now+m.delay*(r.phase===3?.64:1)
 }else if(participants.length&&now>=r.next){
   const q=participants[r.turn%participants.length]
   // Alternate targeted meteors, a safe centre, and a point-blank blast.
   const pattern=r.phase===2?0:r.turn%3
   r.turn++;b.focus=q.id;b.ax=pattern?x:q.x;b.az=pattern?z:q.z
   b.radius=[2.95,11.55,4.8][pattern];b.inner=pattern===1?3.8:0
   b.wind=now+([1620,2570,1830][pattern]-(r.mode?220:0))
 }
}
