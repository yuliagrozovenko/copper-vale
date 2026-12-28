// Combinations of the game's eleven recorded effects and short noise transients.
// Sound descriptions are independent of Web Audio so the entire catalogue is testable.
import {classes,foes,isBoss,items,moves,npcs,regionAt} from '../shared/rules.mjs'
import {deviceProfiles,deviceIndex} from './deviceProfiles'
import {weaponProfile,temperRank as forged,type Profile} from './kinetics'

export type Material='grass'|'wood'|'stone'|'snow'|'sand'|'water'|'steel'|'cloth'|'glass'|'wind'|'surf'|'embers'|'drizzle'|'flurry'|'creak'|'leaves'|'stream'|'hollow'|'hide'|'spark'|'edge'|'cord'|'plate'|'thunder'
export type Clip=number|Material
export type Emit=(clip:Clip,delay:number,level:number,rate:number,priority:number)=>void
export type EnemyPhase='slam'|'hit'|'fury'|'fall'|'wind'

// [duration, smoothing, body resonance (Hz), decay, grit]. The differences in
// contact texture are generated once per material, never once per step.
const materials:Record<Material,readonly number[]>={
 grass:[.17,.54,174,16,.47],wood:[.21,.31,171,24,.04],stone:[.15,.42,342,36,.12],
 snow:[.24,.63,206,14,.62],sand:[.19,.34,123,17,.47],water:[.29,.53,557,12,.23],
 steel:[.31,.86,1537,21,.11],cloth:[.16,.22,167,19,.32],glass:[.44,.74,2141,14,.06],
 wind:[1.64,.048,123,1.9,.05],surf:[1.81,.15,296,1.5,.14],embers:[1.21,.074,158,2.4,.62],
 drizzle:[1.85,.56,963,1.3,.46],flurry:[1.56,.23,118,1.4,.1],creak:[.61,.12,397,3.8,.22],
 leaves:[1.2,.36,721,2.2,.28],stream:[1.69,.34,634,1.5,.32],hollow:[1.53,.036,87,1.67,.09],
 thunder:[1.92,.083,82,1.02,.08],
 hide:[.256,.43,169,17,.14],spark:[.45,.64,1429,7,.54],
 edge:[.227,.39,681,8,.23],cord:[.194,.47,318,23,.09],plate:[.369,.73,1143,16,.47]
}
export const sampleRate=22050
// The slow low-passed beds do not need the bandwidth of a string snap.
const softBeds=new Set<Material>(['thunder','wind','surf','stream','flurry'])
export const textureRate=(kind:Material)=>softBeds.has(kind)?9000:materials[kind][0]>=1?14700:sampleRate
export function texture(kind:Material){
 const sampleRate=textureRate(kind)
 const [seconds,smoothing,hz,decay,grit]=materials[kind]
 const data=new Float32Array(Math.round(sampleRate*seconds))
 const background=seconds>=1,creak=kind==='creak'
 const attack=kind==='thunder'?.035:background?.36:creak?.055:kind==='cloth'?.023:.0035
 let seed=127*hz,lp=0,air=0,v=0,body=0,peak=0,grain=0
 const loss=kind==='spark'?.995:kind==='hide'?.984:creak?.992:kind==='glass'?.997:kind==='steel'?.994:kind==='wood'?.97:.922
 const k=2-2*Math.cos(Math.PI*2*hz/sampleRate)
 for(let i=0;i<data.length;i++){
   const t=i/sampleRate
   seed=(Math.imul(seed,1664525)+1013904223)>>>0
   const noise=seed/2147483648-1
   lp+=smoothing*(noise-lp)
   air+=.025*(lp-air)
   // Excite a damped body with the initial impact and add irregular grains.
   const resonance=creak?k*(1+.44*t+.19*Math.sin(46*t)):
     kind==='hide'?k*(1+.87*Math.exp(-32*t)):
     kind==='spark'?k*(1-.56*t+.09*grain):k
   v=loss*v-resonance*body+(t<.012?.13:.003)*(lp-air)
   body+=v
   grain=noise>.989?1:grain*.966
   let contact=(lp-air)*(.25+grit*grain)+(background?.04:kind==='glass'||kind==='steel'?1.8:.17)*body
   if(creak)contact=(body*2+.11*lp)*(.68+.32*Math.sin(52*t))
   else if(kind==='hide')contact=body*.39+(lp-air)*.61*Math.exp(-77*t)
   else if(kind==='spark'){
     // Distinct, irregular glass flecks against the air escaping the lantern.
     contact=body*.74+grain*(lp-air)*.51+noise*grain*grain*.28
   }
   else if(kind==='edge'){
     // Band-limited air pressure builds as the edge accelerates.
     const x=t/.227,pressure=Math.exp(-25*(x-.47)**2)
     contact=pressure*((lp-air)*.82+noise*.13*x+body*.059)
   }else if(kind==='cord'){
     // A short, falling snap followed by the limb settling.
     const phase=2*Math.PI*hz*(t+.0047*(1-Math.exp(-77*t)))
     contact=.36*Math.sin(phase)+.23*Math.sin(phase*2.08)+.81*(noise-air)*Math.exp(-123*t)
   }else if(kind==='plate'){
     // Two inharmonic modes of the plate plus the fast click of the rivets.
     const phase=2*Math.PI*hz*t
     contact=.33*Math.sin(phase)+.238*Math.sin(1.71*phase)*Math.exp(-14*t)
       +.18*Math.sin(.31*phase)+noise*(.83*Math.exp(-86*t)+grain*.12)
   }
   else if(kind==='thunder'){
     const roll=1+.37*Math.sin(16*t)+.21*Math.sin(31*t)
     contact=(air+lp*.23)*roll+(noise-lp)*.145*Math.exp(-14*t)
   }
   else if(kind==='embers')contact+=noise*grain*grain*.166
   else if(kind==='leaves')contact*=.65+.35*Math.cos(21*t+.43*Math.sin(13*t))
   else if(kind==='drizzle')contact+=(noise-lp)*grain*.38
   else if(kind==='stream')contact+=body*.64*grain
   else if(kind==='flurry')contact=lp-.62*air
   else if(kind==='hollow')contact=.44*contact+.31*air
   const env=Math.min(1,t/attack,(seconds-t)/(.25*seconds))*Math.exp(-t*decay)
   data[i]=contact*env
   peak=Math.max(peak,Math.abs(data[i]))
 }
 for(let i=0;i<data.length;i++)data[i]*=.68/peak
 return data
}

