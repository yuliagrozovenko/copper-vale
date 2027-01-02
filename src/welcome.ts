import {level} from '../shared/rules.mjs'
import {solo,preference} from './edition'

const el=(id:string)=>document.getElementById(id)!
const title=()=>el('welcome') as HTMLDialogElement

export function failed(message:string){
 if(title().open)title().close()
 el('loading').hidden=false
 el('loadText').textContent=message
 el('bar').hidden=true
 el('retryLaunch').hidden=false
 el('retryLaunch').focus()
}

let muted=false,bound=solo,pending=false
function storeMute(){
 if(!bound){pending=true;return}
 try{localStorage.setItem(preference('vale.muted'),muted?'1':'0')}catch{}
}
// A web title can precede the first verified account snapshot.
export function bindMute(){
 bound=true
 if(pending){pending=false;storeMute()}
}
export function isMuted(){
 if(!bound)return muted
 try{muted=localStorage.getItem(preference('vale.muted'))==='1'}catch{}
 return muted
}
export function welcome(begin:()=>void, xp?:number){
 const dialog=title()
 const mute=el('titleMute')
 const button=el('begin')
 el('loading').hidden=true
 button.textContent=xp!==undefined?'Продолжить':'Играть'
 el('summary').textContent=(xp!==undefined?'Уровень '+level(xp)+' · ':'')+
   (solo?'Одиночная игра':'Общий мир')
 el('whereSaved').textContent=solo?
   'Прогресс хранится на этом устройстве. Очистка данных удалит героя.'+
   (window.valeSolo.legacy?' Прежнее сохранение устройства оставлено отдельно от профиля сети.':''):
   'Для общего мира нужна сеть. В меню игра других участников продолжается.'
 if(solo&&window.valeSolo.temporary){
   el('summary').textContent='Гостевой сеанс без сохранения'
   el('whereSaved').textContent='Браузер закрыл доступ к данным. При выходе временный герой исчезнет. Для продолжения прежней игры разрешите хранение данных и обновите страницу.'
   if(xp===undefined)button.textContent='Играть без сохранения'
   el('saveScope').textContent='При выходе временный герой исчезнет.'
 }
 isMuted()
 const paint=()=>{
   mute.textContent=muted?'Включить звук':'Выключить звук'
   mute.setAttribute('aria-pressed',String(muted))
 }
 paint()
 mute.onclick=()=>{
   muted=!muted
   storeMute()
   paint()
 }
 button.onclick=()=>{
   if(solo&&window.valeSolo.paused)return
   dialog.close()
   begin()
 }
 dialog.oncancel=e=>{e.preventDefault();if(xp!==undefined&&el('panel').hasAttribute('open'))button.click()}
 dialog.showModal()
 dialog.scrollTop=0
 button.focus({preventScroll:true})
 if(solo)window.valeSolo.visible()
}
