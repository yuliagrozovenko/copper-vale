import {createHash} from 'node:crypto'

// Dedicated static Web edition only. Never intercept traffic on a partner origin.
export function offlineBundle(bundle){
  const html=Buffer.from(bundle['index.html']).toString()
  bundle['index.html']=Buffer.from(html.replace('</body>', '<script src="./cache.js"></script></body>'))
  bundle['cache.js']=Buffer.from(`
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./offline.js').then(()=>navigator.serviceWorker.ready)
    .then(()=>{ document.getElementById('cacheState').textContent='Игра доступна без сети в этом браузере.' })
    .catch(()=>{})
}
`)
  const hash=createHash('sha256')
  for(const [name,bytes] of Object.entries(bundle))hash.update(name).update(bytes)
  bundle['offline.js']=Buffer.from(`
const prefix='copper-vale:'+self.registration.scope+':'
const version=prefix+'${hash.digest('hex')}'
const names=${JSON.stringify(Object.keys(bundle))}
const assets=new Set(names.map(name=>new URL(name,self.registration.scope).href))
self.addEventListener('install',e=>e.waitUntil(caches.open(version).then(cache=>cache.addAll(
  Array.from(assets,url=>new Request(url,{cache:'reload'}))
))))
// Do not skip waiting. Old tabs must finish with their own complete version.
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(
  keys.filter(k=>k.startsWith(prefix)&&k!==version).map(k=>caches.delete(k))
))))
self.addEventListener('fetch',e=>{
  const url=new URL(e.request.url)
  if(e.request.method!=='GET')return
  url.search=''
  if(url.href===self.registration.scope)url.pathname+='index.html'
  if(assets.has(url.href))e.respondWith(caches.open(version).then(c=>c.match(url.href)).then(hit=>hit||Response.error()))
})
`)
}
