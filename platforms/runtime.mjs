import {privateRealm} from './local.mjs'
import {preview,scopeFor} from './profile.mjs'

let api,loaded=false,playing=false,background=false,platformPaused=false,blurred=false
let menu=false,frozen=0,elapsed=0
const now=()=> (frozen||Date.now())-elapsed
const runtime=window.valeSolo={
  paused:false,
  onPause(){},
  menu(value){menu=value;updateVisibility()},
  request:(...args)=>request(...args),
  now,
  visible(){
    if(loaded)return
    if(__EDITION__==='yandex'&&runtime.paused){
      waitingForResume=true
      return
    }
    loaded=true
    signal('LoadingAPI','ready')
  },
  playing(on){
    on=on&&loaded&&!runtime.paused&&!menu
    if(playing===on)return
    playing=on
    signal('GameplayAPI',on?'start':'stop')
  }
}
let request,waitingForResume=false
function signal(feature,method){
  try{Promise.resolve(api?.features?.[feature]?.[method]?.()).catch(()=>{})}catch{}
}
function updateVisibility(){
  const paused=document.hidden||background||platformPaused||blurred
  if(paused||menu){
    if(!frozen)frozen=Date.now()
    runtime.playing(false)
  }else if(frozen){
    elapsed+=Date.now()-frozen
    frozen=0
  }
  if(paused===runtime.paused)return
  runtime.paused=paused
  runtime.onPause(paused)
  if(__EDITION__==='yandex'&&!paused&&waitingForResume){
    waitingForResume=false
    runtime.visible()
  }
}
document.addEventListener('visibilitychange',updateVisibility)
addEventListener('blur',()=>{blurred=true;updateVisibility()})
addEventListener('focus',()=>{blurred=false;updateVisibility()})
addEventListener('pagehide',()=>{background=true;updateVisibility()})
addEventListener('pageshow',()=>{background=false;updateVisibility()})
let expired=false
async function init(){
  if(__EDITION__==='rustore'){
    addEventListener('vale-android-back',event=>{
      if(!document.getElementById('loading').hidden||document.querySelector('#welcome[open],#saveError[open]'))return
      const action=document.querySelector('#panel[open] #exit')||document.querySelector('nav [data-panel=menu]')
      if(action){event.preventDefault();action.click()}
    })
    addEventListener('vale-android-pause',()=>{platformPaused=true;updateVisibility()})
    addEventListener('vale-android-resume',()=>{platformPaused=false;updateVisibility()})
  }
  if(__EDITION__==='yandex'){
    if(!window.YaGames){
      await new Promise((resolve,reject)=>{
        const sdk=document.getElementById('yaSdk')
        if(!sdk||sdk.dataset.failed||sdk.dataset.loaded)return reject(Error('sdk'))
        sdk.addEventListener('load',resolve,{once:true})
        sdk.addEventListener('error',reject,{once:true})
      })
    }
    if(expired)throw Error('timeout')
    const result=await window.YaGames.init()
    if(expired)throw Error('timeout')
    api=result
    if(typeof api?.features?.LoadingAPI?.ready!=='function')throw Error('sdk')
    const supported=['ru']
    const lang=api.environment?.i18n?.lang
    document.documentElement.lang=supported.includes(lang)?lang:supported[0]
    api.on('game_api_pause',()=>{platformPaused=true;updateVisibility()})
    api.on('game_api_resume',()=>{platformPaused=false;updateVisibility()})
  }
  if(__EDITION__==='vk'||__EDITION__==='ok'){
    const {default:bridge}=await import('@vkontakte/vk-bridge')
    // Bridge 3.1 resolves by request_id and error_type, even if a host
    // sends InitFailed without error_type. Respect the event as well.
    let failInit,refused=false
    const failure=new Promise((_,reject)=>{failInit=()=>reject(Error('sdk'))})
    bridge.subscribe(({detail})=>{
      if(detail?.type==='VKWebAppInitFailed'){refused=true;failInit()}
      if(detail?.type==='VKWebAppViewHide')platformPaused=true
      if(detail?.type==='VKWebAppViewRestore')platformPaused=false
      const insets=detail?.data?.insets
      if(insets&&['VKWebAppUpdateConfig','VKWebAppUpdateInsets'].includes(detail.type)){
        for(const side of ['top','right','bottom','left']){
          const px=insets[side]
          if(Number.isFinite(px)&&px>=0)document.documentElement.style.setProperty('--vk-'+side,px+'px')
        }
      }
      updateVisibility()
    })
    const response=await Promise.race([failure,bridge.send('VKWebAppInit')])
    // The SDK's own subscriber may have settled send() first in the same dispatch.
    if(refused||response?.result!==true)throw Error('sdk')
  }
  const scope=await scopeFor(__EDITION__,location.search)
  if(expired)throw Error('timeout')
  if(scope.includes('.'))runtime.settings=scope
  try{
    // A privacy-restricted iframe may not have any storage. Only after a
    // successful Bridge handshake offer a clearly marked, volatile guest run.
    // Never turn a quota, lock or damaged-profile error into a new character.
    if(__EDITION__==='vk'||__EDITION__==='ok'){
      try{localStorage.getItem('valley.hero.0')}catch(e){
        if(e.name!=='SecurityError')throw e
        const data=new Map()
        const memory={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)}
        runtime.temporary=true
        runtime.key=crypto.randomUUID().replaceAll('-','')
        request=privateRealm(memory,scope,now)
        updateVisibility()
        return
      }
    }
    const probe='copper.'+scope+'.check'
    localStorage.setItem(probe,'1')
    localStorage.removeItem(probe)
    if(navigator.locks)await new Promise((resolve,reject)=>{
      navigator.locks.request('copper.'+scope,{ifAvailable:true},lock=>{
        if(!lock)return reject(Error('busy'))
        resolve()
        return new Promise(done=>addEventListener('pagehide',done,{once:true}))
      }).catch(reject)
    })
    if(expired)throw Error('timeout')
    const opening=await preview(localStorage,scope)
    const {key,profile,legacy}=opening
    Object.assign(runtime,{key,profile,legacy})
    request=privateRealm(localStorage,scope,now,opening)
  }catch(e){
    if(['damaged','busy'].includes(e.message))throw e
    throw Error('storage')
  }
  updateVisibility()
}
let timer
runtime.ready=Promise.race([
  init(),
  new Promise((_,reject)=>{timer=setTimeout(()=>{expired=true;reject(Error('timeout'))},12000)})
]).finally(()=>clearTimeout(timer))
runtime.ready.catch(()=>{})