// Attack sample, playback rate, second contact, delay in milliseconds, contact rate.
// Entries are keyed by weapon kind rather than a character's current class.
type Strike=readonly [number,number,Clip,number,number]
const weapons:Record<string,Strike>={
 sword:[1,1,'steel',172,1.02],axe:[1,.68,'wood',191,.81],bow:[3,1,'cloth',69,1.36],staff:[4,.94,'wood',110,.84],
 dagger:[1,1.44,5,109,1.37],trident:[1,.92,'water',157,1.22],disc:[4,1.23,'steel',139,1.46],scythe:[1,.83,7,212,1.09],
 orb:[4,1.06,10,185,.82],sabre:[1,1.31,5,144,.89],crossbow:[3,.83,5,33,.88],katana:[1,1.37,'steel',121,1.27],
 fan:[4,1.19,'cloth',77,1.3],hammer:[1,.61,7,191,.95],harp:[4,1.31,10,205,1.1],lance:[1,1.08,'wood',154,1.15],
 cannon:[7,.67,0,271,.81],rapier:[1,1.28,5,153,1.3],grimoire:[4,.82,10,153,.97],flail:[1,.68,7,238,1.26],
 hourglass:[4,1.31,10,198,.94],bastard:[1,.78,9,197,1.04],warbow:[3,.74,'wood',103,.71],crescent:[1,1.28,1,179,.93],
 orrery:[4,.85,10,168,1.13],glaive:[1,.78,9,170,.98],lantern:[4,1.26,10,198,1.18],labrys:[1,.68,9,146,.89],
 mirror:[4,1.29,10,135,1.39],pistol:[6,1.26,1,52,.82],harpoon:[4,1.63,9,122,1.22],claws:[5,1.3,1,87,1.55],
 violin:[4,1.17,10,115,1.42],aegis:[6,1.04,7,90,1.3],parasol:[4,1.29,10,80,1.18],bough:[8,1.28,4,80,1.15],
 boomerang:[5,1.18,7,290,1.36],brush:[8,1.41,4,130,1.28],bell:[10,1.13,6,170,1.23],greatsword:[5,.97,6,160,1.04],
 scepter:[7,1.25,10,120,1.21],twinblade:[9,1.04,5,130,1.21],shuttle:[10,1.28,8,170,1.45],pick:[6,.91,9,146,1.04],
 horn:[8,.87,10,177,1.16],halberd:[6,.76,1,88,.8],cards:[1,1.66,4,96,1.16],kukri:[1,1.13,6,90,1.15],
 flute:[4,1.26,8,111,1.16],mace:[1,.72,7,138,.84],atlas:[8,1.19,4,120,1.4],anchor:[7,.61,1,148,.87],
 conch:[4,.69,8,140,1.14],partisan:[7,.78,9,139,.97],longbow:[3,.92,9,140,1.28],flamberge:[1,.8,7,160,.71],
 censer:[8,.82,4,130,1.23],naginata:[1,1.14,4,130,1.25],yumi:[3,.89,8,132,1.34],poleaxe:[1,.82,6,145,.84],
 lyre:[8,.97,9,160,1.24],sickle:[1,1.19,4,114,1.38],dreamorb:[7,1.41,9,126,.83],estoc:[1,1.42,4,98,1.54],
 lute:[9,1.16,7,161,1.28],rotor:[1,1.07,4,85,1.3],coil:[10,.89,8,88,.67]
}
const limit=(n:number)=>Math.max(0,Math.min(1,n))
const mass=(item:typeof items[number])=>.55*limit(item.level/32)+.45*limit((item.power||0)/324)
const variation=(seed:number)=>.77+.47*((seed*73+37)%211)/211
// Local actions play at .73, nearby ones at .52 or less. Keep the hero's
// initial contact audible even when a group strikes on the same frame.
const importance=(vol:number)=>vol>.52?3:2
// Recovery textures follow the same seven movement families as the rig.
// Each row holds a normal resonance, tempered one, charged one and target rate.
const responses:Record<Profile['family'],readonly [Clip,Clip,Clip,number]>={
 heavy:['stone','plate',7,.79],thrust:['steel','glass',6,1.19],
 dual:[5,'steel','glass',1.31],blade:['steel','glass',10,1.03],
 release:['wood','steel',5,1.18],focus:['cloth','glass',10,.94],
 music:['glass',4,8,1.09]
}
// Resolve item stats once. The shared impact time never changes with rank.
const attacks=items.map((item,id)=>{
 const voice=weapons[item.kind]
 if(!voice||!(item.kind in moves))return
 const profile=weaponProfile(id)
 const [clip,speed,second,ms,rate]=voice
 const weight=mass(item)
 const response=responses[profile.family]
 const string=['longbow','bow','warbow','crossbow','yumi'].includes(item.kind)
 const cut=profile.family==='blade'||profile.family==='dual'||profile.family==='thrust'||profile.family==='heavy'
 const lead=profile.release
 const follow=lead?0:Math.min(ms*.001,profile.contact*.85)
 return {clip,speed,second,rate,weight,response,profile,lead,follow,string,cut}
})
export function strike(emit:Emit,id:number,strong:boolean,vol:number,forge=0,charged=false){
 const a=attacks[id]
 if(!a)return
 const {clip,speed,second,rate,weight,response,profile,lead,follow}=a
 const edge=forged(forge),heavy=strong||charged
 const shape=(1-.17*weight)*(heavy?.89:1)*(1+.054*edge)
 const priority=importance(vol)
 // For a bolt the bowstring releases at the rig's release frame. Its quieter
 // preparatory layer starts first. Other weapons accelerate into the swing.
 emit(clip,lead,vol*.94,Math.max(.46,speed*shape),priority)
 if(a.string)emit('cord',lead,vol*(heavy?.53:.42),rate*(1+.17*edge-.13*weight),priority-1)
 else if(a.cut){
   const sweep=(1.34-.39*weight+.24*edge)*(profile.family==='dual'?1.16:1)
   // Place the peak air pressure just before contact at every playback rate.
   emit('edge',Math.max(0,profile.contact-.026-.096/sweep),vol*(heavy?.56:.421),sweep,priority-1)
 }else emit(second,follow*(1-.18*edge),vol*(heavy?.57:.44),rate*(1+.28*edge-.084*weight),priority-1)
 if(heavy||edge>=.5||weight>.72){
   const resonant=charged?response[2]:edge>=.75?response[1]:response[0]
   const recovery=profile.contact+.044+.052*weight-.024*edge
   emit(resonant,recovery,vol*(charged?.45:heavy?.38:.29),response[3]*(.87+.34*edge-.083*profile.level),priority-1)
 }
}

