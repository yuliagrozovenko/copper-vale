import test from 'node:test'
import assert from 'node:assert/strict'
import {compile} from '../build.mjs'
import {handle} from '../server.mjs'

test('Повторная загрузка клиента проверяет версии файлов без повторной передачи',async()=>{
 const files=await compile()
 const get=(path,condition='',method='GET')=>handle(new Request('https://game.local'+path,{method,headers:{'if-none-match':condition}}),{},files)
 const etags=new Set()
 for(const path of ['/','/app.js','/ui.css','/hanami.webp','/inquisitor.webp','/cantor.webp','/abbey.webp','/tracker.webp','/moonhunter.webp','/dreamer.webp','/dream.webp','/iris.webp','/zephyr.webp','/aeronaut.webp','/fulgur.webp','/vanguard.webp','/maestro.webp','/music03.mp3']){
   const first=await get(path)
   assert.equal(first.status,200)
   const tag=first.headers.get('etag')
   assert.match(tag,/^W\/"[0-9a-f]{64}"$/)
   assert.ok(!etags.has(tag));etags.add(tag)
   const size=(await first.arrayBuffer()).byteLength
   assert.ok(size>1000)
   for(const condition of [tag,'"old", '+tag.slice(2),'*']){
     const cached=await get(path,condition)
     assert.equal(cached.status,304)
     assert.equal(cached.body,null)
     assert.equal(cached.headers.get('etag'),tag)
     assert.equal(cached.headers.get('cache-control'),first.headers.get('cache-control'))
   }
   assert.equal((await get(path,'W/"stale"')).status,200)
   assert.equal((await get(path,'','HEAD')).body,null)
 }
 for(const service of ['/play','/presence']){
   const r=await get(service,'*')
   assert.equal(r.status,405)
   assert.equal(r.headers.get('cache-control'),'no-store')
 }
})
