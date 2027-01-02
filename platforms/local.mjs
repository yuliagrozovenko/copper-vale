import {readProfile} from './profile.mjs'
import {play} from '../server.mjs'

// A private realm exists for this tab only. Persist durable heroes, never
// transient battle frames, other players, tickets or transaction data.
export function privateRealm(storage,edition,now=Date.now,opening) {
  const seen=new Map(opening?[[opening.slot,opening.raw]]:[])
  const device=opening?.key
  let current=null
  const key=(room,owner)=>'copper.'+edition+'.'+room+'.'+owner
  const db={
    prepare(sql) {
      return {bind(...args){
        return {sql,args,first(){
          if(sql==='SELECT rev,state FROM realms WHERE room=?')return current
          if(sql==='SELECT profile FROM heroes WHERE room=? AND owner=?'){
            const name=key(...args)
            if(opening&&!seen.has(name))throw Error('conflict')
            const profile=readProfile(storage,name)
            if(seen.has(name)&&seen.get(name)!==profile)throw Error('conflict')
            seen.set(name,profile)
            return profile?{profile}:null
          }
          throw Error('Unexpected local query')
        }}
      }}
    },
    batch([cas,...edits]){
      const update=cas.sql.startsWith('UPDATE realms SET ')
      const insert=cas.sql.startsWith('INSERT OR IGNORE INTO realms')
      if(!insert&&!update)throw Error('Unexpected local revision')
      if(update?current?.rev!==cas.args[3]:!!current)return [{meta:{changes:0}}]
      if(edits.length>1)throw Error('The local realm has only one hero')
      // No Web Locks in some WebViews. Even a delta with no writes must
      // still refer to the checkpoint shown at startup or last committed.
      if(device&&storage.getItem('valley.hero.0')!==device)throw Error('conflict')
      for(const [name,raw] of seen){
        if((storage.getItem(name)??null)!==raw||raw===null&&storage.getItem(name+'.previous')!=null)throw Error('conflict')
      }
      for(const {sql,args:[room,owner,profile]} of edits){
        if(!sql.startsWith('INSERT OR REPLACE INTO heroes'))throw Error('Unexpected local save')
        const name=key(room,owner)
        const old=seen.get(name)
        if(!seen.has(name)||old!==readProfile(storage,name))throw Error('conflict')
        // Never overwrite a changed or unreadable checkpoint. A quota error
        // at either write leaves the primary profile and realm untouched.
        if(old!==null&&old!==profile){
          // Initial migration must not replace a newer recovery copy with
          // the pre-contract profile. Never infer awards from that copy.
          const backup=name+'.previous'
          if(Object.hasOwn(JSON.parse(old),'schemaVersion')||storage.getItem(backup)==null)
            storage.setItem(backup,old)
        }
        if(old!==profile)storage.setItem(name,profile)
        seen.set(name,profile)
      }
      current={rev:(current?.rev||0)+1,state:cas.args[insert?2:1]}
      return [{meta:{changes:1}}]
    }
  }
  let queue=Promise.resolve()
  return (_,init)=>{
    const run=()=>play(new Request('https://local.invalid/play',{
      method:'POST',headers:{'content-type':'application/json'},body:init.body
    }),db,now())
    const response=queue.then(run,run)
    queue=response.catch(()=>{})
    return response
  }
}
