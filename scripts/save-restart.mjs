// node scripts/save-restart.mjs [older-dist/platforms]
// Run the exact platform.js from each archive. No live host or SDK request.
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {unzipSync} from 'fflate'
import {scopeFor} from '../platforms/profile.mjs'
import {recruit,upgrade} from '../shared/rules.mjs'
import {finishContract} from '../shared/tide.mjs'
import {earnedProducts} from '../shared/store.mjs'
const {chromium}=createRequire(import.meta.url)('playwright')
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,
 args:['--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND']})
const sha=s=>createHash('sha256').update(s).digest('hex')
const key='d'.repeat(32),id=sha('vale-'+key).slice(0,24)
const host='https://host.game.test',origin='https://game.test'
const current='dist/platforms'
try{
 for(const edition of ['vk','ok']){
   const context=await browser.newContext({serviceWorkers:'block'})
   const params=user=>'?vk_app_id=51&vk_user_id='+user+'&vk_platform=mobile_web'+(edition==='ok'?'&vk_client=ok':'')
   const files=[process.argv[2]||current,current].map(folder=>readFileSync(folder+'/'+edition+'.zip'))
   const code=files.map(b=>Buffer.from(unzipSync(b)['platform.js']))
   const unexpected=[]
   await context.route('**/*',route=>{
     const {origin:site,pathname:path,search}=new URL(route.request().url())
     if(site===host)return route.fulfill({contentType:'text/html',body:`<script>
       window.calls=[]
       addEventListener('message',e=>{
         const {handler,params}=e.data
         if(!handler)return
         calls.push(handler)
         if(handler==='VKWebAppInit')e.source.postMessage({type:handler+'Result',data:{result:true,request_id:params.request_id}},e.origin)
       })</script><iframe src="${origin}${path}${search}"></iframe>`})
     if(site===origin&&path.endsWith('.js'))return route.fulfill({contentType:'text/javascript',body:code[Number(path[1])]})
     if(site===origin)return route.fulfill({contentType:'text/html',body:'<script src="'+path+'.js"></script>'})
     unexpected.push(site)
     return route.abort()
   })
   const run=async(user,version,revision,cmd)=>{
     const p=await context.newPage()
     const slot='copper.'+await scopeFor(edition,params(user))+'.valley.'+id
     const hero=upgrade({...recruit(),xp:user===101?9945:340})
     delete hero.schemaVersion
     if(user===101)for(const i of [0,6,7,8,9,10,11,12,185])finishContract(hero,i)
     if(!revision)await p.addInitScript(({origin,slot,key,hero})=>{
       if(location.origin!==origin)return
       localStorage.setItem('valley.hero.0',key)
       if(localStorage.getItem(slot)===null)localStorage.setItem(slot,JSON.stringify(hero))
     },{origin,slot,key,hero})
     await p.goto(host+'/'+version+params(user))
     const frame=p.frames().find(f=>f.url().startsWith(origin))
     const data=await frame.evaluate(async({slot,revision,cmd})=>{
       const api=window.valeSolo
       await api.ready
       const ask=async(seq,revision,cmd)=>{
         const body=JSON.stringify({key:api.key,room:'valley',wire:37,session:'abcd'.repeat(3),x:0,z:-16,seq,revision,cmd})
         const r=await api.request('/play',{body})
         if(!r.ok)throw Error('status '+r.status)
         return r.json()
       }
       const before=localStorage.getItem(slot),f=await ask(1,revision,cmd)
       const ack=await ask(2,f.revision)
       return {before,raw:localStorage.getItem(slot),id:f.id,profile:f.profile,revision:f.revision,ack:ack.revision}
     },{slot,revision,cmd})
     assert.deepEqual(await p.evaluate(()=>window.calls),['VKWebAppInit'])
     await p.close()
     assert.equal(data.id,id)
     assert.equal(data.ack,1)
     assert.notEqual(data.revision,revision)
     assert.deepEqual(data.profile,JSON.parse(data.raw))
     assert.equal(data.profile.xp,hero.xp)
     assert.deepEqual(earnedProducts(data.profile),earnedProducts(hero))
     assert.equal(data.profile.accepted,user===101)
     console.log(JSON.stringify({edition,user,slot,zip:sha(files[version]),id,revision:data.revision,stored:sha(data.raw),rights:[...earnedProducts(data.profile)]}))
     return data
   }
   const old=await run(101,0,undefined,{type:'take',arg:0,nonce:'1234abcd'})
   const a=await run(101,1,old.revision)
   assert.equal(a.before,old.raw)
   assert.deepEqual(a.profile,upgrade(JSON.parse(old.raw)))
   const b=await run(202,1)
   assert.equal((await run(202,1,b.revision)).raw,b.raw)
   assert.equal((await run(101,1,a.revision)).raw,a.raw)
   assert.deepEqual(unexpected,[])
   await context.close()
 }
}finally{await browser.close()}
