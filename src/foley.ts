// Combinations of the game's eleven recorded effects and short noise transients.
// Sound descriptions are independent of Web Audio so the entire catalogue is testable.
import {classes,foes,forgeLevels,isBoss,items,moves,npcs,regionAt} from '../shared/rules.mjs'
import {devices} from '../shared/tide.mjs'

type Material='grass'|'wood'|'stone'|'snow'|'sand'|'water'|'steel'|'cloth'|'glass'|'wind'|'surf'|'embers'
export type Clip=number|Material
export type Emit=(clip:Clip,delay:number,level:number,rate:number,priority:number)=>void
export type EnemyPhase='slam'|'hit'|'fury'|'fall'|'wind'

// [duration, smoothing, body resonance (Hz), decay, grit]. The differences in
// contact texture are generated once per material, never once per step.
const materials:Record<Material,readonly number[]>={
 grass:[.17,.54,174,16,.47],wood:[.21,.31,171,24,.04],stone:[.15,.42,342,36,.12],
 snow:[.24,.63,206,14,.62],sand:[.19,.34,123,17,.47],water:[.29,.53,557,12,.23],
 steel:[.31,.86,1537,21,.11],cloth:[.16,.22,167,19,.32],glass:[.44,.74,2141,14,.06],
 wind:[1.64,.048,123,1.9,.05],surf:[1.81,.15,296,1.5,.14],embers:[1.21,.074,158,2.4,.62]
}
export const sampleRate=22050
export function texture(kind:Material){
 const [seconds,smoothing,hz,decay,grit]=materials[kind]
 const data=new Float32Array(Math.round(sampleRate*seconds))
 const background=seconds>=1
 const attack=background?.36:kind==='cloth'?.023:.0035
 let seed=127*hz,lp=0,air=0,v=0,body=0,peak=0,grain=0
 const loss=kind==='glass'?.997:kind==='steel'?.994:kind==='wood'?.97:.922
 const k=2-2*Math.cos(Math.PI*2*hz/sampleRate)
 for(let i=0;i<data.length;i++){
   const t=i/sampleRate
   seed=(Math.imul(seed,1664525)+1013904223)>>>0
   const noise=seed/2147483648-1
   lp+=smoothing*(noise-lp)
   air+=.025*(lp-air)
   // Excite a damped body with the initial impact and add irregular grains.
   v=loss*v-k*body+(t<.012?.13:.003)*(lp-air)
   body+=v
   grain=noise>.989?1:grain*.966
   const contact=(lp-air)*(.25+grit*grain)+(background?.04:kind==='glass'||kind==='steel'?1.8:.17)*body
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
const forged=(n:number)=>Number.isFinite(n)?limit(n/forgeLevels.length):0
const mass=(item:typeof items[number])=>.55*limit(item.level/32)+.45*limit((item.power||0)/324)
const variation=(seed:number)=>.77+.47*((seed*73+37)%211)/211
// Local actions play at .73, nearby ones at .52 or less. Keep the hero's
// initial contact audible even when a group strikes on the same frame.
const importance=(vol:number)=>vol>.52?3:2
export function strike(emit:Emit,id:number,strong:boolean,vol:number,forge=0,charged=false){
 const item=items[id]
 if(!item||!(item.kind in moves))return
 const profile=weapons[item.kind]
 if(!profile)return
 const [clip,speed,second,ms,rate]=profile
 const weight=mass(item),edge=forged(forge),heavy=strong||charged
 // More mass gives a deeper initial contact. Tempering makes the second
 // transient brighter and closer without raising the output gain.
 const shape=(1-.17*weight)*(heavy?.89:1)
 const priority=importance(vol)
 emit(clip,0,vol*.95,speed*shape,priority)
 emit(second,ms*.001*(1-.18*edge),vol*(heavy?.68:.49),rate*(1+.28*edge-.084*weight),priority-1)
 if(heavy||edge>=.5||weight>.72){
   emit(charged?10:edge>=.75?'glass':heavy?7:'steel',.082+ms*.001,vol*(charged?.54:.32),.75+.48*edge+.12*weight,priority-1)
 }
}

const skills=[
 9,3,10,1,4,5,10,4,1,3,1,4,9,4,1,7,1,4,9,10,9,3,1,4,9,4,9,4,6,9,9,4,6,10,8,5,
 4,10,5,7,9,10,6,8,7,10,1,4,7,10,1,8,7,4,6,8,1,4,6,9,1,7,4,9,6,8
]
export function cast(emit:Emit,path:number,weapon:number,vol:number,forge=0){
 const skill=classes[path]
 if(!skill)return
 const wielded=items[weapon]||items[skill.weapon]
 const [attack,rate,material,delay,timbre]=weapons[wielded.kind]||weapons[items[skill.weapon].kind]
 const priority=importance(vol)
 emit(skills[path],0,vol*.88,variation(path),priority)
 emit(attack,.081,vol*.59,rate*(1-.14*mass(wielded)),priority-1)
 emit(material,.085+delay*.001,vol*.51,timbre*(1+.28*forged(forge)),priority-1)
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
export function mob(emit:Emit,kind:number,vol:number,phase:EnemyPhase='slam'){
 if(!foes[kind])return
 const boss=isBoss(kind)||kind===7
 const rate=variation(kind)*(boss?.8:1)
 const impact=creatures[kind],priority=importance(vol)
 if(phase==='hit')emit(impact===1?'steel':0,.042,vol*.53,rate*1.17,priority-1)
 else if(phase==='wind')emit(impact,.02,vol*.43,rate*.84,priority-1)
 else if(phase==='fall')emit(boss?2:6,.02,vol*.73,rate*.83,priority-1)
 else if(phase==='fury')emit(9,0,vol*.84,rate*.82,priority)
 else{
   emit(impact,0,vol*.84,rate,boss?priority:priority-1)
   emit(boss?2:impact<4?'cloth':'steel',.057+.017*(kind%7),vol*(boss?.71:.42),rate*1.12,priority-1)
 }
}

// Role and object type determine material. Resolve once, outside the render loop.
const greeting=npcs.map(({role})=>/мастер|литей|механик|кузнец|капитан|рыцарь|гвард|адмирал|оружейн/i.test(role)?'steel':
 /лес|садов|прях|тра[вк]|почт|карт|летопис|масоч|вышив/i.test(role)?'cloth':
 /вод|ловец|мор|лод|риф|озер|прилив|пруд/i.test(role)?'water':
 /торгов|хозя|кораб|провод/i.test(role)?'wood':'glass')
const objectSounds=devices.map(({name})=>/маяк|звон|колокол|чаш|струн|арф|гром|октав|дискант|флей|эхо|труб|терция|тенор|напев|лира|гул|бас/i.test(name)?8:
 /лент|лист|дерев|крона|росток|лепест|цветок|бутон|лили|семя|плод|роза/i.test(name)?'grass':
 /огонь|фонарь/i.test(name)?'embers':/мехи|ветер|туча|облако/i.test(name)?'wind':
 /камень|горы|дом|город/i.test(name)?'stone':/тетива/i.test(name)?3:
 /штурвал|мачта|рукоять|баллист|причал|таран|бочка|улей/i.test(name)?'wood':
 /дождь|вод|рек|море|родник|волна|струя|бакен|раковин|шлюз|источник/i.test(name)?'water':
 /клапан|колесо|лебёд|катушк|турбин|котёл|час|минут|секунд|флюгер/i.test(name)?'steel':'glass')
export function npc(emit:Emit,index:number){
 if(!npcs[index])return
 emit(greeting[index],0,.56,variation(index),2)
 emit(index%2?5:3,.052+.021*(index%5),.26,1.32-.33*variation(index),1)
}
export function device(emit:Emit,quest:number,x:number,z:number){
 const i=devices.findIndex(d=>d.quest===quest&&d.x===x&&d.z===z)
 if(i<0){emit(8,0,.54,1,2);return}
 emit(objectSounds[i],0,.69,variation(i),3)
 emit(objectSounds[i]==='steel'?6:4,.091+.021*(i%5),.42,variation(quest)*.96,2)
}
const cues:Record<string,readonly [Clip,number,number]>={
 lens:['glass',.69,1.06],light:[8,.59,1.47],gem:['glass',.68,1.39],loot:[5,.61,1.11],forge:[6,.69,.76],equip:['steel',.69,1.17],
 portal:[10,.49,.79],open:['cloth',.51,.91],back:['cloth',.39,1.39],quest:[8,.46,1.26],
 sell:[5,.6,1.35],potion:['water',.68,.78],buy:[5,.51,1.49],revive:[4,.57,.79]
}
export function cue(emit:Emit,type:string,seed=0){
 if(!Object.hasOwn(cues,type))return
 const [sample,level,rate]=cues[type]
 emit(sample,0,level,rate*variation(Math.abs(seed)),type==='open'||type==='back'?1:2)
}

export function surface(x:number,z:number):Material{
 const region=regionAt(x,z)
 if(/мост|пристань|гавань|порт|причал|верфь|дорога/i.test(region))return 'wood'
 if(/снег|зимы|инея|ледян/i.test(region))return 'snow'
 if(/оазис|миражей|караванный|базар|соляной/i.test(region))return 'sand'
 if(/коса|грот|левиафана|брод|заводь|берег|озеро|затоплен/i.test(region))return 'water'
 if(/улицы|площадь|замка|двор|склеп|храм|собор|медный|башн|гнезд|амфитеатр|зал |плав|округ|святилище|ратуша|горнило|цитадель|обсерватория|чертог|квартал|вальгард|аббатство|шахт|кузниц|шпиль|маяк/i.test(region))return 'stone'
 return 'grass'
}

const ambience=(x:number,z:number):Material=>{
 const place=regionAt(x,z)
 if(/огонь|кузниц|горнило|лавов|багряная|цитадель/i.test(place))return 'embers'
 if(/вод|озеро|берег|гавань|прилив|отлива|левиафана|кораллов|порт|грот|брод|верфь|заводь/i.test(place))return 'surf'
 return 'wind'
}

// Distance drives foot contacts. Standing against a wall, falling, and moving
// between shrines cannot queue a burst of missed steps after the transition.
export function walker(emit:Emit){
 let px=NaN,pz=NaN,air=0,travel=0,heel=false,breeze=2,ambientTick=0
 return (x:number,z:number,jump:number,dt:number,economy=false)=>{
   const dx=x-px,dz=z-pz,d2=dx*dx+dz*dz
   px=x;pz=z
   if(!Number.isFinite(d2)||!(dt>0)||dt>.25||d2>(dt*9+.18)**2){
     travel=air=0;breeze=2
     return
   }
   if(!economy&&(breeze-=dt)<=0){
     emit(ambience(x,z),0,.136,.93+(ambientTick%3)*.07,0)
     breeze=5.8+(++ambientTick%5)*.753
   }
   if(jump>.012){air=Math.max(air,jump);travel=0;return}
   const landed=air>.18
   air=0
   if(!landed&&d2<.000001){travel=0;return}
   const distance=Math.sqrt(d2)
   travel+=distance
   const stride=.73+.084*Math.min(7.25,distance/dt)
   if(!landed&&travel<stride)return
   travel=landed?0:travel-stride
   heel=!heel
   emit(surface(x,z),0,landed?.66:.29,landed?.79:heel?.96:1.074,1)
 }
}
