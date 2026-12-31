import test from 'node:test'
import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {items,moves,npcs,threat} from '../shared/rules.mjs'

const bundle=await build({stdin:{contents:`
 export {NullEngine} from '@babylonjs/core/Engines/nullEngine'
 export {Scene} from '@babylonjs/core/scene'
 export {Vector3} from '@babylonjs/core/Maths/math.vector'
 export {ShaderMaterial} from '@babylonjs/core/Materials/shaderMaterial'
 export {hero} from './src/hero'
 export {rememberMesh} from './src/geo'
 export {creature,effects} from './src/actors'
 export * from './src/kinetics'
`,resolveDir:process.cwd()},platform:'node',bundle:true,format:'esm',write:false})
const lib=await import('data:text/javascript;base64,'+Buffer.from(bundle.outputFiles[0].contents).toString('base64'))
const {NullEngine,Scene,ShaderMaterial,Vector3,hero,creature,effects,weaponProfile,force,swingPhase,warningRadius}=lib
const weapons=items.map((_,i)=>i).filter(i=>items[i].kind in moves)
const world=t=>{
 const engine=new NullEngine(),scene=new Scene(engine)
 t.after(()=>engine.dispose())
 return {scene,mat:new ShaderMaterial('motion',scene,{},{}),src:new Vector3(12,0,-12),dst:new Vector3(14,0,-11)}
}
test('У каждого оружия один момент контакта, закалка и уровень меняют силу жеста',()=>{
 const families=new Set()
 for(const id of weapons){
   const profile=weaponProfile(id),{contact,duration,family}=profile
   families.add(family)
   assert.ok(duration<moves[items[id].kind].delay/1000)
   assert.ok(contact>0&&contact<duration)
   const base=force(profile,0,false,false)
   assert.equal(force(profile,29,false,false),base)
   let previous=base
   for(let rank=1;rank<=8;rank++){
     const next=force(profile,rank,false,false)
     assert.ok(next>previous)
     previous=next
   }
   for(const strength of [base,force(profile,8,true,true)]){
     assert.equal(swingPhase(profile,0,strength),0)
     assert.equal(swingPhase(profile,contact,strength),.5)
     assert.equal(swingPhase(profile,duration,strength),1)
     let f=0
     for(let step=1;step<=100;step++){
       const next=swingPhase(profile,duration*step/100,strength)
       assert.ok(next>f&&next<=1,items[id].name)
       f=next
     }
   }
 }
 assert.equal(families.size,7)
 assert.ok(force(weaponProfile(5),0,false,false)>force(weaponProfile(0),0,false,false))
})

test('Все виды оружия меняют реальную позу в NullEngine и возвращаются в стойку',t=>{
 const {scene,mat}=world(t)
 const ids=[...new Map(weapons.map(id=>[items[id].kind,id])).values()]
 const basic=hero(scene,mat,0)
 const pose=(h,dt)=>{
   h.pose(0,-16,0,0,0,1.4,dt)
   assert.ok(h.figure.metadata.palette.every(Number.isFinite))
   const result=[h.figure.parent,h.held,...h.joints.slice(0,8)].flatMap(n=>n.rotation.asArray())
   assert.ok(result.every(Number.isFinite))
   return result
 }
 const strike=(h,time,rank=0,charged=false)=>{
   h.swing(false,rank,charged)
   const result=pose(h,time)
   h.swing(false) // keep the same combo side for the next comparison
   return result
 }
 for(const id of ids){
   const h=hero(scene,mat,0,id)
   const {contact}=weaponProfile(id),name=items[id].name
   const normal=strike(h,contact*.79)
   const tempered=strike(h,contact*.79,8)
   assert.notDeepEqual(tempered,normal,name)
   assert.notDeepEqual(tempered,strike(h,contact*.79,8,true),name)
   assert.deepEqual(normal,strike(h,contact*.79,29),name)
   assert.deepEqual(pose(h,1),pose(h,0),name)
   if(items[id].kind==='sword')assert.notDeepEqual(normal,strike(basic,contact*.79))
   h.dispose()
 }
 basic.dispose()
})

