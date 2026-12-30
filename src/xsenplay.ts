import {solo} from './edition'
declare const __XSENPLAY__: boolean
export const xsenplay=typeof __XSENPLAY__!=='undefined' && __XSENPLAY__
export const assetRoot=xsenplay||solo?'./':'/'
export const playURL=assetRoot+'play'
export const accountURL='https://xsenplay.ru/account/?game=copper'

// A ticket only lives in this tab. Never store it in the save, a URL or a log.
// A change of account requires a fresh world snapshot and empty command queue.
export function identity(onChange:()=>void){
 let checked=false, next=0, account:string|null=null, ticket=''
 let probe:AbortController|undefined
 const headers=():Record<string,string>=>ticket?{'content-type':'application/json',authorization:'Bearer '+ticket}:{'content-type':'application/json'}
 async function read(signal:AbortSignal){
   const endpoint=location.hostname==='copper.xsenplay.ru'?'check':'copper/check'
   const response=await fetch('https://xsenplay.ru/xp-api/'+endpoint,{
     method:'POST',credentials:'include',headers:{'content-type':'application/json'},
     cache:'no-store',signal,body:'{}'
   })
   if(!response.ok)throw Error('XsenPlay unavailable')
   const data=await response.json()
   const id=data.account===null?null:String(data.account?.id??'')
   if(id!==null&&(!id||typeof data.ticket!=='string'||!/^[a-zA-Z0-9_-]{43}$/.test(data.ticket)))throw Error('Invalid XsenPlay session')
   return {id,ticket:id===null?'':data.ticket}
 }
 // Only an already verified guest can play without a portal ticket. A slow
 // periodic account check must not consume the deadline of a world request.
 async function refreshGuest(){
   const request=probe=new AbortController()
   const timer=setTimeout(()=>request.abort(),10000)
   try{
     const data=await read(request.signal)
     if(probe!==request)return
     if(data.id!==null){onChange();return}
     next=performance.now()+60000
   }catch{
     if(probe===request)next=performance.now()+5000
   }finally{
     clearTimeout(timer)
     if(probe===request)probe=undefined
   }
 }
 return {
   headers,
   invalidate(){next=0;probe?.abort();probe=undefined},
   async check(signal:AbortSignal){
     if(!xsenplay||performance.now()<next)return true
     // Initial entry, a visibility change and a 401 all require a fresh check.
     if(checked&&account===null&&next>0){
       if(!probe)void refreshGuest()
       return true
     }
     const data=await read(signal),id=data.id
     if(checked&&id!==account){ticket='';return false}
     account=id
     ticket=data.ticket
     checked=true
     next=performance.now()+60000
     return true
   }
 }
}
