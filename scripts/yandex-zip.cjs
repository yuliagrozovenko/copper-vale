// Usage: node scripts/yandex-zip.cjs dist/platforms/yandex.zip [scenario ...]
// No server. Chromium receives only ZIP files and local SDK responses.
const {chromium}=require('playwright')
const {unzipSync}=require('fflate')
const {readFileSync}=require('node:fs')
const {createHash}=require('node:crypto')
const bytes=readFileSync(process.argv[2]), files=unzipSync(bytes)
const title=Buffer.from(files['index.html']).includes('id="welcome"')
const first=title?'#begin':'nav [data-panel=menu]'
const origin='https://vale.test', url=origin+'/copy/index.html'
const mime={html:'text/html',js:'text/javascript',css:'text/css',mp3:'audio/mpeg',webp:'image/webp',txt:'text/plain'}
const args=process.env.COPPER_GL==='mesa'?['--enable-gpu','--use-gl=angle','--use-angle=gl-egl','--ignore-gpu-blocklist','--disable-software-rasterizer']:['--enable-unsafe-swiftshader','--use-angle=swiftshader']
args.push('--disable-background-networking','--disable-sync','--host-resolver-rules=MAP * ~NOTFOUND')

function install(selector){
  const d=document, $=s=>d.querySelector(s)
  window.trace=[]
  window.record=event=>{
    const b=$(selector),r=b?.getBoundingClientRect(),l=$('#loading')
    const hit=r&&d.elementFromPoint(r.x+r.width/2,r.y+r.height/2)
    const row={event,ms:Math.round(performance.now()),loader:!!l?.getClientRects().length,
      paused:!!window.valeSolo?.paused,hidden:d.hidden,hit:hit?.closest('button')?.id||hit?.id||hit?.tagName,
      action:!!(b&&b.contains(hit)&&b.onclick&&!b.disabled&&b.checkVisibility({opacityProperty:true,visibilityProperty:true}))}
    trace.push(row)
  }
  window.handlers={}
  window.emit=name=>handlers['game_api_'+name]()
  window.hideTab=value=>{
    Object.defineProperty(d,'hidden',{configurable:true,value})
    d.dispatchEvent(new Event('visibilitychange',{bubbles:true}))
  }
  d.addEventListener('click',e=>{if(e.target.closest(selector))record('input')},true)
}
function sdk(mode){
  record('sdk')
  window.YaGames={async init(){
    record('init')
    if(mode==='refuse')throw Error('test отказ')
    if(['delayed','late-init','hidden','paused'].includes(mode))await new Promise(done=>window.release=done)
    record('resolved')
    return {environment:{i18n:{lang:'ru'}},on(name,cb){
      record(name);handlers[name]=cb
      if(name==='game_api_pause'&&mode==='paused')cb()
    },features:{
      LoadingAPI:mode==='no-ready'?{}:{ready:()=>record('ready')},
      GameplayAPI:{start:()=>record('start'),stop:()=>record('stop')}
    }}
  }}
}
const run=async(browser,mode)=>{
 const mobile=mode==='touch',viewport=mobile?{width:390,height:844}:{width:1280,height:720}
 const page=await browser.newPage({viewport,hasTouch:mobile,isMobile:mobile,serviceWorkers:'block'})
 const attempts=[],errors=[],problems=[]
 let loads=0,releaseScript,retried=false
 const gate=new Promise(done=>releaseScript=done)
 const check=(ok,msg)=>{if(!ok)problems.push(msg)}
 const log=()=>page.evaluate(()=>trace)
 const events=async()=> (await log()).map(e=>e.event)
 const wait=(event,n=1)=>page.waitForFunction(([name,count])=>trace.filter(t=>t.event===name).length>=count,[event,n],{timeout:48000})
 const act=s=>mobile?page.locator(s).tap():page.locator(s).click()
 const menu='nav [data-panel=menu]'
 page.setDefaultTimeout(30000)
 page.on('pageerror',e=>errors.push(e.message))
 await page.addInitScript(install,first)
 await page.route('**/*',async route=>{
   const {origin:base,pathname:p}=new URL(route.request().url())
   if(base===origin&&p==='/sdk.js'){
     const which=++loads===1?mode:'fast'
     if(which==='missing')return route.abort()
     if(which==='late-script'||which==='delayed-script')await gate
     const body=which==='empty'?'': '('+sdk.toString()+')('+JSON.stringify(which)+')'
     return route.fulfill({contentType:mime.js,body})
   }
   const name=p.slice('/copy/'.length)
   if(base===origin&&p.startsWith('/copy/')&&Object.hasOwn(files,name))
     return route.fulfill({contentType:mime[name.split('.').pop()],body:Buffer.from(files[name])})
   errors.push('unexpected request '+p)
   return route.abort()
 })
 try{
   await page.goto(url,{waitUntil:'commit'})
   if(mode==='delayed-script'){
     await page.waitForFunction(()=>!!window.valeSolo)
     await page.waitForTimeout(500)
     await page.evaluate(()=>record('waiting-sdk'))
     check((await events()).join()==='waiting-sdk'&&(await log())[0].loader,'did not wait for SDK')
     releaseScript()
   }
   if(['delayed','hidden','late-init','paused'].includes(mode)){
     await wait('init')
     await page.waitForTimeout(600)
     await page.evaluate(()=>record('pending'))
     const pending=(await log()).at(-1)
     check(pending.loader&&!pending.action&&!(await events()).includes('ready'),'early interaction')
     if(mode==='hidden')await page.evaluate(()=>hideTab(true))
     if(mode!=='late-init')await page.evaluate(()=>release())
   }
   if(['missing','empty','no-ready','refuse','late-script','late-init'].includes(mode)){
     await page.waitForFunction(()=>document.querySelector('#retryLaunch:not([hidden])')||/недоступна/.test(document.querySelector('#loadText')?.textContent)||trace.some(t=>t.event==='ready'),null,{timeout:mode==='late-script'?17000:25000})
     await page.evaluate(()=>record('failure'))
     if(mode==='late-init')await page.evaluate(()=>release())
     if(mode==='late-script'){releaseScript();await wait('sdk')}
     await page.waitForTimeout(150)
     const before=await events()
     check(!before.includes('ready')&&!before.includes('start'),'failed launch sent ready/start')
     check(!before.includes('game_api_pause')&&!before.includes('game_api_resume'),'failed launch subscribed')
     check(before.filter(e=>e==='init').length===(['missing','empty','late-script'].includes(mode)?0:1),'bad init count on failure')
     check(await page.evaluate(()=>localStorage.length===0),'failed launch wrote storage')
     check(await page.locator('#retryLaunch').isVisible(),'no retry button')
     if(!await page.locator('#retryLaunch').isVisible())throw Error('no retry')
     check(await page.evaluate(()=>document.activeElement.id==='retryLaunch'),'retry not focused')
     attempts.push(await log())
     await Promise.all([page.waitForEvent('framenavigated'),act('#retryLaunch')])
     retried=true
   }
   if(mode==='hidden'||mode==='paused'){
     await wait('game_api_resume')
     if(title)await page.locator('#begin').waitFor()
     await page.waitForTimeout(430)
     if(title)await act(first)
     await page.evaluate(()=>record('blocked'))
     check(!(await events()).includes('ready'),'ready while paused')
     if(title)check(await page.locator('#welcome[open]').isVisible(),'paused input accepted')
     await page.evaluate(()=>{
       dispatchEvent(new Event('blur'))
       if(document.hidden)hideTab(false)
       else emit('resume')
       record('blurred')
     })
     check(!(await events()).includes('ready'),'ready while blurred')
     await page.evaluate(()=>dispatchEvent(new Event('focus')))
   }
   await wait('ready')
   const atReady=(await log()).find(e=>e.event==='ready')
   check(!atReady.loader&&atReady.action&&!atReady.hidden&&!atReady.paused,'ready before usable control')
   if(title){
     check(!(await events()).includes('start'),'gameplay in title')
     check(await page.locator('#begin').innerText()==='Играть','wrong first action')
     if(retried)return
     await act(first)
     await page.locator('#welcome').waitFor({state:'hidden'})
   }
   await act(menu)
   await page.locator('#panel[open] #menu:not([hidden])').waitFor()
   await page.evaluate(()=>record('menu'))
   await act('#exit')
   await wait('start')
   await page.waitForFunction(()=>trace.filter(t=>t.event==='start').length>trace.filter(t=>t.event==='stop').length)
   await page.evaluate(()=>{
     emit('pause');emit('pause');hideTab(true);dispatchEvent(new Event('blur'));emit('resume')
     hideTab(false);record('overlap')
   })
   const t=await log(),starts=t.filter(e=>e.event==='start').length
   check(t.at(-1).paused&&t.at(-2).event==='stop','overlapping pauses released early')
   await page.evaluate(()=>{dispatchEvent(new Event('focus'));emit('resume')})
   await wait('start',starts+1)
   await page.evaluate(()=>{hideTab(true);record('hidden');hideTab(false)})
   await wait('start',starts+2)
   await page.evaluate(()=>{dispatchEvent(new Event('pagehide'));record('pagehide');dispatchEvent(new Event('pageshow'))})
   await wait('start',starts+3)
   const tail=(await events()).filter(e=>['start','stop'].includes(e)).slice(-7)
   check(tail.join()==='start,stop,start,stop,start,stop,start','unbalanced pause/resume')
 }catch(e){
   problems.push(e.message.split('\n')[0])
 }finally{
   releaseScript()
   const trace=await log().catch(()=>[])
   attempts.push(trace)
   const order=trace.map(t=>t.event)
   if(!retried){
     check(order.includes('input')&&order.includes('menu'),'action did not open the menu')
     const input=trace.find(t=>t.event==='input'&&!t.paused)
     check(input?.action&&!input.loader&&input.ms>=trace.find(t=>t.event==='ready')?.ms,'first active input not reachable')
   }
   for(const name of ['init','resolved','ready'])check(order.filter(e=>e===name).length===1,'expected one '+name)
   check(order.indexOf('resolved')<order.indexOf('ready'),'ready before resolution')
   check(trace.filter(t=>t.event==='start').every(t=>!t.loader&&!t.paused),'start under loader/pause')
   check(loads===attempts.length,'unexpected SDK loads')
   check(!order.includes('start')||order.indexOf('start')>order.indexOf('ready'),'start before ready')
   check(!errors.length,errors.join(', '))
   await page.close()
   console.log(JSON.stringify({mode,viewport,first,loads,problems,attempts}))
   if(problems.length)process.exitCode=1
 }
}
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,args})
 try{
   console.log(JSON.stringify({sha256:createHash('sha256').update(bytes).digest('hex'),chromium:browser.version(),first}))
   const cases=process.argv.slice(3)
   for(const mode of cases.length?cases:['fast','touch','delayed','delayed-script','paused','hidden','refuse','missing','empty','no-ready','late-init','late-script'])await run(browser,mode)
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
