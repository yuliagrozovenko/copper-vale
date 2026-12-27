import {DatabaseSync} from 'node:sqlite'
import {readFileSync,readdirSync} from 'node:fs'
export function localDB(){
 const db=new DatabaseSync(':memory:')
 for (const file of readdirSync('drizzle').filter(f=>f.endsWith('.sql')).sort()) db.exec(readFileSync('drizzle/'+file,'utf8'))
 return {
  prepare(sql){
    let st=db.prepare(sql)
    return {bind(...args){return {first:()=>st.get(...args),list:()=>{
    if(st.columns?.().length??/^\s*SELECT\b/i.test(sql))return {results:st.all(...args)}
    return {results:[],meta:st.run(...args)}
   },run:()=>st.run(...args)}}}
  },
  batch(stmts){
    db.exec('BEGIN')
    try {
      const rows=stmts.map(stmt=>stmt.list())
      db.exec('COMMIT')
      return rows
    } catch (error) {
      db.exec('ROLLBACK')
      throw error
    }
  }
 }
}
