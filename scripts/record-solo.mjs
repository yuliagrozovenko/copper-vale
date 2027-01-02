// Record actual frames of the Yandex ZIP under a local SDK fixture, without audio.
import {createRequire} from 'node:module'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {unzipSync} from 'fflate'
import {createHash} from 'node:crypto'
const {chromium}=createRequire(import.meta.url)('playwright')
const bytes=readFileSync('dist/platforms/yandex.zip')
const files=unzipSync(bytes)
const portrait=process.argv.includes('--portrait')
const out=portrait?'dist/qa/recording-mobile':'dist/qa/recording'
const name=portrait?'dist/qa/gameplay-9x16.mp4':'dist/qa/gameplay-16x9.mp4'
const proof=portrait?'dist/qa/gameplay-mobile.sha256':'dist/qa/gameplay.sha256'
mkdirSync(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:process.env.COPPER_GL==='mesa'?['--enable-gpu','--use-gl=angle','--use-angle=gl-egl','--ignore-gpu-blocklist','--disable-software-rasterizer']:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
  const page=await browser.newPage({viewport:portrait?{width:450,height:800}:{width:800,height:450},isMobile:portrait,hasTouch:portrait})
  page.setDefaultTimeout(90000)
  await page.route('**/*',r=>{
    const n=new URL(r.request().url()).pathname.slice(1)
    if(n==='sdk.js')return r.fulfill({contentType:'text/javascript',body:'window.YaGames={init:async()=>({on(){},features:{LoadingAPI:{ready(){}}}})}'})
    const mime={html:'text/html',js:'text/javascript',css:'text/css',mp3:'audio/mpeg',webp:'image/webp'}
    if(!Object.hasOwn(files,n))return r.abort()
    return r.fulfill({contentType:mime[n.split('.').at(-1)],body:Buffer.from(files[n])})
  })
  await page.addInitScript(()=>{
    localStorage.setItem('valley.weather','clear')
    localStorage.setItem('valley.lighting','sunset')
    localStorage.setItem('vale.muted','1')
  })
  await page.goto('https://game.test/index.html')
  await page.click('#begin')
  await page.waitForSelector('#talk')
  if(portrait)await page.tap('#talk')
  else await page.keyboard.press('t')
  await page.click('#conversation [data-cmd=take]')
  await page.waitForSelector('#panel',{state:'hidden'})
  const cdp=await page.context().newCDPSession(page)
  let frames=0
  cdp.on('Page.screencastFrame',({sessionId,data})=>{
    writeFileSync(out+'/'+String(++frames).padStart(4,'0')+'.jpg',Buffer.from(data,'base64'))
    void cdp.send('Page.screencastFrameAck',{sessionId}).catch(()=>{})
    if(frames%30===0)console.log('frames',frames)
  })
  await cdp.send('Page.startScreencast',{format:'jpeg',quality:95,everyNthFrame:1})
  await page.evaluate(()=>new Promise(resolve=>{
    let n=0
    const press=(code,on)=>dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{code}))
    function frame(){
      n++
      if(n===3)press('KeyW',true)
      if(n===10)press('KeyF',true)
      if(n===22)press('KeyW',false)
      if(n===28)press('KeyC',true)
      if(n===29)press('KeyC',false)
      if(n===40)press('KeyF',false)
      if(n===45)press('KeyQ',true)
      if(n===46)press('KeyQ',false)
      if(n===49)press('KeyF',true)
      if(n===67)press('KeyF',false)
      if(n===70)press('KeyW',true)
      if(n===81)press('Space',true)
      if(n===82)press('Space',false)
      if(n===109)press('KeyW',false)
      if(n===113)press('KeyE',true)
      if(n===114)press('KeyE',false)
      if(n>=130)return resolve()
      requestAnimationFrame(frame)
    }
    requestAnimationFrame(frame)
  }))
  await cdp.send('Page.stopScreencast')
  console.log('frames',frames)
  if(frames<40)throw Error('Not enough frames for a clip')
  execFileSync('ffmpeg',['-v','error','-y','-framerate',String(Math.ceil(frames/11)),'-start_number','1','-i',out+'/%04d.jpg','-frames:v',String(Math.floor(frames*25/Math.ceil(frames/11))),'-vf','fps=25,format=yuv420p','-c:v','libx264','-crf','17','-an','-movflags','+faststart',name])
  writeFileSync(proof,createHash('sha256').update(bytes).digest('hex'))
}finally{await browser.close()}
