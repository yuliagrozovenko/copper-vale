import {privateRealm} from './local.mjs'

const app=__EDITION__
let api,loaded=false,playing=false,background=false,platformPaused=false
const runtime=window.valeSolo={
  paused:false,
  onPause(){},
  request:null,
  visible(){
    if(loaded)return
    loaded=true
    api?.features.LoadingAPI?.ready()
  },
  playing(on){
    on=on&&loaded&&!runtime.paused
    if(playing===on)return
    playing=on
    if(on)api?.features.GameplayAPI?.start()
    else api?.features.GameplayAPI?.stop()
  }
}
function updateVisibility(){
  const paused=document.hidden||background||platformPaused
  if(paused===runtime.paused)return
  runtime.paused=paused
  if(paused)runtime.playing(false)
  runtime.onPause(paused)
}
addEventListener('visibilitychange',updateVisibility)
addEventListener('pagehide',()=>{background=true;updateVisibility()})
addEventListener('pageshow',()=>{background=false;updateVisibility()})
const init=async()=>{
  const probe='copper.'+app+'.check'
  localStorage.setItem(probe,'1')
  localStorage.removeItem(probe)
  runtime.request=privateRealm(localStorage,app)
  if(__EDITION__==='yandex'){
    api=await window.YaGames.init()
    api.on('game_api_pause',()=>{platformPaused=true;updateVisibility()})
    api.on('game_api_resume',()=>{platformPaused=false;updateVisibility()})
  }
  if(__EDITION__==='vk'||__EDITION__==='ok'){
    const {default:bridge}=await import('@vkontakte/vk-bridge')
    bridge.subscribe(({detail})=>{
      if(detail.type==='VKWebAppViewHide')platformPaused=true
      if(detail.type==='VKWebAppViewRestore')platformPaused=false
      updateVisibility()
    })
    await bridge.send('VKWebAppInit')
  }
  updateVisibility()
}
let timer
runtime.ready=Promise.race([
  init(),
  new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('Platform initialization timed out')),12000)})
]).finally(()=>clearTimeout(timer))
runtime.ready.catch(()=>{})
