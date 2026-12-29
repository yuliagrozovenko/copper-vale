import test from 'node:test'
import assert from 'node:assert/strict'
import {frameBudget,softwareFallback} from '../src/frameBudget.mjs'
function windowAt(s,fps,limit,scale){
 for(let i=0;i<500;i++){
   const result=s.sample(1/fps,limit,scale)
   if(result)return result
 }
 assert.fail('Нет замера за 2,4 с')
}
test('Два устойчивых интервала возвращают разрешение при 30, 45, 60 и без лимита',()=>{
 for(const cap of [30,45,60,undefined]){
   const s=frameBudget(),fps=cap<=45?30:60
   assert.equal(windowAt(s,fps,cap,.72).next,.72)
   assert.ok(windowAt(s,fps,cap,.72).next>.72)
   assert.equal(windowAt(s,30,cap,1).next,1)
 }
})
test('Сброс при паузе, ограничение снизу и сохранение настоящей длительности кадра',()=>{
 const s=frameBudget()
 assert.equal(windowAt(s,5,undefined,1).next,.8)
 assert.equal(windowAt(s,15,30,.6).next,.58)
 windowAt(s,60,60,.72)
 s.reset()
 assert.equal(windowAt(s,60,60,.72).next,.72)
 s.sample(80,60,.72)
 assert.equal(windowAt(s,60,60,.72).next,.72)
 assert.equal(windowAt(s,43,60,.72).next,.72)
})
test('Повторяющиеся задержки учитываются даже при хорошем среднем FPS',()=>{
 const s=frameBudget()
 let r
 for(let i=0;i<160&&!r;i++)r=s.sample(i%4===0?.055:.012,60,1)
 assert.ok(r.fps>35&&r.next<1)
})


test('Авто бережёт процессор на программном WebGL и сохраняет выбор пользователя',()=>{
 for(const renderer of ['ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero)))','llvmpipe (LLVM 18)','Microsoft Basic Render Driver','Softpipe']){
   assert.equal(softwareFallback(renderer,'auto'),true)
   assert.equal(softwareFallback(renderer,'low'),false)
   assert.equal(softwareFallback(renderer,'high'),false)
 }
 for(const renderer of ['ANGLE (Intel, Intel UHD Graphics 630 Direct3D11)','AMD Radeon','WebKit WebGL','',undefined]){
   assert.equal(softwareFallback(renderer,'auto'),false)
 }
})
