import {play} from '../server.mjs'

// A private realm exists for this tab only. Persist durable heroes, never
// transient battle frames, other players, tickets or transaction data.
export function privateRealm(storage,edition) {
  let current=null
  const key=(room,owner)=>'copper.'+edition+'.'+room+'.'+owner
  const db={
    prepare(sql) {
      return {bind(...args){
        return {sql,args,first(){
          if(sql==='SELECT rev,state FROM realms WHERE room=?')return current
          if(sql==='SELECT profile FROM heroes WHERE room=? AND owner=?'){
            const profile=storage.getItem(key(...args))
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
      for(const {sql,args:[room,owner,profile]} of edits){
        if(!sql.startsWith('INSERT OR REPLACE INTO heroes'))throw Error('Unexpected local save')
        storage.setItem(key(room,owner),profile)
      }
      current={rev:(current?.rev||0)+1,state:cas.args[insert?2:1]}
      return [{meta:{changes:1}}]
    }
  }
  let queue=Promise.resolve()
  return (_,init)=>{
    const run=()=>play(new Request('https://local.invalid/play',{
      method:'POST',headers:{'content-type':'application/json'},body:init.body
    }),db)
    const response=queue.then(run,run)
    queue=response.catch(()=>{})
    return response
  }
}