test('Эффекты переиспользуют геометрию, облегчённый режим снимает второй слой',t=>{
 const {scene,mat,src,dst}=world(t)
 const fx=effects(scene,mat)
 const step=dt=>fx.update(dt,1,null,[])
 const active=()=>scene.meshes.filter(m=>m.metadata?.fxInstance&&m.isEnabled())
 fx.interact(src,3,true);step(.12)
 assert.equal(active().length,1)
 step(1)
 fx.interact(src,3);step(.12)
 assert.equal(active().length,2)
 step(1)
 for(let i=0;i<20;i++)fx.interact(src,3,true)
 step(.1)
 assert.equal(active().length,5)
 assert.equal(new Set(active().map(o=>o.geometry)).size,1)
 step(1)
 for(const id of weapons){
   fx.swing(src,dst,id,true,8,true,false)
   step(weaponProfile(id).contact)
   assert.ok(active().length,items[id].name)
   for(const m of active()){
     assert.ok(m.computeWorldMatrix(true).m.every(Number.isFinite),items[id].name)
     assert.ok(m.getTotalVertices()>0)
   }
   step(2)
   assert.equal(active().length,0)
 }
 const slash=(rank,economy)=>{
   fx.swing(src,dst,0,false,rank,false,economy)
   step(weaponProfile(0).contact+.08)
   const result=active().filter(m=>m.name==='Взмах').map(m=>m.scaling.x)
   step(1)
   return result
 }
 assert.equal(slash(8,false).length,2)
 assert.equal(slash(8,true).length,1)
 assert.ok(slash(8,true)[0]>slash(0,true)[0])
})

test('Границы атаки совпадают с threat, отсчёт гаснет при отмене и истечении времени',t=>{
 const {scene,mat}=world(t)
 const fx=effects(scene,mat)
 const m={kind:197,id:'m197',radius:51,ax:345,az:32,wind:3000,hp:1800}
 for(const [kind,radius,r] of [[197,51,15],[191,48,15],[185,47,15],[179,44,15],[173,42,15],[167,41,15],[161,38,14],[155,36,14],[149,35,14],[143,33,13],[137,31,0],[4,2.4,2.4]]){
   const mob={...m,kind,radius}
   assert.equal(warningRadius(mob),r)
   assert.equal(threat(mob,m.ax+r+.1,m.az),false)
 }
 fx.update(.01,1,null,[m],[],2200)
 const danger=scene.getMeshByName('Зона удара'),ticks=scene.getMeshByName('Отсчёт удара')
 const initial=ticks.scaling.x
 assert.ok(danger.isEnabled()&&ticks.isEnabled())
 assert.ok(danger.scaling.x>=15&&danger.scaling.x<16)
 fx.update(.3,1.3,null,[m],[],2500)
 assert.ok(ticks.scaling.x>initial&&ticks.scaling.x<danger.scaling.x)
 fx.update(.5,1.8,null,[m],[],3000)
 assert.ok(!danger.isEnabled()&&!ticks.isEnabled())
 fx.update(.1,1.9,null,[{...m,wind:3800}],[],3100)
 fx.update(.1,2,null,[],[],3200)
 assert.ok(!danger.isEnabled()&&!ticks.isEnabled())
})

test('Отмена замаха, завершение удара, получение урона и смерть имеют разные позы',t=>{
 const {scene,mat}=world(t)
 const m={kind:0,x:0,z:-16,hp:50,id:'m0',wind:0,radius:2,focus:''}
 const enemy=creature(scene,mat,m)
 const pitch=(now,wind=0,hp=50)=>{
   enemy.update({...m,hp,wind},1,.016,now,true)
   return enemy.root.rotation.x
 }
 assert.equal(pitch(1000),0)
 assert.ok(pitch(1190,1300)<0)
 assert.equal(pitch(1210),0)
 assert.equal(pitch(1430),0)
 pitch(1550,1600)
 assert.ok(pitch(1730)>0)
 assert.equal(pitch(1930),0)
 assert.ok(pitch(1946,0,30)<0)
 pitch(1962,0,0)
 assert.ok(enemy.root.isEnabled())
 enemy.update({...m,hp:0},2,1,3000,true)
 assert.ok(!enemy.root.isEnabled())
 enemy.dispose()
})

