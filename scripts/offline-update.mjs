// A bad upgrade must leave the active version and the user's save readable.
import {createRequire} from 'node:module'
import {createServer} from 'node:http'
import {once} from 'node:events'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {unzipSync} from 'fflate'
import assert from 'node:assert/strict'
import {offlineBundle} from '../platforms/offline.mjs'
const {chromium}=createRequire(import.meta.url)('playwright')
const bytes=readFileSync('dist/offline.zip')
const original=unzipSync(bytes)
const update={...original}
delete update['offline.js']
delete update['cache.js']
update['index.html']=Buffer.from(Buffer.from(original['index.html']).toString().replace('<script src="./cache.js"></script>',''))
update['licenses.txt']=Buffer.concat([original['licenses.txt'],Buffer.from('\nTest revision two\n')])
offlineBundle(update)
let next=false,fail=false
const server=createServer((req,res)=>{
  const name=req.url.slice(1)||'index.html'
  const files=next?update:original
  if(!Object.hasOwn(files,name)||fail&&name==='ui.css'){res.writeHead(404);return res.end()}
  const mime={js:'text/javascript',html:'text/html',css:'text/css',webp:'image/webp',mp3:'audio/mpeg',txt:'text/plain'}
  res.writeHead(200,{'content-type':mime[name.split('.').at(-1)],'cache-control':'no-cache'})
  res.end(files[name])
}).listen(0,'127.0.0.1')
await once(server,'listening')
const browser=await chromium.launch({executablePath:process.env.CHROMIUM})
try{
  const context=await browser.newContext()
  const open=async()=>{
    const page=await context.newPage()
    await page.goto('http://127.0.0.1:'+server.address().port+'/')
    await page.locator('#cacheState').filter({hasText:'без сети'}).waitFor({state:'attached'})
    return page
  }
  const first=await open()
  await first.locator('#begin').waitFor()
  const key=await first.evaluate(()=>localStorage.getItem('valley.hero.0'))
  assert.ok(key)
  const old=await open()
  await old.locator('#retryLaunch').waitFor()
  assert.match(await old.locator('#loadText').innerText(),/другой вкладке/)
  assert.ok(await old.evaluate(()=>!!navigator.serviceWorker.controller))
  const attempt=()=>old.evaluate(async()=>{
    const registration=await navigator.serviceWorker.ready
    const state=await new Promise((resolve,reject)=>{
      const timer=setTimeout(()=>reject(Error('no worker state')),25000)
      registration.addEventListener('updatefound',()=>{
        const worker=registration.installing
        worker.addEventListener('statechange',()=>{
          if(['installed','redundant'].includes(worker.state)){
            clearTimeout(timer)
            resolve(worker.state)
          }
        })
      },{once:true})
      registration.update().catch(reject)
    })
    return state
  })
  const revision=p=>p.evaluate(async()=>(await (await fetch('licenses.txt')).text()).includes('Test revision two'))
  next=fail=true
  assert.equal(await attempt(),'redundant')
  assert.equal(await revision(old),false)
  fail=false
  assert.equal(await attempt(),'installed')
  assert.equal(await revision(old),false)
  await first.close()
  await old.close()
  const latest=await open()
  await latest.reload()
  await latest.locator('#begin').waitFor()
  assert.ok(await revision(latest))
  assert.equal(await latest.evaluate(()=>localStorage.getItem('valley.hero.0')),key)
  assert.equal(await latest.evaluate(async()=>(await caches.keys()).filter(k=>k.startsWith('copper-vale:')).length),1)
  const proof={sha256:createHash('sha256').update(bytes).digest('hex'),browser:browser.version(),secondTabBlocked:true,brokenUpdateRejected:true,oldTabIntact:true,newRevisionActive:true,deviceKeyIntact:true}
  mkdirSync('dist/qa',{recursive:true})
  writeFileSync('dist/qa/cache-check.json',JSON.stringify(proof,null,2))
  console.log(proof)
}finally{await browser.close();server.close()}