// Use the same strike as combat. Only the practice dummy is specific to the
// audition. No network request, combat event, progression or random damage.
export function audition(emit:Emit,id:number,special:boolean,forge:number,charged:boolean){
 const a=attacks[id]
 if(!a)return
 strike(emit,id,special,.73,forge,charged)
 const {response,profile,weight}=a
 const rate=response[3]*(1-.22*weight+.06*forged(forge))*(special?.91:1)
 emit('hide',profile.impact,charged?.76:special?.68:.59,rate,3)
}

const skills=[
 9,3,10,1,4,5,10,4,1,3,1,4,9,4,1,7,1,4,9,10,9,3,1,4,9,4,9,4,6,9,9,4,6,10,8,5,
 4,10,5,7,9,10,6,8,7,10,1,4,7,10,1,8,7,4,6,8,1,4,6,9,1,7,4,9,6,8
]
export function cast(emit:Emit,path:number,weapon:number,vol:number,forge=0){
 const skill=classes[path]
 if(!skill)return
 const a=attacks[weapon]||attacks[skill.weapon]
 if(!a)return
 const priority=importance(vol),edge=forged(forge)
 emit(skills[path],0,vol*.88,variation(path)*(1+.05*edge),priority)
 emit(a.clip,a.profile.bolt?a.lead:.081,vol*.59,a.speed*(1-.14*a.weight),priority-1)
 emit(a.second,a.profile.contact+.045,vol*.51,a.rate*(1+.28*edge),priority-1)
}