test('Стрелы меняют наклон вдоль дуги и сохраняют тройной выстрел в экономном режиме',t=>{
 const {scene,mat,src,dst}=world(t)
 const fx=effects(scene,mat),id=items.findIndex(i=>i.kind==='bow')
 const arrows=()=>scene.meshes.filter(m=>m.name==='Стрела'&&m.isEnabled())
 fx.swing(src,dst,id,true,3,false,true)
 fx.update(.05,.05,null,[])
 assert.equal(arrows().length,0)
 fx.update(.13,.18,null,[])
 const [arrow]=arrows()
 assert.ok(arrow.rotation.x<0)
 const startY=arrow.position.y
 fx.update(.11,.29,null,[])
 assert.equal(arrows().length,3)
 assert.ok(arrow.position.y>startY&&arrow.rotation.x>0)
 const peakY=arrow.position.y
 fx.update(.10,.39,null,[])
 assert.ok(arrow.position.y<peakY&&arrow.rotation.x>0)
 fx.update(.4,.79,null,[])
 assert.equal(arrows().length,0)
})

test('Приветствие NPC выбирает жест по индексу, заканчивается и прерывается боем',t=>{
 const {scene,mat}=world(t)
 const create=()=>hero(scene,mat,2,0,7,false,38)
 const h=create(),baseline=create()
 const sample=(model,dt)=>{
   model.pose(0,-16,0,0,0,2,dt)
   return [model.figure.parent, ...model.joints].flatMap(n=>[...n.rotation.asArray(),...n.position.asArray()])
 }
 const rest=sample(baseline,0),gestures=new Set()
 for(let seed=0;seed<4;seed++){
   h.greet(seed)
   const frame=sample(h,.5)
   assert.ok(frame.every(Number.isFinite))
   assert.notDeepEqual(frame,rest)
   gestures.add(JSON.stringify(frame))
   assert.deepEqual(sample(h,2),rest)
 }
 assert.equal(gestures.size,4)
 h.greet(1);sample(h,.5);h.hurt();baseline.hurt()
 assert.deepEqual(sample(h,.016),sample(baseline,.016))
 h.greet(3);h.down(true);baseline.down(true)
 assert.deepEqual(sample(h,.7),sample(baseline,.7))
 h.dispose();baseline.dispose()
})

test('Ореол не меняет движение, восстановление после удара зависит от ранга и уровня',t=>{
 const {scene,mat}=world(t),profile=weaponProfile(0)
 const heroes=[0,5,8,29].map(glow=>hero(scene,mat,0,0,7,false,-1,0,0,false,glow))
 const dt=profile.contact+(profile.duration-profile.contact)*.42
 const frames=heroes.map(h=>{
   h.swing(false);h.pose(0,-16,0,0,0,1.3,dt)
   return [...h.figure.metadata.palette,...h.held.rotation.asArray()]
 })
 for(const frame of frames)assert.deepEqual(frame,frames[0])
 const ranks=new Set()
 for(let rank=0;rank<=8;rank++){
   assert.equal(lib.recovery(profile,profile.contact,rank),0)
   assert.equal(lib.recovery(profile,profile.duration,rank),0)
   const wrist=lib.recovery(profile,dt,rank)
   assert.ok(Number.isFinite(wrist))
   ranks.add(wrist)
 }
 assert.equal(ranks.size,9)
 assert.notEqual(lib.recovery(weaponProfile(5),dt,3),lib.recovery(profile,dt,3))
 assert.equal(lib.recovery(profile,dt,29),lib.recovery(profile,dt,0))
 for(const h of heroes)h.dispose()
})

