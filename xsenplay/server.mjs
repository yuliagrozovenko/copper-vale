import {createServer} from 'node:http'
import {pathToFileURL} from 'node:url'
import pg from 'pg'
import {play} from '../server.mjs'
import {database,ready,trustedAccount} from './database.mjs'

const fail=(res,status)=>{
  res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store'})
  res.end('{}')
}

export function gameServer(pool,origin){
  const db=database(pool)
  // Serialize only requests for the same world in this process. The SQL CAS
  // still protects concurrent deployments and other independent processes.
  const queues=new Map()
  let pending=0
  return createServer({requestTimeout:9000,headersTimeout:8000},async(req,res)=>{
    try{
      if(req.url==='/healthz'&&req.method==='GET'){
        await ready(pool)
        res.writeHead(200,{'Content-Type':'application/json','Cache-Control':'no-store'})
        return res.end('{"ok":true}')
      }
      if(req.url!=='/play')return fail(res,404)
      if(req.method!=='POST'||!/^application\/json(?:;|$)/i.test(req.headers['content-type']||''))return fail(res,405)
      if(req.headers.origin!==origin || req.headers['sec-fetch-site']==='cross-site')return fail(res,403)
      if(Number(req.headers['content-length']||0)>3072)return fail(res,413)
      const chunks=[]
      let bytes=0
      for await(const part of req){
        bytes+=part.length
        if(bytes>3072)return fail(res,413)
        chunks.push(part)
      }
      const body=Buffer.concat(chunks).toString('utf8')
      let room
      try {room=JSON.parse(body)?.room}catch{return fail(res,400)}
      if(typeof room!=='string'||!/^[a-z0-9]{5,12}$/.test(room))return fail(res,400)
      if(pending>=96)return fail(res,503)
      pending++
      const run=async()=>{
        if(res.destroyed)return
        const account=await trustedAccount(pool,req.headers.authorization)
        if(account===false)return fail(res,401)
        // Build a new request. Never forward browser identity headers to Sites.
        const headers={'content-type':'application/json'}
        if(account)headers['oai-authenticated-user-id']='xsenplay:'+account
        const response=await play(new Request(origin+'/play',{method:'POST',headers,body}),db)
        const data=new Uint8Array(await response.arrayBuffer())
        res.writeHead(response.status,Object.fromEntries(response.headers))
        res.end(data)
      }
      const job=(queues.get(room)??Promise.resolve()).then(run,run)
      queues.set(room,job)
      try{await job}finally{
        pending--
        if(queues.get(room)===job)queues.delete(room)
      }
    }catch(error){
      console.error('Copper Vale request failed',error.code||error.name)
      if(!res.headersSent)fail(res,503)
      else res.destroy()
    }
  })
}

if(import.meta.url===pathToFileURL(process.argv[1]).href){
  const pool=new pg.Pool({
    user:process.env.PGUSER||'xsen_copper',database:process.env.PGDATABASE||'xsen_copper',
    host:process.env.PGHOST||'/var/run/postgresql',max:10,connectionTimeoutMillis:2200,
    statement_timeout:3000,idle_in_transaction_session_timeout:4000
  })
  pool.on('error',error=>console.error('PostgreSQL connection lost',error.code||error.name))
  await ready(pool)
  const server=gameServer(pool,new URL(process.env.GAME_ORIGIN||'https://copper.xsenplay.ru').origin)
  server.listen(Number(process.env.PORT||3105),'127.0.0.1')
  const stop=()=>server.close(()=>pool.end())
  process.once('SIGTERM',stop)
  process.once('SIGINT',stop)
}
