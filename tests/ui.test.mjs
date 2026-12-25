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
 ui.show('bag')
 assert.match(get('inventory').innerHTML,/Лук следопыта/)
 get('panel').click({target:{closest:()=>({dataset:{cmd:'equip',arg:'1'}})}})
 assert.deepEqual(commands[1],['equip',1])
 ui.show('forge')
 assert.match(get('store').innerHTML,/Звездочёт/)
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
})