test('Дальний силуэт использует одну сетку, обновляет удары сразу и возвращает ближнюю позу',t=>{
 const {scene,mat}=world(t)
 const h=hero(scene,mat,0)
 const visible=()=>h.root.getChildMeshes().filter(m=>m.isEnabled())
 assert.equal(h.joints.length,12)
 assert.ok(h.figure.getTotalVertices()<65536)
 const closeCount=visible().length
 const pose=(time,speed=0,far=true)=>h.pose(0,-16,0,0,speed,time,.016,far)
 pose(1)
 const [mesh]=visible()
 assert.equal(visible().length,1)
 assert.ok(mesh.getTotalVertices()<=100)
 assert.ok((mesh.getTotalIndices()||mesh.getTotalVertices())<=240)
 const y=mesh.position.y
 pose(1.016)
 assert.equal(mesh.position.y,y)
 h.hurt();pose(1.032)
 assert.ok(mesh.rotation.x<0)
 pose(1.048,4,false)
 assert.equal(visible().length,closeCount)
 assert.ok(!mesh.isEnabled())
 const moving=h.figure.metadata.palette.slice()
 for(let i=1;i<=16;i++)pose(1.048+.016*i,5.7,false)
 assert.notDeepEqual(moving,h.figure.metadata.palette)
 assert.ok(h.figure.metadata.palette.every(Number.isFinite))
 const train=h.joints.find(n=>n.name==='Подол'),angle=train.rotation.x
 assert.ok(Number.isFinite(angle))
 h.pose(0,-16,0,0,0,15,12,false)
 assert.ok(Math.abs(train.rotation.x)<.1)
 h.dispose()
})

test('Все NPC могут приветствовать игрока с собственным оружием и перейти к дальней позе',t=>{
 const {scene,mat}=world(t)
 for(const [role,npc] of npcs.entries()){
   const h=hero(scene,mat,npc.color,npc.wp,7,false,role)
   const frame=(dt,distant=false)=>h.pose(npc.x,npc.z,0,0,0,1.2,dt,distant)
   frame(0)
   const initial=h.figure.metadata.palette.slice()
   h.greet(role)
   frame(.43)
   assert.notDeepEqual(h.figure.metadata.palette,initial,npc.name)
   assert.ok(h.figure.metadata.palette.every(Number.isFinite),npc.name)
   frame(.016,true)
   frame(.016)
   assert.deepEqual(h.figure.metadata.palette,initial,npc.name)
   h.dispose()
 }
 assert.equal(scene.meshes.length,0)
})

test('Попадание следует за первым снарядом или моментом контакта, в том числе у возвратного оружия',()=>{
 for(const id of weapons){
   const {contact,impact,bolt,release,flight}=weaponProfile(id)
   assert.ok(impact>0&&impact<.7,items[id].kind)
   if(bolt)assert.equal(impact,contact-.024+.29)
   if(!flight)assert.equal(impact,contact)
   if(['disc','boomerang'].includes(items[id].kind))assert.equal(impact,flight/2)
   if(flight)assert.ok(impact<=release+flight)
 }
 const at=kind=>weaponProfile(items.findIndex(i=>i.kind===kind)).impact
 assert.equal(at('pistol'),.28)
 assert.equal(at('boomerang'),.32)
 assert.ok(at('bow')>at('sword'))
})

test('В вертикальном кадре оружие NPC не загораживает героя. Союзники и враги в PvP остаются видимы',t=>{
 const {scene,mat}=world(t)
 const eldan=hero(scene,mat,1,0,8,false,0)
 const player=hero(scene,mat,1)
 const focus=new Vector3(-2.7,1.44,-10.26),eye=new Vector3(-1.12,2.25,-15.04)
 for(const h of [eldan,player]){
   h.pose(-2.65,-13.55,0,0,0,1,.05)
   h.frameNPC(eye,focus)
   assert.ok(h.root.isEnabled())
 }
 assert.ok(player.held.isEnabled())
 assert.ok(!eldan.held.isEnabled())
 eye.x=focus.x
 eldan.frameNPC(eye,focus);player.frameNPC(eye,focus)
 assert.ok(!eldan.root.isEnabled())
 assert.ok(player.root.isEnabled()&&player.held.isEnabled())
 eye.z=-5
 eldan.frameNPC(eye,focus)
 assert.ok(eldan.root.isEnabled()&&eldan.held.isEnabled())
})

