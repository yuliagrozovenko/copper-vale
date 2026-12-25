import {placeCrystals} from './relics'
import {Engine} from '@babylonjs/core/Engines/engine'
import {Scene} from '@babylonjs/core/scene'
import {FreeCamera} from '@babylonjs/core/Cameras/freeCamera'
import {Vector3,Vector4,Matrix} from '@babylonjs/core/Maths/math.vector'
import {abs,clamp,cos,exp,hypot,max,min,PI,sin,tau,atan2} from './geo'
import {world} from './world'
import {ground,walkable,left,right,obstacles,path} from './land'
import {capes,hero} from './hero'
import {creature,effects,type MobState} from './actors'
import {nearby} from './land'
import {sound} from './sound'
import {onMoon,foes,tasks,npcs,classes,items,jobs,jobNPC,regionAt,monsterSkill,tier,rarity} from '../shared/rules.mjs'
import {$,names,nick,note,reward,gameUI,move,nextWeapon,type Packet,type Snapshot,type Cmd,type BattleEvent} from './interface'
const view=$<HTMLCanvasElement>('view'),panel=$<HTMLDialogElement>('panel')
const mobile=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0
document.body.classList.toggle('mobile',mobile)
const hex=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('')
// Some identity providers return to the root. Preserve the chosen shard across top-level navigation.
try{
 const previous=sessionStorage.getItem('vale.return')
 if(previous&&!location.search&&/^[a-z0-9]{5,12}$/.test(previous))history.replaceState(null,'','/?r='+previous)
 sessionStorage.removeItem('vale.return')
}catch{}
const room=new URLSearchParams(location.search).get('r')?.match(/^[a-z0-9]{5,12}$/)?.[0]||'valley'
const setting=(k:string,d:string)=>{try{return localStorage.getItem('valley.'+k)||d}catch{return d}}
const save=(k:string,v:string)=>{try{localStorage.setItem('valley.'+k,v)}catch{}}
let x=0,z=-16,angle=0,pitch=-.023,zoom=clamp(Number(setting('zoom','6.85')),3,9)
let heading=0,velX=0,velZ=0,v=0,jump=0,vy=0,t=0
let n=0,c=clamp(parseInt(setting('cape','0'))||0,0,5)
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
 const key=await acquireProfile()
 const music=sound()
 n=parseInt(key.slice(0,4),16)%names.length
 const engine=new Engine(view,true,{stencil:false,adaptToDeviceRatio:false,preserveDrawingBuffer:false,powerPreference:'high-performance'})
 const s=new Scene(engine),cam=new FreeCamera('Камера',new Vector3(0,3,-22),s)
 cam.inputs.clear();cam.minZ=.065;cam.maxZ=275;cam.fov=.94
 s.activeCamera=cam;s.skipPointerMovePicking=true
 const quality=$<HTMLSelectElement>('quality')
 quality.value=setting('quality','auto')
 let res=1
 function resize(){
  let px=innerWidth*innerHeight
  const factor=quality.value==='high'?min(2,devicePixelRatio):quality.value==='low'?.72:min(devicePixelRatio,mobile?1.44:1.28)
  engine.setHardwareScalingLevel(1/(min(factor,Math.sqrt((quality.value==='high'?4000000:mobile?1030000:2100000)/px))*res))
  engine.resize()
  cam.fov=innerWidth/innerHeight<.81?1.12:.94
 }
 resize();addEventListener('resize',resize)
 quality.onchange=()=>{save('quality',quality.value);res=1;resize()}
 const {mat,update}=world(s)
 let player=hero(s,mat,c)
 const relics=placeCrystals(s,mat)
 type Guest={model:ReturnType<typeof hero>,p:Packet,goal:Packet,tag:HTMLElement,last:number}
 const guests=new Map<string,Guest>()
 const fx=effects(s,mat)
 const enemies=new Map<string,{model:ReturnType<typeof creature>,q:MobState,tag:HTMLElement}>()
 let connected=false,joined=false,requesting=false,lastNet=-10000,failures=0,after=0
 let state:Snapshot|undefined,offset=0,selected='',held=false,repeatAt=0,lockUntil=0,shake=0
 let openedAt=0
 const ui=gameUI(enqueue,openPanel)
 const locals=npcs.map(npc=>{
   const model=hero(s,mat,npc.color,npc.wp,8)
   const tag=addTag();tag.hidden=true
   return {model,tag,npc}
 })
 const queue:Cmd[]=[]
 const clock=()=>performance.now()+offset
 function enqueue(type:string,arg:string|number=0){
   if(!connected){note('Подключаемся к миру…');return}
   if(queue.length>=4||queue.some(q=>q.type===type))return
   queue.push({type,arg,nonce:hex().slice(0,12)})
   if(!requesting)void send()
 }
 function addTag(){const tag=document.createElement('span');tag.className='tag';$('labels').appendChild(tag);return tag}
 function remove(id:string){let obj=guests.get(id);if(obj){obj.model.dispose();obj.tag.remove();guests.delete(id)}}
 function position(id:string){
   if(id===state?.id)return player.root.position.clone()
   return guests.get(id)?.model.root.position.clone()||enemies.get(id)?.model.loc.clone()
 }
 function label(el:HTMLElement,who:string,hp:number,maxHP:number,classes:string){
   const sig=who+hp+maxHP+classes
   if(el.dataset.state===sig)return
   el.dataset.state=sig;el.className='tag '+classes;el.textContent=who
   const bar=document.createElement('b');bar.style.width=clamp(hp/maxHP)*100+'%';el.append(bar)
 }
 const float=(p:Vector3,txt:string,color:string)=>{
    const at=Vector3.Project(p.add(new Vector3(0,1.63,0)),Matrix.Identity(),s.getTransformMatrix(),cam.viewport.toGlobal(innerWidth,innerHeight))
    if(at.z<0||at.z>1)return
    const el=document.createElement('b');el.className='float';el.textContent=txt;el.style.color=color
    el.style.left=at.x+'px';el.style.top=at.y+'px'
    $('labels').appendChild(el);setTimeout(()=>el.remove(),980)
 }
 function event(e:BattleEvent){
   const id=state!.id,local=e.source===id,mine=e.target===id,from=position(e.source),to=position(e.target)
   const source=local?player:guests.get(e.source)?.model
   const dist=from?hypot(x-from.x,z-from.z):99
   const vol=local||mine?.73:max(0,.52-dist/27)
   if(e.type==='arrive'&&local){
     angle=heading=atan2(70-state!.x,-19-state!.z);pitch=.19;velX=velZ=v=jump=vy=0
     selected='';reset();panel.close()
     music.play(10);reward('Лунный разлом · Аэлис')
   }else if(e.type==='brace'&&from){
     if(vol)music.play(9,0,vol)
     fx.magic(from,0)
   }else if(e.type==='parry'&&from){
     if(vol)music.play(0,0,vol)
     fx.wave(from,2.1);fx.burst(from)
     if(local)float(from,'Блок · +15 маны','#76faff')
   }else if(e.type==='seals'&&x>55){
     if(from)fx.wave(from,6)
     selected='';music.play(10);note('Разбейте обе печати · лук достанет из центра')
   }else if(e.type==='shatter'&&to&&x>55){
     fx.magic(to,2);fx.burst(to);music.play(7)
   }else if(e.type==='moonFury'&&from&&x>55){
     fx.magic(from,1);fx.wave(from,4.6);music.play(6);note('Щит разрушен · Аэлис атакует быстрее!')
   }else if(e.type==='moonWin'&&local){
     reward('Победа · лунная пыль × '+e.points)
     music.play(8);fx.heal(player.root.position.clone())
     held=false;selected=''
   }else if(e.type==='moonLost'&&x>55){
     note('Время истекло. Попробуйте ещё раз')
   }else if(e.type==='cast'&&from&&to){
     if(local&&e.path!==0){heading=atan2(to.x-from.x,to.z-from.z);lockUntil=t+.42}
     source?.swing(true);fx.swing(from,to,e.weapon,true)
     fx.magic(to,e.path);fx.wave(to,e.path===0?5:3.98,.14);fx.burst(to,.2)
     if(vol){music.play([9,3,10,1][e.path],0,vol);music.play([0,3,8,5][e.path],.19,vol,.8)}
     if(local)note(classes[e.path].skill)
   }else if(e.type==='drop'&&local){
     reward(rarity[tier(e.item)]+' · '+items[e.item].name)
     music.play(8,.1,.48,1.35);fx.heal(player.root.position.clone())
   }else if(e.type==='sold'&&local){
     reward('Продано · +'+e.coins+' монет');music.play(5)
   }else if(e.type==='swing'&&from&&to){
     if(vol)music.swing(e.weapon,e.special,vol)
     if(local){heading=atan2(to.x-from.x,to.z-from.z);lockUntil=t+.3}
     source?.swing(e.special);fx.swing(from,to,e.weapon,e.special)
   }else if(e.type==='hit'&&to){
     const remote=guests.get(e.target)?.model
     if(vol)music.play(source?0:7,source?.root&&from&&Vector3.Distance(from,to)>4?.26:.13,vol*.54,.91+Math.random()*.2)
     if(mine){player.hurt();shake=.15}else remote?.hurt()
     if(!mine&&!local&&!remote)return
     if(mine||local)float(to,'−'+e.points,mine?'#ff8b76':'#fff4ad')
     fx.burst(to,source?.root&&from&&Vector3.Distance(from,to)>4?.26:.104)
   }else if(e.type==='heal'&&to){
     if(vol)music.play(8,0,vol);fx.heal(to);float(to,'+'+e.points,'#8effb7')
   }else if(e.type==='slam'){
     const kind=enemies.get(e.source)?.q.kind||0
     if(vol)music.play([1,4,7,9,2,10,6,10][kind],0,vol)
     const impact=new Vector3(e.x,ground(e.x,e.z),e.z)
     fx.wave(impact,e.radius)
     if(kind===7&&e.radius<10)fx.magic(impact,2)
     if(kind===5||kind===6)fx.magic(impact,kind===5?2:0)
   }else if(e.type==='fury'&&from&&hypot(from.x-x,from.z-z)<17){
     fx.burst(from);fx.wave(from,4.6);note('Ярость короны · берегитесь второй волны!')
   }else if(e.type==='loot'&&local){
     reward('+'+e.xp+' опыта  ·  +'+e.coins+' монет'+(e.ore?'  ·  +'+e.ore+' руды':''))
     if(e.up){music.play(8);note('Новый уровень  ·  '+e.up);fx.wave(player.root.position.clone(),3.7);fx.heal(player.root.position.clone())}
   }else if(e.type==='gem'&&mine){
     reward('Кристалл найден');fx.wave(player.root.position.clone(),1.7)
   }else if(e.type==='duel'&&(local||mine)){
     note('Дуэль принята! Приготовьтесь');panel.close();selected=state!.duel
   }else if(e.type==='end'&&(local||mine)){
     selected='';held=false;note(!e.winner?'Дуэль завершена':e.winner===id?'Победа в дуэли!':'Поражение в дуэли')
   }else if(e.type==='revive'&&mine){home()}
 }
 function processFrame(data:Snapshot){
   const old=state
   offset=data.now-performance.now()
   state=data
   if(data.correct){
     x=data.x;z=data.z;velX=velZ=0
     if(!data.hp||data.dead)jump=vy=0
   }
   if(old&&old.x>52&&data.correct&&data.x===0&&data.z===-16)home()
   if(data.member)n=data.portrait
   else data.portrait=n
   if(!joined){
     joined=true
     if(!setting('cape','')&&data.others.some(q=>q.c===c))c=[1,2,3,4,5].find(a=>!data.others.some(q=>q.c===a))||1
     while(!data.member&&data.others.some(q=>q.n===n)&&new Set(data.others.map(q=>q.n)).size<names.length)n=(n+1)%names.length
   }
   if(!old||old.profile.weapon!==data.profile.weapon||old.profile.armor!==data.profile.armor)changeCape()
   player.down(!data.hp)
   if(!data.hp)reset()
   for(let id of guests.keys())if(!data.others.some(p=>p.id===id))remove(id)
   for(let p of data.others){
     let obj=guests.get(p.id)
     if(!obj){
      obj={model:hero(s,mat,p.c,p.weapon,p.armor),tag:addTag(),p:{...p},goal:p,last:t}
      guests.set(p.id,obj)
      if(connected)reward(names[p.n]+' в долине')
     }
     if(obj.goal.c!==p.c||obj.goal.weapon!==p.weapon||obj.goal.armor!==p.armor){
       obj.model.dispose();obj.model=hero(s,mat,p.c,p.weapon,p.armor)
     }
     obj.goal=p;obj.last=t;obj.model.down(!p.hp)
     label(obj.tag,nick(p.n,p.id)+' · '+p.lv,p.hp,p.max,p.id===data.duel?'enemy selected':'friend')
   }
   // Keep the three event models for reuse, including their brief defeat animation.
   if(!data.moon.actors.length){
     for(const obj of enemies.values())if(obj.q.kind>=7&&obj.q.hp)obj.q={...obj.q,hp:0,wind:0}
   }
   for(let q of [...data.mobs,...data.moon.actors]){
     if(!enemies.has(q.id)){
       let tag=addTag();tag.hidden=true
       enemies.set(q.id,{model:creature(s,mat,q),tag,q})
     }
     enemies.get(q.id)!.q=q
   }
   for(let [i,g] of relics.entries()){
     g.found=data.profile.gems.includes(i);g.gem.setEnabled(!g.found)
   }
   if(data.message)note(data.message)
   for(let e of data.events)if(e.num>after&&data.now-e.t<2600&&(old||data.now===e.t))event(e)
   after=data.ordinal
   ui.update(data,n)
   connected=true;failures=0
   $('online').textContent=count(guests.size+1)
 }
 async function send(){
  if(requesting||document.hidden)return
  requesting=true
  let ab=new AbortController(),timeout=window.setTimeout(()=>ab.abort(),5400)
  const cmd=queue[0]
  try{
    const body=JSON.stringify({room,key,x,z,a:heading,j:jump,v,c,n,after,cmd},(_,val)=>typeof val==='number'?Math.round(val*1000)/1000:val)
    const response=await fetch('/play',{method:'POST',headers:{'content-type':'application/json'},cache:'no-store',body,signal:ab.signal})
    if(!response.ok){
      if(response.status===409){const status=await response.json();note(status.busy?'Герой уже в игре. Закройте другую вкладку и подождите 12 секунд.':'Мир заполнен')}
      if(response.status===400&&cmd)queue.shift()
      throw Error('server')
    }
    const data:Snapshot=await response.json()
    if(!data.id||!Array.isArray(data.others))throw Error('format')
    if(cmd)queue.shift()
    processFrame(data)
  }catch(err){
    failures++
    connected=false;$('online').textContent='Нет связи'
    if(failures===1)console.warn('Синхронизация',err)
    if(failures>3)for(let id of guests.keys())remove(id)
  }finally{clearTimeout(timeout);requesting=false;lastNet=performance.now();$('status').classList.toggle('live',connected)}
 }
 addEventListener('pagehide',()=>{navigator.sendBeacon('/play',new Blob([JSON.stringify({key,room,leave:true})],{type:'application/json'}))})
 function canTarget(q?:MobState){
   return !!q&&!!q.hp&&!q.shield&&(q.kind>=7)===onMoon(x,z)
 }
 function living(){
   return Array.from(enemies.values()).filter(o=>canTarget(o.q)).sort((a,b)=>hypot(a.q.x-x,a.q.z-z)-hypot(b.q.x-x,b.q.z-z))
 }
 function fight(special=false,auto=false){
   if(panel.open)return
   if(!state||!connected){if(!auto)note('Подключаемся к миру…');return}
   if(!state.hp||state.cd.attack>clock()||(special&&state.cd.special>clock()))return
   const id=state.duel||(canTarget(enemies.get(selected)?.q)?selected:living()[0]?.q.id)
   const pos=position(id)
   if(!pos||!id){if(!auto)note('Поблизости нет противников');return}
   const mv=move(state.profile.weapon)
   const reach=special&&mv.range<4?mv.radius:mv.range
   if(hypot(pos.x-x,pos.z-z)>reach+.37){
     if(!state.duel&&id!==living()[0]?.q.id){selected=living()[0]?.q.id||'';fight(special,auto);return}
     if(!auto)note('Подойдите ближе или смените оружие')
     selected=id;return
   }
   selected=id
   heading=atan2(pos.x-x,pos.z-z);lockUntil=t+.23
   enqueue(special?'special':'attack',id)
 }
 function cast(){
   if(!state||!connected||!state.hp||panel.open)return
   if(state.mana<30){note('Нужно 30 маны');return}
   const id=state.duel||(canTarget(enemies.get(selected)?.q)?selected:living()[0]?.q.id)||''
   if(state.profile.path>0)selected=id
   enqueue('cast',id)
 }
 $('cast').onclick=cast
 $('parry').onclick=()=>enqueue('parry')
 function swap(){if(state)enqueue('equip',nextWeapon(state.profile))}
 $('swap').onclick=swap
 $('attack').onpointerdown=e=>{e.preventDefault();$('attack').setPointerCapture(e.pointerId);held=true;repeatAt=t+.34;fight()}
 $('attack').onlostpointercapture=()=>{held=false}
 $('attack').onclick=e=>{if(e.detail===0)fight()}
 $('special').onclick=()=>fight(true)
 $('heal').onclick=()=>enqueue('heal')
 const keys=new Set<string>()
 let stickX=0,stickY=0,sprint=false,joy=-1
 const touches=new Map<number,[number,number]>()
 function reset(){held=false;keys.clear();stickX=stickY=0;joy=-1;$('thumb').style.transform='none';touches.clear()}
 function doJump(){if(!state?.dead&&jump<=.002&&!panel.open)vy=6.1}
 function openPanel(id:string){
   reset()
   for(let sec of panel.querySelectorAll('section'))sec.hidden=sec.id!==id
   ui.show(id)
   if(id==='atlas')atlas()
   if(!panel.open)panel.showModal()
   panel.scrollTop=0
 }
 for(let btn of document.querySelectorAll<HTMLButtonElement>('[data-panel]'))btn.onclick=()=>openPanel(btn.dataset.panel!)
 $('exit').onclick=()=>panel.close()
 panel.onclick=e=>{if(e.target===panel){let b=panel.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)panel.close()}}
 addEventListener('keydown',e=>{
   if(panel.open){if(e.target instanceof HTMLInputElement||e.target instanceof HTMLSelectElement)return;if(['KeyM','KeyJ','KeyI','KeyP','KeyL'].includes(e.code))panel.close();return}
   if(e.metaKey||e.ctrlKey||e.altKey||e.repeat)return
   if(e.code==='Escape'){e.preventDefault();openPanel('menu');return}
   if(e.code==='KeyL'){openPanel('rift');return}
   if(e.code==='KeyV'&&!$('parry').hidden)enqueue('parry')
   if(e.code==='KeyM'){openPanel('atlas');return}
   if(e.code==='Space'){e.preventDefault();doJump()}
   if(e.code==='KeyI')openPanel('bag')
   if(e.code==='KeyJ')openPanel('journal')
   if(e.code==='KeyP')openPanel('friends')
   if(e.code==='KeyK')openPanel('school')
   if(e.code==='KeyC')cast()
   if(e.code==='KeyT'&&!$('talk').hidden)openPanel('dialogue')
   if(e.code==='Enter'){e.preventDefault();openPanel('chat');$('phrase').focus();return}
   if(e.code==='KeyQ')swap()
   if(e.code==='KeyF'){fight();held=true;repeatAt=t+.35}
   if(e.code==='KeyE')fight(true)
   if(e.code==='KeyR')enqueue('heal')
   if(e.code==='Tab'){
     e.preventDefault();const list=living()
     selected=list.length?list[(list.findIndex(o=>o.q.id===selected)+1)%list.length].q.id:''
   }
   keys.add(e.code)
 })
 addEventListener('keyup',e=>{keys.delete(e.code);if(e.code==='KeyF')held=false})
 addEventListener('blur',reset);document.addEventListener('visibilitychange',reset)
 const stick=$('stick')
 function moveStick(e:PointerEvent){
   if(e.pointerId!==joy)return
   let b=stick.getBoundingClientRect(),a=e.clientX-b.left-b.width*.5,d=e.clientY-b.top-b.height*.5,m=max(b.width*.32,hypot(a,d))
   stickX=a/m;stickY=-d/m;$('thumb').style.transform='translate('+stickX*b.width*.301+'px,'+-stickY*b.width*.301+'px)'
 }
 stick.onpointerdown=e=>{joy=e.pointerId;stick.setPointerCapture(joy);moveStick(e)}
 stick.onpointermove=moveStick
 stick.onlostpointercapture=()=>{joy=-1;stickX=stickY=0;$('thumb').style.transform='none'}
 $('sprint').onclick=()=>{sprint=!sprint;$('sprint').classList.toggle('active',sprint)}
 $('leap').onpointerdown=e=>{e.preventDefault();doJump()}
 const setZoom=(value:number)=>{zoom=clamp(value,3,9);($('zoom') as HTMLInputElement).value=String(zoom);save('zoom',String(zoom))}
 setZoom(zoom)
 $('zoom').oninput=e=>setZoom(Number((e.target as HTMLInputElement).value))
 view.oncontextmenu=e=>e.preventDefault()
 view.onwheel=e=>{e.preventDefault();setZoom(zoom+e.deltaY*.004)}
 let pressed:number[]=[]
 view.onpointerup=e=>{
   if(pressed.length<2||touches.size!==1||hypot(pressed[0]-e.clientX,pressed[1]-e.clientY)>9||panel.open)return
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
   if(id||state?.duel){selected=id;fight()}
 }
 view.onpointerdown=e=>{pressed=touches.size?[]:[e.clientX,e.clientY];view.setPointerCapture(e.pointerId);touches.set(e.pointerId,[e.clientX,e.clientY])}
 view.onlostpointercapture=e=>{touches.delete(e.pointerId)}
 view.onpointermove=e=>{
   let prev=touches.get(e.pointerId);if(!prev)return
   let dx=e.clientX-prev[0],dy=e.clientY-prev[1]
   if(touches.size===1){
     angle=norm(angle+dx*(mobile?.007:.0045));pitch=clamp(pitch+dy*.004,-.105,1.08)
   }else{
    let [a,b]=Array.from(touches.entries()).find(([id])=>id!==e.pointerId)![1]
    setZoom(zoom+(hypot(prev[0]-a,prev[1]-b)-hypot(e.clientX-a,e.clientY-b))*.019)
   }
   touches.set(e.pointerId,[e.clientX,e.clientY])
 }
 $('home').onclick=()=>{if(!state?.duel){enqueue('home');home()}else note('Сначала завершите дуэль')}
 function home(){x=0;z=-16;angle=heading=v=jump=vy=velX=velZ=0;pitch=-.023;setZoom(6.85);panel.close()}
 $('instructions').textContent=mobile?'Слева — джойстик. Ведите пальцем по миру, чтобы осмотреться. Двумя пальцами меняйте расстояние. Быстрый бег включается кнопкой рядом с прыжком.':'WASD или стрелки — движение. Shift — спринт, пробел — прыжок. Удерживайте мышь и ведите, чтобы осмотреться. Колесо меняет расстояние. M — карта.'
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
 input.value=location.href.split('#')[0]
 input.onclick=()=>input.select()
 $('copy').onclick=async()=>{
  try{await navigator.clipboard.writeText(input.value);$('copy').textContent='Ссылка скопирована'}
  catch{input.select();$('copy').textContent=document.execCommand('copy')?'Ссылка скопирована':'Выделите ссылку для копирования'}
  setTimeout(()=>$('copy').textContent='Скопировать ссылку',2300)
 }
 function changeCape(){
   player.dispose();player=hero(s,mat,c,state?.profile.weapon,state?.profile.armor)
   Array.from($('swatches').children).forEach((el,i)=>el.classList.toggle('active',i===c))
 }
 capes.forEach((value,i)=>{
   let btn=document.createElement('button');btn.style.backgroundColor='#'+value.toString(16).padStart(6,'0')
   btn.setAttribute('aria-label',['Бирюзовый','Алый','Синий','Сиреневый','Зелёный','Медный'][i])
   btn.classList.toggle('active',i===c)
   btn.onclick=()=>{c=i;save('cape',String(i));changeCape()};$('swatches').appendChild(btn)
 })
 const ticks:HTMLElement[]=[]
 for(let i=0;i<72;i++){
    const tick=document.createElement(i%9?'i':'b')
    if(i%9)tick.style.height=i%3?'4px':'8px'
    else tick.textContent=['С','СВ','В','ЮВ','Ю','ЮЗ','З','СЗ'][i/9]
    $('ruler').appendChild(tick);ticks.push(tick)
 }
 function atlas(){
   const ctx=$<HTMLCanvasElement>('mapView').getContext('2d')!
   ctx.setTransform(6.26,0,0,-6.26,531,285)
   ctx.fillStyle='#49664e';ctx.fillRect(-90,-60,180,112)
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
   ctx.fillStyle='#986244';ctx.fillRect(-2,-6.5,4,19)
   for(let o of obstacles){
     ctx.fillStyle=o.rx>2?'#865138':'#49764a';ctx.beginPath();ctx.ellipse(o.x,o.z,o.rx,o.rz,0,0,tau);ctx.fill()
   }
   function marker(a:number,b:number,color:string,size:number){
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
   for(const [i,npc] of npcs.entries()){
     if(profile&&i===jobNPC(profile)&&(!profile.accepted||profile.count>=story!.need))star(npc.x,npc.z)
     else marker(npc.x,npc.z,'#64ddbd',1.23)
   }
   for(let g of relics)if(!g.found){if(!story&&q?.stat==='shards')star(g.xx,g.zz);else marker(g.xx,g.zz,'#983cde',.98)}
   for(let obj of enemies.values())if(obj.q.hp){
    if(story?profile?.accepted&&profile.count<story.need&&story.kind===obj.q.kind:q?.stat==='f'+obj.q.kind)star(obj.q.x,obj.q.z)
    else marker(obj.q.x,obj.q.z,'#c14737',obj.q.kind===3?1.35:.79)
   }
   for(let q of guests.values())marker(q.p.x,q.p.z,'#16e1ff',1)
   ctx.save();ctx.translate(x,z);ctx.rotate(-angle);ctx.beginPath();ctx.moveTo(0,2.4);ctx.lineTo(1.3,-1.2);ctx.lineTo(0,-.7);ctx.lineTo(-1.3,-1.2);ctx.closePath()
   ctx.strokeStyle='#522d15';ctx.lineWidth=.33;ctx.fillStyle='#ffdc59';ctx.stroke();ctx.fill();ctx.restore()
   ctx.resetTransform();ctx.textAlign='center';ctx.font='700 31px alegreya';ctx.fillStyle='white';ctx.lineWidth=6;ctx.strokeStyle='#2135359c'
   const label=(title:string,px:number,py:number)=>{ctx.strokeText(title,px,py);ctx.fillText(title,px,py)}
   label('Замок',531,68);label('Мельница',340,158);label('Водопад',731,188)
   label('Чёрный бор',297,318);label('Склеп',104,344);label('Ровена',762,317);label('Долина',536,541);label('Разлом',966,311)
 }
 function check(code:string,alt:string){return Number(keys.has(code)||keys.has(alt))}
 let hintAt=0
 function step(dt:number){
   if(state?.dead){velX=velZ=v=0;return}
   const f=check('KeyW','ArrowUp')-check('KeyS','ArrowDown')+stickY,lr=check('KeyD','ArrowRight')-check('KeyA','ArrowLeft')+stickX
   const speed=(sprint||keys.has('ShiftLeft')||keys.has('ShiftRight')?7.25:4.15)*(state&&state.slow>clock()?.52:1)/max(1,hypot(f,lr))
   const lerp=1-exp(-dt*17)
   velX+=((sin(angle)*f+cos(angle)*lr)*speed-velX)*lerp
   velZ+=((cos(angle)*f-sin(angle)*lr)*speed-velZ)*lerp
   if(walkable(x+dt*velX,z))x+=dt*velX
   if(walkable(x,z+dt*velZ))z+=dt*velZ
   v=hypot(velX,velZ)
   if(v>.08&&t>lockUntil){heading=norm(heading+norm(atan2(velX,velZ)-heading)*(1-exp(-dt*18)));hintAt=t}
   jump=max(0,jump+vy*dt-8.6*dt*dt);vy=jump?vy-17.2*dt:0
 }
 const zone=new Vector4()
 const eye=new Vector3(),target=new Vector3(),identity=Matrix.Identity()
 let viewDistance=zoom,prevAngle=100
 let tick=performance.now(),frames=0,total=0,loaded=false
 function frame(){
   let now=performance.now(),delta=min(.12,(now-tick)*.001);tick=now
   t+=delta
   if(held&&t>repeatAt){repeatAt=t+.126;fight(false,true)}
   for(let rest=delta;rest>0;rest-=.016)step(min(rest,.016))
   player.pose(x,z,heading,jump,v,t,delta)
   for(let q of guests.values()){
    const k=1-exp(-delta*11),p=q.p,d=q.goal
    if(hypot(p.x-d.x,p.z-d.z)>18){p.x=d.x;p.z=d.z}
    for(let j of ['x','z','v','j'] as const)p[j]+=(d[j]-p[j])*k
    p.a+=norm(d.a-p.a)*k
    q.model.pose(p.x,p.z,p.a,p.j,d.age>550||t-q.last>1?0:p.v,t,delta)
   }
   for(const {model,npc} of locals){
     const d=hypot(npc.x-x,npc.z-z),visible=d<23
     if(model.root.isEnabled()!==visible)model.root.setEnabled(visible)
     if(visible)model.pose(npc.x,npc.z,d<6?atan2(x-npc.x,z-npc.z):2.73,0,0,t,delta)
   }
   const battle=state?.duel||state?.moon.actors.length&&onMoon(x,z)||state?.mobs.some(q=>q.focus&&hypot(q.x-x,q.z-z)<18)
   const pace=failures?min(4000,failures*900):queue.length?0:battle?84:guests.size?(v>.15?98:174):v>.12?182:665
   if(now-lastNet>pace&&!requesting)void send()
   if(state){
     for(const [id,obj] of enemies){
       const {model,q,tag}=obj
       const dist=hypot(q.x-x,q.z-z)
       model.update(q,t,delta,clock(),dist<(mobile?21:30))
       const aim=position(q.focus)
       const yaw=aim?atan2(aim.x-q.x,aim.z-q.z):q.kind===7?-PI/2:PI+.31*sin(t+q.x)
       model.root.rotation.y+=norm(yaw-model.root.rotation.y)*min(1,delta*9)
       if(!canTarget(q)&&id===selected)selected=''
     }
     const marked=position(state.duel||selected)
     const lunar=state.moon.actors[0]
     const area=lunar?.wind&&!state.duel
     if(area)zone.set(lunar.ax,lunar.az,lunar.radius,lunar.inner||0)
     else zone.set(0,0,0,0)
     mat.setVector4('hazard',zone)
     fx.update(delta,t,marked||null,state.moon.actors.length?state.moon.actors:state.mobs)
   }
   const h=ground(x,z)
   target.set(x,h+min(2.24,1.27+.148*zoom)+jump*.4,z)
   let radius=zoom
   for(let d=.8;d<zoom;d+=.3){
     let a=x-sin(angle)*cos(pitch)*d,b=z-cos(angle)*cos(pitch)*d
     const vaultWall=x< -55&&(a< -77.2||a> -59&&a< -54.7&&abs(b+19)>2.17||abs(b+19)>6.99||target.y+d*sin(pitch)>5.49)
     if(vaultWall||ground(a,b)>target.y+d*sin(pitch)-.24||nearby(a,b).some(o=>((a-o.x)/o.rx)**2+((b-o.z)/o.rz)**2<.89&&o.rx>.49&&target.y+d*sin(pitch)<ground(o.x,o.z)+6.8)){radius=max(1.64,d-.34);break}
   }
   viewDistance=min(radius,viewDistance+(radius-viewDistance)*(1-exp(-delta*6)))
   radius=viewDistance
   target.y=min(target.y,h+max(1.15,.42*radius)+jump*.4)
   eye.set(x-sin(angle)*cos(pitch)*radius,target.y+sin(pitch)*radius,z-cos(angle)*cos(pitch)*radius)
   if(shake>0){eye.y+=shake*sin(102*t)*.49;shake=max(0,shake-delta)}
   cam.position.copyFrom(eye);cam.setTarget(target)
   mat.setVector3('eye',eye);mat.setVector3('avatar',player.root.position);mat.setFloat('time',t)
   update(t,x,z,quality.value==='low'||res<.8)
   for(let g of relics){
     if(g.found)continue
     g.gem.position.y=1.25+.13*sin(t*2.7+g.xx);g.gem.rotation.y=t*1.6
   }
   s.render()
   let viewport=cam.viewport.toGlobal(innerWidth,innerHeight)
   let talk=''
   for(const [i,{npc,model,tag}] of locals.entries()){
     const d=hypot(npc.x-x,npc.z-z)
     if(d<=4.32&&!state?.dead&&!state?.duel)talk=npc.name
     if(d>15){tag.hidden=true;continue}
     const pos=Vector3.Project(model.root.position.add(new Vector3(0,2.18,0)),identity,s.getTransformMatrix(),viewport)
     tag.hidden=pos.z<=0||pos.z>=1||!Number.isFinite(pos.x)
     if(!tag.hidden){
       const quest=state&&i===jobNPC(state.profile)
       tag.className='tag npc';tag.textContent=(quest?'✦ ':'')+npc.name
       tag.style.left=Math.round(pos.x)+'px';tag.style.top=Math.round(pos.y)+'px'
     }
   }
   const talkBtn=$('talk')
   if(talkBtn.dataset.name!==talk){
     talkBtn.hidden=!talk;talkBtn.dataset.name=talk;talkBtn.textContent=(mobile?'':'T　')+'Говорить · '+talk
   }
   for(const [id,obj] of enemies){
     const {model,q,tag}=obj
     const show=q.hp>0&&hypot(q.x-x,q.z-z)<(q.kind===3||q.kind>=6?21:13)&&!state?.duel
     if(!show){tag.hidden=true;continue}
     const pos=Vector3.Project(model.loc.add(new Vector3(0,model.height+.22,0)),identity,s.getTransformMatrix(),viewport)
     tag.hidden=pos.z<=0||pos.z>=1||!Number.isFinite(pos.x)||pos.x<-50||pos.x>innerWidth+50
     if(tag.hidden)continue
     const info=foes[q.kind]
     const level=q.kind>=7?'':' · '+info.level
     label(tag,(q.shield?'Щит':q.wind?monsterSkill[q.kind]:(q.frozen||0)>clock()?'Лёд':info.name)+level+(selected===id?'   '+q.hp+' HP':''),q.hp,q.max||info.hp,'enemy'+(selected===id?' selected':'')+(q.wind?' warning':''))
     tag.style.left=Math.round(pos.x)+'px';tag.style.top=Math.round(pos.y)+'px'
   }
   for(let q of guests.values()){
     let label=Vector3.Project(q.model.root.position.add(new Vector3(0,2.36,0)),identity,s.getTransformMatrix(),viewport)
     q.tag.hidden=label.z<=0||label.z>=1||!Number.isFinite(label.x)
     q.tag.style.left=label.x+'px';q.tag.style.top=label.y+'px'
   }
   if(abs(angle-prevAngle)>.0005&&innerWidth>800){
    prevAngle=angle
    ticks.forEach((el,i)=>{
     let pos=norm(i*tau/72-angle)*175
     el.hidden=abs(pos)>200
     if(!el.hidden)el.style.left=pos+'px'
   })
   }
   if(t-openedAt>.088){
    openedAt=t;ui.timers(clock())
    const region=regionAt(x,z)
    if($('region').textContent!==region)$('region').textContent=region
    if(panel.open&&!$('atlas').hidden)atlas()
   }
   $('help').style.opacity=hintAt&&t-hintAt<5?'0':'1'
   if(frames===1&&!loaded){loaded=true;$('loading').style.opacity='0';setTimeout(()=>$('loading').remove(),460)}
   if(delta>.001)total+=delta
   frames++
   if(total>=3){
     const fps=frames/total
     $('performance').textContent=Math.round(fps)+' FPS · '+engine.getRenderWidth()+' × '+engine.getRenderHeight()
     if(quality.value==='auto'&&!document.hidden){
       const next=clamp(fps<26?res*.84:fps>51?res*1.04:res,.58,1)
       if(next!==res){res=next;resize()}
     }
     total=frames=0
   }
 }
 engine.runRenderLoop(frame)
}
function fatal(e:unknown){
 console.error(e);if($('loadText'))$('loadText').textContent='Не удалось запустить 3D. Включите WebGL 2 и обновите страницу.'
}
requestAnimationFrame(()=>setTimeout(()=>start().catch(fatal),40))
