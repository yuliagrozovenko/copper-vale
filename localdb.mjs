import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'
export function localDB(){
 const db=new DatabaseSync(':memory:')
 db.exec(readFileSync('drizzle/0000_valley.sql','utf8'))
 return {
  prepare(sql){
    let st=db.prepare(sql)
    return {bind(...args){return {list:()=>st.all(...args),run:()=>st.run(...args)}}}
  },
  batch(stmts){return stmts.map(stmt=>({results:stmt.list()}))}
 }
}
