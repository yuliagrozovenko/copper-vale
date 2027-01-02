// Run after node build.mjs. Serve the compiled worker and a synthetic room
// entirely through browser interception, including the host identity change.
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {setTimeout as delay} from 'node:timers/promises'
import {localDB} from '../localdb.mjs'
import {readRealm} from '../battle.mjs'
import worker from '../dist/server/index.js'
const {chromium}=createRequire(import.meta.url)('playwright')
const args=process.env.COPPER_GL==='mesa'?['--enable-gpu','--use-gl=angle','--use-angle=gl-egl','--ignore-gpu-blocklist','--disable-software-rasterizer']:['--use-angle=swiftshader','--enable-unsafe-swiftshader']
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,args:[...args,'--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND']})
const DB=localDB(),origin='https://game.test',room='valley'
const world=()=>readRealm(DB.prepare('SELECT state FROM realms WHERE room=?').bind(room).first().state)
let user='reader',reader,author,seq=0,switched=false
const headers=name=>({'content-type':'application/json','oai-authenticated-user-id':name})
async function say(who,text){
 const body=JSON.stringify({room,key:'d'.repeat(32),wire:37,session:'e'.repeat(12),seq:++seq,x:0,z:-16,
   cmd:{type:'chat',arg:text,nonce:String(seq).padStart(8,'0')}})
 const r=await worker.fetch(new Request(origin+'/play',{method:'POST',headers:headers(who),body}),{DB})
 assert.equal(r.status,200)
 const f=await r.json()
 assert.equal(world().chat.at(-1).text,text)
 return f.id
}
try{
 const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,serviceWorkers:'block'})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.setDefaultTimeout(50000)
 await p.route('**/*',async route=>{
   const q=route.request(),url=new URL(q.url())
   if(url.origin!==origin){errors.push(url.origin);return route.abort()}
   const body=q.postData()||undefined
   if(body&&JSON.parse(body).cmd?.type==='chat')user='new'
   const r=await worker.fetch(new Request(q.url(),{method:q.method(),headers:headers(user),body}),{DB})
   const bytes=Buffer.from(await r.arrayBuffer())
   if(url.pathname==='/play'){
     const reply=JSON.parse(bytes)
     if(reply.id)reader??=reply.id
     if(reply.reports)errors.push('reports disclosed')
     if(reply.accountChanged&&r.status===409)switched=true
   }
   return route.fulfill({status:r.status,headers:Object.fromEntries(r.headers),body:bytes})
 })
 async function open(){
   await p.goto(origin)
   await p.locator('#begin').tap()
   await p.locator('#loading').waitFor({state:'hidden'})
   await p.locator('#chatBtn').tap()
   await p.locator('#phrase').waitFor()
 }
 const row=text=>p.locator('#chatList p').filter({hasText:text})
 await open()
 author=await say('author','Проверка очереди')
 const first=row('Проверка очереди')
 await first.getByText('Пожаловаться').tap()
 for(let i=0;i<100&&!world().reports?.length;i++)await delay(100)
 const queue=world().reports
 assert.equal(queue?.length,1)
 const [{by,from,text,sent}]=queue
 assert.deepEqual({by,from,text,sent},{by:author,from:reader,text:'Проверка очереди',sent:world().chat.at(-1).at})
 console.log('PASS report in room queue')
 await first.locator('button[title]').tap()
 await first.waitFor({state:'hidden'})
 await p.locator('#exit').tap()
 await delay(2100)
 assert.equal(await say('author','Скрытая реплика'),author)
 await say('control','Видимая реплика')
 await p.locator('#chatBtn').tap()
 for(const visit of ['reopen','reload']){
   if(visit==='reload')await open()
   await row('Видимая реплика').waitFor()
   assert.equal(await row('Скрытая реплика').count(),0)
   assert.equal(await first.count(),0)
   console.log('PASS block '+visit)
 }
 await p.locator('#phrase').fill('Черновик прежнего игрока')
 await p.locator('#phrase').press('Enter')
 await p.getByText(/Аккаунт изменился/).waitFor()
 assert.ok(switched)
 assert.equal(await p.locator('#phrase').inputValue(),'')
 assert.equal(world().chat.length,3)
 assert.deepEqual(world().reports,queue)
 assert.deepEqual(errors,[])
 console.log('PASS identity switch before command, no draft sent into the new account')
}finally{await browser.close()}
