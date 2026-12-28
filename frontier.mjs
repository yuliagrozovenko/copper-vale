import {resolveHit,tideHit} from './shared/tide.mjs'
import {perfectRange,allied,cap,classes,items,moves,power,nearestShrine,shrines,respawnDelay,standDelay,grace,pvpLock,skills} from './shared/rules.mjs'

export function restore(w,a,ratio,emit){
 if(!a.hp)return
 const before=a.hp,max=cap(a.profile)
 a.hp=Math.min(max,a.hp+Math.round(max*ratio))
 if(a.hp>before)emit(w,'heal',a.id,a.id,{points:a.hp-before})
}
export function fieldAttack(w,a,t,id,emit,hit){
 const now=w.clock
 const b=typeof id==='string'&&Object.hasOwn(w.players,id)?w.players[id]:null
 if(!b||a===b||!b.hp||now-b.seen>4500)return 'Противник недоступен'
 if(a.duel||b.duel)return 'Идёт дуэль'
 if(allied(a,b))return 'Это ваш союзник'
 if(b.shelter>now)return 'Противник под защитой'
 const p=a.profile,mv=moves[items[p.weapon].kind],school=classes[p.path]
 const cast=t==='pvpCast',special=t==='pvpSpecial'
 const distance=Math.hypot(a.x-b.x,a.z-b.z)
 const reach=cast?school.range:special&&(mv.range<4||items[p.weapon].kind==='trident'||items[p.weapon].kind==='lance'||items[p.weapon].kind==='flail'||items[p.weapon].kind==='glaive'||items[p.weapon].kind==='kukri'||items[p.weapon].kind==='labrys')?mv.radius:mv.range
 if(distance>reach+.5)return 'Подойдите ближе'
 if(a.cd.attack>now||special&&a.cd.special>now||cast&&a.cd.cast>now)return 'Умение восстанавливается'
 if(cast&&a.mana<30)return 'Нужно 30 маны'
 const retaliation=a.attacker===b.id&&a.hostile>now
 a.shelter=0
 a.battle=b.battle=now
 a.hostile=b.hostile=now+pvpLock
 b.attacker=a.id
 a.cd.attack=now+(cast?530:mv.delay)
 let rate=special?mv.rate*resolveHit(a,cap):1
 if(cast){
   a.mana-=30;a.cd.cast=now+school.cd
   rate=school.rate*(1+p.ranks[p.path]*.17)
   if(p.path===4){
     const old=a.hp;a.hp=Math.min(cap(p),old+Math.round(.18*cap(p)))
     if(a.hp>old)emit(w,'heal',a.id,a.id,{points:a.hp-old})
   }
   if(p.path===5&&b.hp>cap(b.profile)*.7)rate*=1.6
   if(p.path===6)b.guard=0
   if(p.path===8)a.cd.special=now
   if(p.path===9&&distance>=8)rate*=1.65
   if(p.path===10&&retaliation)rate*=1.5
   if(p.path===11)spring(w,a,emit)
   if(p.path===12)dawnShield(w,a)
   if(p.path===36)b.mana=Math.max(0,b.mana-10)
   if(p.path===38)rate*=1+.8*Math.max(0,1-a.hp/cap(p))
   if(p.path===42&&a.hp*2<cap(p))rate*=1.25
   if(p.path===64)rate*=1.18
   if(p.path===65)rate*=1.19
   if(p.path===62)rate*=1.19
   if(p.path===63)rate*=1.18
   if(p.path===60)rate*=1.2
   if(p.path===61)rate*=1.18
   if(p.path===58)rate*=1.2
   if(p.path===59)rate*=1.18
   if(p.path===56)rate*=1.19
   if(p.path===57)rate*=1.18
   if(p.path===54)rate*=1.18
   if(p.path===55)rate*=1.19
   if(p.path===52)rate*=1.17
   if(p.path===53)rate*=1.18
   if(p.path===50)rate*=1.15
   if(p.path===51)restore(w,a,.1,emit)
   if(p.path===48)a.guard=now+2000
   if(p.path===49&&a.cd.special>now)a.cd.special=Math.max(now,a.cd.special-2000)
   if(p.path===46&&b.hp<=cap(b.profile)*.35)rate*=1.2
   if(p.path===47)a.mana=Math.min(100,a.mana+10)
   if(p.path===44)a.guard=now+2000
   if(p.path===45){
     if(a.hp*2<cap(p))restore(w,a,.12,emit)
     else rate*=1.2
   }
   if(p.path===43)a.slow=0
   if(p.path===40&&b.guard>now)rate*=1.25
   if(p.path===41)a.guard=now+2000
   if(p.path===39)b.mana=Math.max(0,b.mana-15)
   if(p.path===37)b.guard=0
   if(p.path===34)restore(w,a,.12,emit)
   if(p.path===35&&perfectRange(distance)){rate*=1.25;a.cd.cast-=3000;emit(w,'bullseye',a.id,b.id)}
   if(p.path===32)a.guard=now+3000
   if(p.path===33){b.guard=0;b.mana=Math.max(0,b.mana-12)}
   if(p.path===30)restore(w,a,.1,emit)
   if(p.path===31)b.slow=now+3000
   if(p.path===28)b.slow=now+2000
   if(p.path===29)b.guard=0
   if(p.path===26)a.guard=now+2000
   if(p.path===27)restore(w,a,.1,emit)
   if(p.path===24)b.slow=now+4000
   if(p.path===25)a.mana=Math.min(100,a.mana+12)
   if(p.path===22)restore(w,a,.12,emit)
   if(p.path===23){const stolen=Math.min(14,b.mana);b.mana-=stolen;a.mana=Math.min(100,a.mana+stolen)}
   if(p.path===20)a.guard=now+3000
   if(p.path===21){b.guard=0;b.slow=now+1600}
   if(p.path===18)b.slow=now+2400
   if(p.path===19)a.mana=Math.min(100,a.mana+20)
   if(p.path===16)restore(w,a,.1,emit)
   if(p.path===17){b.guard=0;b.slow=now+1450}
   if(p.path===14)a.guard=now+2500
   if(p.path===15)b.mana=Math.max(0,b.mana-15)
   if(p.path===13)b.slow=now+2000
   if(p.path===7)stars(w,a,emit)
   if(p.path===0)a.guard=now+5000
   if(p.path===2)b.slow=now+1550
   if(p.path===3&&b.hp<cap(b.profile)*.5)rate*=2
   emit(w,'cast',a.id,p.path===0?a.id:b.id,{path:p.path,weapon:p.weapon,forge:p.forge[p.weapon]||0})
 }else{
   if(special){a.cd.special=now+skills.special;tideHit(a,cap,emit,w)}
   emit(w,'swing',a.id,b.id,{weapon:p.weapon,forge:p.forge[p.weapon]||0,special})
 }
 // A high-level opponent cannot one-shot a fresh hero. Armour still applies.
 hit(w,a,b,Math.min(cap(b.profile)*(cast?.46:special?.36:.22),power(p)*rate*.78))
}
export function fall(w,source,p,emit){
 const player=!!source.profile,now=w.clock
 p.dead=now+respawnDelay;p.v=p.j=p.burn=p.slow=p.guard=p.shelter=0
 delete p.volt;delete p.rotor;delete p.plasma;delete p.stance;delete p.tempo;delete p.trail;delete p.mirror;delete p.dream;delete p.voice;delete p.pendulum;delete p.hymn;delete p.blossom;delete p.recall;delete p.moonray;delete p.blackMark;delete p.banner;delete p.sprintStart;delete p.flare;delete p.volley;delete p.tether;delete p.pearl;delete p.foam;delete p.vow;delete p.lightSeed;delete p.spirit;delete p.light;p.echoes=p.bulwark=p.haste=p.roses=p.shells=p.chain=p.counter=p.hostile=0;p.parry=p.invite=p.ask=p.attacker=''
 p.grave={at:now,who:source.id,n:player?source.n:null,kind:player?-1:source.kind,shrine:nearestShrine(p.x,p.z)}
 p.profile.stats.deaths++
 if(player)source.profile.stats.pvp++
 emit(w,'ko',source.id,p.id,{pvp:player})
}
export function respawn(w,p,choice,emit){
 if(!p.dead||w.clock<(p.grave?.at??0)+standDelay)return 'Подождите немного'
 const index=choice===1&&p.grave?p.grave.shrine:0,shrine=shrines[index]
 p.dead=0;p.grave=null;p.shelter=w.clock+grace
 p.hp=cap(p.profile);p.mana=100;p.battle=0;p.regen=w.clock
 p.x=shrine.x;p.z=shrine.z;p.a=p.v=p.j=0;p.revive=w.clock;p.slack=1.65
 p.cd={attack:0,special:0,heal:0,cast:0,parry:0}
 emit(w,'revive',p.id,p.id,{x:p.x,z:p.z})
}

// The caster can charge nearby party members but never someone in a duel.
export function stars(w,a,emit){
 for(const q of Object.values(w.players)){
   if(q!==a&&(!a.group||q.group!==a.group||a.duel||q.duel||!q.hp||Math.hypot(q.x-a.x,q.z-a.z)>9))continue
   const old=q.mana
   q.mana=Math.min(100,q.mana+15)
   if(q.mana>old)emit(w,'starlight',a.id,q.id,{points:Math.round(q.mana-old)})
 }
}

export function dawnShield(w,a){
 for(const q of Object.values(w.players)){
   if(q!==a&&(!allied(q,a)||a.duel||q.duel||!q.hp||Math.hypot(q.x-a.x,q.z-a.z)>8))continue
   q.guard=Math.max(q.guard||0,w.clock+3000)
 }
}
export function spring(w,a,emit){
 for(const q of Object.values(w.players)){
   if(q!==a&&(!allied(q,a)||a.duel||q.duel||!q.hp||Math.hypot(q.x-a.x,q.z-a.z)>9))continue
   const max=cap(q.profile),points=Math.min(max-q.hp,Math.ceil(max*.13))
   if(points>0){q.hp+=points;emit(w,'heal',a.id,q.id,{points})}
 }
}
