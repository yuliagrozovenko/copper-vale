import {items,moves,tempestArc,irisWave,dreamWave,organWave,moonVeil,siege,dragonBreath,undertow,conjunction,bloomStorm,stormRange,gambit} from '../shared/rules.mjs'

// Shared by the rig and the effects. All times are visual, in seconds.
// Individual grips and the shape of the weapon still belong to hero.ts.
function style(kind:string,range:number):keyof typeof contacts{
 switch(kind){
   case 'hammer':case 'axe':case 'flail':case 'greatsword':case 'labrys':case 'pick':
   case 'halberd':case 'mace':case 'anchor':case 'flamberge':case 'poleaxe':return 'heavy'
   case 'trident':case 'lance':case 'rapier':case 'partisan':case 'estoc':return 'thrust'
   case 'dagger':case 'sabre':case 'claws':case 'crescent':case 'kukri':case 'twinblade':return 'dual'
   case 'bow':case 'warbow':case 'longbow':case 'yumi':case 'crossbow':
   case 'pistol':case 'cannon':case 'harpoon':return 'release'
   case 'harp':case 'violin':case 'lute':case 'lyre':case 'conch':case 'flute':
   case 'bell':case 'horn':return 'music'
   default:return range>7?'focus':'blade'
 }
}

// Keep the contact time within a short, readable window, even on a
// long recovery. An extra temper rank won't move the server hit frame.
const contacts={heavy:.284,thrust:.201,dual:.167,release:.153,music:.221,focus:.197,blade:.223}
// The primary missile and the victim's flash and sound share a clock.
// Returning discs reach the target halfway through their animation.
const travel:Record<string,number>={
 coil:.49,lute:.64,dreamorb:.61,lyre:.57,yumi:.46,censer:.46,longbow:.44,conch:.56,
 flute:.53,cards:.48,horn:.366,shuttle:.44,scepter:.41,brush:.38,boomerang:.64,
 bough:.41,parasol:.37,violin:.51,pistol:.28,harpoon:.49,mirror:.46,orb:.46,disc:.59
}
const bolts=new Set(['lantern','orrery','warbow','hourglass','grimoire','cannon','bow','crossbow','fan','harp','staff'])
// Ground-plane offset and height at release, in metres relative to the
// rig root. Tests project the actual end of the barrel through the rig.
const tips:Record<string,readonly [number,number]>={
 cannon:[1.49,1.38],pistol:[1.46,1.38],crossbow:[1.18,1.46],
 bow:[.62,1.38],warbow:[.62,1.38],longbow:[.62,1.38],yumi:[.62,1.38],harpoon:[.59,1.25]
}
const profiles=items.map(item=>{
 const move=moves[item.kind as keyof typeof moves]??moves.sword
 const family=style(item.kind,move.range)
 const duration=Math.min(.76,move.delay*.00087)
 const contact=Math.min(duration*.48,contacts[family])
 const bolt=bolts.has(item.kind)
 // Port and temple projectiles used to leave before the arm lifted.
 // Spend the first part of the old flight aiming. Keep arrival unchanged.
 const windup=!bolt&&family==='release'?contact-.024:0
 const release=bolt?contact-.024:windup
 const flight=bolt?.29:(travel[item.kind]??0)-windup
 const returns=item.kind==='boomerang'||item.kind==='disc'
 const impact=flight?release+flight*(returns?.5:1):contact
 return {family,duration,contact,impact,bolt,release,flight,tip:tips[item.kind],level:Math.max(0,Math.min(1,(item.level-1)/31))}
})
export const weaponProfile=(id:number)=>profiles[id]??profiles[0]
export type Profile=ReturnType<typeof weaponProfile>
export const temperRank=(n:number)=>Number.isInteger(n)&&n>0&&n<=8?n/8:0
export function force(profile:Profile,forge:number,special:boolean,charged:boolean){
 const temper=temperRank(forge)
 return .62+.34*profile.level+.41*temper+(special?.21:0)+(charged?.29:0)
}

