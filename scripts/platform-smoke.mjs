// Real ZIP bytes and VK Bridge, fake containers. No traffic to the platform or players.
import {createRequire} from 'node:module'
import {readFileSync,mkdirSync,writeFileSync} from 'node:fs'
import {unzipSync} from 'fflate'
import {createServer} from 'node:http'
import {once} from 'node:events'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {localDB} from '../localdb.mjs'
import {play} from '../server.mjs'
const {chromium}=createRequire(import.meta.url)('playwright')
const root='dist/qa'
mkdirSync(root,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,args:process.env.COPPER_GL==='mesa'?['--enable-gpu','--use-gl=angle','--use-angle=gl-egl','--ignore-gpu-blocklist','--disable-software-rasterizer']:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const mime={html:'text/html',js:'text/javascript',css:'text/css',webp:'image/webp',mp3:'audio/mpeg',txt:'text/plain'}
const type=name=>mime[name.split('.').at(-1)]
const hash=b=>createHash('sha256').update(b).digest('hex')
const results=[]
const sdk=`
window.events=[]
window.callbacks={}
window.YaGames={init:async()=>{
 events.push('init')
 return {environment:{i18n:{lang:'en'}},on:(type,fn)=>callbacks[type]=fn,features:{
  LoadingAPI:{ready(){events.push(document.querySelector('#welcome').open&&document.querySelector('#loading').hidden?'ready':'early')}},
  GameplayAPI:{start(){events.push('start')},stop(){events.push('stop')}}
 }}
}}`
function wrapper(url,fail){
 return `<meta name="viewport" content="width=device-width"><style>body{margin:0}iframe{width:100%;height:100%;border:0}</style>
 <script>window.calls=[];addEventListener('message',e=>{
   const {handler,params}=e.data
   if(!handler)return
   calls.push(handler)
   e.source.postMessage({type:handler+'${fail?'Failed':'Result'}',data:{...(${fail&&!url.includes('vk_client=ok')}?{error_type:'client_error'}:{result:true}),request_id:params.request_id}},e.origin)
 })</script><iframe src="${url}"></iframe>`
}

async function run(edition,width,height,mobile,mode=''){
 const web=edition==='xsenplay'||edition==='sites'
 const bridge=['vk','ok'].includes(edition)
 const temporary=mode==='temporary'
 const host=mode==='fail'||temporary?'host.test':'host.game.test'
 const id=[edition,width,mode].filter(Boolean).join('-')
 console.log('start',id)
 const bytes=web?null:readFileSync(edition==='offline'?'dist/offline.zip':'dist/platforms/'+edition+'.zip')
 const files=bytes?unzipSync(bytes):{}
 const errors=[],requests=new Set(),db=web?localDB():null
 const worker=edition==='sites'?(await import('../dist/server/index.js')).default:null
 const page=await browser.newPage({viewport:{width,height},isMobile:mobile,hasTouch:mobile,deviceScaleFactor:worker?1.25:mobile&&width===360?2:1})
 const result={id,browser:browser.version(),sha256:bytes?hash(bytes):hash(readFileSync(edition==='sites'?'dist/server/index.js':'dist/xsenplay/public/app.js')),sizes:[]}
 page.setDefaultTimeout(35000)
 page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
 let server,sdkLoads=0
 const shot=async suffix=>page.screenshot({path:root+'/'+id+'-'+suffix+'.png',animations:'disabled'})
 try{
   let url='https://game.test/nested/index.html'+(bridge?'?vk_user_id=101&vk_app_id=21&vk_platform=mobile_web'+(edition==='ok'?'&vk_client=ok':''):'')
   if(worker)url='https://game.test/'
   if(edition==='offline'){
     server=createServer((req,res)=>{
       const name=req.url.slice(1)||'index.html'
       if(!Object.hasOwn(files,name)){res.writeHead(404);return res.end()}
       res.writeHead(200,{'Content-Type':type(name)})
       res.end(files[name])
     }).listen(0,'127.0.0.1')
     await once(server,'listening')
     url='http://127.0.0.1:'+server.address().port+'/'
   }else await page.route('**/*',async route=>{
     const req=route.request(),u=new URL(req.url()),path=u.pathname
     if(u.hostname===host)return route.fulfill({contentType:'text/html',body:wrapper(url,mode==='fail')})
     if(edition==='xsenplay'&&u.hostname==='xsenplay.ru'&&path==='/xp-api/copper/check')return route.fulfill({json:{account:null},headers:{'access-control-allow-origin':'https://game.test','access-control-allow-credentials':'true','access-control-allow-headers':'content-type'}})
     if(u.hostname!=='game.test'){errors.push('external '+u.hostname);return route.abort()}
     requests.add(path)
     if(path==='/sdk.js'&&edition==='yandex')return route.fulfill({contentType:'text/javascript',body:mode==='reject'&&++sdkLoads===1?'window.YaGames={init:()=>Promise.reject(Error("init refused"))}':mode==='fail'?'':mode==='timeout'?'window.YaGames={init:()=>new Promise(()=>{})}':sdk})
     if(web){
       const request=new Request(req.url(),{method:req.method(),headers:{'content-type':'application/json'},body:req.postData()||undefined})
       if(!worker&&!path.endsWith('/play'))return route.fulfill({path:'dist/xsenplay/public/'+path.split('/').at(-1)})
       const r=worker?await worker.fetch(request,{DB:db}):await play(request,db)
       return route.fulfill({status:r.status,headers:Object.fromEntries(r.headers),body:Buffer.from(await r.arrayBuffer())})
     }
     const name=path.slice('/nested/'.length)
     if(!path.startsWith('/nested/')||!Object.hasOwn(files,name)){errors.push('missing '+path);return route.abort()}
     await route.fulfill({contentType:type(name),body:Buffer.from(files[name])})
   })
   await page.addInitScript(mode=>{
     if(!location.href.startsWith('http')||location.hostname.startsWith('host.'))return
     if(mode==='temporary'||mode==='fail'){
       Object.defineProperty(window,'localStorage',{get(){throw new DOMException('Blocked','SecurityError')}})
       return
     }
     if(mode==='denied')Object.defineProperty(window,'localStorage',{get(){throw Error('denied')}})
     else{
       if(mode==='corrupt')localStorage.setItem('valley.hero.0','invalid')
       localStorage.setItem('valley.lighting','day')
       localStorage.setItem('valley.weather','clear')
     }
     const Original=window.AudioContext
     window.AudioContext=class extends Original{constructor(...args){super(...args);window.audio=this}}
   },mode)
   const before=Date.now()
   await page.goto(bridge?'https://'+host+'/':url)
   const f=bridge?page.frames().find(q=>q.url().startsWith('https://game.test')):page
   const get=s=>f.locator(s)
   const click=async s=>mobile?get(s).tap():get(s).click()
   if(['reject','fail','timeout','denied','corrupt'].includes(mode)){
     await get('#retryLaunch').waitFor()
     if(bridge)await page.waitForTimeout(Math.max(0,20000-(Date.now()-before)))
     result.inspectedMs=Date.now()-before
     result.error=await get('#loadText').innerText()
     const message=await get('#loadText').boundingBox()
     assert.ok(message.x>=8&&message.x+message.width<=width-8)
     result.messageBox=message
     assert.ok(!await get('#welcome').isVisible())
     if(mode==='corrupt')assert.equal(await f.evaluate(()=>localStorage.getItem('valley.hero.0')),'invalid')
     if(mode==='denied')assert.match(result.error,/сохранение данных/)
     assert.equal(await get('#bar').isVisible(),false)
     const retry=await get('#retryLaunch').boundingBox()
     result.buttonBox=retry
     assert.ok(retry.x>=8&&retry.y>=8&&retry.width>=100&&retry.height>=44&&retry.y+retry.height<=height-8)
     if(bridge){
       assert.deepEqual(await page.evaluate(()=>window.calls),['VKWebAppInit'])
       assert.match(result.error,/площадки/)
       assert.equal(await f.evaluate(()=>!!window.valeSolo.temporary),false)
     }
     await shot('retry')
     if(mode==='reject'){
       const key=await f.evaluate(()=>localStorage.getItem('valley.hero.0'))
       assert.equal(key,null)
       await click('#retryLaunch')
       await get('#begin').waitFor()
       assert.equal(sdkLoads,2)
       assert.deepEqual(await f.evaluate(()=>window.events),['init','ready'])
       assert.equal(await get('#loading').isVisible(),false)
       result.retried=result.recovered=true
       await shot('recovered')
     }
     if(bridge){
       await click('#retryLaunch')
       await page.waitForFunction(()=>calls.length===2)
       await get('#retryLaunch').waitFor()
       result.retried=true
     }
   }else{
     await get('#begin').waitFor()
     result.titleMs=Date.now()-before
     assert.equal(await get('#begin').innerText(),temporary?'Играть без сохранения':'Играть')
     if(edition==='yandex')assert.deepEqual(await f.evaluate(()=>window.events),['init','ready'])
     if(bridge)assert.deepEqual(await page.evaluate(()=>window.calls),['VKWebAppInit'])
     if(edition==='offline'){
       await get('#cacheState').filter({hasText:/без сети/}).waitFor()
       await page.context().setOffline(true)
       await page.reload()
       await get('#begin').waitFor()
       result.offlineReload=true
     }
     await shot('title')
     await click('#guide summary')
     await click('#guide summary')
     await click('#titleMute')
     await click('#titleMute')
     // Count frames with visible feedback before the first WebGL context request.
     if(edition==='yandex')await get('#begin').evaluate(button=>{
       button.addEventListener('click',()=>{
         const getContext=HTMLCanvasElement.prototype.getContext
         let frames=0
         HTMLCanvasElement.prototype.getContext=function(kind,...args){
           if(kind.includes('webgl')){
             window.beforeGL=frames
             HTMLCanvasElement.prototype.getContext=getContext
           }
           return getContext.call(this,kind,...args)
         }
         requestAnimationFrame(function count(){
           if(window.beforeGL!==undefined)return
           const text=document.getElementById('loadText')
           if(text.getClientRects().length&&text.innerText.includes('Готовим мир'))frames++
           requestAnimationFrame(count)
         })
       },{capture:true,once:true})
     })
     await click('#begin')
     await get('#loading').waitFor({state:'hidden'})
     if(edition==='yandex')assert.ok(await f.evaluate(()=>window.beforeGL>=2))
     await get('#talk').waitFor()
     result.worldMs=Date.now()-before
     console.log(id,'world',result.worldMs)
     const geometry=async()=>{
       const observation=await f.evaluate(()=>{
         const safe=document.querySelector('#safeBounds').getBoundingClientRect()
         const bad=[]
         for(const el of document.querySelectorAll('nav button, #stick,#talk,#hotbar button,#leap,#sprint,#parry,#tracker,#moonGate')){
           const b=el.getBoundingClientRect()
           if(!b.width||!b.height||getComputedStyle(el).visibility==='hidden')continue
           const hit=document.elementFromPoint(b.x+b.width/2,b.y+b.height/2)
           if(b.x<-.1||b.y<-.1||b.right>innerWidth+.1||b.bottom>innerHeight+.1||!el.contains(hit))bad.push([el.id||el.dataset.panel,hit?.id,Math.round(b.x),Math.round(b.y),Math.round(b.right),Math.round(b.bottom)])
         }
         const tags=Array.from(document.querySelectorAll('.tag:not([hidden])')).map(t=>t.getBoundingClientRect())
         for(const [i,t] of tags.entries()){
           if(t.x<0||t.right>innerWidth||t.y<0||t.bottom>innerHeight)bad.push(['edge',i])
           if(tags.slice(i+1).some(v=>t.left<v.right&&t.right>v.left&&t.top<v.bottom&&t.bottom>v.top))bad.push(['overlap',i])
         }
         return {tags:tags.length,width:innerWidth,height:innerHeight,bad,margin:safe.x}
       })
       result.sizes.push(observation)
       if(observation.bad.length)console.log('geometry',id,observation)
     }
     await geometry()
     assert.ok(await get('#talk').evaluate(b=>b.classList.contains('lesson')))
     await shot('field')
     if(bridge){
       const emit=(type,data={})=>page.evaluate(({type,data})=>document.querySelector('iframe').contentWindow.postMessage({type,data},'https://game.test'),{type,data})
       await emit('VKWebAppViewHide');await emit('VKWebAppViewHide')
       await f.waitForFunction(()=>window.valeSolo.paused)
       await emit('VKWebAppViewRestore')
       await f.waitForFunction(()=>!window.valeSolo.paused)
       await emit('VKWebAppUpdateInsets',{insets:{top:35,left:16,bottom:20,right:12}})
       await page.waitForTimeout(300)
       await geometry()
     }
     if(edition==='yandex'){
       await f.waitForFunction(()=>events.includes('start'))
       await f.evaluate(()=>{callbacks.game_api_pause();callbacks.game_api_pause();dispatchEvent(new Event('blur'));callbacks.game_api_resume()})
       assert.equal(await f.evaluate(()=>window.valeSolo.paused),true)
       await f.evaluate(()=>dispatchEvent(new Event('focus')))
       await f.waitForFunction(()=>events.filter(e=>e==='start').length===2)
     }
     if(mobile)await click('#talk')
     else await page.keyboard.press('t')
     await get('#dialogue').waitFor()
     assert.match(await get('#conversation').innerText(),/55 опыта · 25 монет · 2 руды · 1 зелье/)
     await shot('dialogue')
     if(!web){
       const pausedAt=await f.evaluate(()=>window.valeSolo.now())
       await page.waitForTimeout(200)
       assert.equal(await f.evaluate(()=>window.valeSolo.now()),pausedAt)
     }
     if(mode==='quota'){
       await f.evaluate(()=>{
         const name=Object.keys(localStorage).find(k=>k.includes('.valley.')&&!k.endsWith('.previous'))
         const original=Storage.prototype.setItem
         const before=localStorage.getItem(name)
         window.checkpoint={name,before,original}
         Storage.prototype.setItem=function(key,value){
           if(name===key)throw new DOMException('quota','QuotaExceededError')
           original.call(this,key,value)
         }
       })
     }
     await click('#conversation [data-cmd=take]')
     if(mode==='quota'){
       await get('#saveError').waitFor()
       assert.ok(await f.evaluate(()=>{
         const {original,name,before}=window.checkpoint
         Storage.prototype.setItem=original
         return !!before&&localStorage.getItem(name)===before
       }))
       await shot('quota')
       await click('#retrySave')
       await get('#saveError').waitFor({state:'hidden'})
       result.checkpointRetry=true
     }
     await get('#panel').waitFor({state:'hidden'})
     if(!web&&!temporary)await f.waitForFunction(()=>Object.keys(localStorage).some(k=>k.includes('.valley.')&&JSON.parse(localStorage[k]).accepted))
     await click('#swap')
     await page.waitForTimeout(550)
     await get('#attack.lesson').waitFor({state:'attached'})
     await shot('quest')
     if(edition==='yandex'){
       await f.waitForFunction(()=>window.audio?.state==='running')
       await f.evaluate(()=>window.dispatchEvent(new Event('blur')))
       await f.waitForFunction(()=>window.audio.state==='suspended')
       await f.evaluate(()=>window.dispatchEvent(new Event('focus')))
       await f.waitForFunction(()=>window.audio.state==='running')
     }
     await click('nav [data-panel=menu]')
     await get('#menu').waitFor()
     await shot('menu')
     if(width===320){
       for(const selector of ['#toTitle','#menu [data-panel=school]']){
         const label=get(selector+' span:visible')
         assert.ok(await label.evaluate(el=>{
           const r=document.createRange()
           r.selectNodeContents(el)
           return r.getClientRects().length===1&&el.parentElement.scrollWidth<=el.parentElement.clientWidth+1
         }))
       }
     }
     await click('#menu [data-panel=routes]')
     await click('#routes [data-panel=aurora]')
     await get('#cityRoute [data-cmd=caravan]').waitFor()
     assert.equal(await get('#cityRoute [data-tab=market]').count(),web?1:0)
     await click('#back')
     if(edition==='yandex'){
       await f.evaluate(()=>{callbacks.game_api_pause();callbacks.game_api_resume()})
       assert.equal(await f.evaluate(()=>events.at(-1)),'stop')
     }
     await click('#menu [data-panel=options]')
     await get('#options').waitFor()
     await shot('options')
     await click('#back')
     await click('#toTitle')
     assert.equal(await get('#begin').innerText(),'Продолжить')
     await click('#begin')
     await get('#panel').waitFor({state:'hidden'})
     if(worker){
       result.dpr=await f.evaluate(()=>devicePixelRatio)
       const cdp=await page.context().newCDPSession(page)
       result.heap=[]
       for(let i=0;i<=20;i++){
         if(i){
           await click('nav [data-panel=menu]')
           await click('#menu [data-panel=options]')
           await click('#back')
           await page.keyboard.press('Escape')
           await get('#panel').waitFor({state:'hidden'})
         }
         if(i%5===0){
           await cdp.send('HeapProfiler.collectGarbage')
           const {usedSize}=await cdp.send('Runtime.getHeapUsage')
           result.heap.push({cycles:i,usedSize})
         }
       }
       await geometry()
     }
     if(edition==='rustore'&&width===390){
       const back=()=>f.evaluate(()=>dispatchEvent(new Event('vale-android-back',{cancelable:true})))
       assert.equal(await back(),false)
       await get('#menu').waitFor()
       assert.equal(await back(),false)
       await get('#panel').waitFor({state:'hidden'})
       result.back=true
       await f.evaluate(()=>dispatchEvent(new Event('vale-android-pause')))
       assert.ok(await f.evaluate(()=>window.valeSolo.paused))
       await f.evaluate(()=>dispatchEvent(new Event('vale-android-resume')))
       assert.ok(!await f.evaluate(()=>window.valeSolo.paused))
     }
     if(edition==='rustore'&&width===390||mode==='quota'){
       for(const [w,h] of [[320,568],[568,320],[768,1024],[844,390],[390,844]]){
         await page.setViewportSize({width:w,height:h})
         // Wait for layout and two more rendered frames after Chromium
         // applies the new viewport. A wall-clock delay can sample old WebGL frames.
         await page.waitForFunction(([w,h])=>innerWidth===w&&innerHeight===h,[w,h])
         await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>{
           requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))
         })))
         await geometry()
         await shot(w)
       }
     }
     if(!web){
       if(edition==='yandex'){
         result.sdk=await f.evaluate(()=>window.events)
         assert.equal(result.sdk.filter(e=>e==='ready').length,1)
         assert.ok(result.sdk.slice(1).every((e,i)=>e!==result.sdk[i]))
       }
       if(bridge)result.sdk=await page.evaluate(()=>window.calls)
       await page.reload()
       const next=bridge?page.frames().find(q=>q.url().startsWith('https://game.test')):page
       await next.locator('#begin').waitFor()
       assert.equal(await next.locator('#begin').innerText(),temporary?'Играть без сохранения':'Продолжить')
       if(!temporary)assert.equal(await next.evaluate(()=>window.valeSolo.profile.accepted),true)
       result.saved=!temporary
       if(edition==='yandex'&&width===1280){
         // Break each required file once on a returning visit. The retry must
         // fetch it again and recover the actual checkpoint, not a fresh hero.
         result.recoveredFiles=[]
         for(const file of ['app.js','platform.js','ui.css']){
           const path='**/nested/'+file
           await page.route(path,r=>r.fulfill({status:503,body:'Unavailable'}),{times:1})
           await page.reload()
           await get('#retryLaunch').waitFor()
           assert.match(await get('#loadText').innerText(),/Не удалось загрузить/)
           assert.equal(await get('#begin').isVisible(),false)
           assert.ok(await f.evaluate(()=>document.activeElement.id==='retryLaunch'&&!window.events.includes('ready')))
           await Promise.all([
             page.waitForResponse(r=>r.url().endsWith('/'+file)&&r.ok()),
             click('#retryLaunch')
           ])
           await get('#begin').waitFor()
           assert.equal(await get('#begin').innerText(),'Продолжить')
           assert.ok(await f.evaluate(()=>window.valeSolo.profile.accepted))
           assert.deepEqual(await f.evaluate(()=>window.events),['init','ready'])
           await click('#begin')
           await get('#loading').waitFor({state:'hidden'})
           await get('#attack.lesson').waitFor({state:'attached'})
           result.recoveredFiles.push(file)
         }
         result.recovered=true
       }
     }
   }
   assert.deepEqual(errors,[])
   result.requests=[...requests]
   assert.deepEqual(result.sizes.flatMap(s=>s.bad),[])
   console.log('pass',id)
 }catch(e){
   result.failure=e.message
   console.error('FAIL',id,e.message.slice(0,500))
   await shot('failure').catch(()=>{})
   process.exitCode=1
 }finally{
   results.push(result)
   writeFileSync(root+'/'+id+'.json',JSON.stringify(result,null,2))
   await page.close()
   server?.close()
 }
}
const matrix=[
 ['ok',911,700,false],['rustore',768,1024,true],['vk',630,600,false],
 ['yandex',390,844,true,'quota'],['yandex',390,844,true,'reject'],['vk',320,568,true],['ok',320,568,true],['vk',1200,600,false],['vk',390,844,true,'fail'],['ok',390,844,true,'fail'],
 ['vk',320,568,true,'temporary'],['ok',320,568,true,'temporary'],
 ['yandex',1280,720,false],['rustore',390,844,true],['vk',911,700,false],['ok',390,844,true],
 ['yandex',360,640,true],['rustore',360,640,true],['xsenplay',1440,900,false],['sites',1152,720,false],['offline',844,390,true],
 ['yandex',320,568,true,'fail'],['yandex',320,568,true,'timeout'],
 ['rustore',320,568,true,'denied'],['rustore',320,568,true,'corrupt']
]
try{
 for(const row of matrix)if(process.argv.length===2||process.argv.slice(2).includes(row.filter(x=>typeof x==='string'||x===row[1]).join('-')))await run(...row)
}finally{await browser.close()}
assert.ok(results.length)
