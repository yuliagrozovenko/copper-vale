import {test} from 'node:test'
import assert from 'node:assert/strict'
import {weatherAt,stormAt} from '../shared/sky.mjs'
import {build} from 'esbuild'

test('Гроза сменяет ясную погоду, уступает снегу и не проникает под своды',()=>{
 const t=155000*6
 assert.equal(weatherAt(t).storm,0)
 const w=weatherAt(t+7000)
 assert.ok(w.storm>.46&&w.storm<.54)
 assert.equal(w.storm,w.rain)
 assert.equal(weatherAt(t+15000).storm,1)
 assert.equal(weatherAt(0,'day','storm').title,'12:00 · Гроза')
 assert.equal(weatherAt(0,'day','rain').storm,0)
 for(const [x,z] of [[42,51],[-154,37],[-48,-103]]){
   const c=weatherAt(t,'auto','storm',x,z)
   assert.equal(c.storm,0)
   assert.equal(c.rain,0)
   assert.equal(c.snow,+(x===42))
 }
})

test('Одна мягкая вспышка на интервал по часам мира, гром приходит с задержкой',()=>{
 for(const id of [0,1,2,90007001,135197234]){
   let strength=0,rises=0,peak=0,start=0
   for(let ms=id*14000;ms<(id+1)*14000;ms+=10){
     const a=stormAt(ms,1)
     assert.equal(a.id,id)
     assert.equal(stormAt(ms,.5).strength,a.strength*.5)
     assert.equal(stormAt(ms,1,true).strength,0)
     if(a.strength>0&&!strength){rises++;start=ms}
     if(a.strength>0)assert.ok(a.delay<0)
     assert.ok(Math.abs(a.strength-strength)<.1)
     peak=Math.max(peak,a.strength)
     strength=a.strength
   }
   assert.equal(rises,1)
   assert.ok(peak>.99&&peak<=1)
   const delay=-stormAt(start,1).delay
   assert.ok(delay>=1090&&delay<2430)
 }
})

async function bundle(path){
 const r=await build({entryPoints:[path],bundle:true,format:'esm',platform:'node',write:false})
 return import('data:text/javascript;base64,'+Buffer.from(r.outputFiles[0].contents).toString('base64'))
}

test('Возврат из укрытия, пауза и коррекция часов не дублируют гром',async()=>{
 const {atmosphere}=await bundle('src/sky.ts')
 let calls=0
 const mat={setFloat(){},setVector4(k,v){this[k]=v}}
 const sky=atmosphere({},mat,true,undefined,()=>calls++)
 const tick=(ms,w='storm')=>sky(ms,0,0,'day',w,true,true)
 const at=-stormAt(0,1).delay
 tick(at-10)
 tick(at)
 assert.equal(calls,1)
 tick(at-5)
 tick(at+40)
 assert.equal(calls,1)
 assert.equal(mat.lightning.z,0)
 const next=14000-stormAt(14000,1).delay
 tick(next-10,'clear')
 tick(next)
 tick(next+30)
 assert.equal(calls,1)
 tick(28000)
 tick(34000)
 assert.equal(calls,1)
})

test('Молния попадает и в основное небо над городом, и в небо регионов',async()=>{
 const {fragmentFor}=await bundle('src/paint.ts')
 for(const region of ['vale','west','north','south','east']){
   const source=fragmentFor(region)
   assert.match(source,/mix\(sky\+flare,mist,tomb\)/)
   assert.doesNotMatch(source,/gl_FragColor=vec4\(sky,1\.\)/)
 }
})

test('Камера выбирает короткую дугу, не дёргается при смене цели и уступает управлению',async()=>{
 const {combatCamera}=await bundle('src/combatCamera.ts')
 const c=combatCamera()
 const start=Math.PI-.07
 c.step(.04,start,0,6,'wolf',-.7,-4,1.71,false,false)
 assert.ok(c.angle>start&&c.angle-start<=.101)
 for(const [id,dx,dz,moving] of [['wolf',5,0,true],['',5,0,false],['far',0,25,false],['overlap',0,0,false]]){
   c.step(.04,1,.47,5,id,dx,dz,2,false,moving)
   assert.equal(c.angle,1)
   assert.equal(c.pitch,.47)
 }
 const frame=()=>c.step(.05,0,0,5,'guardian',3,0,5.2,true,false)
 c.manual()
 for(let i=0;i<45;i++)frame()
 assert.equal(c.angle,0)
 frame();frame()
 assert.ok(c.angle>0&&c.angle<.13)
 assert.ok(c.extra>0)
 for(let i=0;i<60;i++)frame()
 assert.ok(c.extra>1.5&&c.extra<=2.4)
 for(let i=0;i<60;i++)c.step(.05,1,0,5,'',0,0,0,true,false)
 assert.equal(c.extra,0)
})

test('Одинаковое сопровождение на 30 и 120 Гц и более точное наведение в портрете',async()=>{
 const {combatCamera}=await bundle('src/combatCamera.ts')
 function run(fps,portrait){
   const c=combatCamera()
   for(let i=0;i<fps*2;i++)c.step(1/fps,c.angle,c.pitch,6,'mob',1,1,2,portrait,false)
   return c
 }
 const a=run(30,true),b=run(120,true),c=run(30,false)
 assert.ok(Math.abs(a.angle-b.angle)<.001&&Math.abs(a.pitch-b.pitch)<.001)
 assert.ok(a.angle>c.angle&&a.extra>c.extra)
})