// Align each six-enemy chapter with its existing visual bestiary. Creatures
// with similar armour share that material, but have different timing and pitch.
const creatures=[
 1,4,7,9,2,10,6,10,7,2,10,6,0,4,2,10,7,6,9,10,5,4,7,6,9,4,0,10,5,6,9,4,6,10,0,6,
 2,4,7,10,1,6,1,4,7,10,0,6,2,4,7,10,1,6,1,4,7,10,9,6,9,3,6,1,7,10,1,3,7,1,9,10,
 1,4,9,3,1,10,4,7,10,3,4,10,4,7,9,3,6,10,9,4,7,3,6,10,4,10,6,3,9,10,3,10,6,4,9,7,
 4,5,6,8,9,10,5,7,6,8,9,10,5,10,7,8,6,9,3,7,6,10,9,4,6,8,7,10,6,9,7,8,6,4,1,9,
 1,6,9,4,7,10,1,8,7,9,6,4,9,4,7,6,8,10,1,9,7,8,6,10,6,9,7,4,1,8,1,7,6,8,4,9,
 4,9,1,7,6,8,4,1,6,7,1,9,4,6,1,8,4,10
]
export function mob(emit:Emit,kind:number,vol:number,phase:EnemyPhase='slam',delay?:number){
 if(!foes[kind])return
 const boss=isBoss(kind)||kind===7
 const rate=variation(kind)*(boss?.8:1)
 const impact=creatures[kind],priority=importance(vol)
 if(phase==='hit')emit(impact===1?'steel':0,delay??.104,vol*.53,rate*1.17,priority-1)
 else if(phase==='wind')emit(impact,.02,vol*.43,rate*.84,priority-1)
 else if(phase==='fall')emit(boss?2:6,(delay??0)+.02,vol*.73,rate*.83,priority-1)
 else if(phase==='fury')emit(9,0,vol*.84,rate*.82,priority)
 else{
   emit(impact,0,vol*.84,rate,boss?priority:priority-1)
   emit(boss?2:impact<4?'cloth':'steel',.057+.017*(kind%7),vol*(boss?.71:.42),rate*1.12,priority-1)
 }
}

