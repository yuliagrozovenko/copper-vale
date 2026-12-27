declare const __SOLO__: boolean
declare global {
 interface Window {
  valeSolo:{
   ready:Promise<void>
   request:typeof fetch
   paused:boolean
   onPause:(paused:boolean)=>void
   visible:()=>void
   playing:(active:boolean)=>void
  }
 }
}
export const solo=typeof __SOLO__!=='undefined'&&__SOLO__
export const requestFrame=solo?window.valeSolo.request:fetch
