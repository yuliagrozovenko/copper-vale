import {createHash} from 'node:crypto'

// Keep the authoritative simulation in server.mjs. Only its six game queries
// are supported; never forward caller-supplied SQL through this adapter.
const sql=new Map([
  ['SELECT rev,state FROM realms WHERE room=?',
   'SELECT rev,state FROM vale.realms WHERE room=$1'],
  ['SELECT profile FROM heroes WHERE room=? AND owner=?',
   'SELECT profile FROM vale.heroes WHERE room=$1 AND owner=$2'],
  ['UPDATE realms SET rev=rev+1,stamp=?,state=? WHERE room=? AND rev=?',
   'UPDATE vale.realms SET rev=rev+1,stamp=$1,state=$2 WHERE room=$3 AND rev=$4'],
  ['INSERT OR IGNORE INTO realms(room,rev,stamp,state) VALUES(?,1,?,?)',
   'INSERT INTO vale.realms(room,rev,stamp,state) VALUES($1,1,$2,$3) ON CONFLICT(room) DO NOTHING'],
  ['INSERT OR REPLACE INTO heroes(room,owner,profile) SELECT ?,?,? WHERE EXISTS(SELECT 1 FROM realms WHERE room=? AND stamp=?)',
   'INSERT INTO vale.heroes(room,owner,profile) SELECT $1,$2,$3 WHERE EXISTS(SELECT 1 FROM vale.realms WHERE room=$4 AND stamp=$5) ON CONFLICT(room,owner) DO UPDATE SET profile=excluded.profile'],
  ['DELETE FROM heroes WHERE room=? AND owner=? AND EXISTS(SELECT 1 FROM realms WHERE room=? AND stamp=?)',
   'DELETE FROM vale.heroes WHERE room=$1 AND owner=$2 AND EXISTS(SELECT 1 FROM vale.realms WHERE room=$3 AND stamp=$4)']
])

export function database(pool){
  return {
    prepare(statement){
      const text=sql.get(statement)
      if(!text) throw Error('Unsupported Copper Vale query')
      return {bind(...values){
        const query={text,values}
        return {query,first:async()=> (await pool.query(query)).rows[0]}
      }}
    },
    async batch(statements){
      const client=await pool.connect()
      let discard=false
      try {
        await client.query('BEGIN')
        const result=[]
        for (const {query} of statements){
          const {rowCount}=await client.query(query)
          result.push({meta:{changes:rowCount}})
          // The first statement is the CAS. A losing writer never checkpoints
          // a profile or consumes a guest save, even on a retry.
          if(result.length===1 && !rowCount) break
        }
        await client.query('COMMIT')
        return result
      }catch(error){
        try{await client.query('ROLLBACK')}catch{discard=true}
        throw error
      }finally{client.release(discard)}
    }
  }
}

export async function trustedAccount(pool,authorization){
  if(authorization===undefined) return null
  const match=/^Bearer ([a-zA-Z0-9_-]{43})$/.exec(authorization)
  if(!match) return false
  const digest=createHash('sha256').update(match[1]).digest('hex')
  const {rows}=await pool.query('SELECT account FROM xp.copper_tickets WHERE token_hash=$1 AND expires_at>now()',[digest])
  return rows[0]?.account || false
}

export async function ready(pool){
  await pool.query('SELECT room,owner,profile FROM vale.heroes LIMIT 0')
  await pool.query('SELECT room,rev,state,stamp FROM vale.realms LIMIT 0')
  await pool.query('SELECT token_hash,account,expires_at FROM xp.copper_tickets LIMIT 0')
}
