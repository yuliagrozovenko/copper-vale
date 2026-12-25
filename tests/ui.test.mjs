import test from 'node:test'
import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {readFile,mkdir} from 'node:fs/promises'
import {simulate,createRealm} from '../battle.mjs'

test('Панель героя обрабатывает сетевой снимок, команды рюкзака, журнал, дуэль и босса',async t=>{
 await mkdir('.dev',{recursive:true})
 await build({entryPoints:['src/interface.ts'],platform:'node',bundle:true,format:'esm',outfile:'.dev/test-ui.mjs'})
 const {gameUI}=await import('../.dev/test-ui.mjs')
 const html=await readFile('src/index.html','utf8')
 const nodes=new Map()
 const stub=()=>({style:{},classList:{toggle(){}},querySelector:()=>({setAttribute(){}}),addEventListener(evt,cb){this[evt]=cb},appendChild(o){nodes.set(o.id,o)}})
 for(let [,id] of html.matchAll(/ id="([^"]+)"/g)){
  assert.ok(!nodes.has(id),'Duplicate '+id)
  nodes.set(id,stub())
 }
 const get=id=>{assert.ok(nodes.has(id),'Missing '+id);return nodes.get(id)}
 global.document={getElementById:get,createElement:stub}
 t.after(()=>delete global.document)
 const commands=[]
 const ui=gameUI((...args)=>commands.push(args),()=>{})
 const w=createRealm(),packet={x:0,z:-16,c:1,n:3,v:0,j:0,a:0}
 const a=simulate(w,'hero',packet,null,50000)
 const b=simulate(w,'ally',{...packet,cmd:{type:'invite',arg:'hero',nonce:'12345678'}},null,50000)
 const f=simulate(w,'hero',packet,null,50220)
 ui.update(a,3);ui.update(f,3);ui.timers(50300)
 assert.equal(get('invite').hidden,false)
 get('accept').onclick()
 assert.deepEqual(commands,[['accept',b.id]])
 ui.show('dawn')
 assert.match(get('dawnContent').innerHTML,/Ивен/)
 assert.match(get('dawnContent').innerHTML,/dawnTravel/)
 ui.show('tide')
 assert.match(get('route').innerHTML,/В гавань/)
 assert.match(get('route').innerHTML,/Сердце горнила/)
 ui.show('stars')
 assert.match(get('skyRoute').innerHTML,/В рощу/)
 assert.match(get('skyRoute').innerHTML,/Последнее затмение/)
 assert.doesNotMatch(get('skyRoute').innerHTML,/Эйна/)
 ui.show('support')
 assert.doesNotMatch(get('provisions').innerHTML,/simulateProduct/)
 ui.update({...f,sandbox:{pass:false,noAds:false}},3)
 ui.show('support')
 assert.match(get('provisions').innerHTML,/Подтвердить тест/)
 assert.match(get('provisions').innerHTML,/Отмена/)
 assert.match(get('provisions').innerHTML,/Мастер гравировки/)
 ui.update(f,3)
 ui.show('bag')
 assert.match(get('inventory').innerHTML,/Лук следопыта/)
 get('panel').click({target:{closest:()=>({dataset:{cmd:'equip',arg:'1'}})}})
 assert.deepEqual(commands[1],['equip',1])
 ui.show('forge')
 assert.match(get('store').innerHTML,/Звездочёт/)
 assert.match(get('store').innerHTML,/Гравировка/)
 f.profile.stats.f0=2
 ui.show('journal')
 assert.match(get('quests').innerHTML,/Забрать награду/)
 const boss=f.mobs[8]
 boss.focus='hero';boss.wind=52000;boss.radius=5.1;f.z=20
 ui.update(f,3)
 assert.match(get('bossTitle').textContent,/Вторая волна/)
 ui.show('rift')
 assert.match(get('trial').innerHTML,/Начать бой/)
 assert.match(get('runes').innerHTML,/Клык/)
 const arrival=simulate(w,'hero',{...packet,cmd:{type:'moon',arg:0,nonce:'abc00000'}},null,60000)
 ui.update(arrival,3)
 assert.equal(get('tracker').hidden,true)
 assert.match(get('bossTitle').textContent,/Аэлис/)
 const strike=simulate(w,'hero',{...packet,x:62,z:-19},null,63200)
 ui.update(strike,3);ui.timers(63300)
 assert.equal(get('parry').hidden,false)
 assert.match(get('bossTitle').textContent,/Выйдите/)
 assert.match(get('moonTimer').textContent,/Сумерки/)
 const fallen={...strike,dead:73400,hp:0,grave:{at:63400,kind:-1,n:1,who:'ally',shrine:1}}
 ui.update(fallen,3);ui.timers(63400)
 assert.equal(get('death').hidden,false)
 assert.match(get('lastHit').textContent,/Эйрин/)
 assert.equal(get('returnNear').textContent,'Ровена')
 assert.ok(get('returnNear').disabled)
 ui.timers(65601)
 assert.equal(get('returnNear').disabled,false)
 get('returnNear').onclick()
 assert.deepEqual(commands.at(-1),['respawn',1])
 ui.update({...strike,grave:null,dead:0,shelter:73700,now:65700},3)
 assert.ok(get('death').hidden)
 assert.match(get('ailment').textContent,/Защита/)
 const garden={...a,x:41,z:13.6,profile:{...a.profile,dawn:{active:true,step:0,count:3,mask:7,plumes:false}}}
 ui.update(garden,3);ui.show('dialogue')
 assert.match(get('conversation').innerHTML,/Саэль/)
 assert.match(get('conversation').innerHTML,/dawnFinish/)
 assert.match(get('storyTag').textContent,/УГАСШЕЕ СОЛНЦЕ/)
 assert.match(get('objective').textContent,/Сдать/)
 const bossFight={...garden,x:42,z:31,mobs:[{...a.mobs[27],focus:'hero',wind:70000,inner:3.6}]}
 ui.update(bossFight,3)
 assert.match(get('bossTitle').textContent,/центр кольца/)

})
