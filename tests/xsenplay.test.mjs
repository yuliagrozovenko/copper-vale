import test from 'node:test'
import assert from 'node:assert/strict'
import {randomBytes,createHash} from 'node:crypto'
import {once} from 'node:events'
import {readFile} from 'node:fs/promises'
import {thresholds} from '../shared/rules.mjs'
import {database,trustedAccount} from '../xsenplay/database.mjs'
import {gameServer} from '../xsenplay/server.mjs'
import {localDB} from '../localdb.mjs'

test('Dashboard thresholds follow the authoritative RPG levels',async()=>{
  const schema=await readFile(new URL('../xsenplay/schema.sql',import.meta.url),'utf8')
  assert.ok(schema.includes('ARRAY['+thresholds.join(',')+']::integer[]'))
})

test('SQLite rolls all statements back on a failed batch',()=>{
  const db=localDB()
  const add=db.prepare('INSERT INTO realms(room,rev,stamp,state) VALUES(?,1,?,?)').bind('abcde','sample','{}')
  assert.throws(()=>db.batch([add,add]))
  assert.equal(db.prepare('SELECT rev FROM realms WHERE room=?').bind('abcde').first(),undefined)
})

test('Lost realm revision never writes the hero or consumes the guest save',async()=>{
  const calls=[]
  const db=database({connect:async()=>({
    query:async query=>{calls.push(query);return {rowCount:0}},
    release:()=>calls.push('release')
  })})
  const [row]=await db.batch([{query:'CAS'},{query:'save'},{query:'delete'}])
  assert.equal(row.meta.changes,0)
  assert.deepEqual(calls,['BEGIN','CAS','COMMIT','release'])
})

test('An unsuccessful checkpoint rolls the realm and hero back together',async()=>{
  const calls=[]
  const db=database({connect:async()=>({
    query:async query=>{calls.push(query);if(query==='hero')throw Error('disk full');return {rowCount:1}},
    release:()=>calls.push('release')
  })})
  await assert.rejects(db.batch([{query:'realm'},{query:'hero'}]),/disk full/)
  assert.deepEqual(calls,['BEGIN','realm','hero','ROLLBACK','release'])
})

test('Portal ticket is matched by digest and never interpolated into SQL',async()=>{
  const ticket=randomBytes(32).toString('base64url')
  const pool={query:async (sql,args)=>{
    assert.ok(sql.includes('expires_at>now()'))
    assert.ok(!sql.includes(ticket))
    assert.deepEqual(args,[createHash('sha256').update(ticket).digest('hex')])
    return {rows:[{account:'qa'}]}
  }}
  assert.equal(await trustedAccount(pool,undefined),null)
  assert.equal(await trustedAccount(pool,'Bearer invalid'),false)
  assert.equal(await trustedAccount(pool,'Bearer '+ticket),'qa')
})

test('Dedicated PostgreSQL instance: guest, transfer, resume and cross-device concurrency',
 {skip:process.env.COPPER_PG_TEST!=='1'},async t=>{
  const {default:pg}=await import('pg')
  assert.equal(process.env.PGHOST,'127.0.0.1')
  assert.match(process.env.PGDATABASE,/^copper_test_[a-z0-9_]+$/)
  const pool=new pg.Pool()
  const origin='https://www.xsenplay.ru'
  const server=gameServer(pool,origin)
  server.listen(0,'127.0.0.1')
  await once(server,'listening')
  t.after(async()=>{server.close();await pool.end()})
  const url='http://127.0.0.1:'+server.address().port+'/play'
  const ticket=randomBytes(32).toString('base64url')
  const digest=createHash('sha256').update(ticket).digest('hex')
  const room=randomBytes(5).toString('hex')
  await pool.query("INSERT INTO xp.copper_tickets VALUES($1,$2,now()+interval '2 minutes')",[digest,'qa-'+room])
  let seq=0
  const key=randomBytes(16).toString('hex')
  const session=randomBytes(6).toString('hex')
  const post=async(params={},extra={})=>{
    const r=await fetch(url,{method:'POST',headers:{origin,'content-type':'application/json',...extra},
      body:JSON.stringify({wire:36,x:0,z:-16,key,session,room,seq:++seq,...params})})
    return {code:r.status,...await r.json()}
  }
  const auth={authorization:'Bearer '+ticket}
  assert.equal((await post({},{origin:'https://example.com'})).code,403)
  const guest=await post({},{'oai-authenticated-user-id':'invalid'})
  assert.equal(guest.code,200)
  const guest2=await post()
  assert.equal(guest2.id,guest.id)
  assert.equal((await post({},{authorization:'Bearer invalid'})).code,401)
  const signed=await post({},auth)
  assert.equal(signed.code,200)
  assert.equal(signed.id,createHash('sha256').update('member-xsenplay:qa-'+room).digest('hex').slice(0,24))
  assert.notEqual(signed.id,guest.id)
  const lookup=async()=> (await pool.query('SELECT owner FROM vale.heroes WHERE room=$1',[room])).rows
  assert.deepEqual(await lookup(),[{owner:signed.id}])
  const client=await pool.connect()
  try{
    await client.query('BEGIN')
    await client.query("INSERT INTO vale.realms(room,rev,stamp,state) VALUES ('valley',1,'qa','{}') ON CONFLICT DO NOTHING")
    await client.query("INSERT INTO vale.heroes(room,owner,profile) VALUES ('valley',$1,'{\"xp\":0}')",[signed.id])
    const status=async()=> (await client.query('SELECT stage,revision::int FROM xp.copper_status WHERE owner=$1',[signed.id])).rows[0]
    assert.deepEqual(await status(),{stage:1,revision:1})
    await client.query("UPDATE vale.heroes SET profile=profile WHERE room='valley' AND owner=$1",[signed.id])
    assert.deepEqual(await status(),{stage:1,revision:1})
    await client.query("UPDATE vale.heroes SET profile='{\"xp\":80}' WHERE room='valley' AND owner=$1",[signed.id])
    assert.deepEqual(await status(),{stage:2,revision:2})
  }finally{await client.query('ROLLBACK');client.release()}
  const next={key:randomBytes(16).toString('hex'),session:randomBytes(6).toString('hex')}
  assert.equal((await post(next,auth)).busy,true)
  await post({leave:true},auth)
  assert.equal((await post(next,auth)).id,signed.id)
  await pool.query("UPDATE xp.copper_tickets SET expires_at=now()-interval '1 second' WHERE token_hash=$1",[digest])
  assert.equal((await post(next,auth)).code,401)
  assert.deepEqual(await lookup(),[{owner:signed.id}])
})
