import {npcs,regionAt} from '../shared/rules.mjs'
import {contracts} from '../shared/tide.mjs'
import {routePage} from './voyage'

// Alternate place names and common terms not shown in the compact captions.
const aliases:Record<string,string>={
 zephyr:'аэростат дирижабль воздушный корабль', iris:'витра музыка театр',
 dream:'сон', abbey:'монастырь', hanami:'сакура лиса лисица',
 raven:'ворон крепость', wyvern:'виверна', reef:'риф кораллы гавань',
 solara:'солнце', mist:'тёрн фонари', vesper:'виарра теплица', fjord:'фьорд фьёрд лёд снег зима',
 garden:'глициния глицинии', furnace:'лава рудник шахта вулкан', lotus:'лотос каналы',
 amber:'осенний лес эрдан', skywhale:'облака кит', crimson:'маски собор',
 port:'буревестник причал', selene:'селена луна', phoenix:'феникс клён',
 aurora:'город рынок торговля магазин купцы ратуша аурелии гильдия', prism:'аметист грибы кристаллы',
 lion:'лев замок', clock:'часы механизмы', abyss:'пещера', tempest:'шторм гроза',
 grove:'чаща собор', oasis:'пустыня сапфир', dragon:'дракон снежная деревня',
 stars:'звёзды', tide:'берег кузнец', dawn:'рассвет сад обсерватория ветров', rift:'луна босс руна рейд'
}
const fold=(s:string)=>s.normalize('NFC').toLowerCase().replaceAll('ё','е').replace(/[^а-яa-z0-9]+/g,' ').trim()
const el=<T extends HTMLElement=HTMLElement>(id:string)=>document.getElementById(id) as T

export function panelNavigation(open:(id:string)=>void){
 const panel=el<HTMLDialogElement>('panel'),input=el<HTMLInputElement>('routeSearch')
 const clear=el('clearRoutes'),count=el('routeCount'),empty=el('routeEmpty'),back=el('backRoutes')
 // Index quest givers and both ends of each route once, outside the input loop.
 const places=new Map<string,Set<string>>()
 contracts.forEach(({npc},index)=>{
   const id=routePage(index),person=npcs[npc]
   if(!places.has(id))places.set(id,new Set())
   const words=places.get(id)!
   words.add(person.name)
   words.add(regionAt(person.x,person.z))
 })
 const cards=Array.from(el('routes').querySelectorAll<HTMLButtonElement>('[data-panel]'),button=>{
   const id=button.dataset.panel!
   const words=fold([button.textContent,aliases[id],...(places.get(id)||[])].join(' '))
   return {id,button,words}
 })
 let results=cards,query:string|undefined
 function filter(){
   const value=fold(input.value)
   const hideClear=!input.value
   if(clear.hidden!==hideClear)clear.hidden=hideClear
   if(value===query)return
   query=value
   const terms=value?value.split(' '):[]
   results=cards.filter(({button,words})=>{
     const match=terms.every(term=>words.includes(term))
     const hidden=!match
     if(button.hidden!==hidden)button.hidden=hidden
     return match
   })
   empty.hidden=results.length>0
   count.textContent=!results.length?'Ничего не найдено':value?'Найдено '+results.length+' из '+cards.length:'Всего направлений · '+cards.length
   if(panel.open)panel.scrollTop=0
 }
 function reset(){input.value='';filter();input.focus()}
 clear.onclick=reset
 el('showRoutes').onclick=reset
 input.oninput=filter
 input.onkeydown=e=>{
   if(e.isComposing)return
   if(e.key==='Escape'&&input.value){e.preventDefault();reset();return}
   if(!['Enter','ArrowDown','ArrowUp'].includes(e.key))return
   e.preventDefault()
   if(e.key==='Enter'){
     input.blur()
     if(!query||!results.length)return
     if(results.length===1){open(results[0].id);return}
   }
   results.at(e.key==='ArrowUp'?-1:0)?.button.focus()
 }
 for(const card of cards)card.button.onkeydown=e=>{
   if(e.altKey||e.ctrlKey||e.metaKey||!['ArrowUp','ArrowDown','Home','End'].includes(e.key))return
   e.preventDefault()
   const n=e.key==='Home'?0:e.key==='End'?results.length-1:results.indexOf(card)+(e.key==='ArrowUp'?-1:1)
   if(n<0)input.focus()
   else results[n]?.button.focus()
 }
 filter()

 // Only offer the return shortcut for cards opened through the catalogue.
 let current='',origin:{button:HTMLButtonElement,top:number}|undefined
 back.onclick=()=>open('routes')
 panel.addEventListener('cancel',e=>{
   if(origin){e.preventDefault();open('routes')}
 })
 return {
   beforeOpen(id:string){
     if(!panel.open)origin=undefined
     else if(current==='routes'){
       const card=results.find(card=>card.id===id)
       origin=card?{button:card.button,top:panel.scrollTop}:undefined
     }else if(id!=='routes'&&id!==current)origin=undefined
     current=id
     back.hidden=!origin||id==='routes'
   },
   afterOpen(id:string){
     if(!origin)return
     if(id!=='routes'){back.focus({preventScroll:true});return}
     const {button,top}=origin
     origin=undefined
     panel.scrollTop=top
     button.focus({preventScroll:true})
     // A rotation can change the number of columns while the card is open.
     button.scrollIntoView?.({block:'nearest',inline:'nearest'})
   }
 }
}
