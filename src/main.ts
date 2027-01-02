declare const __PRODUCTION__: boolean
import {panelNavigation} from './panelNavigation'
import {bridgeLights} from './bridge'
import {lanterns,lanternMask,allLights,bridgePrize,lightCount} from '../shared/lanterns.mjs'
import {practiceHall} from './practice'
import {power} from '../shared/rules.mjs'
import {performanceRun} from './performanceRun.mjs'
import {deviceMotion} from './deviceMotion'
import {deviceIndex} from './deviceProfiles'
import {frameBudget,softwareFallback,networkFrames} from './frameBudget.mjs'
import {guestPollTimeout,liveWindow,worldTimeout} from './worldPoll.mjs'
import {warningRadius,weaponProfile} from './kinetics'
import {commission,inAurora} from '../shared/aurora.mjs'
import {sunfall} from './sunfall'
import {atmosphere} from './sky'
import {dawnStep,dawnHunting,dawnSpeaker,dials,lenses,atDial,moonKind} from '../shared/dawn.mjs'
import {trackDawn} from './dawn'
import {products,cosmeticQuests,weaponGlows} from '../shared/store.mjs'
import {routePage,breaksMuted,muteBreaks,skipRepeat} from './voyage'
import {complete,trackedJob,strikesNeeded,foxColor,current,contracts,pendingDevice,deviceHere} from '../shared/tide.mjs'
import {safeForBreak} from '../shared/store.mjs'
import {unpack} from '../shared/wire.mjs'
import {nearestStone,placeCrystals,stones,trailMarker} from './relics'
import {skinned} from './wildRig'
import {combatCamera} from './combatCamera'
import {Engine} from '@babylonjs/core/Engines/engine'
import {Scene} from '@babylonjs/core/scene'
import {FreeCamera} from '@babylonjs/core/Cameras/freeCamera'
import {Vector3,Vector4,Matrix} from '@babylonjs/core/Maths/math.vector'
import {abs,clamp,cos,exp,hypot,max,min,PI,sin,tau,atan2} from './geo'
import {world} from './world'
import {ground,walkable,left,right,obstacles,path} from './land'
import {npcArmor,capes,hero} from './hero'
import {creature,effects,type MobState} from './actors'
import {blocksCamera} from './land'
import {sound} from './sound'
import {identity as portalIdentity,playURL,xsenplay} from './xsenplay'
import {welcome,failed,isMuted,bindMute} from './welcome'
import {requestFrame,solo,preference,useMember} from './edition'
import {perfectRange,tempestArc,beaconDist,chargeSide,irisWave,irisGap,dreamWave,havenX,havenDistance,organWave,aisle,moonVeil,moonSide,inSilver,siege,sealAt,sealZ,dragonBreath,leeSide,leeMargin,sheltered,undertow,calmRadius,calmWidth,onReefRing,conjunction,sunSeals,sealGuide,bloomStorm,springX,springZ,gambit,safeSquare,onBoard,polarStorm,runeCover,peacockEye,smelting,stillWater,calmWindow,threat,rootWave,leapWindow,squall,updraft,requiem,inLight,gleam,isBoss,onMoon,allied,foes,tasks,npcs,classes,items,jobs,jobNPC,regionAt,monsterSkill,tier,rarity} from '../shared/rules.mjs'
import {$,names,nick,note,reward,gameUI,move,nextWeapon,type Packet,type Snapshot,type Cmd,type BattleEvent} from './interface'
const view=$<HTMLCanvasElement>('view'),panel=$<HTMLDialogElement>('panel')
const mobile=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0
document.body.classList.toggle('mobile',mobile)
const hex=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('')
// Some identity providers return to the root. Preserve the chosen shard across top-level navigation.
try{
 const previous=!solo&&sessionStorage.getItem('vale.return')
 if(previous&&!location.search&&/^[a-z0-9]{5,12}$/.test(previous))history.replaceState(null,'','?r='+previous)
 if(!solo)sessionStorage.removeItem('vale.return')
}catch{}
const room=solo?'valley':new URLSearchParams(location.search).get('r')?.match(/^[a-z0-9]{5,12}$/)?.[0]||'valley'
const setting=(k:string,d:string)=>{try{return localStorage.getItem(preference('valley.'+k))||d}catch{return d}}
const save=(k:string,v:string)=>{try{localStorage.setItem(preference('valley.'+k),v)}catch{}}
let x=0,z=-16,angle=0,pitch=-.023,zoom=6.85
let heading=0,velX=0,velZ=0,v=0,jump=0,vy=0,t=0
let n=0,c=0
function restoreView(){
 zoom=clamp(Number(setting('zoom','6.85')),3,9)
 c=clamp(parseInt(setting('cape','0'))||0,0,5)
}
// Simultaneous tabs claim different browser saves. The first tab always resumes the main hero.
async function acquireProfile(){
 const acquire=(slot:number):Promise<string>=>new Promise(resolve=>{
   const name='hero.'+slot
   const load=()=>{const old=setting(name,'');if(/^[a-f0-9]{32}$/.test(old))return old;const k=hex();save(name,k);return k}
   if(!navigator.locks){resolve(load());return}
   navigator.locks.request('vale-'+room+'-'+slot,{ifAvailable:true},async lock=>{
     if(!lock){resolve(slot<12?acquire(slot+1):hex());return}
     resolve(load());await new Promise<void>(done=>addEventListener('pagehide',()=>done(),{once:true}))
   }).catch(()=>resolve(load()))
 })
 return acquire(0)
}
const count=(num:number)=>num+' '+(num===1?'игрок':num<5?'игрока':'игроков')+' в мире'
function norm(a:number){return atan2(sin(a),cos(a))}
async function start(){
 const portal=portalIdentity(accountChanged)
 const key=solo?window.valeSolo.key:await acquireProfile(),session=hex().slice(0,12)
 let retired=false,seq=0,latency=0,previousReply=0,inspection=false,portraitView=false
 const latestInput={x:0,z:-16}
 if(solo)restoreView()
 const music=sound()
 if(!solo)music.pause(true,'identity')
 const syncMute=()=>{
   music.pause(isMuted(),'mute')
 }
 syncMute()
 addEventListener('blur',()=>music.pause(true,'focus'))
 addEventListener('focus',()=>music.pause(false,'focus'))
 const saveError=$<HTMLDialogElement>('saveError')
 saveError.oncancel=e=>e.preventDefault()
 $('retrySave').onclick=()=>{
   saveError.close()
   setMenuPause(panel.open)
   void send()
 }
 function setMenuPause(active:boolean){
   if(solo)window.valeSolo.menu(active)
   music.pause(active,'menu')
 }
 $('toTitle').onclick=()=>welcome(()=>{syncMute();panel.close()},state?.profile.xp)

 const ad=$<HTMLDialogElement>('adTest')
 let adTimer=0,adEnd=0
 ad.addEventListener('close',()=>{clearTimeout(adTimer);clearInterval(adEnd);music.pause(false)})
 if(typeof __PRODUCTION__==='undefined'||!__PRODUCTION__){
   $('adClose').onclick=()=>ad.close()
   $('adMute').onclick=()=>{muteBreaks(true);ad.close()}
 }
 n=parseInt(key.slice(0,4),16)%names.length
 const engine=new Engine(view,true,{stencil:false,adaptToDeviceRatio:false,preserveDrawingBuffer:false,powerPreference:'high-performance'})
 engine.renderEvenInBackground=false
 const s=new Scene(engine),cam=new FreeCamera('Камера',new Vector3(0,3,-22),s)
 cam.inputs.clear();cam.minZ=.065;cam.maxZ=275;cam.fov=.94
 s.activeCamera=cam;s.skipPointerMovePicking=true
 const lighting=$<HTMLSelectElement>('lighting')
 lighting.value=setting('lighting','auto')
 lighting.onchange=()=>save('lighting',lighting.value)
 const weather=$<HTMLSelectElement>('weather')
 weather.value=setting('weather','auto')
 weather.onchange=()=>save('weather',weather.value)
 const layout=$<HTMLSelectElement>('thumbLayout')
 const layoutChoices={weapon:['special','heal','cast'],spell:['cast','heal','special'],potion:['heal','cast','special']}
 const applyLayout=()=>{
   const slots=layoutChoices[layout.value as keyof typeof layoutChoices]||layoutChoices.weapon
   slots.forEach((key,i)=>$(key).dataset.slot=['special','heal','cast'][i])
 }
 layout.value=setting('thumbLayout','weapon')
 applyLayout()
 layout.onchange=()=>{applyLayout();save('thumbLayout',layout.value)}
 const touchSize=$<HTMLSelectElement>('touchSize'),motionMode=$<HTMLSelectElement>('motionMode')
 const systemMotion=matchMedia('(prefers-reduced-motion: reduce)')
 let reduced=false
 const applyPreferences=()=>{
   reduced=motionMode.value==='reduce'||motionMode.value!=='full'&&systemMotion.matches
   document.body.classList.toggle('reducedMotion',reduced)
   document.body.dataset.motionMode=motionMode.value
   document.body.dataset.touchSize=touchSize.value
 }
 for(const field of [touchSize,motionMode]){
   const key=field===touchSize?'touchSize':'motionMode'
   field.value=setting(key,field===touchSize?'normal':'auto')
   field.onchange=()=>{reset();save(key,field.value);applyPreferences()}
 }
 systemMotion.addEventListener?.('change',applyPreferences)
 applyPreferences()
 const leftHand=$<HTMLButtonElement>('leftHand')
 let mirrored=setting('leftHand','0')==='1'
 function handLayout(){
   document.body.classList.toggle('leftHand',mirrored)
   leftHand.textContent=mirrored?'Вкл.':'Выкл.'
   leftHand.setAttribute('aria-pressed',String(mirrored))
 }
 handLayout()
 leftHand.onclick=()=>{reset();mirrored=!mirrored;handLayout();save('leftHand',mirrored?'1':'0')}
 const lens=combatCamera()
 const battleView=$<HTMLSelectElement>('battleView')
 battleView.value=setting('battleView','assist')
 battleView.onchange=()=>save('battleView',battleView.value)
 const lookSpeed=$<HTMLSelectElement>('lookSpeed')
 lookSpeed.value=setting('lookSpeed','normal')
 let sensitivity=1
 function setSensitivity(){
   sensitivity=lookSpeed.value==='slow'?.62:lookSpeed.value==='fast'?1.5:1
 }
 setSensitivity()
 lookSpeed.onchange=()=>{setSensitivity();save('lookSpeed',lookSpeed.value)}
 const combatDetail=$<HTMLSelectElement>('combatDetail')
 combatDetail.value=setting('combatDetail','auto')
 combatDetail.onchange=()=>save('combatDetail',combatDetail.value)
 const economy=()=>combatDetail.value==='low'||combatDetail.value!=='high'&&(quality.value==='low'||res<.8||mobile)
 const budget=frameBudget(),meter=performanceRun()
 const measureBtn=$('measureRun'),report=$('runReport')
 let previousRun='',runMode=''
 function cancelRun(){
   if(!meter.active)return
   meter.stop();measureBtn.setAttribute('aria-pressed','false');measureBtn.textContent='Начать замер'
   report.textContent='Замер остановлен. Повторите его в выбранном режиме.'
 }
 measureBtn.onclick=()=>{
   if(meter.active){cancelRun();return}
   runMode=(quality.value==='low'?'Экономная':quality.value==='high'?'Высокая':'Авто')+' · '+(limit.value==='auto'?'по экрану':limit.value+' FPS')
   meter.begin();measureBtn.setAttribute('aria-pressed','true')
   measureBtn.textContent='Остановить замер'
   report.textContent='Идёт замер. В меню он приостановлен.'
   panel.close()
   note('Замер на 12 с · пробегите привычный маршрут')
 }
 function recordFrame(seconds:number){
   const r=meter.sample(seconds)
   if(!r)return
   const frame=runMode+' · '+Math.round(r.fps)+' FPS · 95% кадров до '+(r.p95===1000?Math.ceil(r.worst):r.p95)+' мс'
   const detail='Самый долгий кадр — '+Math.ceil(r.worst)+' мс. Дольше 50 мс — '+r.long+' из '+r.count+'.'
   const net=solo?'':(r.latency===null?' Не было ответов сервера.':' Средний ответ сервера — '+Math.round(r.latency)+' мс.')+' Ошибок обмена — '+r.errors+'.'
   report.textContent=frame+'. '+detail+net+(previousRun?' Прошлый замер · '+previousRun+'.':'')
   previousRun=frame
   measureBtn.setAttribute('aria-pressed','false');measureBtn.textContent='Повторить замер'
   note('Замер готов · '+Math.round(r.fps)+' FPS · Подробнее в настройках')
 }
 const limit=$<HTMLSelectElement>('frameLimit')
 const setLimit=()=>{
   const value=Number(limit.value)
   engine.maxFPS=value===30||value===45||value===60?value:undefined
 }
 limit.value=setting('frameLimit','auto')
 setLimit()
 limit.onchange=()=>{cancelRun();setLimit();save('frameLimit',limit.value);budget.reset()}
 const quality=$<HTMLSelectElement>('quality')
 quality.value=setting('quality','auto')
 const renderer=engine.getGlInfo().renderer
 const network=networkFrames(renderer,solo)
 const softwareAuto=()=>softwareFallback(renderer,quality.value)
 const startScale=()=>softwareAuto() ? .58 : 1
 let res=startScale()
 function resize(){
  budget.reset()
  let px=innerWidth*innerHeight
  const factor=quality.value==='high'?min(2,devicePixelRatio):quality.value==='low'?.72:min(devicePixelRatio,mobile?1.44:1.28)
  engine.setHardwareScalingLevel(1/(min(factor,Math.sqrt((quality.value==='high'?4000000:softwareAuto()?460800:mobile?1030000:2100000)/px))*res))
  engine.resize()
  cam.fov=innerWidth/innerHeight<.81?1.12:.94
 }
 resize();addEventListener('resize',resize)
 const compactModels=()=>quality.value==='low'||softwareAuto()||mobile&&quality.value==='auto'
 quality.onchange=()=>{
   cancelRun();save('quality',quality.value);res=startScale();resize()
   if(player.compact!==compactModels())changeCape()
 }
 const {mat,update}=world(s,compactModels())
 const solarLight=new Vector4(),castShadows=sunfall(mat)
 let thunderBearing=NaN
 const sky=atmosphere(s,mat,mobile||quality.value==='low'||softwareAuto(),solarLight,b=>{thunderBearing=b})
 const spawnColor=c
 let player=hero(s,mat,c,0,7,false,-1,0,0,false,0,false,compactModels())
 const relics=placeCrystals(s,mat),gemGuide=trailMarker(s,mat)
 const lamps=bridgeLights(s,mobile||quality.value==='low'||softwareAuto(),mat)
 let lightTrail=false,lightIndex=-1
 let following=false,trailIndex=-1
 const inMeadow=()=>Math.abs(x)<25&&z>=-31&&z<=32
 function updateTrail(){
   const list=state?.profile.gems
   trailIndex=list&&following&&inMeadow()?nearestStone(x,z,list):-1
   if(list?.length===relics.length)following=false
   const mask=lanternMask(state?.profile)
   if(mask===allLights)lightTrail=false
   lightIndex=-1
   if(lightTrail&&inMeadow()){
     let best=Infinity
     for(const lamp of lanterns)if(!(mask&(1<<lamp.index))){
       const d=(lamp.pad-x)**2+(lamp.z-z)**2
       if(d<best){best=d;lightIndex=lamp.index}
     }
   }
 }
 const trailButton=$<HTMLButtonElement>('gemTrail')
 trailButton.onclick=()=>{
   if(!state||!following&&(!inMeadow()||state.profile.gems.length===relics.length))return
   following=!following;lightTrail=false;updateTrail();panel.close()
   if(trailIndex>=0)note(stones[trailIndex].name+' · следуйте за золотыми стрелками')
   else note('Поиск кристаллов выключен')
 }
 const lightButtons=[$<HTMLButtonElement>('bridgeTrail'),$<HTMLButtonElement>('bridgeTask')]
 function showLights(){
   const mask=lanternMask(state?.profile),n=lightCount(mask)
   const txt='Огни Медного моста · '+n+' / 6'
   const guide=mask===allLights?'Награда получена':lightTrail?'Скрыть путь':!inMeadow()?'Вернитесь на Южный луг':'Показать путь'
   for(const button of lightButtons){
     const label=txt+' · '+guide
     if(button.textContent!==label)button.textContent=label
     button.disabled=!state||mask===allLights||!lightTrail&&!inMeadow()
     button.setAttribute('aria-pressed',String(lightTrail))
   }
 }
 for(const button of lightButtons)button.onclick=()=>{
   if(!state||lanternMask(state.profile)===allLights||!lightTrail&&!inMeadow())return
   lightTrail=!lightTrail;following=false;updateTrail();panel.close()
   note(lightIndex<0?'Поиск фонарей выключен':'Встаньте на светящийся знак · '+lanterns[lightIndex].name)
 }
 type Guest={model:ReturnType<typeof hero>,p:Packet,goal:Packet,tag:HTMLElement,last:number,dx:number,dz:number}
 const guests=new Map<string,Guest>()
 const fx=effects(s,mat,false,()=>!reduced&&!economy()),mechanisms=deviceMotion(s,mat)
 let currentDevice=-1
 const enemies=new Map<string,{model:ReturnType<typeof creature>,q:MobState,tag:HTMLElement}>()
 let connected=false,joined=false,requesting=false,resumePending=false,lastNet=-10000,failures=0,after=0
 let tracked=-1
 // Quest givers change with the authoritative profile, not camera movement.
 const speakers=new Set<number>()
 let state:Snapshot|undefined,offset=0,selected='',held=false,repeatAt=0,lockUntil=0,shake=0
 let pinned='',displayed=''
 let openedAt=0,pvp='',pending:{skill:string,until:number}|undefined
 let smoothX=0,smoothZ=0
 function clearAim(){
   pinned=pvp=selected='';held=false;pending=undefined;discardCombat(true)
   $('aim').hidden=true
 }
 function lockPlayer(id:string){
   if(!state||!state.hp||state.duel)return
   const other=guests.get(id)?.goal
   if(!other||!other.hp||other.duel||allied(state,other)){
     note('Выберите живого героя вне группы и дуэли');return
   }
   clearAim();pvp=id;selected=id
   updateAim()
 }
 function nearPlayers(){
   return state?state.others.filter(o=>o.hp&&!o.duel&&!allied(state!,o)&&o.age<4300&&hypot(o.x-x,o.z-z)<26)
    .sort((a,b)=>hypot(a.x-x,a.z-z)-hypot(b.x-x,b.z-z)):[]
 }
 function cyclePlayer(){
   const list=nearPlayers()
   if(!list.length){clearAim();note('Нет соперников в радиусе 26 м');return}
   const recent=state?.attacker
   const first=!pvp&&recent&&list.find(q=>q.id===recent)
   lockPlayer((first||list[(list.findIndex(o=>o.id===pvp)+1)%list.length]).id)
 }
 function updateAim(){
   const f=state
   if(!f)return
   const other=guests.get(pvp)?.goal
   if(pvp&&(!other||!f.hp||!other.hp||f.duel||other.duel||allied(f,other)||other.age>4500||hypot(other.x-x,other.z-z)>30))clearAim()
   const available=!!f.hp&&!f.duel&&f.others.some(q=>q.hp&&!q.duel&&!allied(f,q)&&q.age<4300&&(q.x-x)**2+(q.z-z)**2<676)
   $('aimPlayer').hidden=!available
   $('aimPlayer').classList.toggle('hostile',f.hostile>f.now)
   $('aim').hidden=!pvp
   if(!pvp||!other)return
   const d=hypot(other.x-x,other.z-z)
   $('aimName').textContent=nick(other.n,other.id)+' · '+classes[other.path].name+' '+other.lv
   $('aimLife').style.width=100*other.hp/other.max+'%'
   $('aimRange').textContent=other.shelter>f.now?'Защита · '+Math.ceil((other.shelter-f.now)/1000)+' с':other.hp+' / '+other.max+' HP　'+d.toFixed(1)+' м'
 }
 $('aimPlayer').onclick=cyclePlayer
 $('clearAim').onclick=clearAim
 $('friends').addEventListener('click',e=>{
   const id=(e.target as Element).closest('button')?.dataset.target
   if(id){panel.close();lockPlayer(id)}
 })
 function showBreak(preview:boolean){
   if(typeof __PRODUCTION__!=='undefined'&&__PRODUCTION__)return
   if(ad.open||document.hidden)return
   if(!state||!safeForBreak(state)){
     if(preview)note('Пауза доступна только в безопасном месте без других игроков')
     return
   }
   $('breakHeading').textContent=preview?'Пример паузы':'Награда получена'
   $('breakText').textContent=preview?'Только демонстрация. Рекламная сеть отключена.':'Задание сохранено. Рекламная сеть отключена.'
   $('adClose').textContent=preview?'Вернуться к условиям':'Вернуться в игру'
   $('adMute').hidden=preview
   reset();ad.showModal();music.pause(true)
   const until=performance.now()+4000
   const countdown=()=>{
     const seconds=Math.max(0,Math.ceil((until-performance.now())/1000))
     $('adClock').textContent='Автовозврат через '+seconds+' с'
   }
   countdown()
   adEnd=window.setInterval(countdown,1000)
   adTimer=window.setTimeout(()=>ad.close(),4000)
 }
 const ui=gameUI(enqueue,openPanel,()=>showBreak(true))
 const navigation=panelNavigation(openPanel)
 const warnings:MobState[]=[],engaged:MobState[]=[]
 const locals=npcs.map(npc=>{
   const tag=addTag();tag.hidden=true
   return {distance:Infinity,nextIdle:0,model:undefined as ReturnType<typeof hero>|undefined,tag,npc}
 })
 // NPCs have fixed positions. Refresh candidates only after crossing a
 // two metre margin, including teleports. Keep tags and poses in sync.
 const nearbyNPCs:number[]=[]
 let lastNpcX=Infinity,lastNpcZ=Infinity
 const queue:{cmd:Cmd,expires:number}[]=[]
 function discardCombat(pvpOnly=false){
   for(let i=queue.length-1;i>=0;i--){
     if(queue[i].expires!==Infinity&&(!pvpOnly||queue[i].cmd.type.startsWith('pvp')))queue.splice(i,1)
   }
 }
 const clock=()=>solo?window.valeSolo.now():performance.now()+offset
 function enqueue(type:string,arg:string|number=0){
   if(solo&&(window.valeSolo.paused||saveError.open))return
   if(!connected){note('Подключаемся к миру…');return}
   if(queue.length>=4||queue.some(q=>q.cmd.type===type))return
   const expires=/attack|special|cast|parry|beacon|leap/i.test(type)?performance.now()+850:Infinity
   queue.push({cmd:{type,arg,nonce:hex().slice(0,12)},expires})
   if(!requesting)void send()
 }
 function addTag(){const tag=document.createElement('span');tag.className='tag';$('labels').appendChild(tag);return tag}
 function remove(id:string){let obj=guests.get(id);if(obj){obj.model.dispose();obj.tag.remove();guests.delete(id)}}
 function position(id:string){
   if(!id)return
   if(id===state?.id)return player.root.position
   return guests.get(id)?.model.root.position||enemies.get(id)?.model.loc
 }
 const labels=new WeakMap<HTMLElement,{title:HTMLElement,bar:HTMLElement,who:string,classes:string,hp:number,maxHP:number}>()
 function label(el:HTMLElement,who:string,hp:number,maxHP:number,classes:string){
   let last=labels.get(el)
   if(!last){
     last={title:document.createElement('span'),bar:document.createElement('b'),who:'',classes:'',hp:-1,maxHP:-1}
     labels.set(el,last);el.append(last.title,last.bar)
   }
   if(last.classes!==classes){last.classes=classes;el.className='tag '+classes}
   if(last.who!==who){last.who=who;last.title.textContent=who}
   if(last.hp!==hp||last.maxHP!==maxHP){
     last.hp=hp;last.maxHP=maxHP;last.bar.style.width=clamp(hp/maxHP)*100+'%'
   }
 }
 const float=(p:Vector3,txt:string,color:string)=>{
    markerAnchor.copyFrom(p);markerAnchor.y+=1.63
    const at=Vector3.ProjectToRef(markerAnchor,identity,s.getTransformMatrix(),viewport,projected)
    if(at.z<0||at.z>1)return
    const el=document.createElement('b');el.className='float';el.textContent=txt;el.style.color=color
    el.style.left=at.x+'px';el.style.top=at.y+'px'
    $('labels').appendChild(el);setTimeout(()=>el.remove(),980)
 }
 // Associate only events from the same authoritative action in this
 // snapshot. Poison, environmental hits and later ticks have no wind-up.
 const strikes=new Map<string,BattleEvent>()
 function hitDelay(e:BattleEvent){
   const attack=strikes.get(e.source)
   return attack&&attack.t===e.t?weaponProfile(attack.weapon).impact:.104
 }
 function event(e:BattleEvent){
   const id=state!.id,local=e.source===id,mine=e.target===id
   if(e.type==='lantern'){
     const lamp=lanterns[e.index]
     if(!lamp||!local&&(lamp.x-x)**2+(lamp.z-z)**2>18*18)return
     const rank=e.forge??0,finale=e.points===lanterns.length
     lamps.trigger(e.index,t,rank)
     music.lantern(e.index,lamp.x-x,lamp.z-z,angle,rank,finale)
     if(local){
       if(finale)reward('Все огни · +'+bridgePrize.coins+' монет · +'+bridgePrize.ore+' руды')
       else note(lamp.name+' · Огни моста '+e.points+' / 6')
     }
     return
   }
   if(e.type==='device'){
     // The network event refers to one slot of a quest. Only the server
     // advances progress. Nearby witnesses see and hear the same action.
     const i=deviceIndex(e.index,e.x,e.z)
     if(i<0||!local&&(e.x-x)**2+(e.z-z)**2>18*18)return
     const witness=!local&&state!.others.find(p=>p.id===e.source)
     const volume=local||witness&&allied(state!,witness)?1:.4
     music.spatial(e.x-x,e.z-z,angle,()=>music.device(e.index,e.x,e.z,volume))
     mechanisms.trigger(i,reduced,economy())
     return
   }
   const from=position(e.source)?.clone(),to=position(e.target)?.clone()
   if(e.type==='swing'||e.type==='cast')strikes.set(e.source,e)
   const source=local?player:guests.get(e.source)?.model
   const dist=from?hypot(x-from.x,z-from.z):99
   const vol=local||mine?.73:max(0,.52-dist/27)
   const playAt=(at:Vector3|undefined,fn:()=>void)=>{
     if(at)music.spatial(at.x-x,at.z-z,angle,fn)
     else fn()
   }
   if(e.type==='caravan'&&local){
     clearAim();reset();panel.close()
     angle=heading=PI/2;pitch=-.05;v=jump=vy=velX=velZ=0
     music.cue('portal',e.index??0);reward('Аурелия · торговая площадь')
   }else if(e.type==='sail'&&local){
     clearAim();reset();panel.close()
     angle=heading=e.index>=180?(e.index<182?0:e.index<184?-1.07:1.04):e.index>=174?(e.index<176?0:e.index<178?-1.07:1.04):e.index>=168?(e.index<170?0:e.index<172?-1.07:1.04):e.index>=162?(e.index<164?0:e.index<166?-1.07:1.04):e.index>=156?(e.index<158?0:e.index<160?-1.07:1.04):e.index>=150?(e.index<152?0:e.index<154?-1.07:1.04):e.index>=144?(e.index<146?0:e.index<148?-1.07:1.04):e.index>=138?(e.index<140?0:e.index<142?-1.07:1.04):e.index>=132?(e.index<134?0:e.index<136?-1.07:1.04):e.index>=126?(e.index<128?0:e.index<130?-1.07:1.04):e.index>=120?(e.index<122?0:e.index<124?-1.57:1.04):e.index>=114?(e.index<116?0:e.index<118?-1.57:2.2):e.index>=108?(e.index<110?0:e.index<112?-1.57:2.2):e.index>=102?(e.index<104?0:e.index<106?-1.57:2.2):e.index>=96?(e.index<98?0:e.index<100?-1.57:2.2):e.index>=90?(e.index<92?0:e.index<94?-1.57:2.2):e.index>=84?(e.index<86?PI:e.index<88?1.57:-2.26):e.index>=78?(e.index<80?PI:e.index<82?1.57:-2.26):e.index>=72?(e.index<74?-1.57:e.index<76?3.14:-.79):e.index>=66?(e.index<68?PI:e.index<70?1.57:-2.22):e.index>=60?(e.index<62?PI:e.index<64?1.57:-2.22):e.index>=54?(e.index<56?PI:e.index<58?1.66:-2.22):e.index>=48?(e.index<50?-1.55:e.index<52?-2.91:-1.04):e.index>=42?1.49:e.index>=36?-1.571:e.index>=30?1.571:e.index>=24?(e.index<26?-.41:e.index<28?.49:-.172):e.index>=18?(e.index<20?0:e.index<22?-1.27:.287):e.index>=12?(e.index<14?3.12:e.index<16?1.86:-2.68):e.index>=6?(e.index<8?1.99:e.index<10?.34:-.14):e.index<2?-.53:e.index<4?.1:-.29;v=jump=vy=velX=velZ=0;pitch=e.index>=66?-.086:e.index>=54?-.045:e.index>=42?-.085:e.index>=30?.025:.12
     music.cue('portal',e.index??0);reward(regionAt(e.x,e.z))
   }else if(e.type==='contractWin'&&local){
     music.cue('quest',e.index);reward(e.index===185?'Хвост кометы · включите в кузнице':e.index===179?'Перо Вейра · включите в кузнице':e.index===173?'Светляки Альвара · включите в кузнице':e.index===167?'Небесный хор · включите в кузнице':e.index===161?'Цветение сакуры · включите в кузнице':e.index===155?'Воронья стая · включите в кузнице':e.index===149?'Огненные перья · включите в кузнице':e.index===143?'Свет медуз · включите в кузнице':e.index===137?'Кольца зенита · включите в кузнице':e.index===131?'Лесные огни · включите в кузнице':e.index===125?'Королевский флёр · включите в кузнице':e.index===119?'Полярное сияние · включите в кузнице':e.index===113?'Перо Арвена · включите в кузнице':e.index===107?'Осколки солнца · включите в кузнице':e.index===101?'Танец карпов · включите в кузнице':e.index===95?'Листопад · включите в кузнице':e.index===89?'Небесная стая · включите в кузнице':e.index===83?'Рой ночи · включите в кузнице':e.index===77?'Семь ветров · Последний довод в рюкзаке':e.index===71?'Лунный сад · включите в кузнице':e.index===65?'Пламя Каэна · включите в кузнице':e.index===59?'Сияние Веспера · включите в кузнице':e.index===53?'Белый лев · выберите шлем в меню «Внешность»':e.index===47?'Чертежи открыты · Часовая мастерская в кузнице':e.index===41?'Венец прилива · наденьте в рюкзаке':e.index===35?'Крылья грозы · наденьте в рюкзаке':e.index===18?'Спутник получен · Белый лисёнок':e.index===23?'Открыт окрас · Золотой лисёнок':'Завершено · '+contracts[e.index].name);fx.magic(player.root.position.clone(),e.index>=72?29:e.index>=66?27:e.index>=60?25:e.index>=54?23:e.index>=48?21:e.index>=42?19:e.index>=36?17:e.index>=30?14:e.index>=24?12:e.index>=18?11:4)
   }else if(e.type==='journey'&&local){
     clearAim();reset();panel.close()
     angle=heading=v=jump=vy=velX=velZ=0;pitch=.1
     music.cue('portal',e.index??0);reward(e.x<20?'Поговорите с Ивеной':regionAt(e.x,e.z))
   }else if((e.type==='lens'||e.type==='light')&&local){
     const item=(e.type==='lens'?lenses:dials)[e.index]
     if(item)music.spatial(item.x-x,item.z-z,angle,()=>music.cue(e.type,e.index))
     fx.wave(player.root.position.clone(),1.9)
     reward((e.type==='lens'?'Линза · ':'Светило · ')+(e.type==='lens'?lenses:dials)[e.index].name)
   }else if(e.type==='arrive'&&local){
     clearAim()
     angle=heading=atan2(70-state!.x,-19-state!.z);pitch=.19;velX=velZ=v=jump=vy=0
     selected='';reset();panel.close()
     music.cue('portal',e.index??0);reward('Лунный разлом · Аэлис')
   }else if(e.type==='brace'&&from){
     if(vol)music.play(9,0,vol)
     fx.magic(from,0)
   }else if(e.type==='parry'&&from){
     if(vol)music.play(0,0,vol)
     fx.wave(from,2.1);fx.burst(from)
     if(e.perfect)fx.magic(from,14)
     if(local)float(from,e.perfect?'Точный блок · приём готов!':'Блок · +15 маны','#76faff')
   }else if(e.type==='seals'&&onMoon(x,z)){
     if(from)fx.wave(from,6)
     selected='';music.play(10);note('Разбейте обе печати · лук достанет из центра')
   }else if(e.type==='shatter'&&to&&onMoon(x,z)){
     fx.magic(to,2);fx.burst(to);music.play(7)
   }else if(e.type==='moonFury'&&from&&onMoon(x,z)){
     fx.magic(from,1);fx.wave(from,4.6);music.play(6);note('Щит разрушен · Аэлис атакует быстрее!')
   }else if(e.type==='moonWin'&&local){
     reward('Победа · лунная пыль × '+e.points)
     music.play(8);fx.heal(player.root.position.clone())
     held=false;selected=''
   }else if(e.type==='moonLost'&&onMoon(x,z)){
     note('Время истекло. Попробуйте ещё раз')
   }else if(e.type==='starlight'&&to){
     fx.heal(to);if(mine)note('Созвездие · +'+e.points+' маны')
   }else if(e.type==='absorb'&&from){
     fx.magic(from,20)
     if(vol)music.play(9,0,vol)
     if(local)float(from,'Щит · +10 маны','#ffe498')
   }else if(e.type==='pulse'&&to){
     if(mine&&e.points)float(to,'+'+e.points+' маны','#8ffbff')
     if(vol)music.play(4,.05,vol*.52,1.14)
   }else if(e.type==='beacon'&&to&&vol){
     fx.magic(to,28);fx.wave(to,5);music.play(4,0,vol);music.play(10,.13,vol,1.36)
     float(to,'Маяк · урон группы +35%','#72fffb')
   }else if(e.type==='tether'&&to&&local){
     float(to,'Линь · приём в течение 7 с','#7bffed')
   }else if((e.type==='powder'||e.type==='snap')&&local&&to){
     float(to,e.type==='powder'?'В упор · +55%':'Натяжение · +45% · 20 MP','#ffcf7e')
   }else if(e.type==='eclipse'&&to&&vol){
     fx.magic(to,27);fx.wave(to,5);music.play(4,0,vol,1.31)
     float(to,'Затмение · +35%','#a4fff7')
   }else if(e.type==='petal'&&from&&to&&vol){
     fx.heal(from);float(to,e.points?'Клеймо · '+e.points:'Клеймо снято','#91fadc')
   }else if(e.type==='wildfire'&&from&&to&&vol){
     fx.swing(from,to,83,false);fx.magic(to,25);music.play(4,.13,vol,1.26)
   }else if((e.type==='sunbreak'||e.type==='sear')&&to&&vol){
     float(to,e.type==='sunbreak'?'Раскол · +50%':'Жар · +30%','#ffcb71')
   }else if((e.type==='kindle'||e.type==='rekindle')&&from&&vol){
     fx.wave(from,3);fx.magic(from,24);music.play(9,0,vol,.84)
     float(from,e.type==='kindle'?'Кокон · 3 удара':'Возрождение · +22%','#ffda7c')
   }else if(e.type==='fracture'&&to){
     const shell=enemies.get(e.target)?.q.kind===77
     fx.magic(to,shell?24:22);fx.wave(to,3.8);fx.burst(to,.15)
     if(vol){music.play(10,.03,vol,.78);music.play(4,.191,vol,1.4);float(to,shell?'Кокон разбит · +35%':'Панцирь разбит · +35%','#b5ffff')}
   }else if(e.type==='echo'&&to){
     fx.magic(to,22)
     if(local)float(to,'Эхо · +65%','#e0a4ff')
   }else if(e.type==='marked'&&to&&local){
     float(to,'Метка · +40% · осталось '+e.points,'#8effbc')
   }else if(e.type==='cogs'&&local&&from){
     float(from,'Шестерёнки +'+e.points,'#ffde82')
   }else if(e.type==='assembled'&&local&&from){
     fx.magic(from,19);music.play(8);reward(items[e.item].name+' · в рюкзаке')
   }else if(e.type==='spirit'&&from&&to){
     fx.magic(to,17)
     if(vol)music.play(4,0,vol,.78)
     if(local)float(to,'Дух прилива','#94fff2')
   }else if(e.type==='cast'&&from&&to){
     if(local&&e.path!==0){heading=atan2(to.x-from.x,to.z-from.z);lockUntil=t+.42}
     const side=source?.swing(true,e.forge??0,false,reduced)
     fx.swing(from,to,e.weapon,true,e.forge??0,false,economy(),reduced,side)
     fx.magic(e.path===12||e.path===20||e.path===23||e.path===26||e.path===32?from:to,e.path);fx.wave(to,e.path===0?5:3.98,.14);fx.burst(to,.2)
     if(vol)playAt(from,()=>music.cast(e.path,e.weapon,vol,e.forge??0))
     if(local)note(classes[e.path].skill)
   }else if(e.type==='drop'&&local){
     reward((e.item>=20?'В рюкзаке':rarity[tier(e.item)])+' · '+items[e.item].name)
     music.cue('loot',e.item);fx.heal(player.root.position.clone())
   }else if(e.type==='sold'&&local){
     reward('Продано · +'+e.coins+' монет');music.cue('sell')
   }else if(e.type==='verse'&&to&&vol){
     fx.magic(to,31);fx.wave(to,5);music.play(4,0,vol)
     if(local)note('Свет витража · +20 маны · урон по Изольде +35%')
   }else if(e.type==='accord'&&to&&mine){
     float(to,'Созвучие · +18 MP','#a1edff')
   }else if(e.type==='feast'&&from&&local){
     float(from,'Кровавый пир · 24%','#ffb695')
   }else if(e.type==='interrupt'&&to){
     fx.magic(to,13);float(to,'Прервано','#6dffdd')
     if(vol)music.play(5,.04,vol)
   }else if(e.type==='swing'&&from&&to){
     if(e.shell){fx.wave(to,1.56,.22);if(local)float(to,'+60%','#9cfaff')}
     if(e.charged){fx.wave(to,3.8,.14);fx.burst(to,.2);if(local)float(to,'+35%','#67ffdb')}
     if(vol)playAt(from,()=>music.swing(e.weapon,e.special,vol,e.forge??0,!!e.charged))
     if(local){heading=atan2(to.x-from.x,to.z-from.z);lockUntil=t+.3}
     const side=source?.swing(e.special,e.forge??0,!!e.charged,reduced)
     fx.swing(from,to,e.weapon,e.special,e.forge??0,!!e.charged,economy(),reduced,side)
   }else if(e.type==='hit'&&to){
     const remote=guests.get(e.target)?.model
     const victim=enemies.get(e.target)
     const delay=hitDelay(e)
     if(vol&&victim)playAt(to,()=>music.mob(victim.q.kind,vol,'hit',delay))
     else if(vol){
       const armor=mine?state!.profile.armor:guests.get(e.target)?.goal.armor
       playAt(to,()=>music.armourHit(armor??7,delay,vol,e.points,economy()))
     }
     if(mine)player.hurt(delay);else remote?.hurt(delay)
     if(!mine&&!local&&!remote)return
     if(mine||local)float(to,'−'+e.points,mine?'#ff8b76':'#fff4ad')
     fx.burst(to,delay)
   }else if(e.type==='fall'&&to){
     const victim=enemies.get(e.target)
     if(victim&&vol)playAt(to,()=>music.mob(victim.q.kind,vol,'fall',hitDelay(e)))
   }else if(e.type==='heal'&&to){
     if(vol)music.play(8,0,vol);fx.heal(to);float(to,(e.fox?'Лисёнок +':'+')+e.points,'#8effb7')
   }else if(e.type==='slam'){
     const kind=enemies.get(e.source)?.q.kind||0
     const impact=new Vector3(e.x,ground(e.x,e.z),e.z)
     const volume=mine?.73:max(0,.52-hypot(x-e.x,z-e.z)/27)
     if(volume)playAt(impact,()=>music.mob(kind,volume))
     const extent=warningRadius({kind,radius:e.radius})
     if(extent>0)fx.wave(impact,extent)
     if(kind===7&&e.radius<10)fx.magic(impact,2)
     if(kind>=36)fx.magic(impact,[8,11,12,13,10,4,8,15,14,9,15,14,4,15,8,13,16,17,14,15,18,8,18,19,14,21,18,8,20,20,15,22,17,8,20,23,24,25,24,25,24,24,27,26,27,27,26,27,29,26,28,29,28,29,30,31,30,31,30,31,32,33,32,33,33,32,35,34,34,34,35,35,36,36,37,37,37,36,38,39,38,39,38,39,40,41,40,41,40,41,42,43,42,43,42,43,45,43,44,45,44,45,46,47,44,47,46,47,48,49,48,49,48,49,50,51,50,51,50,51,52,53,52,53,52,53,54,55,54,55,54,55,56,57,56,57,56,57,58,59,58,59,58,59,60,61,60,61,60,61,62,63,62,63,62,63,64,65,64,65,64,65][kind-36]??5)
     else if(kind>=12)fx.magic(impact,kind===13||kind===12?4:5)
     else if(kind===5||kind===6||kind>=9)fx.magic(impact,kind===5||kind===9?2:kind===10?3:0)
   }else if(e.type==='updraft'&&from&&dist<24){
     fx.magic(from,33);fx.wave(from,5);music.play(4,0,.45)
     note(e.points===6000?'Два вихря · +35% урона на 6 с':'Один вихрь · +35% урона на 3,5 с')
   }else if(e.type==='soar'&&to&&mine){
     float(to,'Вихрь · +25 маны','#82faff')
   }else if(e.type==='windshield'&&to&&vol){
     fx.magic(to,32)
     if(mine)float(to,'Крылатый заслон','#a9fbff')
   }else if(e.type==='windbreak'&&from&&vol){
     fx.wave(from,1.5);music.play(6,0,vol,.78)
     if(local)float(from,'Заслон · +12 маны','#8eeeff')
   }else if(e.type==='arc'&&from&&to&&vol){
     fx.swing(from,to,107,false);music.play(10,.11,vol*.6,1.22)
   }else if((e.type==='goldArc'||e.type==='blueArc'||e.type==='overload'||e.type==='turbine'||e.type==='flashArc'||e.type==='detonate')&&from&&to&&vol){
     const blue=e.type==='blueArc'||e.type==='detonate'||e.type==='overload'
     const at=e.type==='goldArc'||e.type==='blueArc'?from:to
     fx.magic(at,blue?65:64)
     if(e.type==='overload'||e.type==='blueArc')fx.wave(at,4.1)
     playAt(at,()=>music.play(blue?8:4,0,vol,blue?1.32:1.09))
     if(local||e.type==='overload')note(e.type==='goldArc'?'Молния · следующий удар ×2':e.type==='blueArc'?'Маяк · лечение 28%':e.type==='overload'?'Два маяка · урон +35%':e.type==='turbine'?'Турбина · +'+(e.points||1)*60+'%':e.type==='detonate'?'Разряд · лечение 14%':'Молния · удар ×2')
   }else if((e.type==='downbeat'||e.type==='coda'||e.type==='lunge'||e.type==='crescendo'||e.type==='stance')&&from&&to&&vol){
     const big=e.type==='coda'||e.type==='crescendo'
     fx.magic(to,big?63:62)
     if(big)fx.wave(to,4)
     music.play(big?7:4,0,vol,big?1.13:1.34)
     if(local)note(e.type==='coda'?'Веер закрыт · урон +35%':e.type==='downbeat'?'Второй такт · приём или умение':e.type==='lunge'?'Выпад · +130%':e.type==='stance'?'Смените тип удара':'Крещендо · лечение отряда')
   }else if(e.type==='haven'&&from&&vol){
     fx.magic(from,61);music.play(8,0,vol,1.36)
     if(local)note(e.points===2?'Сердце света · 2 усиленных удара':'След Альвара · удар +75%')
   }else if((e.type==='catchDream'||e.type==='wake'||e.type==='trail'||e.type==='pounce'||e.type==='stardust')&&from&&to&&vol){
     const hunter=e.type==='trail'||e.type==='pounce'
     fx.magic(e.type==='catchDream'?from:to,hunter?60:61)
     music.play(hunter?4:9,0,vol,e.type==='trail'?.84:1.24)
     if(local)note(e.type==='catchDream'?'Сон пойман · ударьте в ответ':e.type==='wake'?'Пробуждение · удар +90%':e.type==='trail'?'След взят · ближе 4 м':e.type==='pounce'?'Жатва · удар +140%':'Свет Альвара · удар +75%')
   }else if(e.type==='choir'&&from&&vol){
     fx.magic(from,59);music.play(9,0,vol,.89)
     if(e.points===3)music.play(8,.18,vol,1.37)
     if(local)note(e.points===3?'Созвучие · 3 удара усилены':'Один голос · смените дорожку')
   }else if((e.type==='antiphon'||e.type==='overtone'||e.type==='swingBack')&&to&&vol){
     fx.magic(to,e.type==='swingBack'?58:59);music.play(e.type==='swingBack'?6:8,0,vol,1.12)
     if(local||mine)note(e.type==='antiphon'?'Антифон · здоровье и мана':e.type==='swingBack'?'Маятник · удар в спину':'Отзвук органа')
   }else if(e.type==='moonray'&&from&&vol){
     fx.magic(from,57);music.play(8,0,vol,1.28)
     if(local)note('Лунный луч · ударьте Хосико')
   }else if(e.type==='petalStrike'&&from&&vol){
     fx.magic(from,56);music.play(4,0,vol*.58,.97+.13*e.points)
     if(local&&e.points===3)note('Три лепестка · здоровье восстановлено')
   }else if((e.type==='reflectMoon'||e.type==='moonArrow')&&to&&vol){
     fx.magic(to,57);fx.burst(to);music.play(9,0,vol*.73,e.points===2?1.32:1.04)
     if(local)note(e.type==='reflectMoon'?'Лунный луч отражён':e.points===2?'Стрела · двойной урон':'Стрела вернулась')
   }else if(e.type==='siege'&&from&&vol){
     fx.magic(from,54);music.play(8,0,vol,e.points===3?1.32:.92)
     if(local)note(e.points===3?'Защита снята · атакуйте Малрика':e.points===1?'Запад взят · дальше на восток':'Восток взят · дальше на запад')
   }else if(e.type==='rally'&&to&&vol){
     fx.magic(to,54);music.play(7,0,vol*.65,1.21)
   }else if((e.type==='unbound'||e.type==='plucked')&&to&&vol){
     if(e.type==='unbound'){fx.magic(to,55);fx.burst(to)}
     music.play(4,0,vol*.53,.82+.13*e.points)
   }else if(e.type==='spark'&&from&&vol){
     fx.magic(from,52);music.play(8,0,vol,1.36)
     if(local)note('Искра поймана · ударьте Астрагора за 7 с')
   }else if((e.type==='charge'||e.type==='backfire')&&to&&vol){
     fx.magic(to,52);fx.burst(to);music.play(7,0,vol,.78)
     if(local)note(e.type==='charge'?'Разбег · двойной урон':'Искра вернулась · урон +75%')
   }else if(e.type==='rainshot'&&to&&vol){
     fx.magic(to,53);music.play(9,0,vol*.3,1.39)
   }else if(e.type==='chorus'&&from&&vol){
     fx.magic(from,51);music.play(4,0,vol,e.points===2?1.32:.93)
     if(local)note(e.points===2?'Панцирь разбит · урон +35%':'Первый голос · нужна ещё одна волна')
   }else if(e.type==='tether'&&to&&vol){
     fx.magic(to,50);music.play(1,0,vol,e.points===0?.68:1.3)
     if(local&&e.points===0)note('Цепь разорвана · двойной урон')
   }else if(e.type==='pearl'&&to&&vol){
     fx.magic(to,51);music.play(8,0,vol*.32,1.3)
   }else if(e.type==='sunseal'&&to&&vol){
     fx.magic(to,49);music.play(4,0,vol,.78)
     if(local)note('Печать зажжена · Раэн уязвим · +20 маны')
   }else if(e.type==='vow'&&from&&vol){
     fx.magic(from,48);music.play(1,0,vol,.81)
     if(local)note('Обет поглотил удар · приём заряжен')
   }else if(e.type==='orbit'&&to&&vol){
     fx.magic(to,49)
   }else if(e.type==='awaken'&&to&&vol){
     fx.magic(to,47);fx.wave(to,6.1);music.play(4,0,vol,.94);music.play(8,.21,vol,1.37)
     note('Тёрн пробуждён · +35% урона на 7 с')
   }else if((e.type==='seed'||e.type==='song')&&to&&vol){
     fx.magic(to,47)
     if(e.target===id)float(to,e.type==='seed'?'К корням!':'+15 маны','#87ffde')
   }else if(e.type==='checkmate'&&to&&vol){
     fx.magic(to,45);fx.wave(to,5.7);music.play(4,0,vol,.89);music.play(8,.19,vol,1.28)
     note('Гамбит разгадан · +35% урона на 6 с')
   }else if(e.type==='stepWon'&&to&&e.target===id){
     float(to,e.points===1?'Смените клетку!':'Гамбит · второй ход','#a3fff6')
   }else if((e.type==='intercept'||e.type==='oath')&&to&&vol){
     fx.magic(to,44)
     if(e.target===id)float(to,e.type==='oath'?'Клятва · 6 с':'Удар перехвачен','#ffdf94')
   }else if(e.type==='reflectStorm'&&to&&vol){
     fx.magic(to,43);fx.wave(to,5.7);music.play(4,0,vol,.89);music.play(8,.19,vol,1.28)
     note('Буря отражена · +35% урона на 5 с')
   }else if(e.type==='frenzy'&&to&&vol){
     fx.wave(to,2.1)
     if(mine)float(to,'Ярость · +'+e.points+'%','#ffb76f')
   }else if(e.type==='hymn'&&to&&vol){
     fx.magic(to,43)
     if(e.target===id)float(to,'Песнь льдов · очищение','#95fff2')
   }else if(e.type==='iceShell'&&to&&vol){
     fx.wave(to,1.46);float(to,'Панцирь · 3 с','#94efff')
   }else if(e.type==='dazzle'&&to&&vol){
     fx.magic(to,40);fx.wave(to,3);music.play(10,0,vol,.78);music.play(8,.17,vol,1.15)
     note('Арвен ослепл · +35% урона на 4 с')
   }else if(e.type==='eyeShelter'&&to&&vol){
     fx.magic(to,41);music.play(8,.06,vol,1.23)
     if(e.target===id)float(to,'Защита · +12 маны','#82ffce')
   }else if(e.type==='gust'&&to&&vol){
     fx.wave(to,2.4)
     if(mine)float(to,'Встречный удар · +50%','#97fff2')
   }else if(e.type==='thread'&&to&&vol){
     fx.magic(to,41)
   }else if(e.type==='quench'&&to&&vol){
     fx.magic(to,39);fx.wave(to,3);music.play(4,0,vol,.78);music.play(6,.1,vol,.83)
     note('Плавка сорвана · +35% урона на 4 с')
   }else if(e.type==='steel'&&to&&vol){
     fx.magic(to,38)
     if(mine)float(to,'Клятва горна · +10%','#ffc782')
   }else if(e.type==='expose'&&to&&vol){
     fx.wave(to,2);music.play(5,0,vol,1.28);float(to,'Ядро открыто','#ffdb95')
   }else if(e.type==='stoke'&&to&&mine){
     float(to,'Жар +'+25*e.points+'%','#ffb478')
   }else if(e.type==='quiet'&&to&&vol){
     fx.magic(to,36);fx.wave(to,3);music.play(4,0,vol,.89)
     if(mine)note('Тихая вода · +20 маны · +35% урона на 4 с')
   }else if(e.type==='chime'&&to&&vol){
     fx.magic(to,37)
     if(mine)float(to,'Блок готов','#ffdc91')
   }else if(e.type==='inscribe'&&to&&vol){
     fx.magic(to,36);float(to,'Знак карпа','#99ffee')
   }else if(e.type==='unseal'&&to&&vol){
     fx.wave(to,2);music.play(8,.03,vol,.94);float(to,'Печать · +60%','#ffb9cf')
   }else if(e.type==='soarRoot'&&to&&vol){
     fx.magic(to,34);fx.wave(to,3);music.play(4,0,vol,.94)
     if(mine)note('Прыжок · +20 маны · +35% урона на 4 с')
   }else if(e.type==='bloom'&&to&&vol){
     fx.magic(to,34);fx.heal(to);music.play(8,.09,vol*.65,1.17)
   }else if(e.type==='bullseye'&&to&&local){
     float(to,'Золотая дуга · −3 с','#ffdb71')
   }else if(e.type==='fury'&&from&&hypot(from.x-x,from.z-z)<17){
     const angry=enemies.get(e.source)
     if(angry&&vol)playAt(from,()=>music.mob(angry.q.kind,vol,'fury'))
     fx.burst(from);fx.wave(from,4.6);note(enemies.get(e.source)?.q.kind===197?'Керн ускоряет грозу':enemies.get(e.source)?.q.kind===191?'Вейр ускоряет ритм':enemies.get(e.source)?.q.kind===185?'Альвар в ярости · ищите свет':enemies.get(e.source)?.q.kind===179?'Аурель в ярости · смена дорожек быстрее':enemies.get(e.source)?.q.kind===173?'Хосико в ярости · завеса движется быстрее':enemies.get(e.source)?.q.kind===167?'Малрик в ярости · залпы ускорились':enemies.get(e.source)?.q.kind===161?'Астрагор в ярости · берегитесь огня':enemies.get(e.source)?.q.kind===155?'Нерей в ярости · волны ускоряются':enemies.get(e.source)?.q.kind===149?'Раэн в ярости · затмение ускоряется':enemies.get(e.source)?.q.kind===143?'Тёрн в ярости · успейте принести свет!':enemies.get(e.source)?.q.kind===137?'Аурекс в ярости · шагайте быстрее!':enemies.get(e.source)?.q.kind===131?'Иргард в ярости · буря ускоряется!':enemies.get(e.source)?.q.kind===125?'Ярость Арвена · быстрее в круг!':enemies.get(e.source)?.q.kind===119?'Громар в ярости · плавка ускоряется!':enemies.get(e.source)?.q.kind===113?'Ярость Сэйрина · волны ускоряются!':enemies.get(e.source)?.q.kind===107?'Ярость Эрдана · готовьтесь прыгать раньше!':enemies.get(e.source)?.q.kind===101?'Ярость Ориона · вихри погаснут быстрее!':enemies.get(e.source)?.q.kind===95?'Ярость Изольды · ищите свет быстрее!':enemies.get(e.source)?.q.kind===89?'Ворн в ярости · маяк понадобится раньше!':enemies.get(e.source)?.q.kind===83?'Ярость Нимеи · укрытия меняются быстрее!':enemies.get(e.source)?.q.kind===77?'Каэн в коконе · нанесите три удара!':enemies.get(e.source)?.q.kind===71?'Ярость Веспера · кометы падают быстрее!':enemies.get(e.source)?.q.kind===65?'Ярость Альдрена · к золотому знамени, затем прочь от короля!':enemies.get(e.source)?.q.kind===59?'Ярость Архонта · после кольца отбегите от центра':enemies.get(e.source)?.q.kind===53?'Ярость Левиафана · берегитесь двойной волны':enemies.get(e.source)?.q.kind===47?'Ярость Эйрона · следите за второй меткой':enemies.get(e.source)?.q.kind===41?'Ярость Ортана · прервите замах заряженным приёмом':enemies.get(e.source)?.q.kind===35?'Рэйн в ярости! Уходите от двойного залпа':enemies.get(e.source)?.q.kind===29?'Азхар ускоряет огненные вспышки!':enemies.get(e.source)?.q.kind===23?'Астраэль ускоряет удары!':enemies.get(e.source)?.q.kind===17?'Келтар ускоряет удары!':enemies.get(e.source)?.q.kind===11?'Гнев Арктура · в кольце ищите бирюзовый центр!':'Ярость короны · берегитесь второй волны!')
   }else if(e.type==='loot'&&local){
     reward('+'+e.xp+' опыта  ·  +'+e.coins+' монет'+(e.ore?'  ·  +'+e.ore+' руды':''))
     if(e.up){music.play(8);note('Новый уровень  ·  '+e.up);fx.wave(player.root.position.clone(),3.7);fx.heal(player.root.position.clone())}
   }else if(e.type==='gem'&&mine){
     const gem=relics[e.index]
     if(gem){
       music.spatial(gem.xx-x,gem.zz-z,angle,()=>music.cue('gem',e.index))
       reward(stones[e.index].name+' · '+state!.profile.gems.length+' / '+relics.length)
       if(!reduced)fx.interact(gem.base.position.clone(),e.index,economy())
     }
     fx.wave(player.root.position.clone(),1.7)
   }else if(e.type==='duel'&&(local||mine)){
     note('Дуэль принята! Приготовьтесь');panel.close();selected=state!.duel
   }else if(e.type==='end'&&(local||mine)){
     selected='';held=false;note(!e.winner?'Дуэль завершена':e.winner===id?'Победа в дуэли!':'Поражение в дуэли')
   }else if(e.type==='ko'){
     if(mine){clearAim();shake=.2}
     if(local&&e.pvp){clearAim();reward('Победа в открытом бою')}
   }else if(e.type==='revive'&&to){
     fx.heal(to);fx.wave(to,2.4)
     if(mine){music.cue('revive');clearAim();heading=v=jump=vy=velX=velZ=0;if(!reduced){angle=0;pitch=.12}}
   }
 }
 function processFrame(data:Snapshot,cmd?:Cmd){
   const old=state
   const received=performance.now()
   const estimate=data.now-received+min(125,latency*.35)
   offset=!old||abs(estimate-offset)>450?estimate:offset*.82+estimate*.18
   previousReply=received
   if(!old&&!solo){
     if(data.member){
       useMember((xsenplay?'xsenplay.':'sites.')+data.id)
       for(const field of [lighting,weather,layout,touchSize,motionMode,battleView,lookSpeed,combatDetail,limit,quality]){
         const initial=[...field.options].find(o=>o.defaultSelected)??field.options[0]
         field.value=setting(field.id,initial.value)
       }
       mirrored=setting('leftHand','0')==='1'
       handLayout();applyLayout();applyPreferences();setSensitivity();setLimit()
       res=startScale();resize()
       music.restoreVolume()
     }
     restoreView()
     zoomSlider.value=String(zoom)
     bindMute();syncMute();music.pause(false,'identity')
   }
   state=data;tracked=trackedJob(data)
   speakers.clear()
   speakers.add(commission(data.profile)?.id??-1)
   speakers.add(jobNPC(data.profile));speakers.add(dawnSpeaker(data.profile))
   if(contracts[tracked]&&!pendingDevice(data.profile))speakers.add(contracts[tracked].npc)
   const targetDevice=pendingDevice(data.profile)
   currentDevice=targetDevice?deviceIndex(targetDevice.quest,targetDevice.x,targetDevice.z):-1
   // Play feedback only for a confirmed state transition, including retries.
   if(old&&cmd){
     const prev=old.profile,p=data.profile,i=Number(cmd.arg)
     if(cmd.type==='forge'&&p.forge[i]>(prev.forge[i]||0))music.cue('forge',p.forge[i])
     else if(cmd.type==='buy'&&p.coins<prev.coins)music.cue('buy',i+1)
     else if(cmd.type==='heal'&&p.potions<prev.potions)music.cue('potion')
     else if(p.weapon!==prev.weapon||p.armor!==prev.armor||p.ring!==prev.ring)music.cue('equip',p.weapon)
   }
   if(data.correct){
     const dx=data.x-latestInput.x,dz=data.z-latestInput.z
     if(old&&old.anchor===data.anchor&&data.hp&&hypot(dx,dz)<1.6){
       smoothX+=dx;smoothZ+=dz
     }else{
       x=data.x;z=data.z;velX=velZ=smoothX=smoothZ=jump=vy=0
     }
   }
   if(old&&old.x>52&&data.correct&&data.x===0&&data.z===-16)home()
   if(data.member)n=data.portrait
   else data.portrait=n
   if(!joined){
     joined=true
     if(!setting('cape','')&&data.others.some(q=>q.c===c))c=[1,2,3,4,5].find(a=>!data.others.some(q=>q.c===a))||1
     while(!data.member&&data.others.some(q=>q.n===n)&&new Set(data.others.map(q=>q.n)).size<names.length)n=(n+1)%names.length
   }
   if((!old&&(data.profile.livery||gleam(data.profile)||data.profile.crown||foxColor(data.profile)||data.profile.look||data.profile.weapon!==0||data.profile.armor!==7||data.profile.dawn.plumes||data.profile.stormWings||c!==spawnColor))||(old&&(old.profile.livery!==data.profile.livery||gleam(old.profile)!==gleam(data.profile)||old.profile.crown!==data.profile.crown||foxColor(old.profile)!==foxColor(data.profile)||old.profile.look!==data.profile.look||old.profile.weapon!==data.profile.weapon||old.profile.armor!==data.profile.armor||old.profile.stormWings!==data.profile.stormWings||old.profile.dawn.plumes!==data.profile.dawn.plumes)))changeCape()
   player.down(!data.hp)
   if(!data.hp){clearAim();reset()}
   if(inspection&&(!data.hp||data.duel||old&&data.hp<old.hp))inspect(false)
   if(data.dead&&!old?.dead){if(!reduced){pitch=.58;angle=heading+1.12}panel.close()}
   if(old&&data.hostile>data.now&&old.hostile<=old.now){
     const opp=data.others.find(q=>q.id===data.attacker)
     if(opp)note(nick(opp.n,opp.id)+' атакует · выберите цель прицелом')
     if(panel.open)panel.close()
   }
   for(let id of guests.keys())if(!data.others.some(p=>p.id===id))remove(id)
   for(let p of data.others){
     let obj=guests.get(p.id)
     if(!obj){
      obj={model:hero(s,mat,p.c,p.weapon,p.armor,p.plumes,-1,p.look,p.fox,p.crown,p.glow,p.livery,compactModels()),tag:addTag(),p:{...p},goal:p,last:t,dx:0,dz:0}
      guests.set(p.id,obj)
      if(connected)reward(names[p.n]+' в долине')
     }
     if(obj.model.compact!==compactModels()||obj.goal.livery!==p.livery||obj.goal.glow!==p.glow||obj.goal.crown!==p.crown||obj.goal.fox!==p.fox||obj.goal.look!==p.look||obj.goal.c!==p.c||obj.goal.weapon!==p.weapon||obj.goal.armor!==p.armor||obj.goal.plumes!==p.plumes){
       const previous=obj.model
       obj.model=hero(s,mat,p.c,p.weapon,p.armor,p.plumes,-1,p.look,p.fox,p.crown,p.glow,p.livery,compactModels())
       previous.dispose()
     }
     const gap=t-obj.last,dx=p.x-obj.goal.x,dz=p.z-obj.goal.z
     if(dx||dz||!p.v||p.age>320){
       const scale=gap>.012&&gap<.65&&p.v&&p.hp&&hypot(dx,dz)<5?min(1/gap,7.3/max(.001,hypot(dx,dz))):0
       obj.dx=dx*scale;obj.dz=dz*scale;obj.last=t
     }
     obj.goal=p;obj.model.down(!p.hp)
     label(obj.tag,(p.shelter>data.now?'◇ ':'')+nick(p.n,p.id)+' · '+p.lv,p.hp,p.max,
       !p.hp?'fallen':p.id===data.duel||p.id===pvp?'enemy selected':allied(data,p)?'friend':data.attacker===p.id?'enemy warning':'wanderer')
   }
   // Keep the three event models for reuse, including their brief defeat animation.
   if(!data.moon.actors.length){
     for(const obj of enemies.values())if(moonKind(obj.q.kind)&&obj.q.hp)obj.q={...obj.q,hp:0,wind:0}
   }
   warnings.length=engaged.length=0
   for(const field of [data.mobs,data.moon.actors])for(const q of field){
     // Only creatures with an active target affect the combat polling rate.
     if(q.focus)engaged.push(q)
     if(q.wind&&!moonKind(q.kind)&&!data.duel&&(q.ax-x)**2+(q.az-z)**2<(warningRadius(q)+27)**2)warnings.push(q)
     // Unload a remote camp once it is well beyond the creation radius.
     // The gap keeps models stable when the camera is near a boundary.
     const previous=enemies.get(q.id),distanceSq=(q.x-x)**2+(q.z-z)**2
     if(previous&&!moonKind(q.kind)&&distanceSq>(mobile?36:48)**2){
       previous.model.dispose();previous.tag.remove();enemies.delete(q.id)
       if(selected===q.id)selected=''
       continue
     }
     if(!previous){
       if(!moonKind(q.kind)&&distanceSq>(mobile?25:33)**2)continue
       let tag=addTag();tag.hidden=true
       enemies.set(q.id,{model:creature(s,mat,q,compactModels()),tag,q})
     }else{
       if(q.wind>data.now&&q.wind!==previous.q.wind&&distanceSq<14*14)
         music.spatial(q.x-x,q.z-z,angle,()=>music.mob(q.kind,.58-Math.sqrt(distanceSq)*.033,'wind'))
       if(skinned(q.kind)&&previous.model.compact!==compactModels()){
         previous.model.dispose()
         previous.model=creature(s,mat,q,compactModels())
       }
       previous.q=q
     }
   }
   for(let [i,g] of relics.entries()){
     g.setFound(data.profile.gems.includes(i),t,!!old&&!reduced&&(g.xx-x)**2+(g.zz-z)**2<12)
   }
   updateTrail()
   if(panel.open&&(!$('journal').hidden||!$('atlas').hidden))showLights()
   if(data.message)note(data.message)
   if(strikes.size)strikes.clear()
   for(let e of data.events)if(e.num>after&&data.now-e.t<2600&&(old||data.now===e.t))event(e)
   after=data.ordinal
   updateAim();ui.update(data,n)
   if(mobile)updateHunt(clock())
   connected=true;failures=0
   $('online').textContent=solo?(window.valeSolo.temporary?'Без сохранения':'Одиночная игра'):count(guests.size+1)
 }
 function accountChanged(){
   if(retired)return
   retired=true;connected=false;reset();clearAim();panel.close()
   clearTimeout(watchdog)
   queue.length=0
   music.dispose()
   for(const id of ['phrase','routeSearch','classSearch'])$<HTMLInputElement>(id).value=''
   document.documentElement.classList.add('bootError')
   failed('Аккаунт изменился. Повторите вход, чтобы открыть своего героя.')
 }
 async function send(){
  if(requesting||retired||document.hidden||solo&&(window.valeSolo.paused||saveError.open||panel.open&&!queue.length))return
  requesting=true
  const ab=new AbortController(),began=performance.now()
  const abort=()=>ab.abort()
  let timeout=window.setTimeout(abort,worldTimeout)
  network.begin(began)
  while(queue[0]?.expires<=began)queue.shift()
  const cmd=queue[0]?.cmd
  try{
    if(xsenplay&&!await portal.check(ab.signal))return accountChanged()
    if(retired)return
    latestInput.x=x;latestInput.z=z
    // The server may have evicted this actor during a network interruption.
    const revision=xsenplay&&began-previousReply>=liveWindow?undefined:state?.revision
    const body=JSON.stringify({wire:37,expectedId:solo?undefined:state?.id,skipBreak:state?.sandbox&&(breaksMuted()||document.hidden||ad.open||skipRepeat(state.profile,cmd))||undefined,session,seq:++seq,anchor:state?.anchor||undefined,revision,room,key,x,z,a:heading||undefined,j:jump||undefined,v:v||undefined,c:c||undefined,n:n||undefined,after:after||undefined,cmd})
    const headers=portal.headers()
    if(xsenplay&&connected&&state&&!headers.authorization){
      const now=performance.now()
      const wait=guestPollTimeout(now-previousReply,latency,failures,cmd)
      if(now-began+wait<worldTimeout){
        clearTimeout(timeout)
        timeout=window.setTimeout(abort,wait)
      }
    }
    const response=await requestFrame(playURL,{method:'POST',headers,cache:'no-store',body,signal:ab.signal})
    if(retired)return
    if(!response.ok){
      if(response.status===401)portal.invalidate()
      if(response.status===409){const status=await response.json()
        if(retired)return
        if(status.accountChanged)return accountChanged()
        if(status.retired){
          retired=true;connected=false;reset();clearAim();panel.close()
          $('online').textContent='Игра в другой вкладке'
          note('Герой открыт в другой вкладке. Для возврата обновите страницу.')
          return
        }
        if(status.retry||status.stale){lastNet=0;return}
        note(status.busy?'Герой уже в игре. Закройте другую вкладку и подождите 12 секунд.':'Мир заполнен')}
      if(response.status===400&&cmd&&queue[0]?.cmd===cmd)queue.shift()
      throw Error('server')
    }
    const packet=await response.json()
    if(retired)return
    // Older servers can briefly respond to a new client during a deploy.
    if(!packet.revision||!packet.sparse)throw Error('World updating')
    if(!solo&&state&&packet.id&&packet.id!==state.id)return accountChanged()
    const data:Snapshot=unpack(packet,state)
    const rtt=performance.now()-began
    latency=latency?.75*latency+.25*rtt:rtt
    const connection=solo?'Локальная игра':'Ответ сервера · '+Math.round(latency)+' мс'
    if($('ping').textContent!==connection)$('ping').textContent=connection
    if(!data.id||!Array.isArray(data.others))throw Error('format')
    if(cmd&&queue[0]?.cmd===cmd)queue.shift()
    processFrame(data,cmd)
    revealWorld()
    if(meter.active)meter.network(rtt)
    if(ad.open&&(!safeForBreak(data)||data.sandbox?.noAds))ad.close()
    if(data.intermission&&!breaksMuted()&&data.sandbox&&!data.sandbox.noAds&&!ad.open&&safeForBreak(data)&&!document.hidden){
      panel.close();showBreak(false)
    }
  }catch(err){
    if(retired)return
    if(ad.open)ad.close()
    if(meter.active)meter.network(NaN)
    failures++
    connected=!!state&&performance.now()-previousReply<liveWindow
    $('online').textContent=solo?'Ошибка сохранения':connected?'Повтор…':'Нет связи'
    if(!connected)reset()
    if(solo){
      reset()
      const conflict=err instanceof Error&&['conflict','damaged'].includes(err.message)
      if(conflict||!state){
        retired=true
        clearTimeout(watchdog)
        if(panel.open)panel.close()
        failed(conflict?'Сохранение изменилось или повреждено. Закройте другие вкладки и проверьте данные.':'Не удалось открыть героя. Проверьте свободное место и доступ к хранилищу.')
      }else{
        setMenuPause(true)
        $('saveMessage').textContent='Не удалось сохранить героя. Освободите место и повторите запись.'
        saveError.showModal()
      }
    }else if(failures===1)console.warn('Синхронизация',err)
    if(performance.now()-previousReply>4500){
      clearAim()
      // Keep the original nonce for durable commands. Never replay a stale attack.
      discardCombat()
    }
  }finally{
    clearTimeout(timeout);requesting=false;lastNet=performance.now();$('status').classList.toggle('live',connected)
    if(resumePending){resumePending=false;void send()}
  }
 }
 function resumeWorld(){
   if(document.hidden||retired)return
   // Coalesce wakeups during an in-flight poll without racing its sequence or command.
   if(requesting){resumePending=true;return}
   void send()
 }
 addEventListener('online',resumeWorld)
 addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
 if(xsenplay)document.addEventListener('visibilitychange',()=>{
   if(document.hidden)return
   portal.resume()
   resumeWorld()
 })
 addEventListener('pagehide',()=>{
   if(retired||!state)return
   const body=JSON.stringify({key,room,expectedId:solo?undefined:state.id,leave:true,wire:37,session,seq:++seq})
   void requestFrame(playURL,{method:'POST',headers:portal.headers(),body,keepalive:true}).catch(()=>{})
 })
 function canTarget(q?:MobState){
   return !!q&&!!q.hp&&!q.shield&&moonKind(q.kind)===onMoon(x,z)
 }
 function nearestEnemy(){
   let nearest='',distance=Infinity
   for(const {q} of enemies.values())if(canTarget(q)){
     const d=(q.x-x)**2+(q.z-z)**2
     if(d<distance){distance=d;nearest=q.id}
   }
   return nearest
 }
 function living(){
   return Array.from(enemies.values()).filter(o=>canTarget(o.q)).sort((a,b)=>hypot(a.q.x-x,a.q.z-z)-hypot(b.q.x-x,b.q.z-z))
 }
 // The card follows the same candidate as the next weapon attack. It never
 // selects a player or dispatches a combat command. Recheck on release since
 // a target can die or a duel may begin while the finger is on the screen.
 const mark=$<HTMLButtonElement>('huntMark')
 function huntAllowed(){
   return mobile&&state?.hp&&!pvp&&!state.duel&&$('boss').hidden&&!inspection&&!panel.open&&!ad.open
 }
 function updateHunt(now:number){
   const attack=$('attack')
   let q:MobState|undefined
   if(huntAllowed()){
     const chosen=enemies.get(selected)?.q
     if(pinned&&(pinned!==selected||!canTarget(chosen)||hypot(chosen!.x-x,chosen!.z-z)>19)){
       if(pinned===selected)selected=''
       pinned=''
     }
     if(canTarget(chosen)&&selected)q=chosen
     else if(engaged.some(m=>m.focus===state!.id))q=enemies.get(nearestEnemy())?.q
   }
   const distance=q?hypot(q.x-x,q.z-z):Infinity
   if(!q||!state||distance>19){
     if(!mark.hidden)mark.hidden=true
     if(displayed){displayed='';attack.classList.remove('inReach');attack.classList.remove('evade')}
     return
   }
   const info=foes[q.kind],life=Math.min(100,Math.ceil(q.hp*100/(q.max||info.hp)))
   const wind=q.wind>now,alert=wind&&threat(q,x,z)
   const ready=distance<=move(state.profile.weapon).range+.37
   const detail=wind?(alert?'Уйдите':monsterSkill[q.kind]||'Замах'):ready?'В радиусе':'Ближе'
   const value=wind?(Math.ceil((q.wind-now)/100)/10).toFixed(1)+' с':distance.toFixed(1)+' м'
   const name=info.name+' · '+life+'%'
   if(displayed!==q.id)mark.setAttribute('aria-label',info.name+'. Коснитесь, чтобы сменить цель')
   displayed=q.id;mark.hidden=false
   if($('huntName').textContent!==name){
     $('huntName').textContent=name
     $('huntLife').style.transform='scaleX('+life/100+')'
   }
   if($('huntAction').textContent!==detail)$('huntAction').textContent=detail
   const text=value.replace('.',',')
   if($('huntTime').textContent!==text)$('huntTime').textContent=text
   mark.classList.toggle('danger',alert);mark.classList.toggle('near',ready&&!wind)
   attack.classList.toggle('inReach',ready&&!wind)
   attack.classList.toggle('evade',alert)
 }
 mark.onclick=()=>{
   if(!huntAllowed()||!displayed||!canTarget(enemies.get(displayed)?.q))return
   const list=living().filter(o=>hypot(o.q.x-x,o.q.z-z)<=19)
   if(!list.length)return
   const index=list.findIndex(o=>o.q.id===displayed)
   const q=list[(index+1)%list.length].q
   selected=pinned=q.id
   updateHunt(clock())
 }
 function buffer(skill:string){
   if(!state||!state.hp||panel.open||inspection)return false
   const now=clock(),cd=max(state.cd.attack,state.cd[skill]||0)-now
   if(cd<=0){pending=undefined;return true}
   if(cd<850){pending={skill,until:now+1050};$(skill).classList.add('buffered')}
   else note('Восстановление · '+Math.ceil(cd/1000)+' с')
   return false
 }
 function fight(special=false,auto=false){
   if(panel.open||inspection)return
   if(!state||!connected){if(!auto)note('Подключаемся к миру…');return}
   if(!state.hp||(special?!buffer('special'):!!pending||state.cd.attack>clock()))return
   const id=state.duel||pvp||(canTarget(enemies.get(selected)?.q)?selected:nearestEnemy())
   const pos=position(id)
   if(!pos||!id){if(!auto)note('Поблизости нет противников');return}
   const mv=move(state.profile.weapon)
   const reach=special&&mv.radius>mv.range?mv.radius:mv.range
   if(hypot(pos.x-x,pos.z-z)>reach+.37){
     if(!pvp&&!state.duel&&id!==pinned){
       const next=nearestEnemy()
       if(next&&next!==id){selected=next;fight(special,auto);return}
     }
     if(!auto)note('Подойдите ближе или смените оружие')
     selected=id;return
   }
   selected=id
   heading=atan2(pos.x-x,pos.z-z);lockUntil=t+.23
   enqueue(pvp?(special?'pvpSpecial':'pvpAttack'):special?'special':'attack',id)
 }
 function cast(){
   if(!state||!connected||!state.hp||panel.open)return
   if(!buffer('cast'))return
   if(state.mana<30){note('Нужно 30 маны');return}
   const id=state.duel||pvp||(canTarget(enemies.get(selected)?.q)?selected:nearestEnemy())||''
   if(state.profile.path>0)selected=id
   enqueue(pvp?'pvpCast':'cast',id)
 }
 // A tap casts on release. Holding reveals the effect without spending mana.
 let tipTimer=0,tipId=''
 const tip=$('skillTip')
 function closeTip(){
   clearTimeout(tipTimer);tip.hidden=true;tipId=''
 }
 function skillButton(id:string,perform:()=>void){
   const el=$(id)
   let skipClick=false
   el.oncontextmenu=e=>e.preventDefault()
   el.onpointerdown=e=>{
     if(e.pointerType==='mouse')return
     closeTip();tipId=id;skipClick=false
     el.setPointerCapture(e.pointerId)
     tipTimer=window.setTimeout(()=>{
       if(!state||tipId!==id||!state.hp)return
       const p=state.profile,school=classes[p.path],mv=move(p.weapon),cast=id==='cast'
       const name=cast?school.skill:mv.name
       const reach=cast?school.range:mv.radius>mv.range?mv.radius:mv.range
       const field=pvp?(cast?['Удар и защита на 5 с','Залп в одного героя','Замедление героя на 1,55 с','Усиленный удар по раненому','При попадании восстанавливает 18% здоровья','Усилен против целей выше 70% здоровья','Снимает защитную стойку противника','Возвращает 15 маны вам и союзникам','Сразу возвращает оружейный приём','С 8 м на 65% больше урона','Удар в ответ на 50% сильнее','Лечит группу на 13% здоровья','На 3 с защищает вас и группу в радиусе 8 м','Замедляет героя на 2 с','Удар и защита на 2,5 с','Снимает до 15 маны у противника','Восстанавливает 10% здоровья','Замедляет на 1,45 с и снимает защитную стойку','Замедляет противника на 2,4 с','Возвращает 20 маны','Даёт защиту на 3 с','Снимает защиту и замедляет на 1,6 с','Восстанавливает 12% здоровья','Похищает до 14 маны','Замедляет на 4 с','Возвращает 12 маны','Даёт защиту на 2 с','Восстанавливает 10% здоровья','Замедляет на 2 с','Снимает защиту','Возвращает 10% здоровья','Замедляет на 3 с','Даёт защиту на 3 с','Снимает защиту и 12 маны','Лечит вас на 12%','На 6–12 м +25% урона и −3 с','Отнимает 10 маны','Снимает защиту','До +80% за потерянное здоровье','Отнимает 15 маны','+25% по цели с защитой','Защита на 2 с','+25% при здоровье ниже половины','Снимает замедление','Защита на 2 с','Лечение 12% или +20% к урону','+20% к урону по цели с 35% здоровья и ниже','Вернуть 10 маны','Защита на 2 с','Приём оружия на 2 с раньше','Умение сильнее на 15%','Исцеление на 10%','Удар сильнее на 17%','Удар сильнее на 18%','Удар сильнее на 18%','Удар сильнее на 19%','Удар сильнее на 19%','Удар сильнее на 18%','Удар сильнее на 20%','Удар сильнее на 18%','Удар сильнее на 20%','Удар сильнее на 18%','Удар сильнее на 19%','Удар сильнее на 18%','Удар сильнее на 18%','Удар сильнее на 19%'][p.path]:'Удар по выбранному игроку'):null
       $('tipName').textContent=name+' · '+reach+' м'+(cast?' · 30 маны':'')
       $('tipText').textContent=field||(cast?school.tip:mv.tip+' · Серия из '+strikesNeeded(p)+' обычных ударов усиливает приём на 35% против монстров.')
       tip.hidden=false;skipClick=true
     },380)
   }
   el.onlostpointercapture=()=>{if(tipId===id)closeTip()}
   el.onpointercancel=()=>{skipClick=true;closeTip()}
   el.onclick=()=>{
     if(tipId===id)closeTip()
     if(skipClick){skipClick=false;return}
     perform()
   }
 }
 skillButton('cast',cast)
 const defend=()=>enqueue($('parry').dataset.move==='beacon'?'beacon':'parry')
 $('parry').onclick=defend
 function swap(){if(state)enqueue('equip',nextWeapon(state.profile))}
 $('swap').onclick=swap
 let attackPointer=-1
 const attack=$('attack')
 attack.onpointerdown=e=>{
   if(attackPointer!==-1||e.button!==0)return
   e.preventDefault();attack.setPointerCapture(e.pointerId)
   attackPointer=e.pointerId;held=true;repeatAt=t+.34;fight()
 }
 const releaseAttack=(e:PointerEvent)=>{if(attackPointer===e.pointerId){attackPointer=-1;held=false}}
 attack.onpointerup=attack.onpointercancel=attack.onlostpointercapture=releaseAttack
 $('attack').onclick=e=>{if(e.detail===0)fight()}
 skillButton('special',()=>fight(true))
 $('heal').onclick=()=>enqueue('heal')
 const keys=new Set<string>()
 let stickX=0,stickY=0,sprint=false,joy=-1
 const touches=new Map<number,[number,number]>()
 function reset(){closeTip();discardCombat();attackPointer=-1;held=false;pending=undefined;keys.clear();stickX=stickY=0;joy=-1;$('thumb').style.transform='none';touches.clear()}
 let glowing=0,leapt=0,signalled=false,goldenRange=false
 function doJump(){
   if(state?.dead||jump>.002||panel.open)return
   vy=6.1
   const now=clock()
   const q=warnings.find(q=>rootWave(q)&&q.wind>now&&q.wind-now<=leapWindow&&threat(q,x,z))
   if(q&&!state?.duel&&q.wind!==leapt){leapt=q.wind;enqueue('leap',q.wind)}
 }
 function openPanel(id:string){
   if(retired)return
   if(solo&&(window.valeSolo.paused||['friends','chat','market','guild'].includes(id)))return
   if(state?.dead||inspection||ad.open)return
   reset()
   setMenuPause(true)
   navigation.beforeOpen(id)
   if(id==='journal'||id==='atlas')showLights()
   for(let sec of panel.querySelectorAll('section'))sec.hidden=sec.id!==id
   ui.show(id)
   if(id==='dialogue'){
     let index=-1,best=4.4**2
     for(let i=0;i<locals.length;i++){
       const {npc}=locals[i],d=(npc.x-x)**2+(npc.z-z)**2
       if(d<best){best=d;index=i}
     }
     if(index>=0){
       const {npc,model}=locals[index]
       if(!reduced)model?.greet(index)
       music.spatial(npc.x-x,npc.z-z,angle,()=>music.npc(index))
       if(!reduced)fx.interact(new Vector3(npc.x,ground(npc.x,npc.z),npc.z),index,economy())
     }else music.cue('open')
   }else music.cue('open',id.length)
   if(id==='atlas')atlas()
   if(id==='options'&&meter.active)report.textContent='Осталось '+meter.remaining+' с. Закройте меню, чтобы продолжить замер.'
   if(!panel.open)panel.showModal()
   panel.scrollTop=0
   navigation.afterOpen(id)
 }
 panel.addEventListener('close',()=>{if(!panel.open&&!saveError.open)setMenuPause(false);if(!inspection&&!ad.open&&!state?.dead)music.cue('back')})
 for(let btn of document.querySelectorAll<HTMLButtonElement>('[data-panel]'))btn.onclick=()=>openPanel(btn.dataset.panel!)
 function dialNear(){
   const p=state?.profile
   return p&&p.dawn.step===2&&dawnHunting(p)?atDial(x,z):-1
 }
 function interactNearby(){
   const device=state&&deviceHere(state.profile,x,z)
   if(device){enqueue('device',device.quest);return}
   const i=dialNear()
   if(i>=0)enqueue('dial',i)
   else openPanel('dialogue')
 }
 $('tracker').onclick=()=>openPanel(inAurora(x,z)?'aurora':routePage(tracked))
 $('talk').onclick=interactNearby
 $('exit').onclick=()=>panel.close()
 panel.onclick=e=>{if(e.target===panel){let b=panel.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)panel.close()}}
 addEventListener('keydown',e=>{
   if(retired||ad.open||saveError.open||$<HTMLDialogElement>('welcome').open||solo&&window.valeSolo.paused)return
   if(panel.open){if(e.target instanceof HTMLInputElement||e.target instanceof HTMLSelectElement)return;if(['KeyM','KeyJ','KeyI','KeyP','KeyL','KeyB','KeyN','KeyO','KeyU','KeyY','KeyZ','Minus','Equal','Backquote','BracketLeft','BracketRight','Semicolon','Quote','Slash','Backslash','Period','Comma','Digit1','Digit2','Digit3','Digit4','Digit5','Digit6','Digit7','Digit8','Digit9','Digit0'].includes(e.code))panel.close();return}
   if(e.metaKey||e.ctrlKey||e.altKey||e.repeat)return
   if(inspection){
     if(e.code==='Escape'||e.code==='KeyI')inspect(false)
     else if(practice&&!(e.target instanceof HTMLSelectElement)){
       if(e.code==='KeyF'||e.code==='KeyE')strike(e.code==='KeyE')
       else if(e.code==='ArrowLeft'||e.code==='ArrowRight'){e.preventDefault();cycleWeapon(e.code==='ArrowLeft'?-1:1)}
     }
     return
   }
   if(state?.dead)return
   // Shift+Tab enters keyboard navigation from the world. Once a control
   // has focus, let the browser navigate and activate it normally.
   if(e.code==='Tab'&&e.shiftKey)return
   if((e.code==='Tab'||e.code==='Space'||e.code==='Enter')&&(e.target as Element|null)?.matches?.('button,a,input,select,textarea'))return
   if(!solo&&e.code==='KeyG'){cyclePlayer();return}
   if(e.code==='KeyX'||(e.code==='Escape'&&pvp)){clearAim();return}
   if(e.code==='Escape'){e.preventDefault();openPanel('menu');return}
   if(e.code==='KeyL'){openPanel('rift');return}
   if(e.code==='KeyV'&&!$('parry').hidden)defend()
   if(e.code==='KeyM'){openPanel('atlas');return}
   if(e.code==='Space'){e.preventDefault();doJump()}
   if(e.code==='KeyI')openPanel('bag')
   if(e.code==='KeyJ')openPanel('journal')
   if(e.code==='KeyP')openPanel('friends')
   if(e.code==='KeyK')openPanel('school')
   if(e.code==='KeyC')cast()
   if(e.code==='KeyT'&&!$('talk').hidden)interactNearby()
   if(e.code==='Comma')openPanel(e.shiftKey?'hanami':'raven')
   if(e.code==='Period')openPanel(e.shiftKey?'abbey':'wyvern')
   if(e.code==='Backslash')openPanel(e.shiftKey?'iris':'reef')
   if(e.code==='Slash')openPanel(e.shiftKey?'dream':'solara')
   if(e.code==='Quote')openPanel(e.shiftKey?'zephyr':'mist')
   if(e.code==='Semicolon')openPanel('vesper')
   if(e.code==='BracketRight')openPanel('fjord')
   if(e.code==='BracketLeft')openPanel('garden')
   if(e.code==='Backquote')openPanel('furnace')
   if(e.code==='Equal')openPanel('lotus')
   if(e.code==='Minus')openPanel('amber')
   if(e.code==='Digit1')openPanel('skywhale')
   if(e.code==='Digit2')openPanel('crimson')
   if(e.code==='Digit3')openPanel('port')
   if(e.code==='Digit4')openPanel('selene')
   if(e.code==='Digit5')openPanel('phoenix')
   if(e.code==='Digit6')openPanel('aurora')
   if(e.code==='Digit0')openPanel('prism')
   if(e.code==='Digit9')openPanel('lion')
   if(e.code==='Digit8')openPanel('clock')
   if(e.code==='Digit7')openPanel('abyss')
   if(e.code==='KeyZ')openPanel('tempest')
   if(e.code==='KeyY')openPanel('grove')
   if(e.code==='KeyU')openPanel('dragon')
   if(e.code==='KeyO')openPanel('oasis')
   if(e.code==='KeyN')openPanel('stars')
   if(e.code==='KeyB')openPanel('tide')
   if(e.code==='KeyH')openPanel('dawn')
   if(e.code==='Enter'&&!solo){e.preventDefault();openPanel('chat');$('phrase').focus();return}
   if(e.code==='KeyQ')swap()
   if(e.code==='KeyF'){fight();held=true;repeatAt=t+.35}
   if(e.code==='KeyE')fight(true)
   if(e.code==='KeyR')enqueue('heal')
   if(e.code==='Tab'){
     e.preventDefault();if(pvp){cyclePlayer();return};const list=living()
     selected=list.length?list[(list.findIndex(o=>o.q.id===selected)+1)%list.length].q.id:''
   }
   keys.add(e.code)
 })
 addEventListener('keyup',e=>{keys.delete(e.code);if(e.code==='KeyF')held=false})
 addEventListener('blur',reset);document.addEventListener('visibilitychange',()=>{reset();budget.reset();meter.pause();tick=performance.now()})
 const stick=$('stick')
 function moveStick(e:PointerEvent){
   if(e.pointerId!==joy)return
   const b=stick.getBoundingClientRect(),a=e.clientX-b.left-b.width*.5,d=e.clientY-b.top-b.height*.5
   const radius=max(1,b.width*.32),length=hypot(a,d),dead=radius*.11
   const gain=clamp((length-dead)/(radius-dead),0,1)/max(1,length)
   stickX=a*gain;stickY=-d*gain
   $('thumb').style.transform='translate('+stickX*radius*.94+'px,'+-stickY*radius*.94+'px)'
 }
 stick.onpointerdown=e=>{
   if(joy!==-1||e.button!==0)return
   joy=e.pointerId;stick.setPointerCapture(joy);moveStick(e)
 }
 stick.onpointermove=moveStick
 const releaseStick=(e:PointerEvent)=>{
   if(joy!==e.pointerId)return
   joy=-1;stickX=stickY=0;$('thumb').style.transform='none'
 }
 stick.onpointerup=stick.onpointercancel=stick.onlostpointercapture=releaseStick
 $('sprint').onclick=()=>{sprint=!sprint;$('sprint').classList.toggle('active',sprint)}
 $('leap').onpointerdown=e=>{e.preventDefault();doJump()}
 $('leap').onclick=e=>{if(e.detail===0)doJump()}
 // This fitting room changes only the local mesh. The profile, equipment
 // and packets for the other players always describe the actual owner.
 const styles=Object.entries(weaponGlows).map(([id,glow])=>({
   name:products.find(q=>q.id===id)!.name,glow,quest:contracts[(cosmeticQuests as Record<string,number>)[id]].name
 })).reverse()
 let fitting=-1
 function showStyle(i:number){
   fitting=(i+styles.length)%styles.length
   const style=styles[fitting]
   $('tryIndex').textContent=(fitting+1)+' / '+styles.length
   $('tryName').textContent=style.name
   $('tryQuest').textContent='Бесплатно за задание «'+style.quest+'»'
   changeCape()
 }
 let practice:ReturnType<typeof practiceHall>|undefined
 let traySize:ResizeObserver|undefined
 const tray=$('practiceTray'),selector=$<HTMLSelectElement>('practiceName'),rank=$<HTMLSelectElement>('practiceRank')
 const weapons:number[]=[]
 function frameHall(){
   if(!practice)return
   const rect=tray.getBoundingClientRect?.()
   const side=innerHeight<=520&&innerWidth>innerHeight
   practice.resize(innerWidth,innerHeight,side&&rect?.left?rect.left:innerWidth,!side&&rect?.top?rect.top:innerHeight)
 }
 addEventListener('resize',frameHall)
 function showGear(){
   if(!practice||!state)return
   const id=practice.weapon,p=state.profile
   const damage=power({...p,weapon:id,forge:{...p.forge,[id]:practice.rank}})
   selector.value=String(id);rank.value=String(practice.rank)
   $('practiceIndex').textContent=(weapons.indexOf(id)+1)+' / '+weapons.length
   $('practiceStats').textContent='Ур. '+items[id].level+' · Удар '+damage+' · '+move(id).name
   $('practiceCharge').setAttribute('aria-pressed',String(practice.charged))
 }
 function equipTrial(id:number){
   if(!practice||!weapons.includes(id)||practice.weapon===id)return
   music.endAudition();practice.equip(id);showGear()
 }
 function cycleWeapon(step:number){
   if(practice)equipTrial(weapons[(weapons.indexOf(practice.weapon)+step+weapons.length)%weapons.length])
 }
 function strike(special:boolean){
   if(practice?.strike(special,reduced,economy()))music.audition(practice.weapon,special,practice.rank,practice.charged)
 }
 $('prevWeapon').onclick=()=>cycleWeapon(-1)
 $('nextWeapon').onclick=()=>cycleWeapon(1)
 selector.onchange=()=>equipTrial(+selector.value)
 rank.onchange=()=>{
   if(!practice||!Number.isInteger(+rank.value)||+rank.value<0||+rank.value>8)return
   if(practice.rank!==+rank.value){music.endAudition();practice.rank=+rank.value;showGear()}
 }
 $('practiceHit').onclick=()=>strike(false)
 $('practiceSkill').onclick=()=>strike(true)
 $('practiceCharge').onclick=()=>{if(practice){practice.charged=!practice.charged;showGear()}}
 function closePractice(){
   if(!practice)return
   traySize?.disconnect();traySize=undefined
   tray.hidden=true;$('showcase').classList.remove('training')
   music.endAudition();practice.dispose();practice=undefined
   fx.clear();budget.reset();meter.pause();reset()
 }
 $('testGear').onclick=$('tryWeapon').onclick=()=>{
   if(!state?.hp||state.duel||practice||fitting>=0)return
   if(!inspection)inspect(true)
   reset();v=velX=velZ=0
   try{
     if(!weapons.length)for(let id=0;id<items.length;id++)if(move(id)){
       const opt=document.createElement('option')
       opt.value=String(id);opt.textContent=items[id].name;selector.appendChild(opt);weapons.push(id)
     }
     practice=practiceHall(engine,state.profile,c,compactModels())
     fx.clear();music.environment(x,z,angle,0,true)
     tray.hidden=false;$('showcase').classList.add('training')
     showGear();frameHall()
     if(typeof ResizeObserver!=='undefined'){traySize=new ResizeObserver(frameHall);traySize.observe(tray)}
     $('practiceHit').focus?.({preventScroll:true})
   }catch(error){hallError(error)}
 }
 function hallError(error:unknown){
   inspect(false);console.warn('Оружейная',error);note('Не удалось открыть тренировочный зал')
 }
 let savedView=[0,0]
 function inspect(enable:boolean){
   if(enable){
     if(!state||!state.hp||state.duel)return
     portraitView=false;$('faceZoom').textContent='Лицо'
     savedView=[angle,pitch];angle=norm(heading+PI);pitch=.06
     clearAim();panel.close();reset()
   }else{
     closePractice()
     ;[angle,pitch]=savedView
     if(fitting>=0){fitting=-1;changeCape();player.down(!state?.hp)}
   }
   const trying=fitting>=0
   $('showcase').classList.toggle('fitting',trying)
   $('tryTitle').hidden=$('tryIndex').hidden=!trying
   $('prevLook').setAttribute('aria-label',trying?'Предыдущий эффект':'Предыдущий облик')
   $('nextLook').setAttribute('aria-label',trying?'Следующий эффект':'Следующий облик')
   inspection=enable;$('showcase').hidden=!enable
   document.body.classList.toggle('viewing',enable)
 }
 $('tryStyle').onclick=$('tryForge').onclick=()=>{
   if(!state?.hp||state.duel)return
   showStyle(0);inspect(true)
 }
 $('inspect').onclick=$('lookMenu').onclick=()=>inspect(true)
 function changeLook(dir:number){
   if(!state)return
   if(fitting>=0){showStyle(fitting+dir);return}
   const count=state.sandbox?.helm||complete(state.profile,53)?10:9
   enqueue('look',((state.profile.look||0)+count+dir)%count)
 }
 $('prevLook').onclick=()=>changeLook(-1)
 $('nextLook').onclick=()=>changeLook(1)
 $('faceZoom').onclick=()=>{
   portraitView=!portraitView;angle=norm(heading+PI);pitch=.043
   $('faceZoom').textContent=portraitView?'В полный рост':'Лицо'
 }
 $('endInspect').onclick=()=>inspect(false)
 // Pinching can produce several pointer events per frame. Persist only
 // the final value and flush it if the tab closes during a gesture.
 const zoomSlider=$<HTMLInputElement>('zoom')
 let zoomTimer=0
 const flushZoom=()=>{clearTimeout(zoomTimer);zoomTimer=0;save('zoom',String(zoom))}
 const setZoom=(value:number)=>{
   const next=clamp(value,3,9)
   lens.manual()
   if(next===zoom)return
   zoom=next;zoomSlider.value=String(zoom)
   clearTimeout(zoomTimer);zoomTimer=window.setTimeout(flushZoom,230)
 }
 addEventListener('pagehide',()=>{if(zoomTimer)flushZoom()})
 zoomSlider.value=String(zoom)
 $('zoom').oninput=e=>setZoom(Number((e.target as HTMLInputElement).value))
 view.oncontextmenu=e=>e.preventDefault()
 view.onwheel=e=>{e.preventDefault();if(practice)practice.zoom(e.deltaY*.0007);else setZoom(zoom+e.deltaY*.004)}
 let pressed:number[]=[]
 view.onpointerup=e=>{
   if(!touches.has(e.pointerId)||pressed.length<2||touches.size!==1||hypot(pressed[0]-e.clientX,pressed[1]-e.clientY)>9||panel.open)return
   if(inspection||state?.dead)return
   if(!state?.duel)for(const [id,obj] of guests){
     if(obj.tag.hidden||!obj.goal.hp||allied(state!,obj.goal))continue
     const rect=obj.tag.getBoundingClientRect()
     const foot=Vector3.Project(obj.model.root.position,identity,s.getTransformMatrix(),cam.viewport.toGlobal(innerWidth,innerHeight))
     if(abs(e.clientX-rect.x-rect.width*.5)<max(30,rect.width*.5)&&e.clientY>rect.top-8&&e.clientY<foot.y+9){
       if(pvp===id)fight();else lockPlayer(id)
       return
     }
   }
   for(const {npc,tag} of locals)if(!tag.hidden&&hypot(npc.x-x,npc.z-z)<=4.4){
     const b=tag.getBoundingClientRect()
     if(hypot(b.x+b.width*.5-e.clientX,b.bottom+31-e.clientY)<58){openPanel('dialogue');return}
   }
   let id='',minD=mobile?73:57
   for(const [key,obj] of enemies){
     if(!canTarget(obj.q)||obj.tag.hidden)continue
     const rect=obj.tag.getBoundingClientRect()
     // Resolve taps all the way down tall character models, not only on their labels.
     const foot=Vector3.Project(obj.model.loc,identity,s.getTransformMatrix(),cam.viewport.toGlobal(innerWidth,innerHeight))
     const y=clamp(e.clientY,rect.bottom,max(rect.bottom,foot.y))
     const d=hypot(e.clientX-rect.x-rect.width*.5,e.clientY-y)
     if(d<minD){minD=d;id=key}
   }
   if(id||state?.duel){clearAim();selected=id;fight()}
 }
 view.onpointerdown=e=>{
   if(touches.size>=2||panel.open||ad.open)return
   pressed=touches.size||e.button!==0?[]:[e.clientX,e.clientY]
   view.setPointerCapture(e.pointerId);touches.set(e.pointerId,[e.clientX,e.clientY])
 }
 view.onpointercancel=e=>{if(touches.delete(e.pointerId))pressed=[]}
 view.onlostpointercapture=e=>{touches.delete(e.pointerId)}
 view.onpointermove=e=>{
   let prev=touches.get(e.pointerId);if(!prev)return
   let dx=e.clientX-prev[0],dy=e.clientY-prev[1]
   if(touches.size===1){
     // A swipe which returns to its origin must never become an attack.
     if(pressed.length&&hypot(e.clientX-pressed[0],e.clientY-pressed[1])>9)pressed=[]
     if(!pressed.length)lens.manual()
     dx*=sensitivity;dy*=sensitivity
     if(practice)practice.turn(dx*.005,dy*.004)
     else{angle=norm(angle+dx*(mobile?.007:.0045));pitch=clamp(pitch+dy*.004,-.105,1.08)}
   }else{
    const it=touches.values(),first=it.next().value!
    const [a,b]=prev===first?it.next().value!:first
    const pinch=hypot(prev[0]-a,prev[1]-b)-hypot(e.clientX-a,e.clientY-b)
    if(practice)practice.zoom(pinch*.0025)
    else setZoom(zoom+pinch*.019)
   }
   prev[0]=e.clientX;prev[1]=e.clientY
 }
 $('home').onclick=()=>{if(!state?.duel){enqueue('home');panel.close()}else note('Сначала завершите дуэль')}
 function home(){clearAim();x=0;z=-16;angle=heading=v=jump=vy=velX=velZ=0;pitch=-.023;setZoom(6.85);panel.close()}
 $('instructions').textContent=mobile?'Двигайтесь джойстиком. Ведите пальцем по миру, чтобы осмотреться. Двумя пальцами меняйте расстояние. Коснитесь умения, чтобы применить его. Удерживайте, чтобы прочесть описание.':'WASD или стрелки — движение. Shift — спринт, пробел — прыжок. Удерживайте мышь и ведите, чтобы осмотреться. Колесо меняет расстояние. M — карта.'
 if(!document.fullscreenEnabled)$('full').hidden=true
 $('full').style.display=document.fullscreenEnabled?'block':'none'
 $('full').onclick=async()=>{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();panel.close()}
 document.addEventListener('fullscreenchange',()=>{$('full').textContent=document.fullscreenElement?'Выйти из полноэкранного режима':'На весь экран'})
 $('auth').addEventListener('click',e=>{
   if((e.target as Element).closest('a')&&room!=='valley'){
     try{sessionStorage.setItem('vale.return',room)}catch{}
   }
 })
 const input=$<HTMLInputElement>('link')
 // Launch parameters from social networks must never appear in a shared link.
 input.value=solo?'':location.origin+location.pathname+'?r='+room
 input.onclick=()=>input.select()
 $('copy').onclick=async()=>{
  try{await navigator.clipboard.writeText(input.value);$('copy').textContent='Ссылка скопирована'}
  catch{input.select();$('copy').textContent=document.execCommand('copy')?'Ссылка скопирована':'Выделите ссылку для копирования'}
  setTimeout(()=>$('copy').textContent='Скопировать ссылку',2300)
 }
 function changeCape(){
   // Clone the unchanged rig and weapon before releasing the last live
   // instance. Switching a preview glow only needs to build its ornament.
   const previous=player
   player=hero(s,mat,c,state?.profile.weapon,state?.profile.armor,state?.profile.stormWings?2:state?.profile.dawn.plumes,-1,state?.profile.look,state?foxColor(state.profile):0,state?.profile.crown,fitting>=0?styles[fitting].glow:state?gleam(state.profile):0,state?.profile.livery,compactModels())
   previous.dispose()
   Array.from($('swatches').children).forEach((el,i)=>{
     el.classList.toggle('active',i===c);el.setAttribute('aria-pressed',String(i===c))
   })
 }
 capes.forEach((value,i)=>{
   let btn=document.createElement('button');btn.style.backgroundColor='#'+value.toString(16).padStart(6,'0')
   btn.setAttribute('aria-label',['Бирюзовый','Алый','Синий','Сиреневый','Зелёный','Медный'][i])
   btn.classList.toggle('active',i===c);btn.setAttribute('aria-pressed',String(i===c))
   btn.onclick=()=>{c=i;save('cape',String(i));changeCape()};$('swatches').appendChild(btn)
 })
 // Lay out a full turn plus both sides of the wrap once. During a pan
 // translate the entire scale. Narrow screens never mount hidden ticks.
 const ruler=$('ruler')
 function drawHeading(a:number){
   if(!ruler.children.length){
     const names=['С','СВ','В','ЮВ','Ю','ЮЗ','З','СЗ']
     for(let i=-50;i<=50;i++){
       const tick=document.createElement(i%9?'i':'b')
       if(i%9)tick.style.height=i%3?'4px':'8px'
       else tick.textContent=names[(i/9+8)%8]
       tick.style.left=(i*tau/72*175)+'px'
       ruler.appendChild(tick)
     }
   }
   ruler.style.transform='translateX('+(-norm(a)*175)+'px)'
 }
 let closeMap=mobile,lastAtlas=-1
 $('mapZoom').onclick=()=>{closeMap=!closeMap;atlas()}
 // The terrain and all labels are already present in the visible canvas.
 // Redraw when the world changes, and keep live interpolation on for parties.
 let paintedAt=-1,paintedReply=-1,mapX=NaN,mapZ=NaN,mapAngle=NaN,mapTrail=-1,mapObjects=0,mapWidth=0,mapDpr=0
 function atlas(refresh=false){
   lastAtlas=t
   if(refresh&&t-paintedAt<1&&!guests.size&&!engaged.length&&previousReply===paintedReply&&obstacles.length===mapObjects&&
      x===mapX&&z===mapZ&&angle===mapAngle&&trailIndex===mapTrail&&innerWidth===mapWidth&&devicePixelRatio===mapDpr)return
   paintedAt=t;paintedReply=previousReply;mapX=x;mapZ=z;mapAngle=angle;mapTrail=trailIndex
   mapObjects=obstacles.length;mapWidth=innerWidth;mapDpr=devicePixelRatio
   $('mapZoom').textContent=closeMap?'Весь мир':'Приблизить героя'
   $('mapZoom').setAttribute('aria-pressed',String(closeMap))
   $('mapPlace').textContent=regionAt(x,z)
   const found=state?.profile.gems||[],closest=nearestStone(x,z,found)
   const detail=closest<0?'Собраны все кристаллы':!inMeadow()?'Вернитесь в долину у Медного моста':
     'Ближайший · '+stones[closest].name+' · '+Math.ceil(hypot(relics[closest].xx-x,relics[closest].zz-z))+' м'
   const progress='Кристаллы '+found.length+' / '+relics.length+' · '+detail
   if($('gemList').textContent!==progress)$('gemList').textContent=progress
   trailButton.disabled=!state||!following&&(closest<0||!inMeadow())
   trailButton.setAttribute('aria-pressed',String(following))
   const instruction=following?'Скрыть путь к кристаллу':'Показать путь к кристаллу'
   if(trailButton.textContent!==instruction)trailButton.textContent=instruction
   // Scale the raster to the available CSS width on a phone. Keep a single
   // coordinate system for terrain, text, quests and hero positions.
   const canvas=$<HTMLCanvasElement>('mapView')
   const factor=mobile?clamp(Math.round(innerWidth*Math.min(devicePixelRatio,2)/146)/10,.5,1):1
   const width=Math.round(1460*factor),height=Math.round(1220*factor)
   if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height}
   const ctx=canvas.getContext('2d')!
   const scale=closeMap?16:1.98
   const tx=closeMap?730-clamp(x,-310,358)*scale:683
   const ty=closeMap?610+clamp(z,-110,110)*scale:610
   ctx.setTransform(scale*factor,0,0,-scale*factor,tx*factor,ty*factor)
   const visible=(u:number,v:number,pad=4)=>abs(tx+scale*u-730)<730+pad*scale&&abs(ty-scale*v-610)<610+pad*scale
   ctx.fillStyle='#49664e';ctx.fillRect(-350,-311,750,622)
   ctx.fillStyle='#728454';ctx.beginPath();ctx.ellipse(0,-1,27.4,31.8,0,0,tau);ctx.fill()
   ctx.fillRect(-53,-30,105,22)
   ctx.fillStyle='#344d42';ctx.fillRect(-55,-30,33,22)
   ctx.fillStyle='#282637';ctx.fillRect(-77,-26,22,14)
   ctx.fillStyle='#a48c6a';ctx.fillRect(23,-30,29,22)
   ctx.fillStyle='#c9ac73';ctx.fillRect(-74,-20,134,2)
   ctx.fillStyle='#343767';ctx.strokeStyle='#94c9ff';ctx.lineWidth=.44;ctx.beginPath();ctx.arc(70,-19,11.5,0,tau);ctx.fill();ctx.stroke()
   ctx.beginPath();ctx.arc(70,-19,8.5,0,tau);ctx.stroke()
   ctx.beginPath();for(let i=-34;i<=34;i+=.3)ctx.lineTo(i,left(i))
   for(let i=34;i>=-34;i-=.3)ctx.lineTo(i,right(i))
   ctx.fillStyle='#248491';ctx.fill()
   ctx.beginPath()
   for(let i=-31;i<28;i+=.5)ctx.lineTo(path(i),i)
   ctx.strokeStyle='#e7c585';ctx.lineWidth=2.7;ctx.stroke()
   ctx.fillStyle='#307382';ctx.fillRect(-53,10,24,30)
   ctx.fillStyle='#773f3d';ctx.fillRect(-79,10,26,30)
   ctx.fillStyle='#d5b06d';ctx.fillRect(-30,15,14,4);ctx.fillRect(-77,20,45,2)
   ctx.fillStyle='#986244';ctx.fillRect(-2,-6.5,4,19)
   ctx.fillStyle='#e2b569';ctx.fillRect(40,-17,4,43)
   ctx.fillStyle='#975d73';ctx.fillRect(31,12,21,14)
   ctx.fillStyle='#302847';ctx.fillRect(31,26,21,15)
   ctx.strokeStyle='#ffcb68';ctx.lineWidth=.51;ctx.beginPath();ctx.arc(42,34,7,0,tau);ctx.stroke()
   ctx.fillStyle='#ca914c';ctx.fillRect(4.4,-40,5.2,10);ctx.fillRect(-22,-55,44,15)
   ctx.fillStyle='#986041';ctx.fillRect(-22,-70,44,15)
   ctx.strokeStyle='#ffcb68';ctx.beginPath();ctx.arc(0,-65,5,0,tau);ctx.stroke()
   ctx.fillStyle='#986244';ctx.fillRect(39.6,41,4.8,9)
   ctx.fillStyle='#7096b1';ctx.fillRect(20,50,44,16)
   ctx.fillStyle='#48507d';ctx.fillRect(20,66,44,16)
   ctx.fillStyle='#f6d8b8';ctx.fillRect(41,50,2,28)
   ctx.strokeStyle='#ffcb68';ctx.beginPath();ctx.arc(42,78,4,0,tau);ctx.stroke()
   ctx.fillStyle='#ae8358';ctx.fillRect(-43.5,40,5,10)
   ctx.fillStyle='#42765d';ctx.fillRect(-63,50,44,16)
   ctx.fillStyle='#17516a';ctx.fillRect(-63,66,44,16)
   ctx.fillStyle='#cbab6b';ctx.fillRect(-42,50,2,28)
   ctx.strokeStyle='#ffcb68';ctx.beginPath();ctx.arc(-41,78,4,0,tau);ctx.stroke()
   ctx.fillStyle='#33376c';ctx.fillRect(-18,-124,36,40)
   ctx.fillStyle='#176275';ctx.fillRect(-18,-103,36,19)
   ctx.fillStyle='#f9c4e7';ctx.fillRect(-2.44,-84,4.88,14)
   ctx.strokeStyle='#89faff';ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(0,-84);ctx.lineTo(0,-120);ctx.stroke()
   ctx.lineWidth=.48;ctx.beginPath();ctx.arc(0,-120,6,0,tau);ctx.stroke()
   ctx.fillStyle='#812e2a';ctx.fillRect(22,-124,48,44)
   ctx.fillStyle='#b46932';ctx.fillRect(22,-99,48,19)
   ctx.fillStyle='#ffd377';ctx.fillRect(43.7,-80,4.6,12)
   ctx.strokeStyle='#ffcb68';ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(46,-80);ctx.lineTo(46,-117);ctx.stroke()
   ctx.lineWidth=.48;ctx.beginPath();ctx.arc(46,-117,6,0,tau);ctx.stroke()
   ctx.fillStyle='#3c2564';ctx.fillRect(-72,-124,48,44)
   ctx.fillStyle='#2d506f';ctx.fillRect(-72,-99,48,19)
   ctx.fillStyle='#86ffea';ctx.fillRect(-50.3,-80,4.6,12)
   ctx.strokeStyle='#cd8ffa';ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(-48,-80);ctx.lineTo(-48,-117);ctx.stroke()
   ctx.lineWidth=.48;ctx.beginPath();ctx.arc(-48,-117,6,0,tau);ctx.stroke()
   ctx.fillStyle='#936948';ctx.fillRect(-100,50,24,34)
   ctx.fillStyle='#692f42';ctx.fillRect(-124,50,24,34)
   ctx.fillStyle='#ffcb68';ctx.fillRect(-76,60.7,13,4.6)
   ctx.strokeStyle='#ffcb68';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(-76,63);ctx.lineTo(-96,63);ctx.lineTo(-113,64);ctx.stroke()
   ctx.lineWidth=.51;ctx.beginPath();ctx.arc(-118,64,5,0,tau);ctx.stroke()
   ctx.fillStyle='#69e6e5';ctx.fillRect(-134,12.66,8,4.68)
   ctx.fillStyle='#145778';ctx.fillRect(-174,10,40,31)
   ctx.strokeStyle='#65fff2';ctx.lineWidth=.73
   for(const r of [4,8]){ctx.beginPath();ctx.arc(-154,37,r,0,tau);ctx.stroke()}
   ctx.fillStyle='#93c38d';ctx.fillRect(270,12.66,8,4.68)
   ctx.fillStyle='#185449';ctx.fillRect(278,10,40,31)
   ctx.fillStyle='#337fa1';ctx.fillRect(278,25,40,16)
   ctx.fillStyle='#ffcb68';ctx.fillRect(296,10,4,19)
   ctx.strokeStyle='#aeffda';ctx.beginPath();ctx.arc(298,37,8,0,tau);ctx.stroke()
   ctx.fillStyle='#fec993';ctx.fillRect(318,12.66,8,4.68)
   ctx.fillStyle='#20637c';ctx.fillRect(326,10,40,31)
   ctx.fillStyle='#713b4c';ctx.fillRect(326,25,40,16)
   ctx.fillStyle='#ffd176';ctx.fillRect(344,10,4,19)
   for(const side of [-1,1]){ctx.strokeStyle=side>0?'#64eeff':'#ffb937';ctx.beginPath();ctx.arc(346+side*5,33,3,0,tau);ctx.stroke()}
   ctx.fillStyle='#ebc794';ctx.fillRect(-278,12.66,8,4.68)
   ctx.fillStyle='#5e4276';ctx.fillRect(-318,10,40,31)
   ctx.fillStyle='#95494e';ctx.fillRect(-318,25,40,16)
   ctx.fillStyle='#ffc278';ctx.fillRect(-300,10,4,19)
   ctx.strokeStyle='#ffdc8c';ctx.beginPath();ctx.arc(-298,37,8,0,tau);ctx.stroke()
   ctx.fillStyle='#ffd786';ctx.fillRect(-230,12.66,8,4.68)
   ctx.fillStyle='#255966';ctx.fillRect(-270,10,40,31)
   ctx.fillStyle='#b68752';ctx.fillRect(-252,10,4,27)
   ctx.strokeStyle='#ffe296';ctx.beginPath();ctx.arc(-250,37,8,0,tau);ctx.stroke()
   ctx.fillStyle='#f8b989';ctx.fillRect(222,12.66,8,4.68)
   ctx.fillStyle='#6b4261';ctx.fillRect(230,10,40,31)
   ctx.fillStyle='#e49d9e';ctx.fillRect(248,10,4,27)
   ctx.strokeStyle='#ffdcdf';ctx.beginPath();ctx.arc(250,37,8,0,tau);ctx.stroke()
   ctx.fillStyle='#a5baa2';ctx.fillRect(-182,12.66,8,4.68)
   ctx.fillStyle='#29534f';ctx.fillRect(-222,10,40,31)
   ctx.fillStyle='#969e93';ctx.fillRect(-204,10,4,27)
   ctx.strokeStyle='#7bfbe4';ctx.beginPath();ctx.arc(-202,37,8,0,tau);ctx.stroke()
   ctx.fillStyle='#d8a465';ctx.fillRect(174,12.66,8,4.68)
   ctx.fillStyle='#8c4935';ctx.fillRect(182,10,40,31)
   ctx.fillStyle='#9f704c';ctx.fillRect(200,10,4,27)
   ctx.strokeStyle='#ffcb68';ctx.beginPath();ctx.arc(202,37,8,0,tau);ctx.stroke()
   ctx.fillStyle='#ffd185';ctx.fillRect(126,12.66,8,4.68)
   ctx.fillStyle='#c39862';ctx.fillRect(134,10,40,31)
   ctx.fillStyle='#207d8b';ctx.beginPath();ctx.arc(154,35,6.15,0,tau);ctx.fill()
   ctx.fillStyle='#a1ae6f';ctx.fillRect(-86,12.66,7,4.68)
   ctx.fillStyle='#337769';ctx.fillRect(-126,10,40,31)
   ctx.fillStyle='#9bfde1';ctx.beginPath();ctx.arc(-106,36,3.55,0,2*PI);ctx.fill()
   ctx.fillStyle='#dfa35a';ctx.fillRect(96,12.66,6,4.68)
   ctx.fillStyle='#af5263';ctx.fillRect(102,10,24,31)
   for(let j=0;j<6;j++)for(let k=0;k<4;k++){
     ctx.fillStyle=(j+k)%2?'#3d1b3d':'#d99b60';ctx.fillRect(102+j*4,25+k*4,4,4)
   }
   ctx.fillStyle='#337797';ctx.fillRect(-26,90,38,35)
   ctx.fillStyle='#8feef1';ctx.fillRect(-26.45,82,4.9,8)
   ctx.fillStyle='#8660ac';ctx.fillRect(23,90,38,35)
   ctx.fillStyle='#7edcca';ctx.fillRect(39.55,82,4.9,8)
   ctx.fillStyle='#9e4b26';ctx.fillRect(-75,90,38,35)
   ctx.fillStyle='#ffc45c';ctx.fillRect(-58.45,82,4.9,8)
   ctx.fillStyle='#209d95';ctx.fillRect(-125,90,40,35)
   ctx.fillStyle='#f6a890';ctx.fillRect(-107.45,84,4.9,6)
   ctx.fillStyle='#99672c';ctx.fillRect(85,90,40,35)
   ctx.fillStyle='#e2b569';ctx.fillRect(102.55,82,4.9,8)
   ctx.fillStyle='#357ea0';ctx.fillRect(-125,-124,40,40)
   ctx.fillStyle='#59a4c0';ctx.fillRect(-125,-104,40,20)
   ctx.fillStyle='#c9dce6';ctx.fillRect(-107.45,-84,4.9,13);ctx.fillRect(-106,-113,2,29)
   ctx.strokeStyle='#ffdc96';ctx.lineWidth=.5;ctx.beginPath();ctx.arc(-105,-116,6,0,tau);ctx.stroke()
   ctx.fillStyle='#59253e';ctx.fillRect(85,-124,40,40)
   ctx.fillStyle='#9f3b49';ctx.fillRect(85,-100,40,16)
   ctx.fillStyle='#edb255';ctx.fillRect(102.55,-84,4.9,13);ctx.fillRect(104,-114,2,30)
   ctx.fillStyle='#b28454';ctx.fillRect(87,-71,38,40)
   ctx.fillStyle='#e2bc84';ctx.fillRect(78,-53.24,9,4.48);ctx.fillRect(94,-60,22,18)
   ctx.fillStyle='#28878c';ctx.beginPath();ctx.arc(105,-51,2.4,0,tau);ctx.fill()
   ctx.fillStyle='#965739';ctx.fillRect(76,50,22,32)
   ctx.fillStyle='#664053';ctx.fillRect(98,50,22,32)
   ctx.fillStyle='#ffcb68';ctx.fillRect(64,56,12,4)
   ctx.strokeStyle='#ffcb68';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(76,58);ctx.lineTo(91,58);ctx.lineTo(100,64);ctx.lineTo(116,64);ctx.stroke()
   ctx.lineWidth=.51;ctx.beginPath();ctx.arc(116,64,3.7,0,tau);ctx.stroke()
   ctx.fillStyle='#14717b';ctx.fillRect(-126,-71,38,40)
   ctx.fillStyle='#b57352';ctx.fillRect(-115,-54,27,6);ctx.fillRect(-88,-53.3,10,4.6)
   ctx.strokeStyle='#ffcb68';ctx.lineWidth=.55;ctx.beginPath();ctx.arc(-121,-51,4,0,tau);ctx.stroke()
   ctx.fillStyle='#0e7278';ctx.fillRect(-55,-68,21,32)
   ctx.fillStyle='#194075';ctx.fillRect(-78,-68,23,32)
   ctx.fillStyle='#92f3de';ctx.fillRect(-34,-50,12,4)
   ctx.strokeStyle='#92f3de';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(-34,-48);ctx.lineTo(-49,-48);ctx.lineTo(-57,-51);ctx.lineTo(-70,-51);ctx.stroke()
   ctx.strokeStyle='#ffcb68';ctx.lineWidth=.51;ctx.beginPath();ctx.arc(-74,-51,4,0,tau);ctx.stroke()
   ctx.fillStyle='#ad92c8';ctx.fillRect(34,-68,20,32)
   ctx.fillStyle='#48467d';ctx.fillRect(54,-68,24,32)
   ctx.fillStyle='#ffd385';ctx.fillRect(22,-53,12,4);ctx.fillRect(34,-52,40,2)
   ctx.strokeStyle='#ffcb68';ctx.beginPath();ctx.arc(74,-51,4,0,tau);ctx.stroke()
   ctx.fillStyle='#484674';ctx.fillRect(55,11,20,30)
   ctx.fillStyle='#332040';ctx.fillRect(75,11,21,30)
   ctx.fillStyle='#a5d6ef';ctx.fillRect(52,30,7,4);ctx.fillRect(57,21,34,2)
   ctx.strokeStyle='#c891ff';ctx.beginPath();ctx.arc(86,35,6,0,tau);ctx.stroke()
   for(let o of obstacles){
     if(closeMap&&!visible(o.x,o.z,o.rx+o.rz))continue
     ctx.fillStyle=o.rx>2?'#865138':'#49764a';ctx.beginPath();ctx.ellipse(o.x,o.z,o.rx,o.rz,0,0,tau);ctx.fill()
   }
   function marker(a:number,b:number,color:string,size:number){
    if(closeMap&&!visible(a,b))return
    ctx.save();ctx.translate(a,b);ctx.rotate(PI/4);ctx.fillStyle=color;ctx.strokeStyle='#ffedcd';ctx.lineWidth=.2
    ctx.fillRect(-size,-size,size*2,size*2);ctx.strokeRect(-size,-size,size*2,size*2);ctx.restore()
   }
   const q=state?tasks[state.profile.quest]:null
   function star(xx:number,zz:number){
    ctx.save();ctx.translate(xx,zz);ctx.beginPath()
    for(let i=0;i<10;i++){let a=tau*i/10,d=i%2?1.52:3.24;ctx.lineTo(sin(a)*d,cos(a)*d)}
    ctx.closePath();ctx.fillStyle='#ffcb48';ctx.fill();ctx.strokeStyle='#6d2b1c';ctx.lineWidth=.21;ctx.stroke();ctx.restore()
   }
   const profile=state?.profile,story=profile?jobs[profile.story]:null
   const route=contracts[tracked],active=profile&&current(profile),dawn=!route&&profile&&state&&trackDawn(state),d=profile?.dawn
   const mechanism=profile&&pendingDevice(profile)
   if(mechanism)star(mechanism.x,mechanism.z)
   if(dawn&&d&&dawnHunting(profile)){
     if(!d.step)lenses.forEach((v,i)=>{if(!(d.mask&(1<<i)))star(v.x,v.z)})
     if(d.step===2)star(dials[d.count].x,dials[d.count].z)
   }
   for(const [i,npc] of npcs.entries()){
     if(!visible(npc.x,npc.z))continue
     if(profile&&inAurora(x,z)&&commission(profile)?.id===i)star(npc.x,npc.z)
     else if(route){if(!mechanism&&route.npc===i&&(!active||profile!.tide.count===route.need))star(npc.x,npc.z);else marker(npc.x,npc.z,'#64ddbd',1.23)}
     else if(dawn){if(i===dawnSpeaker(profile)&&!dawnHunting(profile))star(npc.x,npc.z);else marker(npc.x,npc.z,'#64ddbd',1.23)}
     else if(profile&&i===jobNPC(profile)&&(!profile.accepted||profile.count>=story!.need))star(npc.x,npc.z)
     else marker(npc.x,npc.z,'#64ddbd',1.23)
   }
   if(closeMap)for(const lamp of lanterns){
     const lit=lanternMask(profile)&(1<<lamp.index)
     marker(lamp.pad,lamp.z,lit?'#4e653b':'#'+lamp.color.toString(16).padStart(6,'0'),lightIndex===lamp.index?.72:.46)
   }
   for(const [i,g] of relics.entries())if(!g.found){
     if(i===trailIndex||!route&&!dawn&&!story&&q?.stat==='shards')star(g.xx,g.zz)
     else if(visible(g.xx,g.zz)){
       const r=closeMap?.68:2.35
       ctx.fillStyle='#'+stones[i].color.toString(16).padStart(6,'0')
       ctx.beginPath();ctx.moveTo(g.xx,g.zz+r*1.35);ctx.lineTo(g.xx+r,g.zz)
       ctx.lineTo(g.xx,g.zz-r*1.35);ctx.lineTo(g.xx-r,g.zz);ctx.closePath()
       ctx.fill();ctx.strokeStyle='#fff4bf';ctx.lineWidth=1.5/scale;ctx.stroke()
     }
   }
   if(state)for(const field of [state.mobs,state.moon.actors])for(const m of field)if(m.hp){
     const goal=route?active&&profile!.tide.count<route.need&&route.kind===m.kind:dawn?dawnHunting(profile)&&dawnStep(profile)?.kind===m.kind:story?profile?.accepted&&profile.count<story.need&&story.kind===m.kind:q?.stat==='f'+m.kind
     if(!visible(m.x,m.z))continue
     if(goal)star(m.x,m.z)
     else marker(m.x,m.z,'#c14737',isBoss(m.kind)?1.35:.79)
   }
   if(state&&x< -80&&z< -84&&!state.duel)for(const m of warnings){
     if(!squall(m)||m.wind<=clock())continue
     ctx.strokeStyle='#ddffff';ctx.fillStyle='#32f6ff99';ctx.lineWidth=.45
     for(const side of [-5,5]){
       ctx.beginPath();ctx.arc(m.ax+side,m.az+4,2.65,0,tau);ctx.fill();ctx.stroke()
     }
   }
   for(let q of guests.values())marker(q.p.x,q.p.z,'#16e1ff',1)
   ctx.save();ctx.translate(x,z);ctx.rotate(-angle);ctx.beginPath();ctx.moveTo(0,2.4);ctx.lineTo(1.3,-1.2);ctx.lineTo(0,-.7);ctx.lineTo(-1.3,-1.2);ctx.closePath()
   ctx.strokeStyle='#522d15';ctx.lineWidth=.33;ctx.fillStyle='#ffdc59';ctx.stroke();ctx.fill();ctx.restore()
   ctx.setTransform(factor,0,0,factor,0,0);ctx.textAlign='center';ctx.font='700 31px alegreya';ctx.fillStyle='white';ctx.lineWidth=6;ctx.strokeStyle='#2135359c'
   if(closeMap)ctx.font='700 47px alegreya'
   const label=(title:string,px:number,py:number)=>{
     const u=tx+(px-486)*scale/5.74,v=ty+(py-285)*scale/5.74
     if(u<0||u>1460||v<0||v>1220)return
     ctx.strokeText(title,u,v);ctx.fillText(title,u,v)
   }
   label('Аурелия',1094,523)
   label('Риф',-398,199);label('Нерей',-398,74)
   label('Перевал',-673,199);label('Малрик',-673,74)
   label('Аббатство',-949,199);label('Аурель',-949,74)
   label('Витра',-1225,199);label('Вейр',-1225,74)
   label('Причал',2472,199);label('Керн',2472,74)
   label('Чаща',2197,199);label('Альвар',2197,74)
   label('Сакура',1921,199);label('Хосико',1921,74)
   label('Долина',1645,199);label('Астрагор',1645,74)
   label('Солара',1370,199);label('Раэн',1370,74)
   label('Фонари',-122,199);label('Тёрн',-122,74)
   label('Виарра',1140,199);label('Аурекс',1140,74)
   label('Фьорд',449,-269);label('Иргард',449,-392)
   label('Террасы',733,-269);label('Арвен',733,-392)
   label('Шахты',165,-269);label('Громар',165,-392)
   label('Заводь',-116,-269);label('Сэйрин',-116,-392)
   label('Брод',1092,-269);label('Эрдан',1092,-392)
   label('Облака',-93,749);label('Орион',-135,943)
   label('Маски',1046,749);label('Собор',1120,943)
   label('Селена',486,753);label('Нимея',486,945)
   label('Клёны',750,740);label('Храм',750,942)
   label('Террасы',211,740);label('Чертог',210,942)
   label('Вальгард',-19,-213);label('Двор',-160,-26)
   label('Квартал',987,-201);label('Часы',1121,-26)
   label('Порт',-64,515);label('Маяк',-168,645)
   label('Грот',233,514);label('Левиафан',115,645)
   label('Сады грозы',729,523);label('Верфь',893,643)
   label('Чаща',251,-12);label('Собор',251,-202)
   label('Деревня',629,-12);label('Храм Рэйна',726,-202)
   label('Замок',486,76);label('Мельница',312,159);label('Водопад',622,176);label('Сады',731,176);label('Башня',721,72);label('Роща',856,44);label('Храм',982,44)
   label('Гавань',251,44);label('Кузница',104,44)
   label('Оазис',302,557);label('Дворец',685,652)
   label('Чёрный бор',297,318);label('Склеп',104,344);label('Ровена',696,317);label('Долина',435,492);label('Разлом',893,316)
 }
 function check(code:string,alt:string){return Number(keys.has(code)||keys.has(alt))}
 let hintAt=0
 // Sample the controls once per rendered frame. Keep the 16 ms movement
 // slices so a slow frame cannot skip a railing or a landing.
 let steering=false
 function moveHero(delta:number){
   steering=false
   if(state?.dead||inspection||ad.open){velX=velZ=v=0;return}
   const f=check('KeyW','ArrowUp')-check('KeyS','ArrowDown')+stickY,lr=check('KeyD','ArrowRight')-check('KeyA','ArrowLeft')+stickX
   const driving=!!(f||lr)
   steering=driving
   if(!driving&&abs(velX)+abs(velZ)<.001&&abs(smoothX)+abs(smoothZ)<.00001){
     velX=velZ=v=smoothX=smoothZ=0
     if(!jump&&!vy)return
   }
   let goalX=0,goalZ=0
   if(driving){
     const speed=(sprint||keys.has('ShiftLeft')||keys.has('ShiftRight')?7.25:4.15)*(state&&state.slow>clock()?.52:1)/max(1,hypot(f,lr))
     const forward=cos(angle)*speed,right=sin(angle)*speed
     goalX=right*f+forward*lr;goalZ=forward*f-right*lr
   }
   for(let rest=delta;rest>0;rest-=.016){
     const dt=min(rest,.016),lerp=1-exp(-dt*17)
     velX+=(goalX-velX)*lerp;velZ+=(goalZ-velZ)*lerp
     const nx=x+dt*velX+smoothX*lerp,nz=z+dt*velZ+smoothZ*lerp
     if(nx!==x){if(walkable(nx,z))x=nx;else velX=0}
     if(nz!==z){if(walkable(x,nz))z=nz;else velZ=0}
     smoothX*=1-lerp;smoothZ*=1-lerp
     v=hypot(velX,velZ)
     if(v>.08&&t>lockUntil){heading=norm(heading+norm(atan2(velX,velZ)-heading)*(1-exp(-dt*18)));hintAt=t}
     jump=max(0,jump+vy*dt-8.6*dt*dt);vy=jump?vy-17.2*dt:0
   }
 }
 const zone=new Vector4(),stride=new Vector4(),beaconLight=new Vector4(),standard={x:0,z:0}
 const guide=$('eclipseGuide'),arrow=$('eclipseArrow'),guideText=$('eclipseText')
 // Point to the moving shelter relative to the camera, including when off-screen.
 function shelterHint(q:MobState|undefined,now:number){
   const shock=q&&rootWave(q)&&q.wind>now
   const ready=!!shock&&q.wind!==leapt&&q.wind-now<=leapWindow
   if(signalled!==ready){signalled=ready;$('leap').classList.toggle('signal',ready)}
   const action=q&&smelting(q)&&q.wind>now?q.facets||0:0
   if(action!==glowing){
     glowing=action
     $('attack').classList.toggle('coreSignal',action===2)
     $('special').classList.toggle('coreSignal',action===1)
   }
   if(q&&action){
     guide.hidden=false;arrow.hidden=true
     const text=(action===2?'Обычный удар':'Приём оружия')+' · '+((q.wind-now)/1000).toFixed(1).replace('.',',')+' с'
     if(guideText.textContent!==text)guideText.textContent=text
     return
   }
   if(q&&stillWater(q)&&q.wind>now){
     const left=q.wind-now
     const broken=left<=calmWindow&&(v>.12||jump>.03||(state?.rippleUntil||0)>q.wind)
     guide.hidden=false;arrow.hidden=true
     const text=(broken?'Рябь · блок!':left>calmWindow?'Остановитесь':'Замрите!')+' · '+(left/1000).toFixed(1).replace('.',',')+' с'
     if(guideText.textContent!==text)guideText.textContent=text
     return
   }
   if(shock){
     guide.hidden=false;arrow.hidden=true
     const text=q.wind===leapt?'В прыжке':ready?'Прыгай!':'Прыжок через '+((q.wind-now-leapWindow)/1000).toFixed(1).replace('.',',')+' с'
     if(guideText.textContent!==text)guideText.textContent=text
     return
   }
   if(q&&tempestArc(q)&&q.wind>now){
     const dx=q.ax+(x<q.ax?-5:5)-x,dz=q.az-4-z,d=beaconDist(q,x,z)
     guide.hidden=false;arrow.hidden=d<=2.65
     if(!arrow.hidden)arrow.style.transform='rotate('+(atan2(dx,dz)-angle-PI/2).toFixed(2)+'rad)'
     const tip=chargeSide(q,x)===1?'Удар ×2':'Лечение'
     const text=(arrow.hidden?'На маяке':Math.ceil(d-2.65)+' м')+' · '+tip+' · '+((q.wind-now)*.001).toFixed(1).replace('.',',')+' с'
     if(guideText.textContent!==text)guideText.textContent=text
     return
   }
   if(q&&irisWave(q)&&q.wind>now){
     const delta=irisGap(q,x,z),d=Math.abs(delta)
     const dir=delta>0?1:-1
     guide.hidden=false;arrow.hidden=d<=1.5
     if(!arrow.hidden)arrow.style.transform='rotate('+(atan2((q.ax-x)*dir,(q.az-z)*dir)-angle-PI/2).toFixed(2)+'rad)'
     const tip=d<=1.5?'В кольце':(delta>0?'Ближе':'Дальше')+' '+Math.ceil(d-1.5)+' м'
     const text=tip+' · '+(q.facets===1?'Приём или умение':'Обычный удар')+' · '+((q.wind-now)*.001).toFixed(1).replace('.',',')+' с'
     if(guideText.textContent!==text)guideText.textContent=text
     return
   }
   if(q&&dreamWave(q)&&q.wind>now){
     const dx=havenX(q)-x,dz=q.az-4-z,d=havenDistance(q,x,z)
     guide.hidden=false;arrow.hidden=d<=1.28
     if(!arrow.hidden)arrow.style.transform='rotate('+(atan2(dx,dz)-angle-PI/2).toFixed(2)+'rad)'
     const tip=d<=1.28?'В центре · стойте здесь':d<=3.15?'В безопасности · к центру':'К свету · '+Math.ceil(d)+' м'
     const text=tip+' · '+((q.wind-now)*.001).toFixed(1).replace('.',',')+' с'
     if(guideText.textContent!==text)guideText.textContent=text
     return
   }
   if(q&&organWave(q)&&q.wind>now){
     const track=aisle(q,x,z),last=state?.voice
     const dest=last&&last.until>now?-last.side:(x<q.ax?-1:1)
     const dx=q.ax+dest*5-x,dz=q.az-4-z
     guide.hidden=false;arrow.hidden=track===dest
     if(!arrow.hidden)arrow.style.transform='rotate('+(atan2(dx,dz)-angle-PI/2).toFixed(2)+'rad)'
     const tip=arrow.hidden?'Стойте здесь':track?'В безопасности · смена даёт бонус':(dest<0?'Влево':'Вправо')+' · '+Math.ceil(hypot(dx,dz))+' м'
     const text=tip+' · '+((q.wind-now)*.001).toFixed(1).replace('.',',')+' с'
     if(guideText.textContent!==text)guideText.textContent=text
     return
   }
   if(q&&moonVeil(q)&&q.wind>now){
     const dir=moonSide(q),dx=q.ax+dir*4.25-x,dz=q.az-4-z
     guide.hidden=false;arrow.hidden=inSilver(q,x,z)
     if(!arrow.hidden)arrow.style.transform='rotate('+(atan2(dx,dz)-angle-PI/2).toFixed(2)+'rad)'
     const tip=arrow.hidden?'Луна · стойте здесь':(dir>0?'Луна на востоке':'Луна на западе')+' · '+Math.ceil(hypot(dx,dz))+' м'
     const text=tip+' · '+((q.wind-now)*.001).toFixed(1).replace('.',',')+' с'
     if(guideText.textContent!==text)guideText.textContent=text
     return
   }
   if(q&&siege(q)&&q.wind>now){
     const side=sealAt(q,x,z),mask=q.inner||0
     const dest=mask===1?2:mask===2?1:x<q.ax?1:2
     const dx=q.ax+(dest===1?-4:4)-x,dz=sealZ(q)-z
     guide.hidden=false;arrow.hidden=!!side&&side===dest
     if(!arrow.hidden)arrow.style.transform='rotate('+(atan2(dx,dz)-angle-PI/2).toFixed(2)+'rad)'
     const tip=arrow.hidden?'Держите печать':(side?'Здесь безопасно · ':'' )+(dest===1?'На запад':'На восток')+' · '+Math.ceil(hypot(dx,dz))+' м'
     const text=tip+' · '+((q.wind-now)*.001).toFixed(1).replace('.',',')+' с'
     if(guideText.textContent!==text)guideText.textContent=text
     return
   }
   if(q&&dragonBreath(q)&&q.wind>now){
     const dir=leeSide(q),safe=sheltered(q,x,z),d=Math.ceil(-leeMargin(q,x,z))
     guide.hidden=false;arrow.hidden=safe
     if(!safe)arrow.style.transform='rotate('+(dir*PI/2-angle-PI/2).toFixed(2)+'rad)'
     const tip=safe?'Укрытие · ждите искру':(dir>0?'На восток':'На запад')+' · '+Math.max(1,d)+' м'
     const text=tip+' · '+((q.wind-now)*.001).toFixed(1).replace('.',',')+' с'
     if(guideText.textContent!==text)guideText.textContent=text
     return
   }
   if(q&&undertow(q)&&q.wind>now){
     const dx=q.ax-x,dz=q.az-z,dist=hypot(dx,dz),r=calmRadius(q),safe=onReefRing(q,x,z)
     guide.hidden=false;arrow.hidden=safe
     if(!safe)arrow.style.transform='rotate('+(atan2(dx,dz)-angle-PI/2+(dist<r?PI:0)).toFixed(2)+'rad)'
     const tip=safe?(q.inner?'Держитесь · 2/2':'В кольце'):(dist<r?'Назад от центра':'К центру')+' · '+Math.ceil(abs(dist-r)-calmWidth)+' м'
     const text=tip+' · '+((q.wind-now)*.001).toFixed(1).replace('.',',')+' с'
     if(guideText.textContent!==text)guideText.textContent=text
     return
   }
   if(q&&conjunction(q)&&q.wind>now){
     const target=sealGuide(q,x,z,state!.others,now,now-state!.now,state!.slow>now)
     guide.hidden=false;arrow.hidden=typeof target!=='number'
     if(typeof target==='number'){
       const [tx,tz]=sunSeals(q)[target]
       arrow.style.transform='rotate('+(atan2(tx-x,tz-z)-angle-PI/2).toFixed(2)+'rad)'
     }
     const text=(target==='pair'?'Обе печати · держите':target==='safe'?'Держите печать':'К печати')+' · '+((q.wind-now)*.001).toFixed(1).replace('.',',')+' с'
     if(guideText.textContent!==text)guideText.textContent=text
     return
   }
   if(q&&bloomStorm(q)&&q.wind>now){
     const carrying=state?.lightSeed===q.wind,dx=(carrying?q.ax:springX(q))-x,dz=(carrying?q.az:springZ)-z
     guide.hidden=false;arrow.hidden=false
     arrow.style.transform='rotate('+(atan2(dx,dz)-angle-PI/2).toFixed(2)+'rad)'
     const text=(carrying?'Свет к корням':'К цветку')+' · '+((q.wind-now)*.001).toFixed(1).replace('.',',')+' с'
     if(guideText.textContent!==text)guideText.textContent=text
     return
   }
   if(q&&gambit(q)&&q.wind>now){
     const left=q.wind-now,safe=safeSquare(q,x,z)
     guide.hidden=false;arrow.hidden=safe
     if(!safe){
       // The next square towards the centre is always in bounds.
       const dx=x<114?1:-1
       arrow.style.transform='rotate('+(atan2(dx,0)-angle-PI/2).toFixed(2)+'rad)'
     }
     const tip=safe?'Оставайтесь в круге':q.radius===30?'На клетку с кругом':'Смените клетку!'
     const text=(q.radius===30?'1/2 · ':'2/2 · ')+tip+' · '+(left*.001).toFixed(1).replace('.',',')+' с'
     if(guideText.textContent!==text)guideText.textContent=text
     return
   }
   if(q&&polarStorm(q)&&q.wind>now){
     const left=q.wind-now,safe=runeCover(x,z),canBlock=(state?.cd.parry||0)<=now
     const dx=(x< -7?-13:-1)-x,dz=min(0,112.5-z)
     guide.hidden=false;arrow.hidden=safe
     if(!safe)arrow.style.transform='rotate('+(atan2(dx,dz)-angle-PI/2).toFixed(2)+'rad)'
     const tip=safe?'За руной':canBlock&&left<=1000?'Блок сейчас!':canBlock?'За руну или точный блок':'К руне'
     const text=tip+' · '+(left*.001).toFixed(1).replace('.',',')+' с'
     if(guideText.textContent!==text)guideText.textContent=text
     return
   }
   if(!q&&abs(x)>=134&&z>20&&state?.hp&&!state.duel){
     const opening=engaged.find(m=>(m.kind===149||m.kind===155||m.kind===167)&&(m.open||0)>now&&hypot(m.x-x,m.z-z)<26)?.open
     if(opening){
       guide.hidden=false;arrow.hidden=true
       const text='Урон +35% · '+((opening-now)*.001).toFixed(1).replace('.',',')+' с'
       if(guideText.textContent!==text)guideText.textContent=text
       return
     }
   }
   const pad=q&&squall(q),lane=q&&requiem(q),eye=q&&peacockEye(q)
   if(!q||q.wind<=now||!pad&&!lane&&!eye&&(!q.inner||q.kind!==80&&q.kind!==83)){if(!guide.hidden)guide.hidden=true;return}
   const dx=q.ax-x+(pad?(x<q.ax?-5:5):0),dz=lane?0:q.az-z+(pad?4:0)
   const d=hypot(dx,dz),radius=pad?2.65:lane?2.1:(q.inner||0),safe=pad?updraft(q,x,z):lane?inLight(q,x,z):d<radius
   if(guide.hidden)guide.hidden=false
   if(arrow.hidden!==safe)arrow.hidden=safe
   if(!safe)arrow.style.transform='rotate('+(atan2(dx,dz)-angle-PI/2).toFixed(2)+'rad)'
   const text=(eye?(q.radius===27?'1/2 · ':'2/2 · '):'')+(safe?(pad?'В вихре':lane?'В свете':'В укрытии'):Math.ceil(d-radius)+(pad?' м до вихря':lane?' м до света':' м до укрытия'))+' · '+((q.wind-now)*.001).toFixed(1).replace('.',',')+' с'
   if(guideText.textContent!==text)guideText.textContent=text
 }
 // Estimate label bounds without synchronous layout in the render loop.
 // NPCs claim their space first. Lift nearby nameplates up to two rows.
 const plates:{left:number,right:number,y:number}[]=[]
 const markerAnchor=new Vector3(),projected=new Vector3()
 let viewport=cam.viewport.toGlobal(innerWidth,innerHeight)
 function projectTag(tag:HTMLElement,title=tag.textContent||"",priority=false){
   const p=Vector3.ProjectToRef(markerAnchor,identity,s.getTransformMatrix(),viewport,projected)
   const half=20+title.length*4.6
   let y=p.y
   const side=mobile&&p.y>innerHeight-190&&!priority
   const leftGap=side?(mirrored?208:126):0,rightGap=side?(mirrored?126:208):0
   if(!(p.z>0&&p.z<1&&p.x>=half+leftGap&&p.x<=innerWidth-half-rightGap&&y<=innerHeight)){
     if(!tag.hidden)tag.hidden=true
     return false
   }
   for(let row=0;row<3;row++){
     if(!plates.some(b=>Math.abs(b.y-y)<30&&b.left<p.x+half&&b.right>p.x-half))break
     y-=30
   }
   if(y<44||y<p.y-60){
     if(!tag.hidden)tag.hidden=true
     return false
   }
   plates.push({left:p.x-half,right:p.x+half,y})
   if(tag.hidden)tag.hidden=false
   const left=Math.round(p.x)+'px',top=Math.round(y)+'px'
   if(tag.style.left!==left)tag.style.left=left
   if(tag.style.top!==top)tag.style.top=top
   return true
 }
 const course=$('course')
 function compass(){
   const p=state?.profile,contract=contracts[tracked]
   const city=inAurora(x,z),job=city&&p&&commission(p)
   if(job){
     const q=npcs[job.id]
     if(course.textContent!=='▲')course.textContent='▲'
     course.style.transform='rotate('+norm(atan2(q.x-x,q.z-z)-angle)+'rad)'
     return
   }
   if(city||!state||!contract||!p){
     if(course.textContent!=='◆'){course.textContent='◆';course.style.transform=''}
     return
   }
   let dest:{x:number,z:number}|undefined=pendingDevice(p)
   if(!dest&&(!current(p)||p.tide.count===contract.need))dest=npcs[contract.npc]
   if(!dest){
     let nearest=Infinity
     for(const m of state.mobs)if(m.kind===contract.kind&&m.hp){
       const d=(m.x-x)**2+(m.z-z)**2
       if(d<nearest){nearest=d;dest=m}
     }
   }
   const shape=dest?'▲':'◇'
   if(course.textContent!==shape)course.textContent=shape
   course.style.transform=dest?'rotate('+norm(atan2(dest.x-x,dest.z-z)-angle)+'rad)':''
 }
 const eye=new Vector3(),target=new Vector3(),identity=Matrix.Identity()
 let viewDistance=zoom,prevAngle=100
 // A stationary camera sees the same ground and blockers until its pose,
 // requested zoom, or the set of loaded obstacles changes.
 let probeX=NaN,probeZ=NaN,probeY=NaN,probeAngle=NaN,probePitch=NaN,probeZoom=0,probeCount=-1,clearance=0
 let tick=performance.now()
 // A frame can finish while WebGL is still compiling the terrain shader.
 let painted=false,revealed=false
 function revealWorld(){
   if(!painted||!state||revealed||retired)return
   $('bar').hidden=false
   revealed=true
   clearTimeout(watchdog)
   $('loading').hidden=true
 }
 mat.onBindObservable.addOnce(()=>{painted=true;revealWorld()})
 if(solo){
   window.valeSolo.onPause=paused=>{reset();music.pause(paused,'platform');budget.reset();meter.pause();tick=performance.now()}
   if(window.valeSolo.paused)window.valeSolo.onPause(true)
 }
 function pollBeforeDraw(now:number,pace:number){
   if(now-lastNet>pace&&!requesting&&network.canPoll())void send()
   return network.defer(requesting,now)
 }
 let skippedSeconds=0
 function frame(){
   if(retired)return
   if(solo){
     if(window.valeSolo.paused||saveError.open)return
     window.valeSolo.playing(revealed&&!panel.open&&!inspection&&!state?.dead)
     if(panel.open){
       tick=performance.now()
       if(queue.length&&!requesting)void send()
       return
     }
   }
   const now=performance.now()
   if(network.defer(requesting,now))return
   const seconds=(now-tick)*.001,delta=min(.12,seconds);tick=now
   t+=delta
   if(practice){
     // Stay connected and vulnerable. Only the small indoor scene draws.
     const pace=failures?min(3200,135*2**min(5,failures-1)):queue.length?0:state&&state.hostile>clock()?110:390
     if(pollBeforeDraw(now,pace))return
     try{practice?.render(delta,reduced)}catch(error){hallError(error)}
     network.rendered()
     skippedSeconds=0
     return
   }
   if(pending&&state){
     if(clock()>pending.until)pending=undefined
     else if(max(state.cd.attack,state.cd[pending.skill]||0)<=clock()){
       const action=pending.skill;pending=undefined
       if(action==='cast')cast();else fight(true)
     }
   }
   if(held&&t>repeatAt){repeatAt=t+.126;fight(false,true)}
   moveHero(delta)
   const audioStep=!state?.hp||inspection||panel.open||ad.open||document.hidden?0:delta
   const quietAmbience=quality.value==='low'||res<.8
   let activeArc:MobState|undefined
   const gear=state?.profile,rank=gear?.forge[gear.weapon]||0
   player.loadout(rank,reduced)
   player.pose(x,z,heading,jump,v,t,delta)
   music.terrain(x,z,jump,audioStep,quietAmbience,player.contact,gear?.weapon,gear?.armor,rank)
   const k=guests.size?1-exp(-delta*15):0
   for(let q of guests.values()){
    const p=q.p,d=q.goal
    const ahead=d.age<350&&d.hp?min(.12,t-q.last+latency*.0003):0
    if((p.x-d.x)**2+(p.z-d.z)**2>18**2){p.x=d.x;p.z=d.z}
    p.x+=(d.x+q.dx*ahead-p.x)*k;p.z+=(d.z+q.dz*ahead-p.z)*k
    p.j+=(d.j-p.j)*k;p.v+=(d.v-p.v)*k
    const distanceSq=(p.x-x)**2+(p.z-z)**2,visible=distanceSq<(quality.value==='low'?23:36)**2
    q.model.visible(visible)
    if(!visible)continue
    p.a+=norm(d.a-p.a)*k
    q.model.loadout((p.glow??0)<=8?p.glow??0:0,reduced)
    q.model.pose(p.x,p.z,p.a,p.j,d.age>550||t-q.last>1?0:p.v,t,delta,distanceSq>(mobile||res<.8?10:17)**2)
   }
   if((x-lastNpcX)**2+(z-lastNpcZ)**2>=4){
     lastNpcX=x;lastNpcZ=z;nearbyNPCs.length=0
     for(let i=0;i<locals.length;i++){
       const entry=locals[i],{npc,model,tag}=entry
       const d2=(npc.x-x)**2+(npc.z-z)**2
       if(d2<25*25){nearbyNPCs.push(i);continue}
       if(!tag.hidden)tag.hidden=true
       if(!model)continue
       if(d2>42*42){model.dispose();entry.model=undefined}
       else if(entry.distance!==Infinity)model.visible(false)
       entry.distance=Infinity
     }
   }
   for(const i of nearbyNPCs){
     const entry=locals[i],npc=entry.npc
     const d2=(npc.x-x)**2+(npc.z-z)**2
     if(d2>=23*23){
       if(entry.distance!==Infinity)entry.model?.visible(false)
       entry.distance=Infinity
       continue
     }
     // Distant NPCs are stationary. Only their breathing loop changes.
     // Always pose on LOD changes, first sight and when turning to greet.
     const previous=entry.distance,d=entry.distance=Math.sqrt(d2),lod=mobile?10:17
     if(d>lod&&previous>lod&&previous!==Infinity&&t<entry.nextIdle)continue
     entry.nextIdle=t+.12
     if(entry.model&&entry.model.compact!==compactModels()){
       entry.model.dispose();entry.model=undefined
     }
     const model=entry.model??=hero(s,mat,npc.color,npc.wp,npcArmor(i),false,i,0,0,false,0,false,compactModels())
     model.pose(npc.x,npc.z,d<6?atan2(x-npc.x,z-npc.z):2.73,0,0,t,delta,d>lod)
   }
   const serverNow=clock()
   const lean=quality.value==='low'||quality.value==='auto'&&(mobile||res<.8)
   castShadows.begin(lean)
   const battle=state?.duel||pvp||state&&state.hostile>serverNow||state?.moon.actors.length&&onMoon(x,z)||engaged.some(q=>(q.x-x)**2+(q.z-z)**2<324)
   const pace=failures?min(3200,135*2**min(5,failures-1)):queue.length?0:battle?max(25,111-latency):guests.size?(v>.15?max(38,142-latency):172):v>.12?168:665
   if(pollBeforeDraw(now,pace)){skippedSeconds+=seconds;return}
   if(state){
     for(const [id,obj] of enemies){
       const {model,q,tag}=obj
       const distanceSq=(q.x-x)**2+(q.z-z)**2
       model.update(q,t,delta,serverNow,distanceSq<(mobile?21:30)**2,id!==selected&&distanceSq>(mobile?14:20)**2,reduced)
       if(!model.root.isEnabled()||!q.hp){if(id===selected)selected=pinned='';continue}
       if(!lean&&distanceSq<144)castShadows.consider(model,distanceSq)
       const aim=position(q.focus)
       const yaw=aim?atan2(aim.x-q.x,aim.z-q.z):q.kind>=102?PI:q.kind>=90?0:q.kind>=84?PI/2:q.kind>=66?0:q.kind>=60?PI/2:q.kind>=54?-PI/2:q.kind>=48?PI/2:q.kind===7||q.kind>=42?-PI/2:q.kind>=30?PI+.24*sin(t+q.x):q.kind>=24?.31*sin(t+q.x):PI+.31*sin(t+q.x)
       model.root.rotation.y+=norm(yaw-model.root.rotation.y)*min(1,delta*9)
       if(id===selected&&!canTarget(q))selected=''
     }
     const marked=position(state.duel||selected)
     if(state.profile.path===35||goldenRange){
       const target=pvp?position(pvp):marked
       const gold=!!target&&state.profile.path===35&&perfectRange(hypot(target.x-x,target.z-z))
       if(gold!==goldenRange){
         goldenRange=gold
         $('cast').classList.toggle('golden',gold)
       }
     }
     const inRift=onMoon(x,z)
     const verse=x>80&&z< -86&&warnings.find(q=>requiem(q)&&q.wind>serverNow&&hypot(q.ax-x,q.az-z)<q.radius)
     const gust=x< -80&&z< -84&&warnings.find(q=>squall(q)&&q.wind>serverNow&&hypot(q.ax-x,q.az-z)<q.radius)
     const tremor=x>80&&z>84&&warnings.find(q=>rootWave(q)&&q.wind>serverNow&&threat(q,x,z))
     const gaze=x< -80&&z>84&&warnings.find(q=>stillWater(q)&&q.wind>serverNow&&threat(q,x,z))
     const molten=x>=-75&&x<=-37&&z>84&&warnings.find(q=>smelting(q)&&q.wind>serverNow&&threat(q,x,z))
     const garden=x>=23&&x<=61&&z>86&&warnings.find(q=>peacockEye(q)&&q.wind>serverNow)
     const iceStorm=abs(x+7)<=19&&z>=90&&warnings.find(q=>polarStorm(q)&&q.wind>serverNow)
     const board=onBoard(x,z)&&warnings.find(q=>gambit(q)&&q.wind>serverNow)
     const seed=x< -86&&z>=18&&z<=42&&warnings.find(q=>bloomStorm(q)&&q.wind>serverNow)
     const alignment=x>=134&&z>20&&z<=41&&warnings.find(q=>conjunction(q)&&q.wind>serverNow)
     const surge=x<=-134&&z>20&&z<=41&&warnings.find(q=>undertow(q)&&q.wind>serverNow)
     const breath=x>=182&&z>20&&z<=41&&warnings.find(q=>dragonBreath(q)&&q.wind>serverNow&&hypot(q.ax-x,q.az-z)<14)
     const siegeShot=x<=-182&&z>20&&z<=41&&warnings.find(q=>siege(q)&&q.wind>serverNow&&hypot(q.ax-x,q.az-z)<15)
     const veil=x>=230&&z>20&&z<=41&&warnings.find(q=>moonVeil(q)&&q.wind>serverNow&&hypot(q.ax-x,q.az-z)<15)
     const organ=x<=-230&&z>20&&z<=41&&warnings.find(q=>organWave(q)&&q.wind>serverNow&&hypot(q.ax-x,q.az-z)<15)
     const haven=x>=278&&z>20&&z<=41&&warnings.find(q=>dreamWave(q)&&q.wind>serverNow&&hypot(q.ax-x,q.az-z)<15)
     const fan=x<=-278&&z>20&&z<=41&&warnings.find(q=>irisWave(q)&&q.wind>serverNow&&hypot(q.ax-x,q.az-z)<15)
     const arc=x>=326&&z>20&&z<=41&&warnings.find(q=>tempestArc(q)&&q.wind>serverNow&&hypot(q.ax-x,q.az-z)<15)
     activeArc=arc||undefined
     const eclipse=arc||fan||haven||organ||veil||siegeShot||breath||surge||alignment||seed||board||iceStorm||garden||molten||gaze||tremor||gust||verse||z< -84&&abs(x)<=18&&warnings.find(q=>(q.kind===83||q.kind===80)&&q.inner&&q.wind>serverNow)
     shelterHint(eclipse&&!state.duel&&state.hp?eclipse:undefined,serverNow)
     const kraken=x< -87&&z< -31?engaged.find(q=>q.kind===89):undefined
     const wave=kraken&&kraken.wind>serverNow&&kraken.radius===21&&kraken
     const lit=(kraken?.open||0)-serverNow
     if(kraken&&lit>0){
       beaconLight.set(kraken.x,ground(kraken.x,kraken.z)+3.42,kraken.z,min(1,lit/800))
       mat.setVector4('beaconLight',beaconLight)
     }else if(beaconLight.w){
       beaconLight.set(0,0,0,0)
       mat.setVector4('beaconLight',beaconLight)
     }
     const standardAttack=wave||eclipse||x< -93&&z>48&&warnings.find(q=>q.kind===65&&q.inner)
     const lunar=standardAttack||(inRift?state.moon.actors[0]:z>48||z< -34||z>8&&(x< -27||x>52)?warnings.find(q=>q.kind>=12&&q.focus===state!.id)||warnings.find(q=>q.kind>=12&&hypot(q.ax-x,q.az-z)<13):(x>28&&z>13?state.mobs.find(q=>q.kind===11):undefined))
     const area=lunar?.wind&&!state.duel
     if(area&&lunar)zone.set(lunar.ax,lunar.az,lunar.radius,seed&&state.lightSeed===lunar.wind?1:lunar.inner||0)
     else zone.set(0,0,0,0)
     mat.setVector4('hazard',zone)
     fx.update(delta,t,marked||null,inRift?state.moon.actors:warnings,state.pools,serverNow)
   }
   const follow=state&&state.hp&&!state.dead&&connected&&!inspection&&!panel.open&&!ad.open&&
     !reduced&&battleView.value==='assist'&&!touches.size&&!document.hidden
   const aimId=follow?(state?.duel||pvp||selected):''
   const foe=aimId?enemies.get(aimId):undefined
   const rival=aimId&&!foe?guests.get(aimId)?.goal:undefined
   const tracked=foe?canTarget(foe.q)&&foe.model.root.isEnabled():rival?.hp&&rival.age<4300
   const subject=tracked?position(aimId):undefined
   lens.step(delta,angle,pitch,zoom,subject?aimId:'',subject?subject.x-x:0,subject?subject.z-z:0,
     foe?.model.height??1.8,innerHeight>innerWidth,steering||v>.08||jump>0)
   if(lens.angle!==angle)angle=norm(lens.angle)
   pitch=lens.pitch
   const h=ground(x,z)
   target.set(x,h+min(2.24,1.27+.148*zoom)+jump*.4,z)
   const deathView=state?.dead&&!reduced
   const distance=deathView?3.7:inspection?(portraitView?max(1.05,.59*innerHeight/innerWidth):innerWidth<innerHeight?max(3.35,1.86*innerHeight/innerWidth):2.73):zoom+(reduced?0:lens.extra)
   if(inspection)target.y=h+(portraitView?1.589:1.04)
   if(deathView)target.y=h+.06
   let radius=distance
   const ex=sin(angle)*cos(pitch),ez=cos(angle)*cos(pitch),ey=sin(pitch)
   if(probeX!==x||probeZ!==z||probeY!==target.y||probeAngle!==angle||probePitch!==pitch||probeZoom!==distance||probeCount!==obstacles.length){
     probeX=x;probeZ=z;probeY=target.y;probeAngle=angle;probePitch=pitch;probeZoom=distance;probeCount=obstacles.length
     for(let d=z>=47?.51:.8;d<distance;d+=.3){
       const a=x-ex*d,b=z-ez*d
       const vaultWall=x< -55&&z<0&&z> -34&&(a< -77.2||a> -59&&a< -54.7&&abs(b+19)>2.17||abs(b+19)>6.99||target.y+d*ey>5.49)
       const arch=b< -54.4&&b> -55.6&&abs(a)<20.7&&abs(abs(a)%8-4)<1.12
       if(arch||vaultWall||ground(a,b)>target.y+d*ey-.24||blocksCamera(a,b,target.y+d*ey)){radius=min(distance,max(z>=47?.547:z< -38?.93:1.64,d-.34));break}
     }
     clearance=radius
   }else radius=clearance
   viewDistance=min(radius,viewDistance+(radius-viewDistance)*(1-exp(-delta*6)))
   radius=viewDistance
   if(!inspection)target.y=min(target.y,h+max(1.15,.42*radius)+jump*.4)
   eye.set(x-ex*radius,target.y+ey*radius,z-ez*radius)
   if(player.impacted)shake=.15
   if(shake>0){if(!reduced)eye.y+=shake*sin(102*t)*.49;shake=max(0,shake-delta)}
   cam.position.copyFrom(eye);cam.setTarget(target)
   for(const i of nearbyNPCs){
     const {model,distance}=locals[i]
     if(model&&distance<23)model.frameNPC(eye,target)
   }
   const forecast=sky(serverNow,x,z,lighting.value,weather.value,lean,reduced)
   castShadows.update(player,solarLight,lean)
   music.environment(x,z,angle,audioStep,quietAmbience,forecast,state?.profile.gems,activeArc,state?.profile,t)
   if(Number.isFinite(thunderBearing)){
     if(audioStep>0&&!quietAmbience)music.thunder(thunderBearing,angle)
     thunderBearing=NaN
   }
   mat.setVector3('eye',eye);mat.setVector3('avatar',player.root.position)
   mat.setVector4('stride',stride.set(player.stride[0],player.stride[1],player.stride[2],player.stride[3]));mat.setFloat('time',t)
   update(t,x,z,quality.value==='low'||res<.8,state?.profile.dawn,state?.profile.tide,
     zone.z===21&&zone.w>0?Object.assign(standard,{x:zone.x,z:zone.y}):undefined)
   mechanisms.update(delta,reduced)
   mechanisms.hint(!state?.hp||battle||inspection||panel.open||ad.open?-1:currentDevice,t,reduced,lean)
   for(const g of relics)g.update(t,x,z,lean,reduced)
   lamps.update(t,eye,x,z,lanternMask(gear),reduced,lean)
   const guide=lightIndex<0?trailIndex:relics.length+lightIndex
   gemGuide(t,x,z,!state?.hp||battle||inspection||panel.open||ad.open||!inMeadow()?-1:guide,reduced)
   s.render()
   network.rendered()
   if(viewport.width!==innerWidth||viewport.height!==innerHeight)viewport=cam.viewport.toGlobal(innerWidth,innerHeight)
   plates.length=0
   let talk='',nearest=4.33
   for(const i of nearbyNPCs){
     const {npc,model,tag,distance:d}=locals[i]
     if(d<nearest&&!state?.dead&&!state?.duel){talk=npc.name;nearest=d}
     if(!model||d>15||!model.root.isEnabled()){if(!tag.hidden)tag.hidden=true;continue}
     markerAnchor.copyFrom(model.root.position);markerAnchor.y+=2.18
     const title=speakers.has(i)?'✦ '+npc.name:npc.name
     if(projectTag(tag,title)){
       if(tag.textContent!==title){tag.className='tag npc';tag.textContent=title}
     }
   }
   const device=state?.hp&&!state.duel&&deviceHere(state.profile,x,z)
   const dial=state?.hp&&!state.duel?dialNear():-1
   if(device)talk=device.action
   else if(dial>=0)talk=dials[dial].name
   const talkBtn=$('talk')
   if(talkBtn.dataset.name!==talk){
     talkBtn.hidden=!talk;talkBtn.dataset.name=talk;talkBtn.classList.toggle('lightDial',dial>=0||!!device);talkBtn.textContent=(mobile?'':'T　')+(device?'':dial>=0?'Зажечь · ':'Говорить · ')+talk
   }
   for(const [id,obj] of enemies){
     const {model,q,tag}=obj
     const show=q.hp>0&&(q.x-x)**2+(q.z-z)**2<(q.kind===3||q.kind>=6?21:13)**2&&!state?.duel
     if(!show){if(!tag.hidden)tag.hidden=true;continue}
     markerAnchor.copyFrom(model.loc);markerAnchor.y+=model.height+.22
     const info=foes[q.kind]
     const level=moonKind(q.kind)?'':' · '+info.level
     const title=(q.shield?'Щит':q.wind&&tempestArc(q)?'Грозовой фронт':q.wind&&irisWave(q)?'Роза ветров':q.wind&&dreamWave(q)?'Полночь':q.wind&&organWave(q)?'Реквием':q.wind&&moonVeil(q)?'Завеса':q.wind&&siege(q)?'Залп':q.wind&&dragonBreath(q)?'Выдох':q.wind&&undertow(q)?'Отлив':q.wind&&conjunction(q)?'Затмение':q.wind&&bloomStorm(q)?'Гнев корней':q.wind&&gambit(q)?'Королевский гамбит':q.wind&&polarStorm(q)?'Белая буря':q.wind&&peacockEye(q)?(q.radius===27?'Первый круг':'Второй круг'):q.wind&&smelting(q)?(q.facets===2?'Удар по ядру':'Приём по ядру'):q.wind&&q.facets?'Разбейте грани · '+q.facets:(q.open||0)>serverNow?'Уязвимость +35%':q.wind?monsterSkill[q.kind]:(q.frozen||0)>serverNow?'Лёд':info.name)+level+((q.markEnd||0)>serverNow?' ◆×'+q.marks:'')+(selected===id?'   '+q.hp+' HP':'')
     if(!projectTag(tag,title,selected===id||!!q.wind))continue
     label(tag,title,q.hp,q.max||info.hp,'enemy'+(selected===id?' selected':'')+(q.wind?' warning':''))
   }
   for(let q of guests.values()){
     if(!q.model.root.isEnabled()){if(!q.tag.hidden)q.tag.hidden=true;continue}
     markerAnchor.copyFrom(q.model.root.position);markerAnchor.y+=2.36
     projectTag(q.tag)
   }
   if(abs(angle-prevAngle)>.0005&&innerWidth>800){
    prevAngle=angle
    drawHeading(angle)
   }
   if(t-openedAt>.088){
    if(following||lightTrail)updateTrail()
    openedAt=t;ui.timers(serverNow,!!pvp);compass()
    if(mobile)updateHunt(serverNow)
    for(const action of ['cast','special'])$(action).classList.toggle('buffered',pending?.skill===action)
    const region=regionAt(x,z)
    if(!mobile&&$('worldTime').textContent!==forecast)$('worldTime').textContent=forecast
    if($('weatherTime').textContent!==forecast)$('weatherTime').textContent=forecast
    if($('region').textContent!==region)$('region').textContent=region
    if(panel.open&&!$('atlas').hidden&&t-lastAtlas>.2)atlas(true)
   }
   const help=$('help'),opacity=hintAt&&t-hintAt<5?'0':'1'
   if(help.style.opacity!==opacity)help.style.opacity=opacity
   // Count a deferred frame's time, but only sample actual draws.
   measureFrame(seconds+skippedSeconds)
   skippedSeconds=0
 }
 function measureFrame(seconds:number){
   // Menus, system pauses and background tabs must not affect auto quality.
   if(document.hidden||panel.open||ad.open||inspection){budget.reset();meter.pause();return}
   if(meter.active)recordFrame(seconds)
   const measure=budget.sample(seconds,engine.maxFPS,res)
   if(measure){
     $('performance').textContent=Math.round(measure.fps)+' FPS · '+engine.getRenderWidth()+' × '+engine.getRenderHeight()
     if(quality.value==='auto'&&measure.next!==res){res=measure.next;resize()}
   }
 }
 // Even hardware WebGL can block on shader compilation during the first
 // draw. Complete the initial /play before starting that work.
 if(network.syncBeforeStart)await send()
 engine.runRenderLoop(frame)
}
let watchdog=0
function fatal(e:unknown){
 console.error(e)
 failed('Не удалось запустить 3D. Проверьте поддержку WebGL 2.')
}
async function launch(){
 if(document.documentElement.classList.contains('bootError'))return
 $('retryLaunch').onclick=()=>location.reload()
 if(solo){
   try{await window.valeSolo.ready}
   catch(e){
     const reason=e instanceof Error?e.message:''
     failed(reason==='busy'?'Герой открыт в другой вкладке. Закройте её и повторите вход.':
       reason==='damaged'?'Не удалось прочесть сохранение. Данные оставлены без изменений.':
       reason==='storage'?'Разрешите сохранение данных и проверьте свободное место.':
       'Нет ответа от площадки. Проверьте соединение и повторите запуск.')
     return
   }
 }
 welcome(()=>{
   $('loadText').textContent='Готовим мир. Это может занять несколько секунд.'
   $('loading').hidden=false
   // Allow a paint between closing the dialog and synchronous WebGL work.
   requestAnimationFrame(()=>requestAnimationFrame(()=>{
     watchdog=window.setTimeout(()=>failed('Мир не отвечает. Проверьте соединение и повторите вход.'),20000)
     void start().catch(e=>{clearTimeout(watchdog);fatal(e)})
   }))
 },solo?window.valeSolo.profile?.xp:undefined)
}
requestAnimationFrame(()=>setTimeout(()=>launch().catch(fatal),40))
