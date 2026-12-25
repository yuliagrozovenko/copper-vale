import {placeCrystals} from './relics'
import {Engine} from '@babylonjs/core/Engines/engine'
import {Scene} from '@babylonjs/core/scene'
import {FreeCamera} from '@babylonjs/core/Cameras/freeCamera'
import {Vector3,Matrix} from '@babylonjs/core/Maths/math.vector'
import {Geo,abs,clamp,cos,exp,hypot,max,min,PI,sin,tau,atan2} from './geo'
import {world} from './world'
import {ground,walkable,crystals,left,right,obstacles,path} from './land'
import {capes,hero} from './hero'
const $=<T extends HTMLElement=HTMLElement>(id:string)=>document.getElementById(id) as T
const view=$<HTMLCanvasElement>('view'),panel=$<HTMLDialogElement>('panel')
const mobile=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0
document.body.classList.toggle('mobile',mobile)
const names=['Айра','Эйрин','Лира','Рин','Мира','Астра','Лея','Ирис','Кайра','Тея','Фрея','Альма']
const hex=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('')
const key=hex(),room=new URLSearchParams(location.search).get('r')?.match(/^[a-z0-9]{5,12}$/)?.[0]||'valley'
const setting=(k:string,d:string)=>{try{return localStorage.getItem('valley.'+k)||d}catch{return d}}
const save=(k:string,v:string)=>{try{localStorage.setItem('valley.'+k,v)}catch{}}
let x=0,z=-16,angle=0,pitch=-.023,zoom=clamp(Number(setting('zoom','6.85')),3,9)
let heading=0,velX=0,velZ=0,v=0,jump=0,vy=0,t=0
let n=parseInt(key.slice(0,4),16)%names.length,c=clamp(parseInt(setting('cape','0'))||0,0,5)
let noteTimer=0
function note(msg:string){
 $('note').textContent=msg;$('note').classList.add('show')
 clearTimeout(noteTimer);noteTimer=window.setTimeout(()=>$('note').classList.remove('show'),2500)
}
const count=(num:number)=>num+' '+(num===1?'игрок':num<5?'игрока':'игроков')+' в мире'
function norm(a:number){return atan2(sin(a),cos(a))}
async function start(){
 const engine=new Engine(view,true,{stencil:false,adaptToDeviceRatio:false,preserveDrawingBuffer:false,powerPreference:'high-performance'})
 const s=new Scene(engine),cam=new FreeCamera('Камера',new Vector3(0,3,-22),s)
 cam.inputs.clear();cam.minZ=.065;cam.maxZ=275;cam.fov=.94
 s.activeCamera=cam;s.skipPointerMovePicking=true
 const quality=$<HTMLSelectElement>('quality')
 quality.value=setting('quality','auto')
 let res=1
 function resize(){
  let px=innerWidth*innerHeight
  const factor=quality.value==='high'?min(2,devicePixelRatio):quality.value==='low'?.72:min(devicePixelRatio,mobile?1.44:1.28)*res
  engine.setHardwareScalingLevel(1/min(factor,Math.sqrt((quality.value==='high'?4000000:mobile?1030000:2100000)/px)))
  engine.resize()
  cam.fov=innerWidth/innerHeight<.81?1.12:.94
 }
 resize();addEventListener('resize',resize)
 quality.onchange=()=>{save('quality',quality.value);res=1;resize()}
 const {mat,update}=world(s)
 let player=hero(s,mat,c)
 const relics=placeCrystals(s,mat)
 let collected=0
 type Packet={x:number,z:number,a:number,j:number,v:number,c:number,n:number,id:string,age:number}
 type Guest={model:ReturnType<typeof hero>,p:Packet,goal:Packet,tag:HTMLElement,last:number}
 const guests=new Map<string,Guest>()
 let connected=false,joined=false,requesting=false,lastNet=0,failures=0
 const nick=(idx:number,id:string)=>names[idx]+' · '+id.slice(0,3).toUpperCase()
 
 function addTag(){const tag=document.createElement('span');tag.className='tag';$('labels').appendChild(tag);return tag}
 function roster(){
   $('roster').replaceChildren()
   for(let who of [names[n]+' (вы)',...Array.from(guests.values(),q=>q.tag.textContent!)]){
    let el=document.createElement('span');el.append(document.createElement('i'),who);$('roster').appendChild(el)
   }
 }
 function remove(id:string){let obj=guests.get(id);if(obj){obj.model.dispose();obj.tag.remove();guests.delete(id)}}
 async function send(){
  if(requesting||document.hidden)return
  requesting=true
  let ab=new AbortController(),timeout=window.setTimeout(()=>ab.abort(),5400)
  try{
    const body=JSON.stringify({room,key,x,z,a:heading,j:jump,v,c,n},(_,val)=>typeof val==='number'?Math.round(val*1000)/1000:val)
    const response=await fetch('/presence',{method:'POST',headers:{'content-type':'application/json'},cache:'no-store',body,signal:ab.signal})
    if(!response.ok)throw Error('server')
    const data:{id:string,others:Packet[]}=await response.json()
    if(!data.id||!Array.isArray(data.others))throw Error('format')

    if(!joined){
      joined=true
      if(z===-16)x=[0,1.42,-1.42].find(start=>data.others.every(q=>hypot(q.x-start,q.z-z)>.96))??0
      if(!setting('cape','')&&data.others.some(q=>q.c===c)){
        c=[1,2,3,4,5].find(a=>!data.others.some(q=>q.c===a))||1
        changeCape()
      }
      while(data.others.some(q=>q.n===n)&&new Set(data.others.map(q=>q.n)).size<names.length)n=(n+1)%names.length
    }
    for(let id of guests.keys())if(!data.others.some(p=>p.id===id))remove(id)
    for(let p of data.others){
      let obj=guests.get(p.id)
      if(!obj){
       obj={model:hero(s,mat,p.c),tag:addTag(),p:{...p},goal:p,last:t}
       guests.set(p.id,obj)
       if(connected)note(names[p.n]+' в долине')
      }
      if(obj.goal.c!==p.c){obj.model.dispose();obj.model=hero(s,mat,p.c)}
      obj.goal=p;obj.last=t;obj.tag.textContent=nick(p.n,p.id)
    }
    connected=true;failures=0
    $('online').textContent=count(guests.size+1)
    if(panel.open)roster()
  }catch{
    failures++
    connected=false;$('online').textContent='Нет связи · повтор…'
    if(failures>3)for(let id of guests.keys())remove(id)
  }finally{clearTimeout(timeout);requesting=false;lastNet=performance.now();$('status').classList.toggle('live',connected)}
 }
 addEventListener('pagehide',()=>{navigator.sendBeacon('/presence',new Blob([JSON.stringify({key,room,leave:true})],{type:'application/json'}))})
 const keys=new Set<string>()
 let stickX=0,stickY=0,sprint=false,joy=-1
 const touches=new Map<number,[number,number]>()
 function reset(){keys.clear();stickX=stickY=0;joy=-1;$('thumb').style.transform='none';touches.clear()}
 function doJump(){if(jump<=.002&&!panel.open)vy=6.1}
 function openPanel(id:string){
   reset()
   for(let sec of panel.querySelectorAll('section'))sec.hidden=sec.id!==id
   if(id==='friends')roster()
   if(id==='atlas')atlas()
   panel.showModal()
 }
 for(let btn of document.querySelectorAll<HTMLButtonElement>('[data-panel]'))btn.onclick=()=>openPanel(btn.dataset.panel!)
 $('exit').onclick=()=>panel.close()
 panel.onclick=e=>{if(e.target===panel){let b=panel.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)panel.close()}}
 addEventListener('keydown',e=>{
   if(panel.open){if(e.code==='KeyM')panel.close();return}
   if(e.metaKey||e.ctrlKey||e.altKey||e.repeat)return
   if(e.code==='Escape'){e.preventDefault();openPanel('options');return}
   if(e.code==='KeyM'){openPanel('atlas');return}
   if(e.code==='Space'){e.preventDefault();doJump()}
   keys.add(e.code)
 })
 addEventListener('keyup',e=>keys.delete(e.code))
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
 view.onpointerdown=e=>{view.setPointerCapture(e.pointerId);touches.set(e.pointerId,[e.clientX,e.clientY])}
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
 $('home').onclick=()=>{x=0;z=-16;angle=heading=v=jump=vy=velX=velZ=0;pitch=-.023;setZoom(6.85);panel.close()}
 $('instructions').textContent=mobile?'Слева — джойстик. Ведите пальцем по миру, чтобы осмотреться. Двумя пальцами меняйте расстояние. Быстрый бег включается кнопкой рядом с прыжком.':'WASD или стрелки — движение. Shift — спринт, пробел — прыжок. Удерживайте мышь и ведите, чтобы осмотреться. Колесо меняет расстояние. M — карта.'
 if(!document.fullscreenEnabled)$('full').hidden=true
 $('full').style.display=document.fullscreenEnabled?'block':'none'
 $('full').onclick=async()=>{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();panel.close()}
 document.addEventListener('fullscreenchange',()=>{$('full').textContent=document.fullscreenElement?'Выйти из полноэкранного режима':'На весь экран'})
 const input=$<HTMLInputElement>('link')
 input.value=location.href.split('#')[0]
 input.onclick=()=>input.select()
 $('copy').onclick=async()=>{
  try{await navigator.clipboard.writeText(input.value);$('copy').textContent='Ссылка скопирована'}
  catch{input.select();$('copy').textContent=document.execCommand('copy')?'Ссылка скопирована':'Выделите ссылку для копирования'}
  setTimeout(()=>$('copy').textContent='Скопировать ссылку',2300)
 }
 function changeCape(){
   player.dispose();player=hero(s,mat,c)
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
   ctx.setTransform(12,0,0,-12,400,398)
   ctx.fillStyle='#49664e';ctx.fillRect(-34,-36,68,70)
   ctx.fillStyle='#94a665';ctx.beginPath();ctx.ellipse(0,-1,27.4,31.8,0,0,tau);ctx.fill()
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
   for(let g of relics)if(!g.found)marker(g.xx,g.zz,'#983cde',.98)
   for(let q of guests.values())marker(q.p.x,q.p.z,'#16e1ff',1)
   ctx.save();ctx.translate(x,z);ctx.rotate(-angle);ctx.beginPath();ctx.moveTo(0,2.4);ctx.lineTo(1.3,-1.2);ctx.lineTo(0,-.7);ctx.lineTo(-1.3,-1.2);ctx.closePath()
   ctx.strokeStyle='#522d15';ctx.lineWidth=.33;ctx.fillStyle='#ffdc59';ctx.stroke();ctx.fill();ctx.restore()
   ctx.resetTransform();ctx.textAlign='center';ctx.font='700 31px alegreya';ctx.fillStyle='white';ctx.lineWidth=6;ctx.strokeStyle='#2135359c'
   const label=(title:string,px:number,py:number)=>{ctx.strokeText(title,px,py);ctx.fillText(title,px,py)}
   label('Замок',400,62);label('Мельница',168,195);label('Водопад',630,295);label('Долина',395,731)
 }
 function check(code:string,alt:string){return Number(keys.has(code)||keys.has(alt))}
 let hintAt=0
 function step(dt:number){
   const f=check('KeyW','ArrowUp')-check('KeyS','ArrowDown')+stickY,lr=check('KeyD','ArrowRight')-check('KeyA','ArrowLeft')+stickX
   const speed=(sprint||keys.has('ShiftLeft')||keys.has('ShiftRight')?7.25:4.15)/max(1,hypot(f,lr))
   const lerp=1-exp(-dt*17)
   velX+=((sin(angle)*f+cos(angle)*lr)*speed-velX)*lerp
   velZ+=((cos(angle)*f-sin(angle)*lr)*speed-velZ)*lerp
   if(walkable(x+dt*velX,z))x+=dt*velX
   if(walkable(x,z+dt*velZ))z+=dt*velZ
   v=hypot(velX,velZ)
   if(v>.08){heading=norm(heading+norm(atan2(velX,velZ)-heading)*(1-exp(-dt*18)));hintAt=t}
   jump=max(0,jump+vy*dt-8.6*dt*dt);vy=jump?vy-17.2*dt:0
 }
 const eye=new Vector3(),target=new Vector3(),identity=Matrix.Identity()
 let viewDistance=zoom
 let tick=performance.now(),frames=0,total=0
 function frame(){
   let now=performance.now(),delta=min(.12,(now-tick)*.001);tick=now
   t+=delta
   for(let rest=delta;rest>0;rest-=.016)step(min(rest,.016))
   player.pose(x,z,heading,jump,v,t,delta)
   for(let q of guests.values()){
    const k=1-exp(-delta*11),p=q.p,d=q.goal
    for(let j of ['x','z','v','j'] as const)p[j]+=(d[j]-p[j])*k
    p.a+=norm(d.a-p.a)*k
    q.model.pose(p.x,p.z,p.a,p.j,d.age>550||t-q.last>1?0:p.v,t,delta)
   }
   if(now-lastNet>(failures?min(4000,failures*900):guests.size?85:540))send()
   const h=ground(x,z)
   target.set(x,h+min(2.24,1.27+.148*zoom)+jump*.4,z)
   let radius=zoom
   for(let d=.8;d<zoom;d+=.3){
     let a=x-sin(angle)*cos(pitch)*d,b=z-cos(angle)*cos(pitch)*d
     if(ground(a,b)>target.y+d*sin(pitch)-.24||obstacles.some(o=>((a-o.x)/o.rx)**2+((b-o.z)/o.rz)**2<.89&&o.rx>.49&&target.y+d*sin(pitch)<ground(o.x,o.z)+6.8)){radius=max(1.64,d-.34);break}
   }
   viewDistance=min(radius,viewDistance+(radius-viewDistance)*(1-exp(-delta*6)))
   radius=viewDistance
   target.y=min(target.y,h+max(1.15,.42*radius)+jump*.4)
   eye.set(x-sin(angle)*cos(pitch)*radius,target.y+sin(pitch)*radius,z-cos(angle)*cos(pitch)*radius)
   cam.position.copyFrom(eye);cam.setTarget(target)
   mat.setVector3('eye',eye);mat.setVector3('avatar',player.root.position);mat.setFloat('time',t)
   update(t)
   for(let g of relics){
     if(g.found)continue
     g.gem.position.y=1.25+.13*sin(t*2.7+g.xx);g.gem.rotation.y=t*1.6
     if(hypot(x-g.xx,z-g.zz)<1.36){g.gem.setEnabled(false);g.found=true;collected++;$('score').textContent=collected+' / 5';note(collected===5?'Долина исследована! Все кристаллы собраны.':'Кристалл найден  ·  '+collected+' / 5')}
   }
   s.render()
   let viewport=cam.viewport.toGlobal(innerWidth,innerHeight)
   for(let q of guests.values()){
     let label=Vector3.Project(q.model.root.position.add(new Vector3(0,2.36,0)),identity,s.getTransformMatrix(),viewport)
     q.tag.hidden=label.z<=0||label.z>=1||!Number.isFinite(label.x)
     q.tag.style.left=label.x+'px';q.tag.style.top=label.y+'px'
   }
   ticks.forEach((el,i)=>{
     let pos=norm(i*tau/72-angle)*175
     el.hidden=abs(pos)>200
     if(!el.hidden)el.style.left=pos+'px'
   })
   $('help').style.opacity=hintAt&&t-hintAt<5?'0':'1'
   if(panel.open&&!$('atlas').hidden)atlas()
   if(frames===1){$('loading').style.opacity='0';setTimeout(()=>$('loading').remove(),460)}
   if(delta>.001)total+=delta
   frames++
   if(frames>55&&total>3&&quality.value==='auto'&&res>.66&&frames/total<24){res*=.84;resize();frames=2;total=0}
 }
 engine.runRenderLoop(frame)
}
function fatal(e:unknown){
 console.error(e);if($('loadText'))$('loadText').textContent='Не удалось запустить 3D. Включите WebGL 2 и обновите страницу.'
}
requestAnimationFrame(()=>setTimeout(()=>start().catch(fatal),40))