// Role and object type determine material. Resolve once, outside the render loop.
export const greeting=npcs.map(({role})=>/мастер|литей|механик|кузнец|капитан|рыцарь|гвард|адмирал|оружейн/i.test(role)?'steel':
 /лес|садов|прях|тра[вк]|почт|карт|летопис|масоч|вышив/i.test(role)?'cloth':
 /вод|ловец|мор|лод|риф|озер|прилив|пруд/i.test(role)?'water':
 /торгов|хозя|кораб|провод/i.test(role)?'wood':'glass')
// Impact, accent variations and a low-priority texture for each visual family.
// The first two layers have a short attack to stay aligned with the two flashes.
type DevicePalette=readonly [Material,Clip,Clip,Material]
const mechanisms:Record<typeof deviceProfiles[number]['family'],DevicePalette>={
 fire:['wood',6,'stone','embers'],water:['water','glass',4,'stream'],
 wind:['cloth',3,'wood','wind'],gear:['steel','wood',6,'creak'],
 chime:['glass','steel',8,'hollow'],bloom:['grass','cloth','water','leaves'],
 light:['glass',4,8,'wind'],stone:['stone',6,'wood','hollow']
}
export const deviceSounds=deviceProfiles.map(({family,seed,accent,pulse})=>{
 const [touch,a,b,texture]=mechanisms[family]
 // Odd multipliers permute all 16-bit seeds, including adjacent object IDs.
 const rate=.78+.48*((seed*40503)&65535)/65536
 const response=.72+.65*((seed*21929)&65535)/65536
 return {touch,accent,pulse,texture,rate,response,echo:seed&1?a:b}
})
export function mechanism(emit:Emit,index:number,volume=1,ambient=false){
 const s=deviceSounds[index]
 if(!s||!(volume>0)||!Number.isFinite(volume))return
 const gain=Math.min(1,volume)
 if(ambient){
   emit(s.texture,0,.137*gain,4.1/s.pulse,0)
   emit(s.touch,s.accent,.126*gain,s.rate,0)
   return
 }
 const primary=gain>.5
 emit(s.touch,0,.64*gain,s.rate,primary?3:2)
 emit(s.echo,s.accent,.424*gain,s.response,primary?2:1)
 if(primary)emit(s.texture,0,.21*gain,4.1/s.pulse,1)
}
export function npc(emit:Emit,index:number){
 if(!npcs[index])return
 emit(greeting[index],0,.56,variation(index),2)
 emit(index%2?5:3,.052+.021*(index%5),.26,1.32-.33*variation(index),1)
}
export function device(emit:Emit,quest:number,x:number,z:number,volume=1){
 mechanism(emit,deviceIndex(quest,x,z),volume)
}
// The quiet orbit and pickup share a timbre, even before the pickup response
// comes back from the server. Keep these profiles in the order of rules.gems.
const shards:readonly [number,Material,number,number][]=[
 [.89,'grass',.09,1.29],[1.35,'water',.137,.94],[.71,'steel',.063,.78],
 [1.13,'wood',.095,1.41],[1.57,'cloth',.16,1.03]
]
export function crystal(emit:Emit,id:number,quiet=false){
 const [rate,accent,delay,speed]=shards[id]||shards[0]
 emit('glass',0,quiet?.239:.68,rate,quiet?0:2)
 emit(accent,delay,quiet?.123:.36,speed,quiet?0:2)
}
const cues:Record<string,readonly [Clip,number,number]>={
 lens:['glass',.69,1.06],light:[8,.59,1.47],loot:[5,.61,1.11],forge:[6,.69,.76],equip:['steel',.69,1.17],
 portal:[10,.49,.79],open:['cloth',.51,.91],back:['cloth',.39,1.39],quest:[8,.46,1.26],
 sell:[5,.6,1.35],potion:['water',.68,.78],buy:[5,.51,1.49],revive:[4,.57,.79]
}
export function cue(emit:Emit,type:string,seed=0){
 if(type==='gem')return crystal(emit,seed)
 if(!Object.hasOwn(cues,type))return
 const [sample,level,rate]=cues[type]
 emit(sample,0,level,rate*variation(Math.abs(seed)),type==='open'||type==='back'?1:2)
}

