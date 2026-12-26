import {solo} from './edition'
declare const __XSENPLAY__: boolean
export const xsenplay=typeof __XSENPLAY__!=='undefined' && __XSENPLAY__
export const assetRoot=xsenplay||solo?'./':'/'
export const playURL=assetRoot+'play'
export const accountURL='https://xsenplay.ru/account/?game=copper'

// A ticket only lives in this tab. Never store it in the save, a URL or a log.
// A change of account requires a fresh world snapshot and empty command queue.
export function identity(){
 let checked=false, next=0, account:string|null=null, ticket=''
 const headers=():Record<string,string>=>ticket?{'content-type':'application/json',authorization:'Bearer '+ticket}:{'content-type':'application/json'}
 return {
   headers,
   invalidate(){next=0},
   async check(signal:AbortSignal){
     if(!xsenplay||performance.now()<next)return true
     const endpoint=location.hostname==='copper.xsenplay.ru'?'check':'copper/check'
     const response=await fetch('https://xsenplay.ru/xp-api/'+endpoint,{
       method:'POST',credentials:'include',headers:{'content-type':'application/json'},
       cache:'no-store',signal,body:'{}'
     })
     if(!response.ok)throw Error('XsenPlay unavailable')
     const data=await response.json()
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
