// Node + Playwright. Only ZIP assets, compiled browser clients and synthetic local responses.
import {createRequire} from 'node:module'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {unzipSync} from 'fflate'
import {compile} from '../build.mjs'
import {scopeFor} from '../platforms/profile.mjs'
import {recruit,upgrade,level} from '../shared/rules.mjs'
import {simulate,createRealm} from '../battle.mjs'
import {depths} from '../shared/wire.mjs'
const {chromium}=createRequire(import.meta.url)('playwright')
const args=process.env.COPPER_GL==='mesa'?['--enable-gpu','--use-gl=angle','--use-angle=gl-egl','--ignore-gpu-blocklist','--disable-software-rasterizer']:['--use-angle=swiftshader','--enable-unsafe-swiftshader']
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,args:[...args,'--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND']})
const digest=s=>createHash('sha256').update(s).digest('hex')
const key='1234567890abcdef'.repeat(2),origin='https://game.test',host='https://host.game.test'
const id=who=>digest('test-player-'+who).slice(0,24)
const profile=who=>upgrade({...recruit(),xp:who==='A'?340:who==='B'?1120:80,coins:who==='A'?71:153})
const bridge=src=>`<script>addEventListener('message',e=>{
 const {handler,params}=e.data
 if(handler==='VKWebAppInit')e.source.postMessage({type:handler+'Result',data:{result:true,request_id:params.request_id}},e.origin)
})</script><iframe style="border:0;position:fixed;inset:0;width:100%;height:100%" src="${src}"></iframe>`
async function run(edition){
 const net=['vk','ok'].includes(edition),portal=edition==='xsenplay',web=portal||edition==='sites'
 const local=web?null:unzipSync(readFileSync(edition==='offline'?'dist/offline.zip':'dist/platforms/'+edition+'.zip'))
 const assets=web?await compile({xsenplay:portal}):{}
 const ctx=await browser.newContext({viewport:{width:880,height:560},serviceWorkers:'block'})
 ctx.setDefaultTimeout(45000)
 const issues=[],events=[],saves={},slots={}
 const check=(ok,msg)=>{if(!ok)issues.push(msg)}
 const params=who=>net?'?vk_app_id=51&vk_user_id='+(who==='A'?101:202)+'&vk_platform=desktop_web'+(edition==='ok'?'&vk_client=ok':''):''
 const url=who=>(net?host:origin)+'/index.html'+params(who)
 let resumed
 let owner='A',responses=0,checks=0
 const snapshots={},revisions=[]
 const fixture=who=>{
   const actor=id(who)
   const state=simulate(createRealm(),actor,{x:0,z:-16,c:0,n:1},profile(who),Date.now())
   return JSON.stringify(depths({...state,member:true,portrait:1},undefined,'revision-'+who))
 }
 for(const who of ['A','B']){
   if(web){snapshots[who]=fixture(who);continue}
   if(!net&&who==='B')continue
   const scope=await scopeFor(edition,params(who))
   const slot='copper.'+scope+'.valley.'+digest('vale-'+key).slice(0,24)
   slots[who]=slot
   saves[slot]=JSON.stringify(profile(who))
   saves[slot+'.previous']=JSON.stringify(profile('guest'))
 }
 if(net){
   check(slots.A!==slots.B,'same slot')
   const guest='copper.'+edition+'.valley.'+digest('vale-'+key).slice(0,24)
   saves[guest]=JSON.stringify(profile('guest'))
 }
 await ctx.route('**/*',async route=>{
   const req=route.request(),u=new URL(req.url()),path=u.pathname
   if(u.origin===host&&net)return route.fulfill({contentType:'text/html',body:bridge(origin+path+u.search)})
   if(u.origin===origin&&path==='/seed')return route.fulfill({contentType:'text/html',body:'<title>fixture</title>'})
   if(portal&&u.hostname==='xsenplay.ru'&&path==='/xp-api/copper/check'){
     if(req.method()==='POST')checks++
     return route.fulfill({headers:{'access-control-allow-origin':origin,'access-control-allow-credentials':'true','access-control-allow-headers':'content-type'},json:{account:{id:owner},ticket:owner.repeat(43)}})
   }
   if(web&&((portal&&u.hostname==='xsenplay.ru'&&path==='/account/')||(!portal&&u.origin===origin&&path==='/signout-with-chatgpt'))){
     events.push('host-exit')
     return route.fulfill({contentType:'text/html',body:'<title>host</title>'})
   }
   if(u.origin!==origin){issues.push('unexpected origin');return route.abort()}
   if(web&&path==='/play'){
     const body=req.postDataJSON()
     if(body.leave)return route.fulfill({json:{ok:true}})
     if(body.cmd)issues.push('draft sent as command')
     if(portal)check(req.headers().authorization==='Bearer '+owner.repeat(43),'wrong account at play')
     if(body.revision&&!revisions.includes(body.revision))revisions.push(body.revision)
     responses++
     return route.fulfill({contentType:'application/json',body:snapshots[owner]})
   }
   if(web&&assets[path]){
     const [contentType,body]=assets[path]
     return route.fulfill({contentType,body:Buffer.from(body,/^(audio|image)/.test(contentType)?'base64':'utf8')})
   }
   if(edition==='yandex'&&path==='/sdk.js')return route.fulfill({contentType:'text/javascript',body:'window.YaGames={init:async()=>({on(){},features:{LoadingAPI:{ready(){}}}})}'})
   const name=path.slice(1),types={html:'text/html',js:'text/javascript',css:'text/css',webp:'image/webp',mp3:'audio/mpeg'}
   if(local&&Object.hasOwn(local,name))return route.fulfill({contentType:types[name.split('.').at(-1)],body:Buffer.from(local[name])})
   issues.push('unexpected path '+path)
   return route.abort()
 })
 const open=async(who,busy=false)=>{
   const p=await ctx.newPage()
   p.on('pageerror',e=>issues.push(e.message))
   await p.goto(url(who))
   const f=net?p.frames().find(f=>f.url().startsWith(origin)):p.mainFrame()
   if(busy){
     await f.locator('#retryLaunch').waitFor()
     check((await f.locator('#loadText').innerText()).includes('другой вкладке')&&!await f.locator('#begin').isVisible(),'busy')
     events.push('busy');return {p,f}
   }
   await f.locator('#begin').waitFor()
   return {p,f}
 }
 const title=async(f,who,muted)=>{
   const summary=await f.locator('#summary').innerText()
   check(summary.includes('Уровень '+level(profile(who).xp)+' '),'summary '+who)
   check((await f.locator('#titleMute').getAttribute('aria-pressed'))===String(muted),'mute '+who)
   events.push(who+' title')
 }
 const start=async(f,who)=>{
   await f.locator('#begin').click()
   await f.locator('#loading').waitFor({state:'hidden'})
   check(await f.locator('#level').innerText()===String(level(profile(who).xp)),'world '+who)
   check((await f.locator('#phrase').inputValue())===''&&(await f.locator('#routeSearch').inputValue())==='','draft '+who)
   events.push(who+' world')
 }
 const options=async(f,want,change)=>{
   await f.locator('nav [data-panel=menu]').click()
   await f.locator('#menu [data-panel=options]').click()
   const field=f.locator('#lighting')
   const actual=await field.inputValue()
   check(actual===want,'lighting '+actual+' expected '+want)
   const music=f.locator('#music')
   const value=want==='day'?'0':want==='dawn'?'100':'32'
   check(await music.inputValue()===value,'volume '+want)
   if(change){
     await field.selectOption(change)
     await music.press(change==='day'?'Home':'End')
   }
   await f.locator('#exit').click()
 }
 const unchanged=async f=>{
   const equal=await f.evaluate(data=>Object.entries(data).every(([k,v])=>localStorage.getItem(k)===v),saves)
   check(equal,'changed primary, reserve or guest')
   check(await f.evaluate(()=>localStorage.getItem('valley.hero.0'))===key,'device key changed')
   check(await f.evaluate(()=>!Object.values(localStorage).some(v=>/draft-[AB]/.test(v))),'draft persisted')
 }
 try{
   const setup=await ctx.newPage()
   await setup.goto(origin+'/seed')
   await setup.evaluate(data=>{for(const [k,v] of Object.entries(data))localStorage.setItem(k,v)},{'valley.hero.0':key,...saves})
   await setup.close()
   const a=await open('A')
   if(!web){
     await title(a.f,'A',false)
     await a.f.locator('#titleMute').click()
     const locked=await open('A',true)
     await unchanged(locked.f)
     if(net){const other=await open('B');await title(other.f,'B',false);await other.p.close()}
     if(net){
       await start(a.f,'A')
       await options(a.f,'auto','day')
       await a.f.locator('nav [data-panel=menu]').click()
       await a.f.locator('#menu [data-panel=routes]').click()
       await a.f.locator('#routeSearch').fill('draft-A')
     }
     await unchanged(a.f)
     await a.p.close()
     await locked.f.locator('#retryLaunch').click()
     await locked.f.locator('#begin').waitFor()
     await title(locked.f,'A',true)
     await locked.p.close()
     events.push('exit')
   }else{
     await start(a.f,'A')
     await options(a.f,'auto','day')
     await a.f.locator('#chatBtn').click()
     await a.f.locator('#phrase').fill('draft-A')
     await a.f.locator('#exit').click()
     await a.f.locator('nav [data-panel=menu]').click()
     await a.f.locator('#menu [data-panel=account]').click()
     await a.f.locator('#auth a').click()
     await a.p.waitForURL(/account\/|signout-with-chatgpt/)
     await a.p.close()
     check(events.includes('host-exit'),'missing account handoff')
   }
   if(net||web){
     owner='B'
     const b=await open('B')
     if(net)await title(b.f,'B',false)
     await start(b.f,'B')
     await options(b.f,'auto','dawn')
     await unchanged(b.f)
     await b.p.close()
     const again=await open('B')
     if(net)await title(again.f,'B',false)
     await start(again.f,'B')
     await options(again.f,'dawn')
     if(web){
       await again.f.locator('#chatBtn').click()
       await again.f.locator('#phrase').fill('draft-B')
       owner='A'
       await again.p.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')))
       await again.p.waitForFunction(()=>!document.querySelector('#retryLaunch').hidden||document.querySelector('#online').textContent==='Аккаунт изменился'||document.querySelector('#level').textContent==='4')
       check(await again.f.locator('#phrase').inputValue()==='','stale draft')
       check(await again.f.locator('#retryLaunch').isVisible()&&!await again.f.locator('#level').isVisible(),'old world interactive')
       events.push('live change')
       if(await again.f.locator('#retryLaunch').isVisible()){
         const n=responses
         await again.p.keyboard.press('Escape')
         await again.p.waitForTimeout(600)
         check(n===responses&&!await again.f.locator('#panel').isVisible(),'retired client still active')
         await again.f.locator('#retryLaunch').click()
         await again.p.locator('#begin').waitFor()
         resumed={p:again.p,f:again.p.mainFrame()}
         events.push('retry')
       }
     }
     if(!resumed)await again.p.close()
   }
   owner='A'
   const back=resumed??await open('A')
   if(!web)await title(back.f,'A',true)
   if(net||web){await start(back.f,'A');await options(back.f,'day')}
   await unchanged(back.f)
   if(web)for(const who of ['A','B']){
     const frame=JSON.parse(snapshots[who])
     check(frame.id===id(who)&&frame.revision==='revision-'+who&&frame.profile.xp===profile(who).xp&&frame.profile.coins===profile(who).coins,'fixture')
   }
   await back.p.close()
   if(web)check(['A','B'].every(who=>revisions.includes('revision-'+who)),'missing revision acknowledgement')
 }catch(e){issues.push(e.message.slice(0,380))}finally{
   await ctx.close()
   console.log(JSON.stringify({edition,events,checks,responses,revisions,issues}))
   if(issues.length)process.exitCode=1
 }
}
try{
 const list=process.argv.slice(2)
 for(const mode of list.length?list:['vk','ok','xsenplay','sites','offline','yandex','rustore'])await run(mode)
}finally{await browser.close()}
