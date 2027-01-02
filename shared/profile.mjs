import {contracts} from './tide.mjs'

// Unversioned saves are the legacy input of upgrade(). Reject newer shapes
// before applying defaults, interpreting rights or committing any changes.
export const schemaVersion=1
// Before 0.7 profiles had no tide. Since 0.7 the first page is always
// present. Later pages are sparse and only released contracts have bits.
const pages=['done','medals','seals','wings']
function validProgress(tide){
  if(tide===undefined)return true
  if(!tide||typeof tide!=='object'||Array.isArray(tide))return false
  return pages.every((field,i)=>{
    const n=tide[field]
    if(i>0&&n===undefined)return true
    const width=Math.min(48,contracts.length-48*i)
    return Number.isSafeInteger(n)&&n>=0&&n<2**width
  })
}

export function validProfile(p){
  return !!p&&(p.schemaVersion===undefined||p.schemaVersion===schemaVersion&&p.tide!==undefined)&&
    validProgress(p.tide)&&Number.isSafeInteger(p.xp)&&p.xp>=0&&Number.isSafeInteger(p.coins)&&
    Array.isArray(p.bag)&&Array.isArray(p.gems)&&p.stats&&p.forge&&
    Number.isInteger(p.weapon)&&Number.isInteger(p.armor)
}
export function parseProfile(raw){
  try{
    const p=JSON.parse(raw)
    if(validProfile(p))return p
  }catch{}
  return null
}