export function surface(x:number,z:number):Material{
 // The region label changes before the first and last planks. The deck
 // geometry spans all three lantern pairs, including the two approaches.
 if(Math.abs(x)<2.57&&z>=-6.5&&z<=12.5)return 'wood'
 const region=regionAt(x,z)
 if(region==='Медный мост')return 'grass'
 if(/мост|пристань|гавань|порт|причал|верфь|дорога/i.test(region))return 'wood'
 if(/снег|зимы|инея|ледян/i.test(region))return 'snow'
 if(/оазис|миражей|караванный|базар|соляной/i.test(region))return 'sand'
 if(/коса|грот|левиафана|брод|заводь|берег|озеро|затоплен/i.test(region))return 'water'
 if(/улицы|площадь|замка|двор|склеп|храм|собор|медный|башн|гнезд|амфитеатр|зал |плав|округ|святилище|ратуша|горнило|цитадель|обсерватория|чертог|квартал|вальгард|аббатство|шахт|кузниц|шпиль|маяк/i.test(region))return 'stone'
 return 'grass'
}

// Left and right at each bridge pier, from the meadow to the castle.
// Each housing has a different latch, pulse texture and diffuse afterglow.
type Lantern=readonly [Material,number,Material,number,Material,number]
const lamps:readonly Lantern[]=[
 ['wood',1.18,'spark',.83,'embers',1.23],['water',.89,'glass',1.17,'stream',1.16],
 ['grass',1.23,'spark',1.18,'hollow',1.29],['cloth',1.31,'steel',1.13,'leaves',.89],
 ['stone',1.16,'glass',.79,'embers',1.37],['glass',1.21,'spark',.67,'hollow',1.26]
]
export function lantern(emit:Emit,id:number,rank=0,finale=false,economy=false){
 const lamp=lamps[id]
 if(!lamp)return
 const [latch,click,pulse,flare,tail,decay]=lamp
 const edge=forged(rank)
 emit(latch,0,.411,click*(1-.076*edge),1)
 emit(pulse,.14,finale?.76:.6,flare*(1+.24*edge)*(finale?.91:1),finale?3:2)
 if(!economy)emit(finale?'spark':tail,finale?.31:.212,finale?.43:.187,
   finale?1.38-.24*edge:decay*(1+.12*edge),finale?2:1)
}