test('След оружия отражает сторону удара, ранг и уровень, не зависит от шага кадра',t=>{
 const {scene,mat,src,dst}=world(t),fx=effects(scene,mat)
 function sample(id,rank,side,frames=1){
   fx.clear()
   fx.swing(src,dst,id,false,rank,false,false,false,side)
   const dt=weaponProfile(id).contact/frames
   for(let j=0;j<frames;j++)fx.update(dt,0,null,[])
   const trace=scene.meshes.find(m=>m.metadata?.weaponTrace&&m.isEnabled())
   assert.ok(trace&&!trace.isPickable)
   const positions=trace.getVerticesData('position').slice()
   assert.ok(positions.every(Number.isFinite))
   return positions
 }
 const left=sample(0,8,-1),right=sample(0,8,1)
 assert.notDeepEqual(left,right)
 for(let j=0;j<60*3;j+=3)assert.ok(Math.abs(left[j]+right[j])<1e-5)
 const replay=sample(0,8,1,13)
 assert.ok(replay.every((n,i)=>Math.abs(n-right[i])<1e-5))
 for(let i=0;i<=8;i++){
   const points=sample(0,i,1)
   const stars=points.subarray(60*3)
   assert.ok(stars.subarray(12*i).every(n=>n===0))
   for(let j=0;j<i;j++)assert.ok(stars[j*12+1]>0)
 }
 assert.notDeepEqual(sample(0,3,1),sample(5,3,1))
 assert.equal(scene.meshes.filter(m=>m.metadata?.weaponTrace).length,1)
 const families=new Set()
 for(const id of weapons){
   if(families.has(weaponProfile(id).family))continue
   families.add(weaponProfile(id).family)
   assert.notDeepEqual(sample(id,0,1),sample(id,8,1),items[id].name)
 }
})

test('Остановка пробы убирает активные, отложенные эффекты и предупреждения только своей сцены',t=>{
 const {scene,mat,src,dst}=world(t),fx=effects(scene,mat)
 const live=()=>scene.meshes.filter(m=>m.isEnabled())
 for(let i=0;i<20;i++)fx.swing(src,dst,0,true,8)
 fx.swing(src,dst,1,true,8)
 fx.update(.17,1,dst,[{kind:3,radius:5,inner:2,wind:1500,ax:0,az:0}],[{x:0,z:0,end:1600}],1000)
 assert.equal(live().filter(m=>m.metadata?.weaponTrace).length,4)
 assert.ok(live().some(m=>m.name==='Отсчёт удара'))
 fx.clear()
 assert.equal(live().length,0)
 fx.update(.09,1,null,[])
 assert.equal(live().length,0)
 const other=effects(scene,mat)
 other.swing(src,dst,0,false)
 other.update(.22,1,null,[])
 fx.clear()
 assert.ok(live().length)
 other.clear()
 assert.equal(live().length,0)
})

test('Упрощение экономит буферы, уменьшенное движение оставляет отметку без вращения',t=>{
 const {scene,mat,src,dst}=world(t),fx=effects(scene,mat)
 const live=()=>scene.meshes.filter(m=>m.isEnabled())
 fx.swing(src,dst,0,true,8,true,true)
 fx.update(.23,0,null,[])
 assert.ok(live().length)
 fx.clear()
 fx.swing(src,dst,1,true,8,true,false,true)
 fx.update(weaponProfile(1).impact-.04,0,null,[])
 assert.equal(live().length,0)
 fx.update(.04,0,null,[])
 assert.equal(live().length,1)
 const frame=live()[0].computeWorldMatrix(true).m.slice()
 fx.update(.05,0,null,[])
 assert.deepEqual(live()[0].computeWorldMatrix(true).m,frame)
 fx.update(.12,0,null,[])
 assert.equal(live().length,0)
 assert.ok(scene.meshes.every(m=>!m.metadata?.weaponTrace))
})

test('Отдача различает семейства и +0…+8, направление чередуется, корень остаётся на месте',t=>{
 const {scene,mat}=world(t),seen=new Set()
 for(const id of weapons){
   const profile=weaponProfile(id)
   if(seen.has(profile.family))continue
   seen.add(profile.family)
   const h=hero(scene,mat,0,id),age=profile.contact+.061
   const response=new Set()
   for(let rank=0;rank<=8;rank++){
     assert.equal(h.swing(false,rank),rank%2?-1:1)
     h.pose(3,-15,0,0,0,1,age)
     assert.equal(h.root.position.z,-15)
     response.add(h.figure.parent.position.z)
   }
   assert.equal(response.size,9,items[id].name)
   h.swing(true,8,true,true)
   h.pose(3,-15,0,0,0,1,age)
   assert.equal(h.figure.parent.position.z,0)
   h.dispose()
 }
})

