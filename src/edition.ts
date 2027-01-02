declare const __SOLO__: boolean
declare global {
 interface Window {
  valeSolo:{
   ready:Promise<void>
   key:string
   settings?:string
   profile:{xp:number}|null
   legacy:boolean
   temporary?:boolean
   now:()=>number
   menu:(open:boolean)=>void
   request:typeof fetch
   paused:boolean
   onPause:(paused:boolean)=>void
   visible:()=>void
   playing:(active:boolean)=>void
  }
 }
}
export const solo=typeof __SOLO__!=='undefined'&&__SOLO__
// Keep device preferences and hero keys intact. Members use only their own settings.
let member=''
export function useMember(scope:string){member=scope}
export function preference(name:string){
 const scope=solo?window.valeSolo?.settings:member
 return scope?'prefs.copper.'+scope+'.'+name:name
}
export const requestFrame=solo?window.valeSolo?.request:fetch
