// Test the built HTTP module without PostgreSQL, network services or user data.
// This fake pool exercises the adapter boundary. It cannot validate SQL or locking.
import {gameServer} from '../dist/xsenplay/server.mjs'
import {unpack} from '../shared/wire.mjs'
import {once} from 'node:events'
import {createHash,randomBytes} from 'node:crypto'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
const hash=v=>createHash('sha256').update(v).digest('hex')
const ticket=randomBytes(32).toString('base64url')
let active=true,state={heroes:new Map(),realm:null},tx,failSave=false
const pool={
  query(q,params){
    if(typeof q==='string'){
      assert.ok(q.startsWith('SELECT account FROM xp.copper_tickets'))
      return {rows:active&&params[0]===hash(ticket)?[{account:'fixture'}]:[]}
    }
    const {text,values}=q
    if(text.startsWith('SELECT rev,state FROM vale.realms'))return {rows:state.realm?[state.realm]:[]}
    assert.ok(text.startsWith('SELECT profile FROM vale.heroes'))
    const profile=state.heroes.get(values[1])
    return {rows:profile?[{profile}]:[]}
  },
  connect(){
    return {
      query(q){
        if(q==='BEGIN'){tx=structuredClone(state);return}
        if(q==='COMMIT'){state=tx;return}
        if(q==='ROLLBACK'){tx=null;return}
        const {text,values:v}=q
        if(text.startsWith('INSERT INTO vale.realms'))tx.realm={rev:1,stamp:v[1],state:v[2]}
        else if(text.startsWith('UPDATE vale.realms')){
          if(tx.realm.rev!==v[3])return {rowCount:0}
          tx.realm={rev:v[3]+1,stamp:v[0],state:v[1]}
        }else if(text.startsWith('INSERT INTO vale.heroes')){
          assert.equal(tx.realm.stamp,v[4])
          if(failSave)throw Error('synthetic checkpoint failure')
          tx.heroes.set(v[1],v[2])
        }else{
          assert.ok(text.startsWith('DELETE FROM vale.heroes'))
          assert.equal(tx.realm.stamp,v[3])
          tx.heroes.delete(v[1])
        }
        return {rowCount:1}
      },
      release(){}
    }
  }
}
const origin='https://game.test'
const server=gameServer(pool,origin)
server.listen(0,'127.0.0.1')
await once(server,'listening')
try{
  let seq=0
  const device=()=>({key:randomBytes(16).toString('hex'),session:randomBytes(6).toString('hex')})
  const first=device(),second=device()
  async function post(body,member=false,status=200){
    const headers={origin,'content-type':'application/json'}
    if(member)headers.authorization='Bearer '+ticket
    const result=await fetch('http://127.0.0.1:'+server.address().port+'/play',{
      method:'POST',headers,body:JSON.stringify({room:'valley',wire:37,x:0,z:-16,...first,seq:++seq,...body})
    })
    assert.equal(result.status,status)
    return result.json()
  }
  const guest=await post({wire:36})
  const take={cmd:{type:'take',arg:0,nonce:'1234abcd'}}
  const saved=unpack(await post(take))
  assert.equal(saved.id,guest.id)
  assert.equal(saved.profile.accepted,true)
  const before=structuredClone(state)
  failSave=true
  await post({},true,503)
  assert.deepEqual(state,before)
  failSave=false
  const signed=unpack(await post({},true))
  assert.notEqual(signed.id,guest.id)
  assert.equal(signed.profile.accepted,true)
  assert.deepEqual([...state.heroes.keys()],[signed.id])
  assert.equal((await post(second,true,409)).busy,true)
  await post({leave:true},true)
  const next=unpack(await post(second,true))
  assert.equal(next.id,signed.id)
  assert.equal(next.profile.accepted,true)
  active=false
  await post(second,true,401)
  const proof={server:hash(readFileSync('dist/xsenplay/server.mjs')),pool:'simulated',
    guest36:true,quest37:true,failedTransferRolledBack:true,transfer:true,secondBusy:true,resume:true,expired:true}
  mkdirSync('dist/qa',{recursive:true})
  writeFileSync('dist/qa/portal-check.json',JSON.stringify(proof,null,2))
  console.log(proof)
}finally{server.close()}