test('Смена шаблона освобождает старую модель и сохраняет следующий живой клон',t=>{
 const {scene,mat}=world(t),templates=new Map()
 let active=hero(scene,mat,0,0)
 lib.rememberMesh(templates,'figure',active.figure)
 const shared=active.figure.geometry
 for(let i=0;i<36;i++){
   const next=hero(scene,mat,0,weapons[i],7,false,-1,0,0,false,i%9)
   assert.equal(next.figure.geometry,shared)
   lib.rememberMesh(templates,'figure',next.figure)
   const prev=active
   active=next
   prev.dispose()
   assert.equal(templates.size,1)
   assert.equal(templates.get('figure'),active.figure)
   assert.equal(active.figure.isDisposed(),false)
 }
 active.dispose()
 assert.equal(templates.size,0)
 assert.equal(scene.meshes.length,0)
})

test('Пешеходы Аурелии шагают вблизи и останавливаются вместе с движением',t=>{
 const {scene,mat}=world(t)
 const walker=hero(scene,mat,1,0,7,false,63)
 const stride=[]
 for(let i=1;i<=240;i++){
   const moving=i<=120
   walker.pose(0,-16+Math.min(i,120)*1.27/60,0,0,moving?1.27:0,i/60,1/60)
   if(moving)stride.push(walker.stride[2])
 }
 assert.ok(Math.min(...stride)<-.03&&Math.max(...stride)>.03)
 assert.ok(Math.abs(walker.stride[2])<.001)
 walker.dispose()
})

// Check boot clearance in the posed skeleton, rather than evaluating a
// second copy of the contact algorithm in the test.
function sole(h,side){
 const world=h.joints.find(j=>j.name==='Поножа'+side).computeWorldMatrix(true)
 const y=z=>Vector3.TransformCoordinates(new Vector3(0,-.506,z),world).y
 return Math.min(y(-.12),y(.217))-h.root.position.y
}

test('Касания стоп чередуются и совпадают по времени при 15, 30, 60 и 120 кадрах в секунду',t=>{
 const {scene,mat}=world(t)
 for(const speed of [4.15,7.25]){
   let reference
   for(const fps of [120,60,30,15]){
     const h=hero(scene,mat,0,3),steps=[],dt=1/fps
     h.pose(0,-16,0,0,0,0,0)
     for(let frame=1;frame<=fps*3;frame++){
       const time=frame*dt
       h.loadout(8,false)
       h.pose(0,-16+time*speed,0,0,speed,time,dt)
       if(!h.contact)continue
       assert.ok(h.contact===1||h.contact===-1)
       assert.notEqual(h.contact,steps.at(-1)?.side)
       assert.ok(Math.abs(sole(h,h.contact))<.055,'При касании ботинок должен быть у земли')
       steps.push({time,side:h.contact})
     }
     assert.ok(steps.length>=10&&steps.length<=15)
     if(!reference)reference=steps
     assert.equal(steps.length,reference.length)
     steps.forEach((s,i)=>{
       assert.equal(s.side,reference[i].side)
       assert.ok(Math.abs(s.time-reference[i].time)<=dt+1e-6)
     })
     h.dispose()
   }
 }
})

test('У прыжка одно приземление без шагов в воздухе и повторного сигнала при торможении',t=>{
 const {scene,mat}=world(t)
 for(const fps of [15,30,60,120]){
   const h=hero(scene,mat,1,0),dt=1/fps
   h.loadout(7,false)
   h.pose(0,-16,0,0,0,0,0)
   let landings=0
   for(let frame=1;frame<=fps*2;frame++){
     const time=frame*dt,height=Math.max(0,6.1*time-8.6*time*time)
     h.pose(0,-16+Math.min(time,.7)*4.15,0,height,height?4.15:0,time,dt)
     if(h.contact){
       assert.equal(h.contact,2)
       assert.ok(height<=.016&&Math.abs(time-6.1/8.6)<=dt)
       assert.ok(Math.abs(sole(h,1))<.055&&Math.abs(sole(h,-1))<.055)
       landings++
     }
   }
   assert.equal(landings,1)
   assert.ok(h.figure.parent.position.y>.93)
   assert.equal(h.contact,0)
   h.dispose()
 }
})

