import {parseProfile} from '../shared/profile.mjs'

// Preserve the original guest key and the exact guest hash used by play().
// Launch parameters only partition local data. They do not prove identity.
export async function scopeFor(edition, search) {
  if(edition!=='vk'&&edition!=='ok')return edition
  const params=new URLSearchParams(search)
  if(params.get('vk_client')==='ok')edition='ok'
  const id=params.get('vk_user_id'),app=params.get('vk_app_id')
  if(!id||id==='0')return edition
  if(!/^\d{1,22}$/.test(id)||!/^\d{1,22}$/.test(app||''))throw Error('launch')
  return edition+'.'+await digest(edition+':'+app+':'+id)
}
async function digest(value){
  const data=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value))
  return Array.from(new Uint8Array(data),v=>v.toString(16).padStart(2,'0')).join('').slice(0,24)
}
export function readProfile(storage,key){
  const raw=storage.getItem(key)
  if(raw==null&&storage.getItem(key+'.previous')==null)return null
  if(parseProfile(raw))return raw
  throw Error('damaged')
}

export async function preview(storage,scope){
  const name='valley.hero.0'
  let key=storage.getItem(name)
  if(key===null){
    for(let i=0;i<storage.length;i++){
      if(/^copper[.].+[.]valley[.]/.test(storage.key(i)||''))throw Error('damaged')
    }
    key=crypto.randomUUID().replaceAll('-','')
    storage.setItem(name,key)
  }
  if(!/^[a-f0-9]{32}$/.test(key)||storage.getItem(name)!==key)throw Error('damaged')
  const suffix='.valley.'+await digest('vale-'+key)
  const slot='copper.'+scope+suffix,raw=readProfile(storage,slot)
  const legacy=scope.includes('.')&&storage.getItem('copper.'+scope.split('.')[0]+suffix)!=null
  return {key,profile:raw&&JSON.parse(raw),legacy,slot,raw}
}
