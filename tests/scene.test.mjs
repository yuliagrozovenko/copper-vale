import test from 'node:test'
import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {devices,stops} from '../shared/tide.mjs'
import {lenses,dials,dawnStart,dawnLandings} from '../shared/dawn.mjs'
import {writeFile,mkdir} from 'node:fs/promises'
test('В долине можно пройти от моста до пяти кристаллов, увидеть второго героя и анимировать прыжок',async()=>{
 await mkdir('.dev',{recursive:true})
 await build({stdin:{contents:`
   import {NullEngine} from '@babylonjs/core/Engines/nullEngine'
   import {Scene} from '@babylonjs/core/scene'
   import {FreeCamera} from '@babylonjs/core/Cameras/freeCamera'
   import {Vector3} from '@babylonjs/core/Maths/math.vector'
   import {world} from './src/world'
   import {bake,Geo} from './src/geo'
   import {creature,effects} from './src/actors'
   import {simulate,createRealm} from './battle.mjs'
   import {camps,npcs} from './shared/rules.mjs'
   import {hero} from './src/hero'
   import {placeCrystals} from './src/relics'
   export {ground,walkable,crystals,blocksCamera} from './src/land'
   const engine=new NullEngine(),s=new Scene(engine)
   new FreeCamera('view',new Vector3(0,4,-21),s)
   const sample=new Geo()
   sample.tri([-2,0,-2],[0,2,2],[2,1,-2],0xffcc00)
   function texels(version){
     const old=engine.createRawTexture
     Object.defineProperty(engine,'version',{value:version,configurable:true})
     let bytes
     engine.createRawTexture=function(data,...args){bytes=data;return old.call(this,data,...args)}
     bake(sample,s,32,8,0,0).dispose()
     engine.createRawTexture=old
     delete engine.version
     return bytes
   }
   const rgba=texels(1),rg=texels(2)
   if(rg.length!==2048||rgba.length!==4096||!rg.some(x=>x))throw Error('Depth size')
   if(rg.some((v,i)=>v!==rgba[(i>>1)*4+(i&1)]))throw Error('Depth precision')
   const {mat,update}=world(s)
   // NullEngine allocates the raw shadow texture but never uploads pixels.
   for(const t of mat.getActiveTextures())if(t._texture)t._texture.isReady=true
   import {Effect} from '@babylonjs/core/Materials/effect'
   // Verify that the effect gets the correct palette on *each* draw, even
   // when Babylon keeps the previous material bound for a second hero.
   const palettes=new Set(),set=Effect.prototype.setMatrices
   Effect.prototype.setMatrices=function(name,data){
     if(name==='jointPose'){
       if(data.length!==224||!data.every(Number.isFinite))throw Error('Invalid pose')
       palettes.add(data)
     }
     return set.call(this,name,data)
   }
   let drawn=0
   engine.drawElementsType=engine.drawArraysType=(mode,start,n)=>{drawn+=n}
   const first=hero(s,mat,0),second=hero(s,mat,1)
   const gems=placeCrystals(s,mat)
   const {mobs}=createRealm(),fx=effects(s,mat)
   if(s.getMeshByName('Раскол солнца')||s.getMeshByName('Кандалы'))throw Error('Eager ability meshes')
   const foes=mobs.map(m=>creature(s,mat,m))
   const parts=i=>foes[i].root.getChildMeshes()
   // A resting hound holds its distant pose, then reacts to a wind-up
   // immediately. A selected creature also keeps the full animation rate.
   const hound=foes[278],resting=mobs[278]
   const pose=(t,m=resting,distant=true)=>{
     hound.update(m,t,.016,1000,true,distant)
     return hound.root.position.y
   }
   const firstPose=pose(1)
   if(pose(1.02)!==firstPose)throw Error('Distant pose not reused')
   if(pose(1.04,{...resting,wind:1400})===firstPose||hound.root.rotation.x===0)throw Error('Missed wind-up')
   if(pose(1.06)===pose(1.08,resting,false))throw Error('Stale selected pose')
   const twins=parts(68),copy=parts(69)
   if(twins.length!==3||twins.some((m,i)=>m===copy[i]||m.geometry!==copy[i].geometry))throw Error('Missing shared species')
   const circles=s.meshes.filter(m=>m.name==='Зона удара')
   if(circles.length!==9||circles.some(m=>m.geometry!==circles[0].geometry))throw Error('Unshared danger circles')
   mobs[8].fury=true;mobs[8].wind=5600;mobs[8].radius=5.1
   const packet={x:0,z:-16,c:1,n:1,a:0,v:0,j:0,cmd:{type:'moon',arg:0,nonce:'abcd1234'}}
   const {moon}=simulate(createRealm(),'hero',packet,null,50000)
   const guardians=moon.actors.map(m=>creature(s,mat,m))
   const boss=moon.actors[0]
   boss.wind=51600;boss.inner=3.8;boss.radius=11.55;boss.ax=boss.x;boss.az=boss.z
   for(let i=0;i<3;i++){
     if(i===1){boss.shield=true;moon.actors[1].hp=74;moon.actors[2].hp=74}
     update(i*.22,62,-19)
     guardians.forEach((g,j)=>g.update(moon.actors[j],i*.3,.1,50000+i*200,true))
     fx.update(.1,i*.22,guardians[0].loc,moon.actors)
     s.render()
   }
   if(!s.getMeshByName('Укрытие').isEnabled()||!s.getMeshByName('Маховые перья').isEnabled())throw Error('Missing arena effects')
   if(!drawn)throw Error('Missing drawArrays submissions')
   update(1.37,42,-5,true,{active:true,step:0,mask:1,count:1})
   if(s.getMeshByName('Светило 0').isEnabled()||!s.getMeshByName('Светило 1').isEnabled())throw Error('Missing personal lenses')
   update(1.57,42,30)
   if(!s.getMeshByName('Орбита 1').isEnabled())throw Error('Missing orrery')
   const plumed=hero(s,mat,3,5,9,true)
   plumed.pose(42,12,0,0,3,1,.1)
   if(plumed.joints.filter(m=>m.name.startsWith('Крыло рассвета')).length!==2)throw Error('Missing wings')
   plumed.dispose()
   const outsidePool=()=>s.meshes.filter(m=>!m.metadata?.fxInstance).length
   const count=outsidePool()
   const clone=hero(s,mat,0)
   const visible=()=>clone.root.getChildMeshes().filter(m=>m.isEnabled())
   const vertices=()=>visible().reduce((n,m)=>n+m.getTotalVertices(),0)
   const full=vertices()
   const submitted=visible().reduce((sum,m)=>sum+(m.getTotalIndices()||m.getTotalVertices()),0)
   if(submitted<28000||submitted>60000||full>=submitted)throw Error('Missing triangles or no vertex reuse')
   for(const mesh of s.meshes){
     if(!mesh.geometry||mesh.isUnIndexed)continue
     const indices=mesh.getIndices()
     if(!indices.length||indices.length%3||indices.some(i=>i>=mesh.getTotalVertices()))throw Error('Invalid indices '+mesh.name)
   }
   const crown=clone.figure
   const positions=crown.getVertexBuffer('position')
   if(!positions.normalized||positions.byteStride!==6)throw Error('Unpacked hero')
   const meters=m=>{
     const data=m.getVerticesData('position')
     if(m.getVertexBuffer('position').normalized){
       for(let i=0;i<data.length;i++)data[i]*=32767/256
     }
     return data
   }
   const testTile=sample.tiles('sample',s,mat)[0]
   const {minimum,maximum}=testTile.getBoundingInfo().boundingBox
   if(!testTile.getVertexBuffer('position').normalized||maximum.y!==2||minimum.x!==-2||Math.abs(meters(testTile)[4]-2)>.0001)throw Error('Clipping bounds in wrong units')
   // Cross product of the sample edges is (-4,16,-6). A negative Z
   // component needs the folded half of the two-byte normal encoding.
   const oct=testTile.getVerticesData('normal')
   if(oct.length!==6||Math.abs(oct[0]+10/26)>.005||Math.abs(oct[1]-22/26)>.005)throw Error('Incorrect folded normal')
   testTile.dispose()
   for(const key of ['normal','color']){
     const channel=crown.getVertexBuffer(key)
     if(!channel.normalized||channel.byteStride!==(key==='normal'?2:4))throw Error('Unpacked hero channel '+key)
   }
   if(crown.geometry!==first.figure.geometry||first.figure.metadata.palette===crown.metadata.palette)throw Error('Unshared head geometry')
   if(visible().some(m=>!m.subMeshes[0]?.verticesCount||!m.isUnIndexed&&!m.subMeshes[0].indexCount))throw Error('Invalid cloned geometry')
   clone.pose(0,0,0,0,0,1,.1,true)
   if(visible().length!==1||vertices()>=full/10)throw Error('Invalid distant silhouette')
   clone.down(true)
   clone.pose(0,0,0,0,0,2,1,true)
   if(vertices()!==full||crown.parent.rotation.x<1.4)throw Error('Missing fall pose')
   clone.down(false);clone.pose(0,0,0,0,0,3,1)
   if(crown.parent.rotation.x>.1)throw Error('Failed to stand up')
   clone.dispose()
   if(first.root.getChildMeshes().some(m=>m.isDisposed()||!m.geometry))throw Error('Lost original model')
   for(let i=0;i<208;i++){
    if((i>=7&&i<=11)||i===19||i===24||i===30||i===36||i===42||i===48||i===54||i===60||i===66||i===74||i===80||i===86||i===92||i===98||i===104||i===110||i===116||i===122||i===128||i===134||i===140||i===146||i===152||i===158||i===164||i===170||i===176||i===182||i===188||i===194||i===200||i===206)continue
    const model=hero(s,mat,3,i,i>=202?206:i>=196?200:i>=190?194:i>=184?188:i>=178?182:i>=172?176:i>=166?170:i>=160?164:i>=154?158:i>=148?152:i>=142?146:i>=136?140:i>=130?134:i>=124?128:i>=118?122:i>=112?116:i>=106?110:i>=100?104:i>=94?98:i>=88?92:i>=82?86:i>=76?80:i>=70?74:i>=62?66:i>=56?60:i>=50?54:i>=44?48:i>=38?42:i>=32?36:i>=26?30:9,i===55?2:false,-1,i%10,i>=38?1+i%2:0,i>=56,i>=202?29:i>=196?28:i>=190?27:i>=184?26:i>=178?25:i>=172?24:i>=166?23:i>=160?22:i>=154?21:i>=148?20:i>=142?19:i>=136?18:i>=130?17:i>=124?16:i>=118?15:i>=112?14:i>=106?13:i>=100?12:i>=88?11:i>=82?10:i>=76?9:0)
    model.swing(true)
    model.pose(0,-16,0,0,0,1,.14)
    if(i===202||i===203)fx.magic(foes[337].loc,i-138)
    if(i===196||i===197)fx.magic(foes[327].loc,i-134)
    if(i===190||i===191)fx.magic(foes[317].loc,i-130)
    if(i===184||i===185)fx.magic(foes[307].loc,i-126)
    if(i===178||i===179)fx.magic(foes[297].loc,i-122)
    if(i===172||i===173)fx.magic(foes[287].loc,i-118)
    if(i===166||i===167)fx.magic(foes[277].loc,i-114)
    if(i===160||i===161)fx.magic(foes[267].loc,i-110)
    if(i===154||i===155)fx.magic(foes[257].loc,i-106)
    if(i===148||i===149)fx.magic(foes[247].loc,i-102)
    if(i===142||i===143)fx.magic(foes[237].loc,i-98)
    if(i===136||i===137)fx.magic(foes[227].loc,i-94)
    if(i===130||i===131)fx.magic(foes[217].loc,i-90)
    if(i===124||i===125)fx.magic(foes[207].loc,i-86)
    if(i===118||i===119)fx.magic(foes[197].loc,i-82)
    if(i===112||i===113)fx.magic(foes[187].loc,i-78)
    if(i===106||i===107)fx.magic(foes[177].loc,i-74)
    if(i===100||i===101)fx.magic(foes[167].loc,i-70)
    if(i===94||i===95)fx.magic(foes[157].loc,i-66)
    if(i===88||i===89)fx.magic(foes[147].loc,i-62)
    if(i===82||i===83)fx.magic(foes[137].loc,i-58)
    if(i===76||i===77){
      if(!!model.offhand!==(i===76))throw Error('Incorrect armament')
      fx.magic(foes[127].loc,i-54)
    }
    if(i===70||i===71)fx.magic(foes[117].loc,i-50)
    if(i===62||i===63)fx.magic(foes[107].loc,i-44)
    if(i===56||i===57)fx.magic(foes[97].loc,i-40)
    if(i===50||i===51)fx.magic(foes[87].loc,i-36)
    if(i===44||i===45)fx.magic(foes[77].loc,i-32)
    if(i===38||i===39)fx.magic(foes[67].loc,i-28)
    if(i===32||i===33)fx.magic(foes[48].loc,i-24)
    if(i===26||i===27)fx.magic(foes[43].loc,i-20)
    if(i===20||i===21)fx.magic(foes[30].loc,i-16)
    fx.swing(model.root.position,foes[0].loc,i,true)
    fx.update(.13,1,foes[0].loc,mobs)
    foes.forEach((f,j)=>f.update(mobs[j],1+i,.1,5000,true))
    s.render()
    model.dispose()
   }
   if(outsidePool()!==count)throw Error('Equipment leaked meshes')
   for(let path=0;path<66;path++)fx.magic(foes[147].loc,path)
   if(!s.getMeshByName('Раскол солнца')||!s.getMeshByName('Блуждающий огонь'))throw Error('Missing ability mesh')
   for(let i=0;i<15;i++)fx.magic(foes[127].loc,22)
   const echoes=s.meshes.filter(m=>m.name==='Эхо клинков')
   if(echoes.length!==5||echoes.some(m=>m.geometry!==echoes[0].geometry))throw Error('Unbounded effect clones')
   fx.update(.1,2,null,[],[{x:-48,z:-99,end:5000}],4000)
   const light=s.getMeshByName('Звёздный свет')
   if(!light.isEnabled()||light.scaling.x!==5)throw Error('Missing healing zone')
   fx.update(.1,3,null,[],[],5010)
   if(light.isEnabled())throw Error('Expired healing zone')
   update(3,-39,26,false,undefined,{active:1,count:2,used:false})
   s.render()
   if(!s.getMeshByName('Сигнальный огонь').isEnabled())throw Error('Missing beacon')
   const coastMeshes=s.meshes.length
   update(4,-62,19,true,undefined,{active:3,count:2,used:false})
   s.render()
   if(!s.getMeshByName('Клапан топки').isEnabled())throw Error('Missing valve')
   update(5,-40,26,false,undefined,{active:1,count:2,used:true})
   if(s.getMeshByName('Сигнальный огонь').isEnabled()||s.meshes.length!==coastMeshes)throw Error('Coast geometry lifecycle')
   update(6,58,33,false,undefined,{active:7,count:2,used:false,beacon:0})
   s.render()
   const guide=s.getMeshByName('Звёздный обелиск'),east=s.meshes.length
   if(!guide.isEnabled()||guide.position.x!==57)throw Error('Missing star')
   update(7,64,23,true,undefined,{active:7,count:2,used:false,beacon:1})
   if(guide.position.x!==63)throw Error('Wrong star')
   update(8,84,26,true)
   if(guide.isEnabled()||!s.getMeshByName('Астролябия').isEnabled())throw Error('Missing dragon arena')
   update(9,0,-16)
   if(s.getMeshByName('Астролябия').isEnabled()||s.meshes.length!==east)throw Error('Eastern scene lifecycle')
   for(let i=0;i<6;i++)fx.magic(foes[48].loc,6)
   const bursts=s.meshes.filter(m=>m.name==='Раскол')
   if(bursts.length!==5||bursts.some(m=>m.geometry!==bursts[0].geometry))throw Error('Unshared spell buffers')
   update(10,-18,-61,false,undefined,{active:15,count:2,used:false,beacon:0})
   for(const t of mat.getActiveTextures())if(t._texture)t._texture.isReady=true
   const mirror=s.getMeshByName('Луч'),south=s.meshes.length
   if(!mirror.isEnabled()||mirror.position.x!==-18)throw Error('Missing western mirror')
   update(11,18,-61,true,undefined,{active:15,count:2,used:false,beacon:1})
   if(mirror.position.x!==18)throw Error('Wrong mirror')
   update(12,0,-16)
   if(mirror.isEnabled()||s.meshes.length!==south||s.meshes.some(m=>m.name.startsWith('Шафран')&&m.isEnabled()))throw Error('Oasis lifecycle')
   update(13,24,67,false,undefined,{active:21,count:2,used:false,beacon:0})
   const lotus=s.getMeshByName('Зимний лотос'),north=s.meshes.length
   if(!lotus.isEnabled()||lotus.position.x!==24)throw Error('Missing ice bell')
   update(14,60,72,true,undefined,{active:21,count:2,used:false,beacon:1})
   if(lotus.position.x!==60)throw Error('Wrong bell')
   const tile=s.meshes.find(m=>m.getVertexBuffer('normal')?.byteStride===2)
   if(!tile||!tile.getVertexBuffer('normal').normalized||!tile.getVertexBuffer('color').normalized)throw Error('Unpacked terrain')
   update(15,0,-16)
   if(lotus.isEnabled()||s.meshes.length!==north)throw Error('Winter scene lifecycle')
   update(16,-59,69,false,undefined,{active:27,count:2,used:false,beacon:0})
   for(const t of mat.getActiveTextures())if(t._texture)t._texture.isReady=true
   for(const tile of s.meshes.filter(m=>m.name.startsWith('Долина'))){
     const verts=meters(tile)
     const positions=tile.isUnIndexed?verts:Array.from(tile.getIndices()).flatMap(i=>[verts[3*i],verts[3*i+1],verts[3*i+2]])
     for(let i=0;i<positions.length;i+=9){
       const x=[positions[i],positions[i+3],positions[i+6]]
       const y=[positions[i+1],positions[i+4],positions[i+7]]
       const z=[positions[i+2],positions[i+5],positions[i+8]]
       if(Math.min(...z)<=82&&Math.max(...z)>=50&&Math.min(...x)<=-19&&Math.max(...x)>=-63&&Math.max(...y)>4.65&&Math.min(...y)<10)throw Error('Cliff intersects grove '+tile.name)
     }
   }
   const grove=s.meshes.length,star=s.getMeshByName('Звезда рощи')
   if(!star.isEnabled()||star.position.x!==-59)throw Error('Missing first string')
   update(17,-23,72,true,undefined,{active:27,count:2,used:false,beacon:1})
   if(star.position.x!==-23)throw Error('Wrong second string')
   update(18,0,-16)
   if(star.isEnabled()||s.meshes.length!==grove)throw Error('Grove lifecycle')
   update(19,61,-65,false,undefined,{active:33,count:2,used:false,beacon:0})
   const mark=s.getMeshByName('Метка верфи'),ship=s.getMeshByName('Флагман'),storm=s.meshes.length
   if(!mark.isEnabled()||mark.position.x!==61||!ship.isEnabled())throw Error('Missing ship or wheel')
   for(const t of mat.getActiveTextures())if(t._texture)t._texture.isReady=true
   update(20,64,-39,true,undefined,{active:33,count:2,used:false,beacon:1})
   if(mark.position.x!==64||s.getMeshByName('Каравелла').isEnabled())throw Error('Second wheel or economy mode')
   update(21,0,-16)
   if(mark.isEnabled()||ship.isEnabled()||s.meshes.length!==storm)throw Error('Shipyard lifecycle')
   update(22,-61,-62,false,undefined,{active:39,count:2,used:false,beacon:0})
   const note=s.getMeshByName('Нота'),cave=s.meshes.length
   if(!note.isEnabled()||note.position.x!==-61||mark.isEnabled())throw Error('Missing shell')
   update(23,-54,-39,true,undefined,{active:39,count:2,used:false,beacon:1})
   if(note.position.x!==-54)throw Error('Missing moon')
   update(24,-62,-53,false,undefined,{active:39,count:2,used:false,beacon:2})
   if(note.position.x!==-62)throw Error('Missing star')
   update(25,0,-16)
   if(note.isEnabled()||s.meshes.length!==cave)throw Error('Abyss lifecycle')
   update(26,95,72,false,undefined,{active:45,count:2,used:false,beacon:0})
   const hand=s.getMeshByName('Стрелка'),pin=s.getMeshByName('Ключ времени'),town=s.meshes.length
   if(!pin.isEnabled()||pin.position.x!==95||!hand.isEnabled())throw Error('Missing clock')
   const angle=hand.rotation.x
   update(27,104,56,true,undefined,{active:45,count:2,used:false,beacon:1})
   if(pin.position.x!==104||angle===hand.rotation.x)throw Error('Tower animation')
   update(28,106,70,false,undefined,{active:45,count:2,used:false,beacon:2})
   if(pin.position.x!==106)throw Error('Missing hour key')
   update(29,0,-16)
   if(hand.isEnabled()||pin.isEnabled()||s.meshes.length!==town)throw Error('Clock lifecycle')
   if(s.getMeshByName('Знамя спасения'))throw Error('City loaded at spawn')
   update(30,-96,73,false,undefined,{active:51,count:2,used:false,beacon:0})
   const seal=s.getMeshByName('Печать Вальгарда'),flag=s.getMeshByName('Знамя спасения'),city=s.meshes.length
   if(!seal.isEnabled()||seal.position.x!==-96||flag.isEnabled())throw Error('First oath')
   update(31,-102,51,true,undefined,{active:51,count:2,used:false,beacon:1})
   if(seal.position.z!==51)throw Error('Second oath')
   update(32,-118,64,true,undefined,undefined,{x:-118,z:68.85})
   if(seal.isEnabled()||!flag.isEnabled()||flag.position.z!==68.85)throw Error('Missing standard')
   update(33,0,-16)
   if(flag.isEnabled()||s.getMeshByName('Листопад').isEnabled()||s.meshes.length!==city)throw Error('City lifecycle')
   if(s.getMeshByName('Камертон'))throw Error('Cavern loaded at spawn')
   update(34,-53,-103,false,undefined,{active:57,count:2,used:false,beacon:0})
   const tuning=s.getMeshByName('Камертон'),dust=s.getMeshByName('Светляки'),cavern=s.meshes.length
   if(!tuning.isEnabled()||tuning.position.x!==-55||!dust.isEnabled())throw Error('Missing first crystal')
   update(35,-32,-104,true,undefined,{active:57,count:2,used:false,beacon:2})
   if(tuning.position.x!==-29)throw Error('Missing last crystal')
   update(36,0,-16)
   if(tuning.isEnabled()||dust.isEnabled()||s.meshes.length!==cavern)throw Error('Cavern lifecycle')
   const cityTiles=()=>s.meshes.filter(m=>m.name.startsWith('Аурелия'))
   if(cityTiles().length)throw Error('Town loaded before arrival')
   update(37,94,-51,false)
   const tiles=cityTiles()
   if(!tiles.some(m=>m.isEnabled()))throw Error('Town did not load')
   update(38,0,-16)
   if(tiles.some(m=>m.isEnabled()))throw Error('Town not culled on departure')
   update(39,94,-51,true)
   if(tiles.length!==cityTiles().length||!tiles.some(m=>m.isEnabled()))throw Error('Town duplicated or missing')
   update(40,0,-16)
   if(s.getMeshByName('Кленопад'))throw Error('Early temple load')
   update(41,46,-82,false,undefined,{active:61,count:2,used:false,beacon:0})
   const fall=s.getMeshByName('Кленопад'),plume18=s.getMeshByName('Перо храма'),pagoda=s.meshes.length
   if(!fall.isEnabled()||!plume18.isEnabled()||plume18.position.x!==61)throw Error('First bell')
   update(42,30,-93,false,undefined,{active:61,count:2,used:false,beacon:1})
   if(plume18.position.x!==30)throw Error('Second bell')
   update(43,0,-16)
   if(plume18.isEnabled()||fall.isEnabled()||s.meshes.length!==pagoda)throw Error('Temple lifecycle')
   if(s.getMeshByName('Лепестки Селены'))throw Error('Early garden load')
   update(44,0,-85,false,undefined,{active:67,count:2,used:false,beacon:0})
   const petals=s.getMeshByName('Лепестки Селены'),starPin=s.getMeshByName('Звезда Охотника'),garden=s.meshes.length
   if(!petals.isEnabled()||!starPin.isEnabled()||starPin.position.x!==-12)throw Error('Sunset lily')
   update(45,0,-92,true,undefined,{active:67,count:2,used:false,beacon:1})
   if(starPin.position.x!==12)throw Error('Sunrise lily')
   update(46,0,-16)
   if(starPin.isEnabled()||petals.isEnabled()||s.meshes.length!==garden)throw Error('Garden lifecycle')
   if(s.getMeshByName('Буревестник'))throw Error('Early port load')
   update(47,-89,-51,false,undefined,{active:73,count:2,used:false,beacon:0})
   const flagship=s.getMeshByName('Буревестник'),lamp=s.getMeshByName('Сигнал порта'),port=s.meshes.length
   if(!flagship?.isEnabled()||!lamp?.isEnabled()||lamp.position.z!==-66)throw Error('Missing red buoy')
   update(48,-98,-56,true,undefined,{active:73,count:2,used:false,beacon:1})
   if(lamp.position.z!==-36)throw Error('Missing green buoy')
   update(49,0,-16)
   if(lamp.isEnabled()||flagship.isEnabled()||s.meshes.length!==port)throw Error('Port lifecycle')
   if(s.getMeshByName('Розы собора'))throw Error('Early cathedral load')
   update(50,105,-85,false,undefined,{active:79,count:2,used:false,beacon:0})
   const roses=s.getMeshByName('Розы собора'),bells=s.getMeshByName('Звонница'),squares=s.meshes.length
   if(!roses?.isEnabled()||!bells?.isEnabled()||bells.position.x!==93)throw Error('Golden mask')
   update(51,105,-91,true,undefined,{active:79,count:2,used:false,beacon:1})
   if(bells.position.x!==117)throw Error('Silver mask')
   update(52,0,-16)
   if(bells.isEnabled()||roses.isEnabled()||s.meshes.length!==squares)throw Error('Cathedral lifecycle')
   if(s.getMeshByName('Цветение высот'))throw Error('Early heights load')
   update(53,-105,-85,false,undefined,{active:85,count:2,used:false,beacon:0})
   const blossoms=s.getMeshByName('Цветение высот'),keyPin=s.getMeshByName('Ключ шлюза'),heights=s.meshes.length
   if(!blossoms?.isEnabled()||!keyPin?.isEnabled()||keyPin.position.x!==-93)throw Error('East vane')
   update(54,-105,-93,true,undefined,{active:85,count:2,used:false,beacon:1})
   if(keyPin.position.x!==-117)throw Error('West vane')
   update(55,0,-16)
   if(keyPin.isEnabled()||blossoms.isEnabled()||s.meshes.length!==heights)throw Error('Heights lifecycle')
   if(s.getMeshByName('Осенний ветер'))throw Error('Early forest load')
   update(56,105,91,false,undefined,{active:91,count:2,used:false,beacon:0})
   const autumn=s.getMeshByName('Осенний ветер'),pollen=s.getMeshByName('Пыльца дубравы'),forestCount=s.meshes.length
   if(!autumn?.isEnabled()||!pollen?.isEnabled()||pollen.position.x!==93)throw Error('West hive')
   update(57,105,98,true,undefined,{active:91,count:2,used:false,beacon:1})
   if(pollen.position.x!==117)throw Error('East hive')
   update(58,0,-16)
   if(pollen.isEnabled()||autumn.isEnabled()||s.meshes.length!==forestCount)throw Error('Forest lifecycle')
   if(s.getMeshByName('Знак воды'))throw Error('Lotus loaded too early')
   update(59,-105,91,false,undefined,{active:97,count:2,used:false,beacon:0})
   const sakura=s.getMeshByName('Дождь сакуры'),waterMark=s.getMeshByName('Знак воды'),lotusCount=s.meshes.length
   if(!sakura?.isEnabled()||!waterMark?.isEnabled()||waterMark.position.x!==-117)throw Error('West pier')
   update(60,-105,98,true,undefined,{active:97,count:2,used:false,beacon:1})
   if(waterMark.position.x!==-93)throw Error('East pier')
   update(61,0,-16)
   if(waterMark.isEnabled()||sakura.isEnabled()||s.meshes.length!==lotusCount)throw Error('Lotus lifecycle')
   update(62,-56,91,false,undefined,{active:103,count:2,used:false,beacon:0})
   const flames=s.getMeshByName('Летящие угли'),wheel=s.getMeshByName('Руна мехов'),kiln=s.meshes.length
   if(!flames.isEnabled()||!wheel.isEnabled()||wheel.position.x!==-44)throw Error('Missing forge markers')
   update(63,-44,100,false,undefined,{active:103,count:2,used:false,beacon:1})
   if(wheel.position.x!==-68)throw Error('Wrong bellows')
   update(64,0,-16)
   if(wheel.isEnabled()||flames.isEnabled()||s.meshes.length!==kiln)throw Error('Forge lifecycle')
   update(65,42,91,false,undefined,{active:109,count:2,used:false,beacon:0})
   const confetti=s.getMeshByName('Дождь глициний'),bud=s.getMeshByName('Знак росы'),terrace=s.meshes.length
   if(!confetti.isEnabled()||!bud.isEnabled()||bud.position.x!==54)throw Error('Missing terrace markers')
   update(66,54,100,false,undefined,{active:109,count:2,used:false,beacon:1})
   if(bud.position.x!==30)throw Error('Incorrect harp')
   update(67,0,-16)
   if(bud.isEnabled()||confetti.isEnabled()||s.meshes.length!==terrace)throw Error('Garden lifecycle')
   update(68,-7,91,false,undefined,{active:115,count:2,used:false,beacon:0})
   const flakes=s.getMeshByName('Снег над фьордом'),diapason=s.getMeshByName('Камертон фьорда'),portSize=s.meshes.length
   if(!flakes.isEnabled()||!diapason.isEnabled()||diapason.position.x!==5)throw Error('Missing fjord markers')
   update(69,5,100,false,undefined,{active:115,count:2,used:false,beacon:1})
   if(diapason.position.x!==-19)throw Error('Incorrect lighthouse')
   update(70,0,-16)
   if(diapason.isEnabled()||flakes.isEnabled()||s.meshes.length!==portSize)throw Error('Fjord lifecycle')
   update(71,114,11,false,undefined,{active:121,count:2,used:false,beacon:0})
   const sign=s.getMeshByName('Знак аркана'),leaves=s.getMeshByName('Лепестки Виарры'),palace=s.meshes.length
   if(!leaves.isEnabled()||!sign.isEnabled()||sign.position.x!==105)throw Error('Missing conservatory sign')
   update(72,105,16,false,undefined,{active:121,count:2,used:false,beacon:1})
   if(sign.position.x!==123)throw Error('Incorrect lily location')
   update(73,0,-16)
   if(sign.isEnabled()||leaves.isEnabled()||s.meshes.length!==palace)throw Error('Viarra lifecycle')
   update(74,-106,11,false,undefined,{active:127,count:2,used:false,beacon:0})
   const fireflies=s.getMeshByName('Огни чащи'),sprout=s.getMeshByName('Путеводный цветок'),mistCount=s.meshes.length
   if(!fireflies.isEnabled()||!sprout.isEnabled()||sprout.position.x!==-118)throw Error('Missing fireflies or marker')
   update(75,-118,16,true,undefined,{active:127,count:2,used:false,beacon:1})
   if(sprout.position.x!==-94)throw Error('Wrong second lamp')
   update(76,0,-16)
   if(sprout.isEnabled()||fireflies.isEnabled()||s.meshes.length!==mistCount)throw Error('Mist lifecycle')
   update(77,154,11,false,undefined,{active:133,count:2,used:false,beacon:0})
   const clockHand=s.getMeshByName('Стрелка часов'),sandMotes=s.getMeshByName('Песок времени'),cityCount=s.meshes.length
   if(!sandMotes.isEnabled()||!clockHand.isEnabled()||clockHand.position.x!==142)throw Error('Missing clock')
   const district=s.meshes.filter(m=>m.name.startsWith('Купола Солары'))
   if(!district.length||district.some(m=>m.getBoundingInfo().boundingBox.minimumWorld.x<120||m.getVertexBuffer('position').type!==5122))throw Error('District vertices')
   update(78,142,16,true,undefined,{active:133,count:2,used:false,beacon:1})
   if(clockHand.position.x!==166)throw Error('Wrong second clock')
   update(79,0,-16)
   if(clockHand.isEnabled()||sandMotes.isEnabled()||s.meshes.length!==cityCount||district.some(m=>m.isEnabled()))throw Error('Solara lifecycle')
   update(80,-154,11,false,undefined,{active:139,count:2,used:false,beacon:0})
   const pearl=s.getMeshByName('Жемчужный зов'),shoal=s.getMeshByName('Косяк рыб'),reefCount=s.meshes.length
   const reef=s.meshes.filter(m=>m.name.startsWith('Глубины Нерея'))
   if(!reef.length||reef.some(m=>m.getBoundingInfo().boundingBox.maximumWorld.x> -120||m.getVertexBuffer('position').type!==5122))throw Error('Reef vertices')
   if(!shoal.isEnabled()||!pearl.isEnabled()||pearl.position.x!==-166)throw Error('Missing shoal or pearl')
   update(81,-166,16,true,undefined,{active:139,count:2,used:false,beacon:1})
   if(pearl.position.x!==-142)throw Error('Wrong second beacon')
   update(82,0,-16)
   if(pearl.isEnabled()||shoal.isEnabled()||s.meshes.length!==reefCount||reef.some(m=>m.isEnabled()))throw Error('Reef lifecycle')
   update(83,202,11,false,undefined,{active:145,count:2,used:false,beacon:0})
   const signal=s.getMeshByName('Зов сокола'),redLeaves=s.getMeshByName('Листопад над долиной'),castleCount=s.meshes.length
   if(!redLeaves.isEnabled()||!signal.isEnabled()||signal.position.x!==190)throw Error('Missing ballista or redLeaves')
   update(84,190,16,true,undefined,{active:145,count:2,used:false,beacon:1})
   if(signal.position.x!==214)throw Error('Wrong second ballista')
   update(85,0,-16)
   if(signal.isEnabled()||redLeaves.isEnabled()||s.meshes.length!==castleCount)throw Error('Castle lifecycle')
   update(86,-202,11,false,undefined,{active:151,count:2,used:false,beacon:0})
   const fire=s.getMeshByName('Огни перевала'),ravens=s.getMeshByName('Вороны над крепостью'),spires=s.meshes.length
   if(!ravens.isEnabled()||!fire.isEnabled()||fire.position.x!==-214)throw Error('Missing raven beacon')
   update(87,-214,16,true,undefined,{active:151,count:2,used:false,beacon:1})
   if(fire.position.x!==-190)throw Error('Wrong second beacon')
   update(88,0,-16)
   if(ravens.isEnabled()||fire.isEnabled()||s.meshes.length!==spires)throw Error('Spire lifecycle')
   update(89,250,11,false,undefined,{active:157,count:2,used:false,beacon:0})
   const drums=s.getMeshByName('Зов барабана'),bloom=s.getMeshByName('Цветение над рощей'),temples=s.meshes.length
   if(!bloom.isEnabled()||!drums.isEnabled()||drums.position.x!==238)throw Error('Missing wish tree')
   if(parts(297).filter(m=>m.name==='Хвост Хосико').length!==9)throw Error('Missing tails')
   update(90,238,16,true,undefined,{active:157,count:2,used:false,beacon:1})
   if(drums.position.x!==262)throw Error('Wrong second tree')
   update(91,0,-16)
   if(bloom.isEnabled()||drums.isEnabled()||s.meshes.length!==temples)throw Error('Temple lifecycle')
   update(92,-250,11,false,undefined,{active:163,count:2,used:false,beacon:0})
   const abbeyPipes=s.getMeshByName('Ключ органа'),abbeyDust=s.getMeshByName('Пыль в лучах'),abbeyHall=s.meshes.length
   if(!abbeyDust.isEnabled()||!abbeyPipes.isEnabled()||abbeyPipes.position.x!==-238)throw Error('Missing rose')
   if(parts(307).filter(m=>m.name==='Крыло Ауреля').length!==6)throw Error('Missing wings')
   update(93,-238,16,true,undefined,{active:163,count:2,used:false,beacon:1})
   if(abbeyPipes.position.x!==-262)throw Error('Wrong second rose')
   update(94,0,-16)
   if(abbeyDust.isEnabled()||abbeyPipes.isEnabled()||s.meshes.length!==abbeyHall)throw Error('Abbey lifecycle')
   update(95,298,11,false,undefined,{active:169,count:2,used:false,beacon:0})
   const pathStar=s.getMeshByName('Путевая звезда'),glints=s.getMeshByName('Блуждающие звёзды'),lakeCount=s.meshes.length
   if(!glints.isEnabled()||!pathStar.isEnabled()||pathStar.position.x!==286)throw Error('Missing dusk marker')
   if(parts(317).filter(m=>m.name==='Лапа').length!==4||!parts(317).some(m=>m.name==='Корона Альвара'))throw Error('Stag skeleton')
   update(96,286,16,true,undefined,{active:169,count:2,used:false,beacon:1})
   if(pathStar.position.x!==310)throw Error('Second bowl')
   update(97,0,-16)
   if(glints.isEnabled()||pathStar.isEnabled()||s.meshes.length!==lakeCount)throw Error('Lake lifecycle')
   update(98,-298,11,false,undefined,{active:175,count:2,used:false,beacon:0})
   const vitraNote=s.getMeshByName('Нота Витры'),petalWind=s.getMeshByName('Лепестки ирисов'),gardenMeshes=s.meshes.length
   if(!petalWind.isEnabled()||!vitraNote.isEnabled()||vitraNote.position.x!==-286)throw Error('Missing east marker')
   if(parts(327).filter(m=>m.name==='Веер Вейра').length!==2||!parts(327).some(m=>m.name==='Голова Витры'))throw Error('Peacock skeleton')
   update(99,-286,16,true,undefined,{active:175,count:2,used:false,beacon:1})
   if(vitraNote.position.x!==-310)throw Error('West window')
   update(100,0,-16)
   if(petalWind.isEnabled()||vitraNote.isEnabled()||s.meshes.length!==gardenMeshes)throw Error('Vitra lifecycle')
   update(101,346,11,false,undefined,{active:181,count:2,used:false,beacon:0})
   const portSignal=s.getMeshByName('Фонарь каравана'),balloon=s.getMeshByName('Караван'),portMeshes=s.meshes.length
   if(!balloon.isEnabled()||!portSignal.isEnabled()||portSignal.position.x!==334)throw Error('Missing port portSignal')
   if(parts(337).filter(m=>m.name==='Плавник Керна').length!==2||!parts(337).some(m=>m.name==='Хвост ската'))throw Error('Ray skeleton')
   const drift=balloon.position.y
   update(102,334,16,true,undefined,{active:181,count:2,used:false,beacon:1})
   if(portSignal.position.x!==358||drift===balloon.position.y)throw Error('Signal or balloon animation')
   update(103,0,-16)
   if(balloon.isEnabled()||portSignal.isEnabled()||s.meshes.length!==portMeshes)throw Error('Skyport lifecycle')
   const swaps=[hero(s,mat,2,149,152,false,-1,6,0,false,20)]
   for(let j=0;j<4;j++){
     const next=hero(s,mat,2,149,152,false,-1,6,0,false,19-j)
     if(!next.figure.geometry||next.figure.geometry!==swaps[j].figure.geometry||next.held.geometry!==swaps[j].held.geometry)throw Error('Rebuilt geometry during preview')
     swaps[j].dispose()
     next.pose(-106,11,0,0,0,76+j,.1)
     swaps.push(next)
   }
   swaps.at(-1).dispose()
   for(const t of mat.getActiveTextures())if(t._texture)t._texture.isReady=true
   s.activeCamera.position.set(0,3,-20)
   s.activeCamera.setTarget(new Vector3(0,2,-14))
   palettes.clear()
   export {camps,npcs}
   for(let i=0;i<3;i++){
    update(i*.1)
    first.pose(0,-16+i,0,0,4,i*.1,.1)
    second.pose(1,-15,.4,.7,7,i*.1,.1)
    s.render()
   }
   if(!palettes.has(first.figure.metadata.palette)||!palettes.has(second.figure.metadata.palette))throw Error('A character was drawn without a pose')
   Effect.prototype.setMatrices=set
   export {gems,first,second,s,engine}
 `,resolveDir:process.cwd()},platform:'node',bundle:true,format:'esm',outfile:'.dev/test-scene.mjs'})
 const {gems,first,second,s,engine,ground,walkable,crystals,camps,npcs,blocksCamera}=await import('../.dev/test-scene.mjs')
 assert.equal(gems.length,5)
 for(let x=-78;x>=-88;x-=.25){
   assert.ok(walkable(x,-51),'Blocked port bridge '+x)
   assert.ok(Math.abs(ground(x,-51)-ground(x+.25,-51))<.2)
 }
 for(let z=-68;z> -82;z-=.25)if(!walkable(46,z)||Math.abs(ground(46,z)-ground(46,z-.25))>.45)throw Error('Bridge '+z)
 for(const z of [13,15,17])for(let x=126;x<134;x+=.25){
   assert.ok(walkable(x,z),'Blocked solar bridge at '+x+','+z)
   assert.ok(Math.abs(ground(x,z)-ground(x+.25,z))<.33)
 }
 assert.equal(ground(70,-30.45),3.2)
 assert.equal(blocksCamera(50.76,52.82,10),true)
 assert.equal(walkable(50.76,52.82),false)
 assert.equal(blocksCamera(42,52,10),false)
 assert.equal(first.root.position.z,-14)
 assert.ok(Math.abs(second.root.position.y-ground(1,-15)-.7)<1e-4)
 assert.ok(s.getTotalVertices()>100000)
 // The flood fill uses half-metre cells. Probe only cells inside each
 // objective's bounding square, then apply the same exact distance test.
 const seen=new Set(['0/-32']),queue=[[0,-32]]
 const reachable=(x,z,r)=>{
   for(let a=Math.ceil(2*(x-r));a<=2*(x+r);a++)
     for(let b=Math.ceil(2*(z-r));b<=2*(z+r);b++)
       if(seen.has(a+'/'+b)&&Math.hypot(x-a/2,z-b/2)<r)return true
   return false
 }
 for(let i=0;i<queue.length;i++){
  const [a,b]=queue[i]
  for(let [x,z] of [[a,b+1],[a,b-1],[a+1,b],[a-1,b]]){
   const code=x+'/'+z
   if(!seen.has(code)&&walkable(x/2,z/2)){
    assert.ok(Number.isFinite(ground(x/2,z/2)))
    seen.add(code);queue.push([x,z])
   }
  }
 }
 for(const [x,z] of [...crystals,...npcs.map(q=>[q.x,q.z]),...camps.map(([,x,z])=>[x,z]),[0,27],[0,2],[55,-19],[70,-19],[70,-13.4],[70,-24.6]])assert.ok(reachable(x,z,.65),'Inaccessible '+x+', '+z)
 for(const {x,z} of [...lenses,dawnStart,...dawnLandings,...stops]){
   assert.ok(walkable(x,z),'Blocked arrival or lens '+x+', '+z)
   assert.ok(reachable(x,z,.66))
 }
 for(const {x,z} of [...dials,...devices])assert.ok(reachable(x,z,1.9))
 for(let z=-80;z< -68;z+=.25){
   assert.ok(walkable(-48,z),'Blocked cavern path at '+z)
   assert.ok(Math.abs(ground(-48,z)-ground(-48,z+.25))<.2,'Cavern slope at '+z)
 }
 for(let x=-78;x< -62;x+=.25){
   assert.ok(walkable(x,63),'Blocked city bridge at '+x)
   assert.ok(Math.abs(ground(x,63)-ground(x+.25,63))<.14,'City bridge slope at '+x)
 }
 for(let x=53;x<76;x+=.25){
   assert.ok(walkable(x,58),'Blocked passage at '+x)
   assert.ok(Math.abs(ground(x,58)-ground(x+.25,58))<.2,'Clock bridge slope at '+x)
 }
 for(let x=-34;x< -22;x+=.25){
   assert.ok(walkable(x,-48),'Blocked descent at '+x)
   assert.ok(Math.abs(ground(x,-48)-ground(x+.25,-48))<.18)
 }
 for(let x=77;x<97;x+=.25){
   assert.ok(walkable(x,-51),'Blocked guild bridge at '+x)
   assert.ok(Math.abs(ground(x,-51)-ground(x+.25,-51))<.1)
 }
 for(let z=-65;z>=-85;z-=.25){
   assert.ok(walkable(105,z),'Closed cathedral passage at '+z)
   assert.ok(Math.abs(ground(105,z)-ground(105,z+.25))<.2,'Plaza slope at '+z)
 }
 assert.equal(walkable(105,-51),false)
 for(let z=77;z<=91;z+=.25){
   assert.ok(walkable(-56,z),'Closed forge passage at '+z)
   assert.ok(Math.abs(ground(-56,z)-ground(-56,z+.25))<.2,'Forge bridge slope at '+z)
 }
 for(let z=74;z<=91;z+=.25){
   assert.ok(walkable(-105,z),'Closed lotus passage at '+z)
   assert.ok(Math.abs(ground(-105,z)-ground(-105,z+.25))<.2,'Lotus bridge slope at '+z)
 }
 for(let z=78;z<=91;z+=.25){
   assert.ok(walkable(105,z),'Closed forest passage at '+z)
   assert.ok(Math.abs(ground(105,z)-ground(105,z+.25))<.2,'Forest bridge slope at '+z)
 }
 for(let z=-65;z>=-85;z-=.25){
   assert.ok(walkable(-105,z),'Closed sky passage at '+z)
   assert.ok(Math.abs(ground(-105,z)-ground(-105,z+.25))<.2,'Sky bridge slope at '+z)
 }
 for(let z=-70;z>=-84;z-=.25){
   assert.ok(walkable(0,z),'Closed palace passage at '+z)
   assert.ok(Math.abs(ground(0,z)-ground(0,z+.25))<.2,'Gallery slope at '+z)
 }
 for(let x=22;x<34;x+=.25){
   assert.ok(walkable(x,-51),'Blocked bridge at '+x)
   assert.ok(Math.abs(ground(x,-51)-ground(x+.25,-51))<.22)
 }
 for(let z=77;z<=91;z+=.25){
   assert.ok(walkable(-24,z),'Closed fjord passage at '+z)
   assert.ok(Math.abs(ground(-24,z)-ground(-24,z-.25))<.32)
   assert.ok(walkable(42,z),'Closed garden passage at '+z)
   assert.ok(Math.abs(ground(42,z)-ground(42,z-.25))<.32)
 }
 for(let x=-182;x<=-174;x+=.25){
   for(const z of [13,15,17])assert.ok(walkable(x,z),'Chain bridge closed at '+x+', '+z)
   assert.ok(Math.abs(ground(x,15)-ground(x+.25,15))<.32)
 }
 for(let x=-230;x<=-222;x+=.25){
   for(const z of [13,15,17])assert.ok(walkable(x,z),'Chorus bridge closed at '+x+', '+z)
   assert.ok(Math.abs(ground(x,15)-ground(x+.25,15))<.32)
 }
 for(let x=-270;x>=-278;x-=.25){
   for(const z of [13,15,17])assert.ok(walkable(x,z),'Bridge at '+x+', '+z)
   assert.ok(Math.abs(ground(x,15)-ground(x-.25,15))<.32)
 }
 for(let x=318;x<=326;x+=.25){
   for(const z of [13,15,17])assert.ok(walkable(x,z),'Bridge at '+x+', '+z)
   assert.ok(Math.abs(ground(x,15)-ground(x+.25,15))<.32)
 }
 for(let x=270;x<=278;x+=.25){
   for(const z of [13,15,17])assert.ok(walkable(x,z),'Dew passage at '+x+', '+z)
   assert.ok(Math.abs(ground(x,15)-ground(x+.25,15))<.32)
 }
 for(let x=222;x<=230;x+=.25){
   for(const z of [13,15,17])assert.ok(walkable(x,z),'Petal bridge closed at '+x+', '+z)
   assert.ok(Math.abs(ground(x,15)-ground(x+.25,15))<.32)
 }
 for(let x=174;x<=182;x+=.25){
   for(const z of [13,15,17])assert.ok(walkable(x,z),'Falcon bridge closed at '+x+', '+z)
   assert.ok(Math.abs(ground(x,15)-ground(x-.25,15))<.32)
 }
 for(let x=-134;x<=-126;x+=.25){
   for(const z of [13,15,17])assert.ok(walkable(x,z),'Reef bridge closed at '+x+', '+z)
   assert.ok(Math.abs(ground(x,15)-ground(x-.25,15))<.32)
 }
 for(let x=-87;x<=-78;x+=.25){
   for(const z of [13,15,17])assert.ok(walkable(x,z),'Firefly bridge closed at '+x+', '+z)
   assert.ok(Math.abs(ground(x,15)-ground(x-.25,15))<.32)
 }
 for(let x=-113;x<=-99;x+=.25){
   assert.ok(walkable(x,37-Math.abs(x+106)*5/7),'Flower path blocked at '+x)
 }
 for(let x=95;x<=103;x+=.25){
   assert.ok(walkable(x,15),'Lily bridge closed at '+x)
   assert.ok(Math.abs(ground(x,15)-ground(x-.25,15))<.32)
 }
 for(let z=-19;z<13;z+=.25)assert.ok(walkable(42,z),'Bridge closed at '+z)
 second.dispose();assert.equal(second.root.isDisposed(),true)
 engine.dispose()
})
