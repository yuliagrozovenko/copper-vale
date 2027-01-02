import {zephyrAttack,zephyrStrike,lightBeacons} from './zephyr.mjs'
import {irisAttack,irisStrike,duet} from './iris.mjs'
import {stagAttack,dreamStrike,starlightPool} from './dream.mjs'
import {abbeyAttack,abbeyStrike,antiphon,sing} from './abbey.mjs'
import {templeAttack,catchMoon,blossom,recall} from './hanami.mjs'
import {ravenAttack,claimSeals,rally,featherStrike,standardStrike} from './raven.mjs'
import {wyvernAttack,catchSparks,volley,wyvernStrike} from './wyvern.mjs'
import {reefAttack,resolveChorus,pearlPulse} from './reef.mjs'
import {solarAttack,alignSun,orbit} from './solara.mjs'
import {mistAttack,deliverLight} from './mist.mjs'
import {vesperAttack,resolveBoard,intercept} from './vesper.mjs'
import {fjordAttack,hymn} from './fjord.mjs'
import {polarStorm} from './shared/rules.mjs'
import {gardenAttack,crossGarden} from './garden.mjs'
import {furnaceAttack,breakCore,stoke,resolveSteel} from './crucible.mjs'
import {forgeSet} from './shared/rules.mjs'
import {palaceAttack,quiet,unseal,ringBell} from './lotus.mjs'
import {calmWindow} from './shared/rules.mjs'
import {forestAttack,leap,evade,lowestAlly,onFlight} from './amber.mjs'
import {perfectRange} from './shared/rules.mjs'
import {skyAttack,landSquall,shield,lightning} from './sky.mjs'
import {cathedralAttack,endVerse,accord} from './crimson.mjs'
import {portAttack,flash} from './stormport.mjs'
import {merit} from './shared/tide.mjs'
import {eclipse,breakEclipse} from './selene.mjs'
import {windUp,kindle,rekindle,sparks} from './phoenix.mjs'
import {cityAction} from './aurora.mjs'
import {tideAction} from './tide.mjs'
import {milestones,mod,perfectWindow,extraSet,strikesNeeded,complete,foxColor,hasFox,resolveHit,tideHit} from './shared/tide.mjs'
import {moonKind,campId} from './shared/dawn.mjs'
import {gatherLight,dawnAction} from './dawn.mjs'
import {restore,dawnShield,spring,stars,fieldAttack,fall,respawn} from './frontier.mjs'
import {advanceMoon,moonFrame,moonCommand,enemiesFor,attackable,moonHit} from './moon.mjs'
import {blessing,threat} from './shared/rules.mjs'
import {earn,interact} from './social.mjs'
import {lanternMask,bridgeLight,allLights,bridgePrize,lightCount} from './shared/lanterns.mjs'
import {arenaBoss,aggroRange,gleam,allied,classes,npcs,isBoss,upgrade,supply,items,moves,skills,foes,camps,gems,tasks,cap,power,level,recruit,progress,clockRecipes,cogCost,forgeLevels,forgeCost} from './shared/rules.mjs'
const {min,max,hypot,cos,sin,atan2,round}=Math
const close=(p,q)=>hypot(p.x-q.x,p.z-q.z)
const alive=(q)=>q.hp>0
const spawn=(k)=>({id:campId(k),kind:camps[k][0],x:camps[k][1],z:camps[k][2],hp:foes[camps[k][0]].hp,until:0,hits:{},focus:'',next:0,wind:0,radius:0,ax:0,az:0})
// Reuse immutable public snapshots only for never-activated camps. No hit
// history or private timers are shared with clients, even on legacy wires.
const idleFrames=camps.map((_,i)=>{
 const {hits,heal,next,...m}=spawn(i)
 return Object.freeze(m)
})
function publicMob(m,i,id){
 const base=idleFrames[i]
 if(m.kind>=12&&base&&m.id===base.id&&m.kind===base.kind&&m.hp===base.hp&&m.x===base.x&&m.z===base.z&&
   !m.focus&&!m.next&&!m.wind&&!m.until&&!m.radius&&!m.ax&&!m.az&&!m.heal&&!m.fury&&!m.frozen&&!m.cycle&&
   !m.inner&&!m.marks&&!m.open&&!m.facets&&!m.echo)return base
 const {hits,heal,next,...row}=m
 if(row.wind&&row.kind<4)row.threatens=id in hits
 return row
}
export const createRealm=()=>({players:{},chat:[],mobs:camps.map((_,i)=>spawn(i)),events:[],ordinal:0,clock:0})
// Only untouched camps may use the short form in D1. Preserve exact
// positions, timers, damage credit and any unfamiliar fields after upgrades.
const pristineKeys=new Set([...Object.keys(spawn(0)),'inner'])
function savedCamp(m,i){
 const base=idleFrames[i]
 if(!base||m.id!==base.id||m.kind!==base.kind||m.hp!==base.hp||m.focus||m.next||m.until||m.wind||m.radius||m.ax||m.az||m.inner)return m
 for(const player in m.hits)return m
 for(const k in m)if(!pristineKeys.has(k))return m
 return m.x===base.x&&m.z===base.z?null:[m.x,m.z]
}
export function saveRealm(world){
 // Build the sparse representation directly. Preserve the dense format
 // for older rooms and for instances with many active encounters.
 const length=world.mobs.length
 let mobs=length>=258?{length}:Array(length).fill(null),populated=0
 for(let i=0;i<length;i++){
   const row=savedCamp(world.mobs[i],i)
   if(row!==null){mobs[i]=row;populated++}
 }
 if(length>=258&&populated*2>=length)mobs=Array.from(mobs,q=>q??null)
 return JSON.stringify({...world,mobs})
}
export function readRealm(text){
 const w=JSON.parse(text)
 // A newer worker can add camps during a rolling release.
 if(w.mobs.length>camps.length)return w
 const source=w.mobs
 if(!Array.isArray(source))w.mobs=new Array(source.length)
 for(let i=0;i<source.length;i++){
   const row=source[i]
   if(row==null||Array.isArray(row)){
     const m=spawn(i)
     if(row){m.x=row[0];m.z=row[1]}
     w.mobs[i]=m
   }else w.mobs[i]=row
 }
 return w
}
const pose=q=>({x:q.x,z:q.z,a:q.a,j:q.j,v:q.v,c:q.c,n:q.n})
function enter(id,p,profile,now){
 return {id,...pose(p),profile:upgrade(profile),mana:100,charged:now,hp:cap(profile),seen:now,cd:{attack:0,special:0,heal:0},battle:0,regen:now,dead:0,duel:'',invite:'',expires:0,limit:0,nonce:'',recent:[],challenge:0,slack:1.65}
}
function emit(world,type,source,target,details={}){
 world.events.push({num:++world.ordinal,t:world.clock,type,source,target,...details})
}
function endDuel(w,a,b,winner=''){
 if(!a?.duel)return
 for(const player of [a,b])if(player){
  player.duel='';player.hp=cap(player.profile);player.battle=0;player.limit=0
  if(player.id===winner)player.profile.stats.wins++
 }
 emit(w,'end',a.id,b?.id||'',{winner})
}
function reward(w,a,exp,coins,ore=0,potions=0){
 const p=a.profile,l=level(p.xp)
 p.xp+=exp;p.coins+=coins;p.ore+=ore;p.potions+=potions
 if(level(p.xp)>l)a.hp=cap(p)
 emit(w,'loot',a.id,a.id,{xp:exp,coins,ore,potions,up:level(p.xp)>l?level(p.xp):0})
}
function clearFocus(w,q){
 delete q.volt;delete q.rotor;delete q.plasma;delete q.stance;delete q.tempo;delete q.trail;delete q.mirror;delete q.dream;delete q.voice;delete q.pendulum;delete q.hymn;delete q.blossom;delete q.recall;delete q.moonray;delete q.blackMark;delete q.banner;delete q.sprintStart;delete q.flare;delete q.volley;delete q.tether;delete q.pearl;delete q.foam;delete q.vow;delete q.lightSeed;delete q.oath;delete q.firstStep;delete q.rage;delete q.firstEye;delete q.thread
 delete q.forgeFire
 delete q.ink
 delete q.leapAt
 delete q.aegisEnd
 delete q.line
 for(const m of w.mobs)if(m.focus===q.id){m.focus='';m.wind=0}
}
function hit(w,a,b,damage,slam=false,deadline=a.wind){
 if(!alive(b))return
 const now=w.clock
 if(b.profile&&b.shelter>now&&!b.duel)return
 if(moonKind(b.kind))return moonHit(w,a,b,damage,emit,reward)
 if(b.profile&&a.id===b.parry&&b.parryUntil>=now&&slam){
   b.parry='';b.mana=min(100,b.mana+15);b.battle=now
   if(b.profile.path===10){b.counter=now+4000;b.cd.cast=now}
   // Decide the bonus at block time, independently of when the next tick lands.
   const perfect=!!deadline&&b.perfectAt===deadline
   if(perfect&&polarStorm(a)&&!(a.open>now)){
     a.open=a.next=now+5000
     emit(w,'reflectStorm',b.id,a.id)
   }
   if(perfect&&!a.profile&&!b.duel&&forgeSet(b.profile)){
     restore(w,b,.1,emit);emit(w,'steel',b.id,b.id)
   }
   if(perfect&&mod(b.profile)===13&&b.cd.cast>now)b.cd.cast=max(now,b.cd.cast-4000)
   if(perfect){b.chain=strikesNeeded(b.profile);b.chainEnd=now+5500;b.cd.special=now}
   b.perfectAt=0
   emit(w,'parry',b.id,a.id,{perfect})
   return true
 }
 if(b.profile?.path===61&&b.mirror?.until>now&&!b.mirror.armed&&!a.profile&&!b.duel&&!(b.hostile>now)){
   b.mirror={armed:true,until:now+7000}
   damage*=.2
   emit(w,'catchDream',b.id,a.id)
 }
 if(b.vow>now&&b.profile?.path===48&&!a.profile&&!b.duel&&!(b.hostile>now)){
   delete b.vow;b.chain=strikesNeeded(b.profile);b.chainEnd=now+5500;b.cd.special=now
   emit(w,'vow',b.id,a.id)
   return true
 }
 if(slam&&b.profile&&!b.duel&&!a.profile&&!(b.hostile>now)&&intercept(w,b,emit))return true
 if(slam&&b.profile&&b.aegisEnd>now&&!b.duel&&!a.profile){
   damage*=.4;b.aegisEnd=0;b.mana=min(100,b.mana+12)
   emit(w,'windbreak',b.id,a.id)
 }
 if(slam&&b.profile?.path===20&&b.bulwark>now&&b.blocks>0){
   damage*=.4;b.blocks--;b.mana=min(100,b.mana+10)
   emit(w,'absorb',b.id,a.id,{points:b.blocks})
 }
 if(a.profile&&!b.profile&&b.markEnd>now&&b.marks>0){
   damage*=1.4;b.marks--
   emit(w,'marked',a.id,b.id,{points:b.marks})
 }
 if(a.profile&&!b.profile&&b.moonEnd>now&&b.petals>0){
   b.petals--;restore(w,a,.06,emit)
   emit(w,'petal',a.id,b.id,{points:b.petals})
 }
 if(b.open>now&&a.profile)damage*=1.35
 if(slam&&a.bound>now)damage*=.65
 if(b.profile)damage=max(1,(damage-items[b.profile.armor].def)*(b.guard>now?.35:1))
 if(b.kind===20&&close(a,b)>4)damage*=.55
 if((b.kind===14||b.kind===26||b.kind===38||b.kind===44||b.kind===50||b.kind===56||b.kind===62)&&!b.wind)damage*=.55
 const points=min(b.hp,round(damage))
 b.hp-=points
 emit(w,'hit',a.id,b.id,{points})
 if(b.profile){
   b.battle=now
   if(alive(b))return
   if(b.duel){endDuel(w,b,a,a.id);return}
   clearFocus(w,b);fall(w,a,b,emit)
   return
 }
 // A fox never heals a duellist or a player in open PvP.
 if(!a.duel&&!(a.hostile>now)&&!(a.foxHeal>now)&&a.hp*2<cap(a.profile)&&foxColor(a.profile)){
   const points=Math.ceil(cap(a.profile)*.1)
   a.hp+=points;a.foxHeal=now+14000
   emit(w,'heal',a.id,a.id,{points,fox:true})
 }
 const kind=foes[b.kind]
 b.hits[a.id]=now
 if(!b.focus){b.focus=a.id;b.next=now+420}
 if((b.kind===3||b.kind===11||arenaBoss(b.kind))&&b.hp>0&&b.hp*2<=kind.hp&&!b.fury){
  b.fury=true
  emit(w,'fury',b.id,a.id)
  if(b.kind===77)kindle(w,b,emit)
 }
 if(alive(b))return
 b.until=now+(isBoss(b.kind)?34000:b.kind===4?18000:14500);b.focus='';b.wind=0
 emit(w,'fall',a.id,b.id)
 const contributors=new Set()
 for(const [id,at] of Object.entries(b.hits)){
   const q=w.players[id]
   if(q&&alive(q)&&!q.duel&&at>=now-14500&&close(q,b)<=18){
     contributors.add(id)
     if(q.group)for(const ally of Object.values(w.players))if(ally.group===q.group)contributors.add(ally.id)
   }
 }
 for(const id of contributors){
   const q=w.players[id]
   if(!q||!alive(q)||q.duel||close(q,b)>18)continue
   earn(w,q,b.kind,emit)
   const info=q.profile
   if(b.kind>=54&&b.kind<60){
     const cogs=b.kind===59?5:b.kind===56?3:1
     info.cogs+=cogs
     emit(w,'cogs',q.id,b.id,{points:cogs})
   }
   const key='f'+b.kind
   info.stats[key]=(info.stats[key]||0)+1;info.stats.kills++
   if(info.quest===tasks.length-1)info.stats.hunt++
   reward(w,q,kind.xp,kind.coins,b.kind===3?4:1,(info.stats.kills%3===0||b.kind===3)?1:0)
 }
 b.hits={}
}
// Only a summon owned by a living, nearby PvE combatant can strike.
// Resolve at most one pulse per tick. A stall cannot combine late hits.
function spiritTick(w,a){
 const pulse=a.spirit
 if(!pulse)return
 const b=enemiesFor(w,a).find(m=>m.id===pulse.id)
 if(!a.hp||a.duel||a.hostile>w.clock||a.profile.path!==17||!b||!attackable(b)||
    close(a,b)>18||w.clock>pulse.end||w.clock-a.seen>3500){
   delete a.spirit
   return
 }
 if(w.clock<pulse.next)return
 pulse.next=w.clock+960
 emit(w,'spirit',a.id,b.id)
 hit(w,a,b,pulse.power)
 if(!--pulse.left||!attackable(b))delete a.spirit
}
// A party can stand in the light together. Overlapping pools cannot
// stack healing; slow packets never replay multiple pulses at once.
function starlight(w,a,players){
 const field=a.light,now=w.clock
 if(!a.hp||a.duel||a.hostile>now||a.profile.path!==23||now>field.end+650||now-a.seen>3500){
   delete a.light;return
 }
 if(now<field.next)return
 for(const q of players){
   if(!q.hp||q.duel||q.hostile>now||q.lightCD>now||q!==a&&!allied(q,a)||close(q,field)>5)continue
   restore(w,q,.08,emit)
   const gain=min(6,100-q.mana)
   q.lightCD=now+1700;q.mana+=gain
   emit(w,'pulse',a.id,q.id,{points:round(gain)})
 }
 field.next+=2000
 if(field.next>field.end)delete a.light
}
function fracture(w,a,m,amount=1){
 if(m.kind===119)return
 if(!(m.facets>0&&m.wind>w.clock))return
 m.facets=max(0,m.facets-amount)
 if(m.facets)return
 m.wind=m.inner=0;m.open=w.clock+2800;m.next=m.open
 emit(w,'fracture',a.id,m.id)
}
function advance(w,now){
 const dt=min(.5,max(0,(now-w.clock)/1000))
 w.clock=now
 if(w.reports)w.reports=w.reports.filter(item=>now-item.at<86400000)
 w.chat=(w.chat||[]).filter(line=>now-line.at<180000)
 for(let i=w.mobs.length;i<camps.length;i++)w.mobs.push(spawn(i))
 w.events=w.events.filter(e=>now-e.t<4700).slice(-38)
 for(const p of Object.values(w.players)){
   const rival=w.players[p.duel]
   if(p.duel&&(!rival||now-p.seen>12000||now-rival.seen>12000||p.limit<now))endDuel(w,p,rival)
   if(now-p.seen>12000){delete w.players[p.id];continue}
   upgrade(p.profile)
   if(p.askUntil<now||!w.players[p.ask])p.ask=''
   if(p.group&&(!w.players[p.leader]||w.players[p.leader].group!==p.group))p.group=p.leader=''
   if(p.sale&&!supply(p.profile,p.sale.i))p.sale=null
   p.mana=min(100,(p.mana??100)+max(0,now-(p.charged??now))*(5.5+blessing(p.profile,2))/1000);p.charged=now
   if(p.expires<now||!w.players[p.invite])p.invite=''
   if(p.burn>now&&!p.duel&&alive(p)&&!(p.burnTick>now)){
     p.burnTick=now+1050;hit(w,w.mobs[p.burnCamp]??w.mobs.find(o=>o.kind===6),p,11)
   }
   if(p.dead&&now>=p.dead)respawn(w,p,0,emit)
   if(alive(p)&&!p.duel&&now-p.battle>=5500&&now-p.regen>950){
     p.hp=min(cap(p.profile),p.hp+9);p.regen=now
   }
 }
 advanceMoon(w,hit,emit)
 const players=Object.values(w.players)
 for(const p of players){
   if(p.hymn)antiphon(w,p,players,restore,emit)
   if(p.recall)recall(w,p,enemiesFor(w,p),attackable,hit,emit)
   if(p.volley)volley(w,p,enemiesFor(w,p),attackable,hit,emit)
   if(p.pearl)pearlPulse(w,p,players,restore,emit)
   if(p.spirit)spiritTick(w,p)
   if(p.light)starlight(w,p,players)
 }
 // Reject distant camps once for the room, using the same open
 // 36 m margin as the exact per-player interest check below.
 let x0=Infinity,z0=Infinity,x1=-Infinity,z1=-Infinity
 for(const q of players){
   x0=min(x0,q.x-36);x1=max(x1,q.x+36)
   z0=min(z0,q.z-36);z1=max(z1,q.z+36)
 }
 for(let index=0;index<w.mobs.length;index++){
   const m=w.mobs[index]
   if(!alive(m)){
     if(now>=m.until)w.mobs[index]=spawn(index)
     continue
   }
   const camp=camps[index],ox=camp[1],oz=camp[2],kind=foes[m.kind]
   if(m.frozen>now)continue
   // Idle camps outside every client's 34 m interest radius do not need
   // wandering or aggro updates. Keep healing, pursuing and respawning mobs live.
   if(m.kind>=12&&!m.focus&&!m.wind&&m.hp===kind.hp&&Math.abs(m.x-ox)<.55&&Math.abs(m.z-oz)<.55){
     if(ox<=x0||ox>=x1||oz<=z0||oz>=z1)continue
     let near=false
     for(const q of players){
       if(Math.abs(q.x-ox)<36&&Math.abs(q.z-oz)<36){near=true;break}
     }
     if(!near)continue
   }
   if(!m.focus&&m.kind>=4){
     let first,best=aggroRange(m.kind)
     for(const q of players){
       if(!alive(q)||q.duel||q.shelter>now||now-q.seen>=3200||Math.abs(q.x-m.x)>=best||Math.abs(q.z-m.z)>=best)continue
       const distance=close(q,m)
       if(distance<best&&hypot(q.x-ox,q.z-oz)<10){first=q;best=distance}
     }
     if(first){m.focus=first.id;m.next=now+450}
   }
   const q=w.players[m.focus]
   if(!q||!alive(q)||q.duel||q.shelter>now||now-q.seen>3500||hypot(q.x-ox,q.z-oz)>(m.kind>=24?18:m.kind>=12?11:15.8)){
     if(m.chime)delete m.chime
     m.focus='';m.wind=m.inner=0;if(m.facets)m.facets=0;if(m.echo)m.echo=false
     const phase=now*.001+index*2
     const k=min(1,dt*1.65),r=isBoss(m.kind)&&m.kind!==6?0:.45
     m.x+=(ox+sin(phase)*r-m.x)*k;m.z+=(oz+cos(.7*phase)*r-m.z)*k
     if(m.hp<kind.hp&&now-(m.heal||0)>2000){m.hp=min(kind.hp,m.hp+5);m.heal=now;if(m.hp===kind.hp)m.fury=false}
     continue
   }
   const distance=close(m,q)
   if(m.wind){
     if(m.kind===143&&deliverLight(w,m,players,emit))continue
     if(now<m.wind)continue
     m.next=now+kind.delay
     if(m.kind===197)lightBeacons(w,m,players,restore,emit)
     if(m.kind===185)starlightPool(w,m,players,emit)
     if(m.kind===179)sing(w,m,players,emit)
     if(m.kind===173)catchMoon(w,m,players,emit)
     if(m.kind===167)claimSeals(w,m,players,emit)
     if(m.kind===161)catchSparks(w,m,players,emit)
     if(m.kind===155)resolveChorus(w,m,players,emit)
     if(m.kind===149)alignSun(w,m,players,emit)
     if(m.kind===137)resolveBoard(w,m,players,emit)
     if(m.kind===125)crossGarden(w,m,players,emit)
     if(m.kind===101)landSquall(w,m,players,emit)
     if(m.kind===95)endVerse(w,m,players,emit)
     if(m.kind===77&&m.facets)rekindle(w,m,emit)
     if(m.kind===80||m.kind===83)breakEclipse(w,m,players,emit)
     emit(w,'slam',m.id,q.id,{x:m.ax,z:m.az,radius:m.radius})
     // A lethal first hit can clear focus and the wind-up. Keep this impact
     // immutable so the rest of the party is tested against the same ring.
     const impact={kind:m.kind,ax:m.ax,az:m.az,radius:m.radius,inner:m.inner,wind:m.wind}
     for(let target of players){
       if(!alive(target)||target.duel||target.shelter>now||(m.kind<4&&!(target.id in m.hits)))continue
       if(threat(impact,target.x,target.z)){
         if(quiet(w,m,impact,target,emit)||evade(w,m,impact,target,emit)||hit(w,m,target,kind.hit,true,impact.wind))continue
         if(!alive(target))continue
         if(m.kind===9||m.kind===20||m.kind===27||m.kind===32||m.kind===33||m.kind===37||m.kind===42||m.kind===45||m.kind===48||m.kind===51||m.kind===54||m.kind===57||m.kind===60||m.kind===66||m.kind===68||m.kind===72||m.kind===74||m.kind===78||m.kind===80||m.kind===84||m.kind===86||m.kind===90||m.kind===92||m.kind===96||m.kind===98||m.kind===104||m.kind===105||m.kind===109||m.kind===110||m.kind===116||m.kind===114||m.kind===120||m.kind===122||m.kind===126||m.kind===128||m.kind===132||m.kind===134||m.kind===138||m.kind===140||m.kind===144||m.kind===146||m.kind===150||m.kind===152||m.kind===156||m.kind===158||m.kind===162||m.kind===164||m.kind===168||m.kind===170||m.kind===174||m.kind===176||m.kind===180||m.kind===182||m.kind===186||m.kind===188||m.kind===192||m.kind===194)target.slow=now+1650
         if(m.kind===10||m.kind===13||m.kind===19||m.kind===25||m.kind===29||m.kind===31||m.kind===39||m.kind===43||m.kind===49||m.kind===55||m.kind===61||m.kind===67||m.kind===73||m.kind===79||m.kind===85||m.kind===91||m.kind===97||m.kind===103||m.kind===108||m.kind===115||m.kind===121||m.kind===127||m.kind===133||m.kind===139||m.kind===145||m.kind===151||m.kind===159||m.kind===165||m.kind===169||m.kind===175||m.kind===181||m.kind===187||m.kind===193)target.mana=max(0,target.mana-18)
         if(m.kind===5)target.slow=now+2500
         if(m.kind===6||m.kind===15||m.kind===21||m.kind===63||m.kind===69||m.kind===75||m.kind===81||m.kind===87||m.kind===93||m.kind===99||m.kind===102||m.kind===111||m.kind===117||m.kind===123||m.kind===129||m.kind===135||m.kind===141||m.kind===147||m.kind===153||m.kind===157||m.kind===163||m.kind===171||m.kind===177||m.kind===183||m.kind===189||m.kind===195){target.burn=now+3450;target.burnCamp=index}
       }
     }
     m.wind=0;m.inner=0;if(m.facets)m.facets=0
     // The tower has no delay between the outer ring and the inward swing.
     if(m.kind===59&&m.cycle===1)m.next=now
     // A second strike has its own telegraph. It locks onto the target
     // after the first impact, so stepping out once is not always enough.
     if(m.focus&&(m.kind===34||m.kind===40||m.kind===46||m.kind===52||m.kind===58||m.kind===64||m.kind===70||m.kind===76||m.kind===82||m.kind===88||m.kind===94||m.kind===100||m.kind===106||m.kind===112||m.kind===118||m.kind===124||m.kind===130||m.kind===136||m.kind===142||m.kind===148||m.kind===154||m.kind===160||m.kind===166||m.kind===172||m.kind===178||m.kind===184||m.kind===190||m.kind===196||(m.kind===53||m.kind===59||m.kind===65||m.kind===71||m.kind===77)&&m.cycle===0||(m.kind===35||m.kind===47)&&m.cycle===2)&&!m.echo){
       m.echo=true;m.wind=now+(m.fury?990:1180)
       m.ax=q.x;m.az=q.z;m.radius=2.76
     }else if(m.echo)m.echo=false
     if(m.focus&&m.kind===3&&m.fury&&m.radius<4){
       // A second, larger shockwave centered on the boss, with its own dodge window.
       m.wind=now+1550;m.ax=m.x;m.az=m.z;m.radius=5.1
     }
   }else if(distance>kind.range){
     const f=min(.7,dt*(m.kind===4?3.9:m.kind===3?2.45:2.14)/distance)
     const nx=m.x+(q.x-m.x)*f,nz=m.z+(q.z-m.z)*f
     if(m.kind>=192){m.x=min(366,max(326,nx));m.z=min(41,max(10,nz))}
     else if(m.kind>=186){m.x=min(-278,max(-318,nx));m.z=min(41,max(10,nz))}
     else if(m.kind>=180){m.x=min(318,max(278,nx));m.z=min(41,max(10,nz))}
     else if(m.kind>=174){m.x=min(-230,max(-270,nx));m.z=min(41,max(10,nz))}
     else if(m.kind>=168){m.x=min(270,max(230,nx));m.z=min(41,max(10,nz))}
     else if(m.kind>=162){m.x=min(-182,max(-222,nx));m.z=min(41,max(10,nz))}
     else if(m.kind>=156){m.x=min(222,max(182,nx));m.z=min(41,max(10,nz))}
     else if(m.kind>=150){m.x=min(-134,max(-174,nx));m.z=min(41,max(10,nz))}
     else if(m.kind>=144){m.x=min(174,max(134,nx));m.z=min(41,max(10,nz))}
     else if(m.kind>=138){m.x=min(-86,max(-126,nx));m.z=min(41,max(10,nz))}
     else if(m.kind>=132){m.x=min(126,max(102,nx));m.z=min(41,max(10,nz))}
     else if(m.kind>=126){m.x=min(12,max(-26,nx));m.z=min(125,max(90,nz))}
     else if(m.kind>=120){m.x=min(61,max(23,nx));m.z=min(125,max(90,nz))}
     else if(m.kind>=114){m.x=min(-37,max(-75,nx));m.z=min(125,max(90,nz))}
     else if(m.kind>=108){m.x=min(-85,max(-125,nx));m.z=min(125,max(90,nz))}
     else if(m.kind>=102){m.x=min(125,max(85,nx));m.z=min(125,max(90,nz))}
     else if(m.kind>=96){m.x=min(-85,max(-125,nx));m.z=min(-84,max(-124,nz))}
     else if(m.kind>=90){m.x=min(125,max(85,nx));m.z=min(-84,max(-124,nz))}
     else if(m.kind>=84){m.x=min(-88,max(-126,nx));m.z=min(-31,max(-71,nz))}
     else if(m.kind>=78){m.x=min(18,max(-18,nx));m.z=min(-84,max(-124,nz))}
     else if(m.kind>=72){m.x=min(70,max(22,nx));m.z=min(-80,max(-124,nz))}
     else if(m.kind>=66){m.x=min(-24,max(-72,nx));m.z=min(-80,max(-124,nz))}
     else if(m.kind>=60){m.x=min(-76,max(-124,nx));m.z=min(84,max(50,nz))}
     else if(m.kind>=54){m.x=min(120,max(76,nx));m.z=min(82,max(50,nz))}
     else if(m.kind>=48){m.x=min(-34,max(-78,nx));m.z=min(-36,max(-68,nz))}
     else if(m.kind>=42){m.x=min(78,max(34,nx));m.z=min(-36,max(-68,nz))}
     else if(m.kind>=36){m.x=min(-19,max(-63,nx));m.z=min(82,max(50,nz))}
     else if(m.kind>=30){m.x=min(64,max(20,nx));m.z=min(82,max(50,nz))}
     else if(m.kind>=24){m.x=min(22,max(-22,nx));m.z=min(-40,max(-70,nz))}
     else if(m.kind>=18){m.x=min(96,max(55,nx));m.z=min(41,max(11,nz))}
     else if(m.kind>=12){m.x=min(-29,max(-79,nx));m.z=min(40,max(10,nz))}
     else if(m.kind>=9){m.x=min(52,max(31,nx));m.z=max(12,nz)}
     else if(nz>-6&&nz<12&&Math.abs(nx)>1.65){
       m.x+=(0-m.x)*min(1,dt*1.7)
     }else{m.x=nx;m.z=nz}
   }else if(now>=m.next){
     if(m.kind>=192){zephyrAttack(m,q,now);continue}
     if(m.kind>=186){irisAttack(m,q,now);continue}
     if(m.kind>=180){stagAttack(m,q,now);continue}
     if(m.kind>=174){abbeyAttack(m,q,now);continue}
     if(m.kind>=168){templeAttack(m,q,now);continue}
     if(m.kind>=162){ravenAttack(m,q,now);continue}
     if(m.kind>=156){wyvernAttack(m,q,now);continue}
     if(m.kind>=150){reefAttack(m,q,now);continue}
     if(m.kind>=144){solarAttack(m,q,now);continue}
     if(m.kind>=138){mistAttack(m,q,now);continue}
     if(m.kind>=132){vesperAttack(m,q,now);continue}
     if(m.kind>=126){fjordAttack(m,q,now);continue}
     if(m.kind>=120){gardenAttack(m,q,now);continue}
     if(m.kind>=114){furnaceAttack(m,q,now);continue}
     if(m.kind>=108){palaceAttack(m,q,now);continue}
     if(m.kind>=102){forestAttack(m,q,now);continue}
     if(m.kind>=96){skyAttack(m,q,now);continue}
     if(m.kind>=90){cathedralAttack(m,q,now);continue}
     if(m.kind>=84){portAttack(m,q,now);continue}
     if(m.kind>=78){eclipse(m,q,now);continue}
     if(m.kind>=72){windUp(m,q,now);continue}
     if(m.kind>=66){
       const cycle=m.cycle||0,dragon=m.kind===71,spider=m.kind===68
       const shell=(dragon||spider)&&cycle===0,swipe=(dragon||spider)&&cycle===1
       m.cycle=(cycle+1)%(dragon?3:2)
       const aim=shell||swipe?m:q
       m.ax=aim.x;m.az=aim.z
       m.inner=shell?(dragon?2.74:3.26):0
       m.facets=shell?(dragon?3:2):0
       m.radius=shell?(dragon?18:11):swipe?(dragon?7.4:5.7):dragon?4.56:[2.68,3.98,0,3.8,4.14][m.kind-66]
       m.wind=now+(shell?(dragon?3650:2870):swipe?2070:dragon?(m.fury?1460:1810):1570)
       continue
     }
     if(m.kind>=60){
       const cycle=m.cycle||0,king=m.kind===65,bear=m.kind===62
       const ring=king&&cycle===0||bear&&cycle===1,closeHit=king&&cycle===1||bear&&cycle===0
       m.cycle=(cycle+1)%(king?3:2)
       if(king&&ring)m.side=m.side===1?-1:1
       // The king's safe island lies beside him and changes sides on every cycle.
       const center=king&&ring||closeHit||bear?m:q
       m.ax=center.x
       m.az=king&&ring?max(54,min(80,m.z+m.side*4.85)):center.z
       m.inner=ring?(king?3.08:3.38):0
       m.radius=ring?(king?21:10):closeHit?(king?7.3:5.5):king?4.48:[2.64,3.8,0,3.68,3.94][m.kind-60]
       m.wind=now+(king?(ring?3150:closeHit?2010:m.fury?1460:1810):bear?2110:1510)
       continue
     }
     if(m.kind>=54){
       const step=m.cycle||0,archon=m.kind===59,crab=m.kind===56
       const ring=(archon||crab)&&step===0,slam=(archon||crab)&&step===1
       m.cycle=(step+1)%(archon?3:2)
       const aim=ring||slam?m:q
       m.ax=aim.x;m.az=aim.z;m.inner=ring?3.7:0
       m.radius=ring?(archon?14:8):slam?(archon?6.95:5.2):[2.68,3.54,4,3.74,3.89,4.51][m.kind-54]
       m.wind=now+(ring?2360:slam?2070:archon?(m.fury?1380:1790):1470)
       continue
     }
     if(m.kind>=48){
       const step=m.cycle||0,sea=m.kind===53,shell=m.kind===50
       const ring=(sea||shell)&&!step,slam=(sea||shell)&&step===1
       m.cycle=(step+1)%(sea?3:2)
       const center=ring||slam?m:q
       m.ax=center.x;m.az=center.z;m.inner=ring?3.55:0
       m.radius=ring?(sea?14:8):slam?(sea?6.75:4.84):[2.62,3.3,4,3.54,3.6,4.27][m.kind-48]
       m.wind=now+(ring?2360:slam?2250:sea?(m.fury?1410:1840):1490)
       continue
     }
     if(m.kind>=42){
       const step=m.cycle||0,griffin=m.kind===47
       const eye=(griffin||m.kind===44)&&step===0,gust=griffin&&step===2
       m.cycle=(step+1)%(griffin?3:2)
       const center=eye||gust?m:q
       m.ax=center.x;m.az=center.z;m.inner=eye?3.9:0
       m.radius=eye?(griffin?13:8):gust?6.6:[2.45,3.37,3.75,3.94,3.71,4.23][m.kind-42]
       m.wind=now+(eye?2440:gust?2200:griffin?(m.fury?1460:1870):1450)
       continue
     }
     if(m.kind>=36){
       const step=m.cycle||0,king=m.kind===41
       const ring=(king||m.kind===38)&&step===0
       const shock=king&&step===1
       const center=ring||shock?m:q
       m.cycle=(step+1)%(king?3:2)
       m.ax=center.x;m.az=center.z;m.inner=ring?3.7:0
       m.radius=ring?(king?13:8):shock?5.8:[2.1,3.2,3.56,3.81,3.67,4.35][m.kind-36]
       m.wind=now+(ring?2380:shock?2110:king?m.fury?1460:1970:1420)
       continue
     }
     if(m.kind>=30){
       const step=m.cycle||0,dragon=m.kind===35
       const ring=(dragon||m.kind===32)&&step===0
       const burst=dragon&&step===2
       m.cycle=(step+1)%(dragon?3:2)
       const target=ring||burst?m:q
       m.ax=target.x;m.az=target.z
       m.radius=ring?(dragon?13:8):burst?6:[2.15,2.88,3.8,3.55,3.99,4.27][m.kind-30]
       m.inner=ring?3.9:0
       m.wind=now+(ring?2310:burst?1900:dragon&&m.fury?1110:1430)
       continue
     }
     if(m.kind>=24){
       // The cage locks on to the player's position. Unlike a normal ring
       // the safe centre is away from the caster and closes on the next beat.
       const step=m.cycle||0
       const cage=m.kind===29&&step===0
       const ring=cage||m.kind===29&&step===2||m.kind===26&&!step||m.kind===28&&step===1
       const nova=m.kind===29&&step===3||m.kind===26&&step===1
       const origin=cage||!ring&&!nova?q:m
       m.cycle=(step+1)%(m.kind===29?4:2)
       m.ax=origin.x;m.az=origin.z
       m.inner=ring?(cage?2.45:3.6):0
       m.radius=ring?10:nova?5.7:[2,2.4,4,3.55,3.85,4.35][m.kind-24]
       m.wind=now+(ring?2130:nova?1810:m.kind===29&&!m.fury?1590:1260)
       continue
     }
     if(m.kind>=18){
       // A safe central zone, then a targeted impact, then a point-blank blast.
       const step=m.kind===23?(m.cycle||0):m.kind===22&&!m.ringLast?0:1
       m.cycle=(step+1)%3;m.ringLast=step===0
       m.ax=step===1?q.x:m.x;m.az=step===1?q.z:m.z
       m.inner=step===0?3.6:0
       m.radius=step===0?11:step===2?6.2:[1.9,2.4,4,3.35,3.4,4.2][m.kind-18]
       m.wind=now+(step===0?2180:step===2?2040:m.kind===23?(m.fury?1100:1430):1200)
       continue
     }
     if(m.kind>=12){
       const ring=m.kind>=16&&!m.ringLast
       m.ringLast=ring;m.ax=ring?m.x:q.x;m.az=ring?m.z:q.z
       m.inner=ring?(m.kind===17?3.7:3.25):0
       m.radius=ring?(m.kind===17?11:7):[1.9,2.4,3.8,3,3.3,4][m.kind-12]
       m.wind=now+(ring?2250:m.kind===17?(m.fury?1100:1380):m.kind===14?1510:1020)
       continue
     }
     if(m.kind===11){
       const ring=m.fury&&!m.ringLast
       m.ringLast=ring;m.ax=ring?m.x:q.x;m.az=ring?m.z:q.z
       m.radius=ring?10.6:3.35;m.inner=ring?3.6:0;m.wind=now+(ring?2250:1280)
       continue
     }
     m.ax=q.x;m.az=q.z;m.radius=m.kind===6?4.65:m.kind===3?3.7:m.kind===5?2.9:1.98;m.wind=now+(m.kind===6?1550:m.kind===3?1360:m.kind===4?780:910)
   }
 }
}
function equip(a,i){
 const p=a.profile,k=items[i].kind,slot=k==='armor'||k==='ring'?k:'weapon'
 p[slot]=i
 a.hp=min(a.hp,cap(p))
}
// These flags are part of existing saves. Store only enabled and previously
// equipped styles instead of adding fourteen false entries at first use.
const styles=['prism','ember','lunar','crimson','sky','amber','lotus','sunforge','plume','polar','dusk','mist','zenith','nacre','cinder','raven','sakura','choral','fireflies','peacock','comet']
function toggleStyle(p,key){
 p[key]=!p[key]
 if(p[key])for(const style of styles)if(style!==key&&p[style])p[style]=false
}
function command(w,a,cmd,pass,craft,forgePass,goldFox,wardrobe,storm,pearl,plans,helm,prism,ember,lunar,crimson,sky,amber,lotus,sunforge,plume,polar,dusk,mist,zenith,nacre,cinder,raven,sakura,choral,arsenal,fireflies,peacock,comet){
 const p=a.profile,now=w.clock,t=cmd.type,i=cmd.arg
 if(t==='saveSet'||t==='wearSet'){
   if(!Number.isInteger(i)||i<0||i>3)return 'Неизвестный комплект'
   if(i===3&&!arsenal&&merit(p).count<milestones.arsenal)return 'Выполните 9 разных заданий'
   if(i===2&&!wardrobe&&!extraSet(p))return 'Пройдите любой маршрут целиком'
   if(!alive(a)||a.duel||a.hostile>now||now-a.battle<5300)return 'Сначала завершите бой'
   if(t==='saveSet'){
     p.sets??={}
     p.sets[i]={weapon:p.weapon,armor:p.armor,ring:p.ring,path:p.path}
     return 'Комплект '+(i+1)+' сохранён'
   }
   const set=p.sets?.[i]
   if(!set||!classes[set.path])return 'Сначала сохраните комплект'
   const owns=id=>p.bag.includes(id)&&items[id]?.level<=level(p.xp)
   if(!owns(set.weapon)||!moves[items[set.weapon].kind]||!owns(set.armor)||items[set.armor].kind!=='armor'||
      set.ring!==-1&&(!owns(set.ring)||items[set.ring].kind!=='ring'))return 'Снаряжение недоступно'
   p.path=set.path;p.weapon=set.weapon;p.armor=set.armor;p.ring=set.ring
   a.chain=0;a.hp=min(a.hp,cap(p))
   return 'Надет комплект '+(i+1)
 }
 if(t==='assemble'){
   if(!clockRecipes.includes(i))return 'Нет такого чертежа'
   if(!alive(a)||a.duel||a.hostile>now||now-a.battle<5300)return 'Сначала завершите бой'
   if(p.bag.includes(i))return 'Оружие уже собрано'
   if(!complete(p,47))return 'Сдайте задание «Сердце времени»'
   if(level(p.xp)<items[i].level)return 'Нужен уровень '+items[i].level
   const cost=cogCost(plans)
   if(p.cogs<cost)return 'Нужно шестерёнок · '+cost
   p.cogs-=cost;p.bag.push(i)
   emit(w,'assembled',a.id,a.id,{item:i})
   return 'Собрано · '+items[i].name
 }
 if(t==='crown'){
   if(!pearl&&!complete(p,41))return 'Сдайте последнее задание Севере'
   if(!alive(a)||a.duel||a.hostile>now||now-a.battle<5300)return 'Сначала завершите бой'
   p.crown=!p.crown
   return p.crown?'Венец прилива надет':'Венец прилива снят'
 }
 if(t==='stormWings'){
   if(!storm&&!complete(p,35))return 'Выполните последнее задание Илвары'
   if(!alive(a)||a.duel||a.hostile>now||now-a.battle<5300)return 'Сначала завершите бой'
   p.stormWings=!p.stormWings
   if(p.stormWings)p.dawn.plumes=false
   return p.stormWings?'Крылья грозы надеты':'Крылья грозы сняты'
 }
 if(t==='fox'){
   if(!hasFox(p)||![0,1,2].includes(i))return 'Сначала помогите Юне'
   if(i===2&&!goldFox&&!complete(p,23))return 'Завершите «Клятву дракона»'
   if(a.duel||a.hostile>now||!alive(a)||now-a.battle<5300)return 'Сначала завершите бой'
   p.fox=i
   return ['Лисёнок отдыхает','Белый лисёнок','Золотой лисёнок'][i]
 }
 if(t==='bazaar'){
   if(!alive(a)||a.duel||a.hostile>now||now-a.battle<5300||a.burn>now)return 'Сначала завершите бой'
   if(i!==0&&i!==1)return 'Нет такого товара'
   if(close(a,npcs[i+78])>4.4)return i?'Подойдите к Фариду':'Подойдите к Ясмин'
   const cost=i?42:16
   if(p.coins<cost)return 'Недостаточно монет'
   p.coins-=cost
   if(i)p.ore+=4
   else p.potions+=2
   return i?'Куплено руды · 4':'Куплено зелий · 2'
 }
 if(t==='rest'){
   if(!alive(a)||a.duel||a.hostile>now||now-a.battle<5300||a.burn>now)return 'Сначала завершите бой'
   if(close(a,npcs[31])>4.4)return 'Подойдите к Адель в Вальгарде'
   if(p.restUntil>now)return 'Следующий обед через '+Math.ceil((p.restUntil-now)/1000)+' с'
   if(a.hp===cap(p)&&a.mana===100)return 'Здоровье и мана уже полны'
   emit(w,'heal',a.id,a.id,{points:cap(p)-a.hp})
   a.hp=cap(p);a.mana=100;p.restUntil=now+60000
   return 'Адель восстановила здоровье и ману'
 }
 if(t==='comet'){
   if(!alive(a)||a.duel||a.hostile>now||now-a.battle<5300)return 'Сначала завершите бой'
   if(!comet&&!complete(p,185))return 'Сдайте задание «Небесный караван» Тее'
   toggleStyle(p,'comet')
   return p.comet?'Хвост кометы включён':'Возвращён цвет закалки'
 }
 if(t==='peacock'){
   if(!alive(a)||a.duel||a.hostile>now||now-a.battle<5300)return 'Сначала завершите бой'
   if(!peacock&&!complete(p,179))return 'Сдайте задание «Ария Витры» Лоре'
   toggleStyle(p,'peacock')
   return p.peacock?'Перо Вейра включено':'Возвращён цвет закалки'
 }
 if(t==='fireflies'){
   if(!alive(a)||a.duel||a.hostile>now||now-a.battle<5300)return 'Сначала завершите бой'
   if(!fireflies&&!complete(p,173))return 'Сдайте задание «Белый олень» Лайне'
   toggleStyle(p,'fireflies')
   return p.fireflies?'Светляки Альвара включены':'Возвращён цвет закалки'
 }
 if(t==='choral'){
   if(!alive(a)||a.duel||a.hostile>now||now-a.battle<5300)return 'Сначала завершите бой'
   if(!choral&&!complete(p,167))return 'Сдайте задание «Реквием глубин» Беате'
   toggleStyle(p,'choral')
   return p.choral?'Небесный хор включён':'Возвращён цвет закалки'
 }
 if(t==='sakura'){
   if(!alive(a)||a.duel||a.hostile>now||now-a.battle<5300)return 'Сначала завершите бой'
   if(!sakura&&!complete(p,161))return 'Сдайте задание «Девять хвостов» Чиё'
   toggleStyle(p,'sakura')
   return p.sakura?'Цветение сакуры включено':'Возвращён цвет закалки'
 }
 if(t==='raven'){
   if(!alive(a)||a.duel||a.hostile>now||now-a.battle<5300)return 'Сначала завершите бой'
   if(!raven&&!complete(p,155))return 'Сдайте задание «Осада Чёрного шпиля» Лив'
   toggleStyle(p,'raven')
   return p.raven?'Воронья стая включена':'Возвращён цвет закалки'
 }
 if(t==='cinder'){
   if(!alive(a)||a.duel||a.hostile>now||now-a.battle<5300)return 'Сначала завершите бой'
   if(!cinder&&!complete(p,149))return 'Сдайте задание «Клятва виверны» Кейлу'
   toggleStyle(p,'cinder')
   return p.cinder?'Огненные перья включены':'Возвращён цвет закалки'
 }
 if(t==='nacre'){
   if(!alive(a)||a.duel||a.hostile>now||now-a.battle<5300)return 'Сначала завершите бой'
   if(!nacre&&!complete(p,143))return 'Сдайте задание «Песнь глубин» Талии'
   toggleStyle(p,'nacre')
   return p.nacre?'Свет медуз включён':'Возвращён цвет закалки'
 }
 if(t==='zenith'){
   if(!alive(a)||a.duel||a.hostile>now||now-a.battle<5300)return 'Сначала завершите бой'
   if(!zenith&&!complete(p,137))return 'Сдайте задание «Золотой меридиан» Лее'
   toggleStyle(p,'zenith')
   return p.zenith?'Кольца зенита включены':'Возвращён цвет закалки'
 }
 if(t==='mist'){
   if(!alive(a)||a.duel||a.hostile>now||now-a.battle<5300)return 'Сначала завершите бой'
   if(!mist&&!complete(p,131))return 'Сдайте задание «Пробуждение Тёрна» Наире'
   toggleStyle(p,'mist')
   return p.mist?'Лесные огни включены':'Возвращён цвет закалки'
 }
 if(t==='dusk'){
   if(!alive(a)||a.duel||a.hostile>now||now-a.battle<5300)return 'Сначала завершите бой'
   if(!dusk&&!complete(p,125))return 'Сдайте задание «Крылья заката» Элизе'
   toggleStyle(p,'dusk')
   return p.dusk?'Королевский флёр включён':'Возвращён цвет закалки'
 }
 if(t==='polar'){
   if(!alive(a)||a.duel||a.hostile>now||now-a.battle<5300)return 'Сначала завершите бой'
   if(!polar&&!complete(p,119))return 'Сдайте задание «Рога зимы» Инге'
   toggleStyle(p,'polar')
   return p.polar?'Полярное сияние включено':'Возвращён цвет закалки'
 }
 if(t==='plume'){
   if(!alive(a)||a.duel||a.hostile>now||now-a.battle<5300)return 'Сначала завершите бой'
   if(!plume&&!complete(p,113))return 'Сдайте задание «Сад тысячи глаз» Ори'
   toggleStyle(p,'plume')
   return p.plume?'Перо Арвена включено':'Возвращён цвет закалки'
 }
 if(t==='sunforge'){
   if(!alive(a)||a.duel||a.hostile>now||now-a.battle<5300)return 'Сначала завершите бой'
   if(!sunforge&&!complete(p,107))return 'Сдайте задание «Горнило титана» Тореку'
   toggleStyle(p,'sunforge')
   return p.sunforge?'Осколки солнца включены':'Возвращён цвет закалки'
 }
 if(t==='lotus'){
   if(!alive(a)||a.duel||a.hostile>now||now-a.battle<5300)return 'Сначала завершите бой'
   if(!lotus&&!complete(p,101))return 'Сдайте задание «Песнь лотоса» Кохару'
   toggleStyle(p,'lotus')
   return p.lotus?'Танец карпов включён':'Возвращён цвет закалки'
 }
 if(t==='amber'){
   if(!alive(a)||a.duel||a.hostile>now||now-a.battle<5300)return 'Сначала завершите бой'
   if(!amber&&!complete(p,95))return 'Сдайте задание «Янтарная крона» Ивайн'
   toggleStyle(p,'amber')
   return p.amber?'Листопад включён':'Возвращён цвет закалки'
 }
 if(t==='sky'){
   if(!alive(a)||a.duel||a.hostile>now||now-a.battle<5300)return 'Сначала завершите бой'
   if(!sky&&!complete(p,89))return 'Сдайте задание «Колыбель небес» Мэй'
   toggleStyle(p,'sky')
   return p.sky?'Небесная стая включена':'Возвращён цвет закалки'
 }
 if(t==='crimson'){
   if(!alive(a)||a.duel||a.hostile>now||now-a.battle<5300)return 'Сначала завершите бой'
   if(!crimson&&!complete(p,83))return 'Сдайте задание «Последний танец» Виоле'
   toggleStyle(p,'crimson')
   return p.crimson?'Рой ночи включён':'Возвращён цвет закалки'
 }
 if(t==='lunar'){
   if(!alive(a)||a.duel||a.hostile>now||now-a.battle<5300)return 'Сначала завершите бой'
   if(!lunar&&!complete(p,71))return 'Сдайте задание «Сады Селены» Элире'
   toggleStyle(p,'lunar')
   return p.lunar?'Лунный сад включён':'Возвращён цвет закалки'
 }
 if(t==='ember'){
   if(!alive(a)||a.duel||a.hostile>now||now-a.battle<5300)return 'Сначала завершите бой'
   if(!ember&&!complete(p,65))return 'Сдайте задание «Храм феникса» Айле'
   toggleStyle(p,'ember')
   return p.ember?'Пламя Каэна включено':'Возвращён цвет закалки'
 }
 if(t==='prism'){
   if(!alive(a)||a.duel||a.hostile>now||now-a.battle<5300)return 'Сначала завершите бой'
   if(!prism&&!complete(p,59))return 'Сдайте задание «Аметистовый разлом» Эйре'
   toggleStyle(p,'prism')
   return p.prism?'Сияние Веспера включено':'Возвращён цвет закалки'
 }
 if(t==='look'){
   if(!Number.isInteger(i)||i<0||i>9)return 'Неизвестный облик'
   if(i===9&&!helm&&!complete(p,53))return 'Сдайте задание «Львиный престол» Ильве'
   if(!alive(a)||a.duel||a.hostile>now||now-a.battle<5300)return 'Сначала завершите бой'
   p.look=i
   return ''
 }
 if((typeof __PRODUCTION__==='undefined'||!__PRODUCTION__)&&t==='simulateProduct')return ''
 if(t==='respawn')return respawn(w,a,i,emit)
 if(!alive(a))return 'Дождитесь возрождения'
 if(['caravan','courier','livery','stall'].includes(t))return cityAction(w,a,t,i,emit,reward,clearFocus)
 if(['chapter','contract','deliver','sail','temper','device','withdraw'].includes(t))return tideAction(w,a,t,i,emit,reward,clearFocus,pass,craft)
 if(['dawnTake','dawnFinish','dawnTravel','dial','plumes'].includes(t))return dawnAction(w,a,t,i,emit,reward,clearFocus)
 if(t==='pvpAttack'||t==='pvpSpecial'||t==='pvpCast')return fieldAttack(w,a,t,i,emit,hit)
 if(a.hostile>now&&['home','moon','accept','invite','join','path'].includes(t))return 'Сначала выйдите из боя с игроком'
 if(t==='surrender'&&a.duel){endDuel(w,a,w.players[a.duel],a.duel);return}
 if(t==='invite'||t==='accept'||t==='decline'){
   if(t==='decline'){a.invite='';return}
   const b=Object.hasOwn(w.players,i)?w.players[i]:null
   if(!b||b===a||!alive(b)||now-b.seen>5000)return 'Соперник недоступен'
   if(a.duel||b.duel)return 'Уже идёт дуэль'
   if(b.hostile>now)return 'Противник в бою'
   if(t==='invite'){
     if(now<a.challenge||b.invite)return 'Подождите немного'
     a.challenge=now+12000;b.invite=a.id;b.expires=now+25000
     return 'Вызов отправлен'
   }
   if(a.invite!==i||a.expires<=now)return 'Вызов истёк'
   for(let q of [a,b]){
     clearFocus(w,q);q.invite='';q.duel=q===a?b.id:a.id;q.limit=now+120000;q.hp=cap(q.profile)
     q.parry='';delete q.spirit;delete q.light;q.echoes=q.bulwark=q.haste=q.roses=q.shells=q.chain=q.shelter=q.guard=q.burn=q.slow=0;q.mana=100;q.cd={cast:now+2600,attack:now+2600,special:now+2600,heal:now+2600}
   }
   emit(w,'duel',a.id,b.id)
   return
 }
 const field=enemiesFor(w,a)
 if(t==='leap')return leap(w,a,i)
 if(t==='beacon')return flash(w,a,emit)
 if(t==='parry'){
   if(a.duel)return 'В дуэли блок недоступен'
   if(a.cd.parry>now)return 'Блок восстанавливается'
   const incoming=field.filter(b=>b.wind>now&&threat(b,a.x,a.z)&&(b.kind>=4||a.id in b.hits)).sort((l,r)=>l.wind-r.wind)[0]
   if(!incoming)return 'Нет входящего удара'
   a.perfectAt=incoming.wind-now<=(polarStorm(incoming)?1000:perfectWindow(p))?incoming.wind:0
   a.parry=incoming.id;a.parryUntil=incoming.wind+400;a.cd.parry=now+8500
   emit(w,'brace',a.id,incoming.id);return
 }
 if(t==='moon'||t==='rune'||t==='attune')return moonCommand(w,a,t,i,emit)
 if(t==='cast'){
   const school=classes[p.path],rank=p.ranks[p.path]
   if(a.cd.attack>now||a.cd.cast>now)return 'Умение восстанавливается'
   if(a.mana<30)return 'Нужно 30 маны'
   const target=a.duel?w.players[a.duel]:field.find(b=>b.id===i)
   if(p.path!==0&&(!target||!attackable(target)||close(a,target)>school.range+.5))return 'Выберите цель в радиусе умения'
   const center=p.path===0?a:target
   const candidates=a.duel?[w.players[a.duel]]:field
   const near=candidates.filter(b=>attackable(b)&&(p.path===3||p.path===5||p.path===6||p.path===9||p.path===10||p.path===16||p.path===17||p.path>=18?b===target:close(b,center)<=(p.path===0?5:4)))
   a.shelter=0;a.battle=now;a.cd.cast=now+school.cd;a.cd.attack=now+530;a.mana-=30
   if(!p.path)a.guard=now+5000
   emit(w,'cast',a.id,center.id,{path:p.path,weapon:p.weapon,forge:p.forge[p.weapon]||0})
   if(near.length&&p.path===4){
     const old=a.hp;a.hp=min(cap(p),a.hp+round(cap(p)*.18))
     if(a.hp>old)emit(w,'heal',a.id,a.id,{points:a.hp-old})
   }
   if(p.path===8&&near.length)a.cd.special=now
   if(p.path===7&&near.length)stars(w,a,emit)
   if(p.path===11&&near.length)spring(w,a,emit)
   if(p.path===12&&near.length)dawnShield(w,a)
   if(p.path===13&&near.length){
     if(a.duel)target.slow=now+2000
     else{a.chain=strikesNeeded(p);a.chainEnd=now+5500}
   }
   if(p.path===14&&near.length){
     if(a.duel)a.guard=now+2500
     else a.cd.parry=now
   }
   if(p.path===15&&near.length){
     if(a.duel)target.mana=max(0,target.mana-15)
     else{a.shells=2;a.shellEnd=now+6000}
   }
   if(p.path===16&&near.length){
     if(a.duel)restore(w,a,.10,emit)
     else{a.roses=2;a.roseEnd=now+5000}
   }
   if(p.path===17&&near.length){
     if(a.duel){target.guard=0;target.slow=now+1450}
     else if(!(a.hostile>now))a.spirit={id:target.id,left:3,next:now+960,end:now+4800,power:power(p)*(.54+rank*.08)}
   }
   if(p.path===22&&near.length){
     if(a.duel)restore(w,a,.12,emit)
     else{a.echoes=2;a.echoEnd=now+7000}
   }
   if(p.path===23&&near.length){
     if(a.duel){const stolen=min(14,target.mana);target.mana-=stolen;a.mana=min(100,a.mana+stolen)}
     else if(!(a.hostile>now))a.light={x:a.x,z:a.z,next:now+2000,end:now+6000}
   }
   let fire=1
   if(p.path===24&&near.length){
     if(a.duel)target.slow=now+4000
     else if(target.wind>now){
       fire=1.5;restore(w,a,.12,emit);emit(w,'sunbreak',a.id,target.id)
     }
   }
   if(p.path===25&&near.length){
     if(a.duel)a.mana=min(100,a.mana+12)
     else{
       const extra=sparks(field,target,attackable)
       if(!extra.length)fire=1.35
       for(const q of extra){
         a.mana=min(100,a.mana+6)
         emit(w,'wildfire',target.id,q.id)
         near.push(q)
       }
     }
   }
   if(p.path===26&&near.length){
     if(a.duel)a.guard=now+2000
     else{
       a.chain=strikesNeeded(p);a.chainEnd=now+5500;a.cd.special=now
       if(target.wind>now)a.guard=now+2500
     }
   }
   if(p.path===27&&a.duel)restore(w,a,.1,emit)
   if(p.path===64&&near.length){
     if(a.duel||a.hostile>now)fire=1.18
     else a.rotor={n:0,until:now+12000}
   }
   if(p.path===65&&near.length){
     if(a.duel||a.hostile>now)fire=1.19
     else a.plasma={id:target.id,ready:now+2000,until:now+9000}
   }
   if(p.path===62&&near.length){
     if(a.duel||a.hostile>now)fire=1.19
     else a.stance={id:target.id,until:now+9000}
   }
   if(p.path===63&&near.length){
     if(a.duel||a.hostile>now)fire=1.18
     else a.tempo={n:3,until:now+10000}
   }
   if(p.path===60&&near.length){
     if(a.duel||a.hostile>now)fire=1.2
     else a.trail={id:target.id,until:now+10000,far:false}
   }
   if(p.path===61&&near.length){
     if(a.duel||a.hostile>now)fire=1.18
     else a.mirror={armed:false,until:now+7000}
   }
   if(p.path===58&&near.length){
     if(a.duel||a.hostile>now)fire=1.2
     else{
       const d=close(a,target)
       a.pendulum={id:target.id,until:now+9000,x:target.x,z:target.z,dx:d?(a.x-target.x)/d:0,dz:d?(a.z-target.z)/d:-1}
     }
   }
   if(p.path===59&&near.length){
     if(a.duel||a.hostile>now)fire=1.18
     else a.hymn={x:a.x,z:a.z,at:now+2600}
   }
   if(p.path===56&&near.length){
     if(a.duel||a.hostile>now)fire=1.19
     else a.blossom={step:0,until:now+10000}
   }
   if(p.path===57&&near.length){
     if(a.duel||a.hostile>now)fire=1.18
     else a.recall={id:target.id,at:now+2000,damage:power(p)*(1.12+.09*rank)}
   }
   if(p.path===54&&near.length){
     if(a.duel||a.hostile>now)fire=1.18
     else rally(w,a,emit)
   }
   if(p.path===55&&near.length){
     if(a.duel||a.hostile>now)fire=1.19
     else a.blackMark={id:target.id,n:0,until:now+9000}
   }
   if(p.path===52&&near.length){
     if(a.duel||a.hostile>now)fire=1.17
     else a.sprintStart={x:a.x,z:a.z,until:now+7000}
   }
   if(p.path===53&&near.length){
     if(a.duel||a.hostile>now)fire=1.18
     else a.volley={x:target.x,z:target.z,hit:power(p)*(.52+.06*rank),n:4,next:now+900,until:now+5400}
   }
   if(p.path===50&&near.length){
     if(a.duel||a.hostile>now)fire=1.15
     else a.tether={id:target.id,until:now+8000,n:3}
   }
   if(p.path===51&&near.length){
     if(a.duel||a.hostile>now)restore(w,a,.1,emit)
     else a.pearl={n:3,next:now+1600,end:now+6800}
   }
   if(p.path===48&&near.length){
     if(a.duel||a.hostile>now)a.guard=now+2000
     else a.vow=now+6000
   }
   if(p.path===49&&near.length)orbit(w,a,emit)
   if(p.path===46&&near.length){
     if(target.hp<=(target.profile?cap(target.profile):foes[target.kind].hp)*.35)fire=a.duel?1.2:1.6
     else if(!a.duel){
       a.chain=min(strikesNeeded(p),(a.chainEnd>now?a.chain:0)+2)
       a.chainEnd=now+5500
     }
   }
   if(p.path===47&&near.length){
     if(a.duel||a.hostile>now)a.mana=min(100,a.mana+10)
     else for(const q of Object.values(w.players)){
       if(!alive(q)||q.duel||q.hostile>now||now-q.seen>3200||q!==a&&(!allied(a,q)||close(a,q)>12))continue
       if(q.mana>=100)restore(w,q,.15,emit)
       else{q.mana=min(100,q.mana+15);emit(w,'song',a.id,q.id)}
     }
   }
   if(p.path===44&&near.length){
     if(a.duel)a.guard=now+2000
     else{a.oath=now+6000;emit(w,'oath',a.id,a.id)}
   }
   if(p.path===45&&near.length){
     if(a.hp*2<cap(p))restore(w,a,a.duel?.12:.30,emit)
     else fire=a.duel?1.2:1.45
   }
   if(p.path===42&&near.length){
     if(a.duel){if(a.hp*2<cap(p))fire=1.25}
     else if(a.rage?.until>now){
       fire=1+.25*a.rage.n
       emit(w,'frenzy',a.id,target.id,{points:25*a.rage.n})
       delete a.rage
     }
   }
   if(p.path===43&&near.length)hymn(w,a,emit)
   if(p.path===40&&near.length){
     if(a.duel){if(target.guard>now)fire=1.25}
     else if(target.wind>now){
       fire=1.5;a.cd.special=now
       emit(w,'gust',a.id,target.id)
     }
   }
   if(p.path===41&&near.length){
     if(a.duel)a.guard=now+2000
     else a.thread={n:2,until:now+9000}
   }
   if(p.path===38&&near.length){
     fire=resolveSteel(a)
     if(!a.duel&&a.hp<cap(p))restore(w,a,(1-a.hp/cap(p))*.25,emit)
   }
   if(p.path===39&&near.length){
     if(a.duel)target.mana=max(0,target.mana-15)
     else a.forgeFire={n:0,until:now+8000}
   }
   if(p.path===36&&near.length){
     if(a.duel)target.mana=max(0,target.mana-10)
     else{a.ink={id:target.id,until:now+7000};emit(w,'inscribe',a.id,target.id)}
   }
   if(p.path===37&&near.length){
     if(a.duel)target.guard=0
     else ringBell(w,a,emit)
   }
   if(p.path===34&&near.length){
     const ally=a.duel?a:lowestAlly(w,a)
     restore(w,ally,a.duel?.12:.23,emit)
     emit(w,'bloom',a.id,ally.id)
   }
   if(p.path===35&&near.length&&perfectRange(close(a,target))){
     fire=a.duel?1.25:1.5;a.cd.cast-=3000
     emit(w,'bullseye',a.id,target.id)
   }
   if(p.path===32&&near.length){
     if(a.duel)a.guard=now+3000
     else shield(w,a,emit,true)
   }
   if(p.path===33&&near.length){
     if(a.duel){target.guard=0;target.mana=max(0,target.mana-12)}
     else{
       lightning(field,near,attackable,emit,w)
       if(near.length===1)fire=1.3
     }
   }
   if(p.path===30&&near.length){
     const feast=!a.duel&&target.hp*2<foes[target.kind].hp
     restore(w,a,a.duel?.1:feast?.24:.12,emit)
     if(feast)emit(w,'feast',a.id,target.id)
   }
   if(p.path===31&&near.length){
     if(a.duel)target.slow=now+3000
     else accord(w,a,emit)
   }
   if(p.path===28&&near.length){
     if(a.duel)target.slow=now+2000
     else if(close(a,target)<=5){fire=1.55;a.cd.attack=now;emit(w,'powder',a.id,target.id)}
   }
   if(p.path===29&&a.duel)target.guard=0
   const counter=p.path===10&&a.counter>now
   if(counter)a.counter=0
   for(const b of near){
     if(p.path===6&&b.profile)b.guard=0
     if(p.path===2&&!b.profile&&!moonKind(b.kind)&&b.kind!==11&&b.kind!==17&&b.kind!==23&&b.kind!==29&&b.kind!==35&&b.kind!==41&&b.kind!==47&&b.kind!==53&&b.kind!==59&&b.kind!==65&&b.kind!==68&&b.kind!==71&&b.kind!==74&&b.kind!==77&&b.kind!==80&&b.kind!==83&&b.kind!==86&&b.kind!==89&&b.kind!==92&&b.kind!==95&&b.kind!==98&&b.kind!==101&&b.kind!==104&&b.kind!==107&&b.kind!==110&&b.kind!==113&&b.kind!==116&&b.kind!==119&&b.kind!==122&&b.kind!==125&&b.kind!==128&&b.kind!==131&&b.kind!==134&&b.kind!==137&&b.kind!==140&&b.kind!==143&&b.kind!==146&&b.kind!==149&&b.kind!==152&&b.kind!==155&&b.kind!==158&&b.kind!==161&&b.kind!==164&&b.kind!==167&&b.kind!==170&&b.kind!==173&&b.kind!==176&&b.kind!==179&&b.kind!==182&&b.kind!==185&&b.kind!==188&&b.kind!==191&&b.kind!==194&&b.kind!==197){b.frozen=now+3000;b.wind=0}
     if(p.path===18){
       if(b.profile)b.slow=now+2400
       else b.bound=now+5000
     }
     if(p.path===19){
       if(b.profile)a.mana=min(100,a.mana+20)
       else a.haste=now+4000
     }
     const hp=b.profile?cap(b.profile):b.max||foes[b.kind].hp
     const execute=counter?2:p.path===9&&close(a,b)>=8?1.65:p.path===6&&b.wind>now?2:p.path===3&&b.hp<.5*hp?2:p.path===5&&b.hp>.7*hp?1.6:1
     if(p.path===20){
       if(b.profile)a.guard=now+3000
       else{a.bulwark=now+7000;a.blocks=2}
     }
     if(p.path===21&&b.profile){b.guard=0;b.slow=now+1600}
     if(b.kind===191)duet(w,a,b,true,emit)
     else fracture(w,a,b)
     hit(w,a,b,power(p)*school.rate*(1+rank*.17)*execute*fire*(a.duel?.72:1))
     if(p.path===29&&alive(b)&&!b.profile){
       a.line={id:b.id,until:now+7000}
       emit(w,'tether',a.id,b.id)
     }
     if(p.path===27&&alive(b)&&!b.profile&&!moonKind(b.kind)){b.petals=3;b.moonEnd=now+7000}
     if(p.path===21&&alive(b)&&!b.profile&&!moonKind(b.kind)){b.marks=3;b.markEnd=now+8000}
   }
   return
 }
 if(t==='attack'||t==='special'){
   if(a.cd.attack>now||a.cd[t]>now)return 'Умение восстанавливается'
   const special=t==='special',weapon=items[p.weapon],mv=moves[weapon.kind]
   const b=a.duel?w.players[a.duel]:field.find(q=>q.id===i)
   if(!b||b.id!==i||!attackable(b))return 'Выберите живую цель'
   const reach=special&&['sword','axe','dagger','claws','pick','halberd','kukri','mace','anchor','partisan','flamberge','naginata','poleaxe','sickle','estoc','rotor','twinblade','greatsword','bell','aegis','trident','scythe','sabre','katana','hammer','lance','rapier','flail','bastard','crescent','glaive','labrys'].includes(weapon.kind)?mv.radius:mv.range
   if(close(a,b)>reach+.5)return 'Подойдите ближе'
   const quick=!special&&!a.duel&&p.path===19&&a.haste>now
   a.cd.attack=now+(quick?round(.55*mv.delay):mv.delay)
   if(special)a.cd.special=now+skills.special
   a.shelter=0;a.battle=now
   // Only confirmed ordinary strikes charge a PvE finisher. A missed
   // attack or a retried command cannot spend or grant charges.
   const required=strikesNeeded(p)
   const charged=!a.duel&&special&&a.chainEnd>now&&a.chain>=required
   if(!a.duel&&!special){
     if(p.path===42)a.rage={n:min(3,(a.rage?.until>now?a.rage.n:0)+1),until:now+8000}
     if(mod(p)===9&&a.cd.special>now)a.cd.special=max(now,a.cd.special-400)
     a.chain=min(required,(a.chainEnd>now?a.chain:0)+1);a.chainEnd=now+5500
   }
   if(charged){
     if(mod(p)===18){a.mana=min(100,a.mana+10);if(a.cd.parry>now)a.cd.parry=max(now,a.cd.parry-4000)}
     if(mod(p)===17){a.burn=a.slow=0;restore(w,a,.07,emit);emit(w,'bloom',a.id,a.id)}
     if(mod(p)===16)shield(w,a,emit,false)
     if(mod(p)===15){a.mana=min(100,a.mana+15);if(a.cd.cast>now)a.cd.cast=max(now,a.cd.cast-2000)}
     if(mod(p)===14)a.cd.special=max(now,a.cd.special-2000)
     if(mod(p)===10&&a.cd.heal>now)a.cd.heal=max(now,a.cd.heal-5000)
     if(mod(p)===8){restore(w,a,.06,emit);a.mana=min(100,a.mana+12)}
     a.chain=0
     if(mod(p)===32){
       a.mana=min(100,a.mana+8)
       if(a.cd.cast>now)a.cd.cast-=min(5000,Math.floor((a.cd.cast-now)/2))
     }
     if(mod(p)===31){
       const slot=(a.cd.heal||0)>(a.cd.parry||0)?'heal':'parry'
       if(a.cd[slot]>now)a.cd[slot]=max(now,a.cd[slot]-6000)
     }
     if(mod(p)===30){
       if(a.burn>now||a.slow>now){a.burn=a.slow=0;restore(w,a,.18,emit)}
       else a.mana=min(100,a.mana+14)
     }
     if(mod(p)===29){a.cd.special=max(now,a.cd.special-3000);a.mana=min(100,a.mana+9)}
     if(mod(p)===28){
       if(a.hp*2<cap(p))restore(w,a,.22,emit)
       else a.mana=min(100,a.mana+18)
     }
     if(mod(p)===27){
       if(a.cd.cast>now)a.cd.cast=max(now,a.cd.cast-4000)
       else a.mana=min(100,a.mana+22)
     }
     if(mod(p)===26){
       if(a.burn>now)restore(w,a,.18,emit)
       else a.mana=min(100,a.mana+18)
       a.burn=a.slow=0
     }
     if(mod(p)===25)a.foam={weapon:p.weapon,until:now+5000}
     if(mod(p)===24){a.mana=min(100,a.mana+12);if(a.cd.heal>now)a.cd.heal=max(now,a.cd.heal-5000)}
     if(mod(p)===23&&a.cd.cast>now)a.cd.cast=max(now,a.cd.cast-4000)
     if(mod(p)===22){
       if(a.hp*2<cap(p))restore(w,a,.14,emit)
       else a.mana=min(100,a.mana+25)
     }
     if(mod(p)===21){a.burn=0;a.guard=max(a.guard||0,now+3000);emit(w,'iceShell',a.id,a.id)}
     if(mod(p)===20){a.slow=0;a.mana=min(100,a.mana+20)}
     if(mod(p)===19){a.chain=1;a.chainEnd=now+8000;restore(w,a,.03,emit)}
     if(b.kind===41&&b.wind>now){
       b.wind=b.inner=0;b.next=now+2500
       emit(w,'interrupt',a.id,b.id)
     }
   }
   const echo=!special&&!a.duel&&a.echoes>0&&a.echoEnd>now&&p.path===22
   if(echo){a.echoes--;emit(w,'echo',a.id,b.id)}
   const shell=!special&&!a.duel&&a.shellEnd>now&&a.shells>0&&p.path===15
   if(shell)a.shells--
   if(!a.duel&&!special&&p.path===16&&a.roses>0&&a.roseEnd>now){
     a.roses--;restore(w,a,.08,emit)
   }
   emit(w,'swing',a.id,b.id,{special,weapon:p.weapon,forge:p.forge[p.weapon]||0,...(shell?{shell:true}:{}),...(charged?{charged:true}:{})})
   const targets=special&&!a.duel&&weapon.kind==='boomerang'
     ?field.filter(q=>attackable(q)&&onFlight(a,b,q,mv.radius))
     :(special&&mv.radius&&!a.duel)?field.filter(q=>attackable(q)&&close(q,weapon.kind==='staff'||weapon.kind==='disc'||weapon.kind==='orb'||weapon.kind==='crossbow'||weapon.kind==='fan'||weapon.kind==='harp'||weapon.kind==='cannon'||weapon.kind==='grimoire'||weapon.kind==='hourglass'||weapon.kind==='warbow'||weapon.kind==='orrery'||weapon.kind==='lantern'||weapon.kind==='mirror'||weapon.kind==='pistol'||weapon.kind==='harpoon'||weapon.kind==='violin'||weapon.kind==='parasol'||weapon.kind==='bough'||weapon.kind==='brush'||weapon.kind==='scepter'||weapon.kind==='shuttle'||weapon.kind==='horn'||weapon.kind==='cards'||weapon.kind==='flute'||weapon.kind==='atlas'||weapon.kind==='conch'||weapon.kind==='longbow'||weapon.kind==='censer'||weapon.kind==='yumi'||weapon.kind==='lyre'||weapon.kind==='dreamorb'||weapon.kind==='lute'||weapon.kind==='coil'?b:a)<=mv.radius+.5):[b]
   if(!a.duel&&b.kind===119)breakCore(w,a,b,special,emit)
   if(!special&&!a.duel&&!(a.hostile>now)&&p.path===41&&a.thread?.until>now){
     const ally=lowestAlly(w,a)
     restore(w,ally,.08,emit)
     emit(w,'thread',a.id,ally.id)
     if(!--a.thread.n)delete a.thread
   }
   const blaze=!special&&!a.duel&&p.path===39?stoke(w,a,emit):1
   const standard=a.banner&&targets.length?standardStrike(w,a,restore,emit):1
   const petals=a.blossom&&targets.length?blossom(w,a,special,restore,emit):1
   const strike=petals*standard*blaze*power(p)*(charged?1.35:echo?1.65:shell?1.6:1)*(special?mv.rate*resolveHit(a,cap):1)
   if(special)tideHit(a,cap,emit,w)
   for(const enemy of targets){
     const snap=special&&!a.duel&&p.path===29&&a.line?.until>now&&a.line.id===enemy.id
     if(snap){delete a.line;a.mana=min(100,a.mana+20);emit(w,'snap',a.id,enemy.id)}
     const resonant=charged&&mod(p)===11&&enemy.wind>now
     const heat=charged&&mod(p)===12&&enemy.hp*2<(enemy.max||foes[enemy.kind].hp)
     if(heat)emit(w,'sear',a.id,enemy.id)
     if(enemy.kind===191)duet(w,a,enemy,special,emit)
     else fracture(w,a,enemy,resonant?3:echo?2:1)
     const ink=special&&!a.duel?unseal(w,a,enemy,emit):1
     let bonus=1
     if(!enemy.profile&&!a.duel&&!(a.hostile>now)){
       if(a.volt||a.rotor||a.plasma)bonus*=zephyrStrike(w,a,enemy,special,enemy===b,restore,emit)
       if(a.stance||a.tempo)bonus*=irisStrike(w,a,enemy,special,restore,emit)
       if(a.dream||a.mirror||a.trail)bonus*=dreamStrike(w,a,enemy,restore,emit)
       if(a.voice||a.pendulum)bonus*=abbeyStrike(w,a,enemy,restore,emit)
       if(enemy.kind===173&&a.moonray>now){
         delete a.moonray;bonus*=2;restore(w,a,.1,emit);emit(w,'reflectMoon',a.id,enemy.id)
       }
       if(a.blackMark)bonus*=featherStrike(w,a,enemy,special,emit)
       if(a.flare||a.sprintStart)bonus*=wyvernStrike(w,a,enemy,restore,emit)
       if(!special&&a.foam?.until>now&&a.foam.weapon===p.weapon&&mod(p)===25){
         bonus*=1.3;restore(w,a,.08,emit);delete a.foam
       }
       if(p.path===50&&a.tether?.id===enemy.id&&a.tether.until>now){
         bonus*=--a.tether.n?1.25:2
         emit(w,'tether',a.id,enemy.id,{points:a.tether.n})
         if(!a.tether.n)delete a.tether
       }
     }
     hit(w,a,enemy,strike*ink*bonus*(snap?1.45:1)*(resonant?1.2:heat?1.3:1))
   }
   return
 }
 if(t==='heal'){
   if(a.cd.heal>now)return 'Зелье восстанавливается'
   if(a.hp>=cap(p))return 'Здоровье уже полное'
   if(!p.potions)return 'Зелья закончились'
   p.potions--;a.cd.heal=now+skills.heal
   const prev=a.hp;a.hp=min(cap(p),a.hp+round(cap(p)*.52))
   emit(w,'heal',a.id,a.id,{points:a.hp-prev});return
 }
 if(t==='equip'&&Number.isInteger(i)&&p.bag.includes(i)){
   if(level(p.xp)<items[i].level)return 'Недостаточный уровень'
   equip(a,i);return 'Надето · '+items[i].name
 }
 if(['path','chat','groupchat','report','offer','trade','sell','join','party','refuse','quit','rank','take','turnin'].includes(t))return interact(w,a,t,i,emit,reward)
 if(a.duel)return 'Сначала завершите дуэль'
 if(t==='home'){
   clearFocus(w,a);a.x=0;a.z=-16;a.v=0;a.j=0;a.revive=now;return
 }
 if(t==='claim'){
   const q=tasks[p.quest]
   if(i!==p.quest||progress(p,q)<q.need)return 'Сначала выполните цель'
   if(q.item>=0&&!p.bag.includes(q.item))p.bag.push(q.item)
   p.quest=min(tasks.length-1,p.quest+1);p.stats.hunt=0
   reward(w,a,q.xp,q.gold,1,1)
   return q.item>=0?'В рюкзаке · '+items[q.item].name:'Задание выполнено'
 }
 if(t==='buy'&&i===-1){
   if(p.coins<12)return 'Нужно 12 монет'
   p.coins-=12;p.potions++;return 'Зелье в рюкзаке'
 }
 if(!Number.isInteger(i)||!items[i])return 'Предмет недоступен'
 if(t==='buy'){
   if(i>=12)return 'Предмет доступен через класс или добычу'
   const info=items[i]
   if(level(p.xp)<info.level)return 'Недостаточный уровень'
   if(p.bag.includes(i))return 'Уже в рюкзаке'
   if(p.coins<info.price)return 'Недостаточно монет'
   p.coins-=info.price;p.bag.push(i);equip(a,i)
   return 'Куплено и надето · '+info.name
 }
 if(t==='forge'&&p.bag.includes(i)&&moves[items[i].kind]){
   const rank=p.forge[i]||0,cost=forgeCost(p,i)
   if(rank>=forgeLevels.length)return 'Достигнут предел закалки'
   if(level(p.xp)<forgeLevels[rank])return 'Текущий предел закалки · до уровня '+forgeLevels[rank]
   const ore=forgePass?0:rank+2
   if(p.coins<cost||p.ore<ore)return 'Недостаточно ресурсов'
   p.coins-=cost;p.ore-=ore;p.forge[i]=rank+1
   return items[i].name+' +'+(rank+1)
 }
 return 'Недоступное действие'
}
// Legacy protocols and the ad sandbox inspect a full public snapshot.
// The current wire can instead write a filtered packet directly from the
// authoritative camps. No raw camp object is ever attached to a frame.
export function simulate(w,id,...args){
 const frame=advanceFrame(w,id,...args)
 if(frame.profile)frame.mobs=w.mobs.map((m,i)=>publicMob(m,i,id))
 return frame
}
export function advanceFrame(w,id,p,profile,now,transfer=false,pass=false,craft=false,forgePass=false,goldFox=false,wardrobe=false,storm=false,pearl=false,plans=false,helm=false,prism=false,ember=false,lunar=false,crimson=false,sky=false,amber=false,lotus=false,sunforge=false,plume=false,polar=false,dusk=false,mist=false,zenith=false,nacre=false,cinder=false,raven=false,sakura=false,choral=false,arsenal=false,fireflies=false,peacock=false,comet=false){
 now=max(now,w.clock)
 advance(w,now)
 let a=w.players[id]
 const entering=!a
 if(p.leave){
   // During a fight a refresh resumes the same character, health and cooldowns.
   if(a&&(a.dead||a.hostile>now)&&!transfer)return {ok:true}
   if(a?.duel)endDuel(w,a,w.players[a.duel])
   delete w.players[id]
   return {ok:true}
 }
 if(!a){
   if(Object.keys(w.players).length>=16)return {full:true}
   a=enter(id,p,profile||recruit(),now);w.players[id]=a
   a.x=0;a.z=-16
   for(let d of [0,1.55,-1.55,3,-3]){
    if(!Object.values(w.players).some(q=>q!==a&&hypot(q.x-d,q.z+16)<1.15)){a.x=d;break}
   }
 }
 if(a.profile.comet&&!comet&&!complete(a.profile,185))a.profile.comet=false
 if(a.profile.peacock&&!peacock&&!complete(a.profile,179))a.profile.peacock=false
 if(a.profile.fireflies&&!fireflies&&!complete(a.profile,173))a.profile.fireflies=false
 if(a.profile.choral&&!choral&&!complete(a.profile,167))a.profile.choral=false
 if(a.profile.sakura&&!sakura&&!complete(a.profile,161))a.profile.sakura=false
 if(a.profile.raven&&!raven&&!complete(a.profile,155))a.profile.raven=false
 if(a.profile.cinder&&!cinder&&!complete(a.profile,149))a.profile.cinder=false
 if(a.profile.nacre&&!nacre&&!complete(a.profile,143))a.profile.nacre=false
 if(a.profile.zenith&&!zenith&&!complete(a.profile,137))a.profile.zenith=false
 if(a.profile.mist&&!mist&&!complete(a.profile,131))a.profile.mist=false
 if(a.profile.dusk&&!dusk&&!complete(a.profile,125))a.profile.dusk=false
 if(a.profile.polar&&!polar&&!complete(a.profile,119))a.profile.polar=false
 if(a.profile.plume&&!plume&&!complete(a.profile,113))a.profile.plume=false
 if(a.profile.sunforge&&!sunforge&&!complete(a.profile,107))a.profile.sunforge=false
 if(a.profile.lotus&&!lotus&&!complete(a.profile,101))a.profile.lotus=false
 if(a.profile.amber&&!amber&&!complete(a.profile,95))a.profile.amber=false
 if(a.profile.sky&&!sky&&!complete(a.profile,89))a.profile.sky=false
 if(a.profile.crimson&&!crimson&&!complete(a.profile,83))a.profile.crimson=false
 if(a.profile.lunar&&!lunar&&!complete(a.profile,71))a.profile.lunar=false
 if(a.profile.ember&&!ember&&!complete(a.profile,65))a.profile.ember=false
 if(a.profile.prism&&!prism&&!complete(a.profile,59))a.profile.prism=false
 if(a.profile.look===9&&!helm&&!complete(a.profile,53))a.profile.look=0
 if(a.profile.crown&&!pearl&&!complete(a.profile,41))a.profile.crown=false
 if(a.profile.stormWings&&!storm&&!complete(a.profile,35))a.profile.stormWings=false
 if(a.profile.fox===2&&!goldFox&&!complete(a.profile,23))a.profile.fox=1
 let correct=false
 const travel=hypot(a.x-p.x,a.z-p.z)
 const budget=(a.slack??1.65)+min(4,(now-a.seen)/1000)*(a.slow>now?4.6:7.8)
 const synced=(Number.isInteger(p.wire)&&p.wire>=5&&p.wire<=37)?(!a.session||p.session===a.session)&&(p.anchor||0)===(a.revive||0):(!(now-a.revive<1100)||travel<=2.4)
 if(!entering&&alive(a)&&synced&&travel<=budget){
   a.slack=min(1.65,budget-travel)
   if(p.x< -80&&p.z>=89&&(travel>.006||p.j>.03||p.v>.12))a.rippleUntil=now+calmWindow
   Object.assign(a,pose(p))
 }else{correct=travel>.001||!alive(a)||!synced;a.slack=min(1.65,budget)}
 a.seen=now
 if(alive(a)&&!a.duel)gatherLight(w,a,emit)
 // Only an accepted ground position may light a lamp. Moving through
 // the middle of the bridge leaves this optional challenge untouched.
 if(!entering&&!correct&&alive(a)&&!a.duel&&a.j<=.03&&a.z>=-7.6&&a.z<=13.6){
   const hero=a.profile,before=lanternMask(hero)
   const index=bridgeLight(a.x,a.z,before)
   if(index>=0){
     hero.lanterns=before|(1<<index)
     if(hero.lanterns===allLights){
       hero.coins+=bridgePrize.coins
       hero.ore+=bridgePrize.ore
     }
     emit(w,'lantern',id,id,{index,points:lightCount(hero.lanterns),forge:hero.forge[hero.weapon]||0})
   }
 }
 if(alive(a)&&!a.duel)gems.forEach(([x,z],i)=>{
    if(!a.profile.gems.includes(i)&&hypot(a.x-x,a.z-z)<1.58){
      a.profile.gems.push(i);reward(w,a,15,8,1)
      emit(w,'gem',id,id,{index:i})
    }
 })
 let message=''
 if(p.cmd){
   const old=a.recent.find(k=>k[0]===p.cmd.nonce)
   if(old)message=old[1]
   else{
     const earned=['sail','contract','deliver','device','withdraw','temper','forge','assemble'].includes(p.cmd.type)?merit(a.profile):{}
     message=command(w,a,p.cmd,pass||earned.pass,craft||earned.craft,forgePass||earned.forge,goldFox,wardrobe,storm,pearl,plans||earned.forge,helm,prism,ember,lunar,crimson,sky,amber,lotus,sunforge,plume,polar,dusk,mist,zenith,nacre,cinder,raven,sakura,choral,arsenal,fireflies,peacock,comet)||''
     a.recent.push([p.cmd.nonce,message]);a.recent=a.recent.slice(-16)
   }
   if(['home','moon','respawn','dawnTravel','caravan','sail'].includes(p.cmd.type))correct=true
 }
 const others=Object.values(w.players).filter(q=>q!==a).map(q=>({...pose(q),id:q.id,age:now-q.seen,shelter:q.shelter||0,hp:q.hp,max:cap(q.profile),lv:level(q.profile.xp),weapon:q.profile.weapon,...(q.profile.livery?{livery:true}:{}),...(gleam(q.profile)?{glow:gleam(q.profile)}:{}),armor:q.profile.armor,duel:q.duel,group:q.group||'',sale:q.sale,path:q.profile.path,...(foxColor(q.profile)?{fox:foxColor(q.profile)}:{}),...(q.profile.look?{look:q.profile.look}:{}),...(q.profile.crown?{crown:true}:{}),plumes:q.profile.stormWings?2:q.profile.dawn.plumes||undefined}))
 const pools=Object.values(w.players).filter(q=>q.light&&(q===a||allied(q,a))&&close(q.light,a)<22).map(q=>q.light)
 return {id,now,
  ...(a.volt>now?{volt:a.volt}:{}),
  ...(a.rotor?.until>now&&a.profile.path===64?{rotor:a.rotor}:{}),
  ...(a.plasma?.until>now&&a.profile.path===65?{plasma:a.plasma}:{}),
  ...(a.stance?.until>now&&a.profile.path===62?{stance:a.stance}:{}),
  ...(a.tempo?.until>now&&a.profile.path===63?{tempo:a.tempo}:{}),
  ...(a.dream?.until>now&&a.dream.n?{dream:a.dream}:{}),
  ...(a.trail?.until>now&&a.profile.path===60?{trail:a.trail}:{}),
  ...(a.mirror?.until>now&&a.profile.path===61?{mirror:a.mirror}:{}),
  ...(a.voice?.until>now?{voice:a.voice}:{}),...(a.pendulum?.until>now&&a.profile.path===58?{pendulum:a.pendulum}:{}),...(a.hymn?{hymn:a.hymn}:{}),...(a.moonray>now?{moonray:a.moonray}:{}),...(a.blossom?.until>now&&a.profile.path===56?{blossom:a.blossom}:{}),...(a.recall?{recall:{id:a.recall.id,at:a.recall.at}}:{}),...(a.banner?.until>now?{banner:a.banner}:{}),...(a.blackMark?.until>now&&a.profile.path===55?{blackMark:a.blackMark}:{}),...(a.sprintStart?.until>now&&a.profile.path===52?{sprintStart:a.sprintStart}:{}),...(a.volley?{volley:{x:a.volley.x,z:a.volley.z,n:a.volley.n}}:{}),...(a.flare>now?{flare:a.flare}:{}),...(a.tether?.until>now&&a.profile.path===50?{tether:a.tether}:{}),...(a.pearl?{pearlSong:a.pearl.n}:{}),...(a.foam?.until>now&&a.foam.weapon===a.profile.weapon?{foam:a.foam.until}:{}),...(a.vow>now&&a.profile.path===48&&!a.duel?{vow:a.vow}:{}),...(a.lightSeed>now?{lightSeed:a.lightSeed}:{}),...(a.oath>now&&a.profile.path===44&&!a.duel?{oath:a.oath}:{}),...(a.rage?.until>now&&a.profile.path===42&&!a.duel?{rage:a.rage}:{}),...(a.thread?.until>now&&a.profile.path===41&&!a.duel?{thread:a.thread}:{}),...(a.forgeFire?.until>now&&a.profile.path===39&&!a.duel?{forgeFire:a.forgeFire}:{}),...(a.ink?.until>now&&a.profile.path===36&&!a.duel?{ink:a.ink}:{}),...(a.rippleUntil>now?{rippleUntil:a.rippleUntil}:{}),...(a.aegisEnd>now&&a.hp?{aegisEnd:a.aegisEnd}:{}),...(a.line?.until>now&&a.profile.path===29&&a.hp?{lineEnd:a.line.until}:{}),...(pools.length?{pools}:{}),...(a.echoEnd>now&&a.echoes&&a.hp&&a.profile.path===22?{echoes:a.echoes,echoEnd:a.echoEnd}:{}),...(a.bulwark>now&&a.blocks&&a.profile.path===20&&a.hp&&!a.duel?{bulwark:a.bulwark,blocks:a.blocks}:{}),...(a.haste>now&&a.profile.path===19&&a.hp&&!a.duel?{haste:a.haste}:{}),...(a.spirit?{summon:a.spirit.left}:{}),...(a.roses&&a.roseEnd>now&&a.profile.path===16?{roses:a.roses,roseEnd:a.roseEnd}:{}),...(a.shells&&a.shellEnd>now&&a.profile.path===15?{shells:a.shells,shellEnd:a.shellEnd}:{}),...(a.chain&&a.chainEnd>now?{chain:a.chain,chainEnd:a.chainEnd}:{}),...(a.counter>now?{counter:a.counter}:{}),anchor:a.revive||0,hostile:a.hostile||0,shelter:a.shelter||0,attacker:a.hostile>now?a.attacker||'':'',grave:a.grave||null,moon:moonFrame(w,a),group:a.group||'',ask:a.ask||'',sale:a.sale,guard:a.guard,slow:a.slow,burn:a.burn,mana:Math.floor(a.mana),
  chat:w.chat.filter(line=>!line.group||line.group===a.group).slice(-16),x:a.x,z:a.z,hp:a.hp,cd:a.cd,dead:a.dead,profile:a.profile,duel:a.duel,invite:a.invite,limit:a.limit,expires:a.expires,
  others,events:w.events.filter(e=>e.num>(p.after||0)),ordinal:w.ordinal,correct,message}
}