test('Пауза, загрузка в воздухе, телепорт, гибель и бег на месте не создают ложных звуков',t=>{
 const {scene,mat}=world(t)
 const h=hero(scene,mat,2)
 let t0=0
 function silent(jump=0,dt=.016,x=0,speed=0,far=false){
   h.pose(x,-16,0,jump,speed,t0+=dt,dt,far)
   assert.equal(h.contact,0)
 }
 silent(.8);silent(.34);silent()
 silent(.014);silent()
 silent(.58);silent(0,2.4)
 silent(.37);silent(0,.016,24)
 silent(.49);h.down(true);silent()
 h.down(false);silent(0,1)
 silent(.7);silent(.21,.016,0,0,true);silent()
 silent(.62);h.visible(false);h.visible(true);silent()
 for(let i=0;i<60;i++)silent(0,.016,0,4.15)
 for(let i=0;i<60;i++){h.loadout(i%9,!!(i%2));silent()}
 silent(0,0)
 h.dispose()
})

test('Вес при приземлении зависит от типа, уровня и закалки. Уменьшение движения сохраняет сигнал',t=>{
 const {scene,mat}=world(t)
 function drop(id,rank,reduced=false){
   const h=hero(scene,mat,0,id)
   h.loadout(rank,reduced)
   h.pose(0,-16,0,0,0,0,0)
   h.pose(0,-16,0,1.08,0,.1,.1)
   h.pose(0,-16,0,.22,0,.2,.1)
   h.pose(0,-16,0,0,0,.3,.1)
   assert.equal(h.contact,2)
   const root=h.root.position.asArray()
   h.pose(0,-16,0,0,0,.393,.093)
   assert.equal(h.contact,0)
   assert.deepEqual(h.root.position.asArray(),root)
   const y=h.figure.parent.position.y
   assert.ok(h.figure.metadata.palette.every(Number.isFinite))
   h.dispose()
   return y
 }
 assert.ok(drop(5,0)<drop(0,0))
 assert.ok(drop(3,0)<drop(0,0))
 assert.ok(drop(3,8,true)>drop(3,8))
 let prev=drop(0,0)
 for(let i=1;i<=8;i++){
   const current=drop(0,i)
   assert.ok(current<prev)
   prev=current
 }
})

test('После отпускания движения корпус и руки гасят инерцию, атака в этот момент завершается',t=>{
 const {scene,mat}=world(t),h=hero(scene,mat,2)
 h.loadout(5,false)
 for(let i=0;i<61;i++)h.pose(0,-16+i*.1,0,0,6,i/60,1/60)
 const root=h.root.position.asArray(),pose=h.figure.metadata.palette.slice()
 for(let i=1;i<=6;i++){
   h.pose(0,-10,0,0,0,1+i/60,1/60)
   assert.equal(h.contact,0)
   assert.deepEqual(h.root.position.asArray(),root)
 }
 assert.ok(h.figure.parent.position.z>.04)
 assert.notDeepEqual(h.figure.metadata.palette,pose)
 h.swing(true,5)
 h.pose(0,-10,0,0,0,1.2,.1)
 assert.ok(h.figure.metadata.palette.every(Number.isFinite))
 h.pose(0,-10,0,0,0,2.2,1)
 assert.equal(h.figure.parent.position.z,0)
 assert.ok(h.figure.parent.position.y>.93)
 assert.equal(h.contact,0)
 h.dispose()
})