// Match both halves at the same angular speed on contact. End with
// zero velocity. Evaluate only during an attack, with no pose allocations.
export function swingPhase(profile:Profile,elapsed:number,power:number){
 const {contact,duration}=profile
 if(elapsed>=duration)return 1
 if(elapsed<=0)return 0
 const early=elapsed<contact
 const span=early?contact:duration-contact
 const u=(early?elapsed:duration-elapsed)/span
 const slope=span*Math.min(3/(duration-contact),5.1+power*1.25)
 const f=.5*u*u*(3-slope+(slope-2)*u)
 return early?f:1-f
}

// Some boss radii are pattern IDs passed to the terrain shader.
// The outer line must match the playable area used by threat().
export function warningRadius(m:{kind:number,radius:number}){
 if(m.radius<30)return m.radius
 if(tempestArc(m)||irisWave(m)||dreamWave(m)||organWave(m)||moonVeil(m)||siege(m))return 15
 if(dragonBreath(m)||undertow(m)||conjunction(m))return 14
 if(bloomStorm(m))return stormRange
 if(gambit(m))return 0 // The chessboard has rectangular bounds.
 return m.radius
}

// A brief wrist rebound after contact, then a smaller counter-motion.
// Rank affects the pace independently of the weapon's level. Both ends
// have zero velocity, so an idle frame never inherits an angular offset.
export function recovery(profile:Profile,elapsed:number,forge:number){
 const {contact,duration,level}=profile
 if(elapsed<=contact||elapsed>=duration)return 0
 const rank=temperRank(forge)
 const u=(elapsed-contact)/(duration-contact)
 const window=16*u*u*(1-u)*(1-u)
 return (.13+.36*level+.49*rank)*window*Math.sin(Math.PI*u*(1.46+.47*rank+.18*level))
}

// A short, smooth transfer of weight after release, distinct from the slower
// wrist recovery. The end always fits inside the existing attack animation.
export function impulse(profile:Profile,elapsed:number,forge:number){
 const {contact,duration,level,family}=profile
 const age=elapsed-contact
 if(age<=0||elapsed>=duration)return 0
 const rank=temperRank(forge)
 const span=Math.min(duration-contact,(family==='heavy'?.242:family==='dual'?.139:.185)+level*.032+rank*.036)
 if(age>=span)return 0
 const u=age/span
 const t=u<.29?u/.29:(1-u)/.71
 return (.32+.26*level+.52*rank)*t*t*(3-2*t)
}

// Forward travel in metres inside the stance. The server position, hit
// radius, release time and cooldown always come from the original action.
const reachByFamily:Record<Profile['family'],number>={blade:.19,heavy:.218,thrust:.318,dual:.207,release:.103,focus:.084,music:.058}
export function attackStep(p:Profile,elapsed:number,forge:number,power:number){
 if(elapsed<=0||elapsed>=p.duration)return 0
 const {contact,duration,family,level}=p
 const advance=elapsed<contact
 // Finish planting just before the blade hits. Take time to push back
 // to guard. A heavy head stays over the lead foot longer than a knife.
 const u=advance?Math.min(1,elapsed/(.91*contact)):
   Math.min(1,(duration-elapsed)/((duration-contact)*(family==='heavy'?.69:.88)))
 const load=.79+.079*level+.088*temperRank(forge)+.085*power
 return reachByFamily[family]*load*u*u*(3-2*u)
}

// Several projectiles can land in a different order than they were fired.
// Keep only the next four visual reactions, without timers or per-hit nodes.
export class HitReactions {
 private times=new Float64Array(4)
 private count=0
 clear(){this.count=0}
 push(delay:number){
   let i=0
   while(i<this.count&&this.times[i]<delay)i++
   if(i===4)return
   if(this.count<4)this.count++
   for(let j=this.count-1;j>i;j--)this.times[j]=this.times[j-1]
   this.times[i]=delay
 }
 advance(dt:number){
   if(!this.count)return false
   let remaining=0
   for(let i=0;i<this.count;i++){
     const next=this.times[i]-dt
     if(next>1e-7)this.times[remaining++]=next
   }
   const contact=this.count!==remaining
   this.count=remaining
   return contact
 }
}