// Precompute armour and scabbard materials once, off the animation path.
const harness:Record<Profile['family'],readonly [Material,number]>={
 heavy:['steel',.92],blade:['hide',.57],thrust:['wood',.66],dual:['steel',.34],
 release:['wood',.46],focus:['cloth',.39],music:['hide',.43]
}
const armour=items.map((item,id)=>{
 if(item.kind!=='armor')return
 const plate=/латы|кираса|броня|кольчуга/i.test(item.name)
 const shell=/панцирь|чешуя/i.test(item.name)
 const material:Material=plate?'steel':shell?'hide':'cloth'
 const load=(plate?.32:shell?.22:.09)+.58*limit((item.def??0)/52)
 return {material,load,rate:variation(id)}
})
// Local and remote player armour. Reserve the first contact in crowded
// fights. The quiet rattle is optional and is never spent in economy mode.
export function armourHit(emit:Emit,armor:number,delay:number,vol:number,points:number,economy:boolean){
 const suit=armour[armor]??armour[7]!
 const hard=suit.material==='steel',strength=limit(points/72)
 const pitch=(1.17-.31*suit.load-.082*strength)*suit.rate
 emit(hard?'plate':'hide',delay,vol*(.51+.16*strength),pitch,importance(vol))
 if(!economy&&vol>.22)emit(suit.material,delay+.025+.024*suit.load,vol*.25,pitch*.87,1)
}
export function footstep(emit:Emit,x:number,z:number,contact:number,weapon=0,armor=7,rank=0,economy=false){
 if(contact!==1&&contact!==-1&&contact!==2)return
 const a=attacks[weapon]??attacks[0]!,suit=armour[armor]??armour[7]!
 const [loop,grip]=harness[a.profile.family]
 const edge=forged(rank),load=.48*suit.load+.31*grip+.21*a.weight
 const landing=contact===2,left=contact===-1
 const rate=(landing?.81:left?.985:1.074)*(1.04-.18*load+.036*edge)
 // The sole strikes first. Belts and metal continue moving briefly after
 // contact. In economy mode retain the weight cue in just the ground voice.
 emit(surface(x,z),0,landing?.57+.11*load:.244+.074*load,rate,landing?2:1)
 if(economy)return
 if(left||landing)emit(suit.material,.022+.019*suit.load,landing?.207:.079+.04*suit.load,suit.rate*(1.06-.18*load),1)
 if(!left)emit(loop,.047+.024*grip,landing?.163:.084+.024*edge,(1.08-.2*load+.31*edge)*a.response[3],1)
}

// A supplied contact is a pose event. Only legacy callers without a pose
// marker use the distance accumulator. Never replay a missed step on resume.
export function walker(emit:Emit){
 let px=NaN,pz=NaN,air=0,travel=0,heel=false,last=0
 return (x:number,z:number,jump:number,dt:number,economy=false,contact?:number,weapon=0,armor=7,rank=0)=>{
   const dx=x-px,dz=z-pz,d2=dx*dx+dz*dz
   px=x;pz=z
   const marked=contact!==undefined
   if(!(dt>0)||dt>(marked?.18:.25)||!Number.isFinite(x+z+jump)||
     (Number.isFinite(d2)&&d2>(marked?2.56:(dt*9+.18)**2))){
     last=travel=air=0
     return
   }
   if(jump>(marked?.016:.012)){air=Math.max(air,jump);last=travel=0;return}
   if(contact!==undefined){
     air=travel=0
     if(contact===last)return
     last=contact
     if(contact)footstep(emit,x,z,contact,weapon,armor,rank,economy)
     return
   }
   const landed=air>.18
   air=last=0
   if(!Number.isFinite(d2)||!landed&&d2<.000001){travel=0;return}
   const distance=Math.sqrt(d2)
   travel+=distance
   const stride=.73+.084*Math.min(7.25,distance/dt)
   if(!landed&&travel<stride)return
   travel=landed?0:travel-stride
   heel=!heel
   emit(surface(x,z),0,landed?.66:.29,landed?.79:heel?.96:1.074,1)
 }
}