test('Экономные модели сохраняют суставы, позы и материал, отдельно переиспользуют геометрию',t=>{
 const {scene,mat}=world(t)
 for(let look=0;look<10;look++){
   const build=compact=>hero(scene,mat,0,0,look?206:7,look===7?2:false,-1,look,0,false,0,false,compact)
   const full=build(false),lite=build(true),copy=build(true)
   assert.notEqual(full.figure.geometry,lite.figure.geometry)
   assert.equal(copy.figure.geometry,lite.figure.geometry)
   assert.ok(lite.figure.getTotalVertices()<.81*full.figure.getTotalVertices(),String(look))
   assert.equal(lite.figure.material,full.figure.material)
   assert.equal(lite.joints.length,full.joints.length)
   for(const h of [full,lite]){
     h.loadout(6,false);h.swing(true,6,true)
     h.pose(0,-16,1,0,0,3,.18)
   }
   assert.deepEqual(lite.figure.metadata.palette,full.figure.metadata.palette)
   full.dispose();copy.dispose();lite.dispose()
 }
})

test('Семь стоек плавно переносят вес, ноги возвращаются в исходную позу при всех рангах',()=>{
 const steps=new Map()
 for(const id of weapons){
   const profile=weaponProfile(id)
   let last=0
   for(let rank=0;rank<=8;rank++){
     const step=age=>lib.attackStep(profile,age,rank,force(profile,rank,false,false))
     const distance=step(profile.contact)
     assert.equal(step(0),0)
     assert.equal(step(profile.duration),0)
     assert.equal(distance,step(profile.contact*.93))
     assert.ok(distance>last&&distance<.36)
     assert.ok(step(profile.contact*.4)<distance)
     assert.ok(step(profile.duration-.005)<.005)
     last=distance
   }
   if(!steps.has(profile.family))steps.set(profile.family,last)
 }
 assert.equal(new Set(steps.values()).size,7)
 assert.ok(steps.get('thrust')>steps.get('heavy'))
})
test('Удар и выстрел реагируют в порядке попадания, смерть отменяет отложенную реакцию',t=>{
 const {scene,mat}=world(t)
 const h=hero(scene,mat,0)
 const tick=dt=>{h.pose(0,-16,0,0,0,2,dt);return h.impacted}
 h.hurt(.32);h.hurt(.13)
 assert.equal(tick(.12),false)
 assert.equal(tick(.01),true)
 assert.equal(tick(.18),false)
 assert.equal(tick(.01),true)
 assert.equal(tick(.01),false)
 h.hurt(.13);h.down(true);h.down(false)
 assert.equal(tick(.14),false)
 h.hurt(.11);h.visible(false);h.visible(true)
 assert.equal(tick(.12),false)
 for(const at of [.4,.5,.3,.2,.1])h.hurt(at)
 for(let i=0;i<4;i++)assert.equal(tick(.1),true)
 assert.equal(tick(.1),false)
 h.dispose()
})
test('Восемь видов стрелкового оружия направлены на цель при выпуске, в том числе на бегу',t=>{
 const {scene,mat}=world(t),kinds=new Set()
 for(const id of weapons){
   const {family,release,impact,flight}=weaponProfile(id)
   if(family!=='release')continue
   const kind=items[id].kind
   kinds.add(kind)
   const h=hero(scene,mat,0,id)
   const axis=kind==='longbow'?Vector3.Right():kind==='cannon'||kind==='harpoon'?Vector3.Up():Vector3.Forward()
   assert.ok(release>0&&flight>0)
   assert.ok(Math.abs(release+flight-impact)<1e-8)
   for(const running of [false,true]){
     const yaw=running?1.32:-.9
     h.swing(running,8,true)
     h.pose(0,-16,yaw,0,running?5:0,2,release)
     const dir=Vector3.TransformNormal(axis,h.held.computeWorldMatrix(true)).normalize()
     if(!running){
       const end=kind==='cannon'?[0,.94,0]:kind==='pistol'?[0,.12,.8]:kind==='crossbow'?[0,0,.62]:[0,0,0]
       const v=Vector3.TransformCoordinates(new Vector3(...end),h.held.computeWorldMatrix(true)).subtract(h.root.position)
       const [reach,height]=weaponProfile(id).tip
       assert.ok(Math.abs(v.y-height)<.045,kind)
       assert.ok(Math.abs(v.x*Math.sin(yaw)+v.z*Math.cos(yaw)-reach)<.05,kind)
     }
     assert.ok(Vector3.Dot(dir,new Vector3(Math.sin(yaw),0,Math.cos(yaw)))>.999,kind+' '+dir)
   }
   h.dispose()
 }
 assert.equal(kinds.size,8)
})
