import {solo} from './edition'
declare const __XSENPLAY__: boolean
export const xsenplay=typeof __XSENPLAY__!=='undefined' && __XSENPLAY__
export const assetRoot=xsenplay||solo?'./':'/'
export const playURL=assetRoot+'play'
export const accountURL=typeof __XSENPLAY__!=='undefined'&&__XSENPLAY__?'https://xsenplay.ru/account/?game=copper':''

// A ticket only lives in this tab. Never store it in the save, a URL or a log.
// A change of account requires a fresh world snapshot and empty command queue.
// Keep account and ticket updates together. The XsenPlay appearance adapter
// also consumes the validated response at this point to update cosmetics.
function portalSession(){
 let checked=false, next=0, account:string|null=null, ticket=''
 const headers=():Record<string,string>=>ticket?{'content-type':'application/json',authorization:'Bearer '+ticket}:{'content-type':'application/json'}
 return {
   headers,
   invalidate(){next=0},
   // A verified, ticketless guest can renew in parallel on return. Keep
   // initial entry, member sessions and any outstanding 401 blocking.
   resume(){if(account===null&&next>0)next=performance.now();else next=0},
   guestRefreshDue(){return checked&&account===null&&next>0&&performance.now()>=next},
   // The platform also runs account checks without a request deadline.
   async check(signal?:AbortSignal){
     if(typeof __XSENPLAY__==='undefined'||!__XSENPLAY__||performance.now()<next)return true
     const endpoint=location.hostname==='copper.xsenplay.ru'?'check':'copper/check'
     const response=await fetch('https://xsenplay.ru/xp-api/'+endpoint,{
       method:'POST',credentials:'include',headers:{'content-type':'application/json'},
       cache:'no-store',signal,body:'{}'
     })
     if(!response.ok)throw Error('XsenPlay unavailable')
     const data=await response.json()
     if(signal?.aborted)throw Error('Stale XsenPlay check')
     const id=data.account===null?null:String(data.account?.id??'')
     if(id!==null&&(!id||typeof data.ticket!=='string'||!/^[a-zA-Z0-9_-]{43}$/.test(data.ticket)))throw Error('Invalid XsenPlay session')
     if(checked&&id!==account){ticket='';return false}
     account=id
     ticket=id===null?'':data.ticket
     checked=true
     next=performance.now()+60000
     return true
   }
 }
}

export function identity(onChange:()=>void){
 const portal=portalSession()
 let probe:AbortController|undefined,retry=0
 function cancelProbe(){probe?.abort();probe=undefined;retry=0}
 // Only an already verified guest can play without a portal ticket. A slow
 // periodic account check must not consume the deadline of a world request.
 async function refreshGuest(){
   const request=probe=new AbortController()
   const timer=setTimeout(()=>request.abort(),10000)
   try{
     const same=await portal.check(request.signal)
     if(probe===request&&!same)onChange()
   }catch{
     if(probe===request)retry=performance.now()+5000
   }finally{
     clearTimeout(timer)
     if(probe===request)probe=undefined
   }
 }
 return {
   headers:portal.headers,
   invalidate(){portal.invalidate();cancelProbe()},
   resume(){portal.resume();cancelProbe()},
   async check(signal?:AbortSignal){
     if(!portal.guestRefreshDue())return portal.check(signal)
     if(!probe&&performance.now()>=retry)void refreshGuest()
     return true
   }
 }
}
