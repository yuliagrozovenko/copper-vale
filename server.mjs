import {simulate,createRealm} from './battle.mjs'
// Legacy presence endpoint used by pre-RPG clients. It has no access to hero saves.
const headers={'cache-control':'no-store','content-type':'application/json'}
const send=(d,s=200)=>new Response(JSON.stringify(d),{status:s,headers})
export async function sync(request,db,now=Date.now()){
 if(request.method!=='POST'||!request.headers.get('content-type')?.startsWith('application/json'))return send({},405)
 if(request.headers.get('sec-fetch-site')==='cross-site')return send({},403)
 const text=await request.text()
 if(text.length>640)return send({},413)
 let p
 try{p=JSON.parse(text)}catch{return send({},400)}
 if(!p||typeof p.room!=='string'||typeof p.key!=='string'||!/^([a-z0-9]{5,12})$/.test(p.room)||!/^[0-9a-f]{32}$/.test(p.key))return send({},400)
 const id=Bufferless(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(p.key))).slice(0,14)
 if(p.leave){
   await db.prepare('DELETE FROM explorers WHERE room=? AND player=?').bind(p.room,id).run()
   return send({ok:true})
 }
 const {x,z,a,j,v,c,n}=p
 if(![x,z,a,j,v,c,n].every(Number.isFinite)||Math.abs(x)>28||Math.abs(z)>34||Math.abs(a)>10||v<0||v>10||j<0||j>2||!Number.isInteger(c)||c<0||c>5||!Number.isInteger(n)||n<0||n>11)return send({},400)
 const packet=JSON.stringify({id,x,z,a,j,v,c,n})
 const calls=[
  db.prepare('INSERT INTO explorers(room,player,shown,touched) VALUES(?,?,?,?) ON CONFLICT(room,player) DO UPDATE SET shown=excluded.shown,touched=excluded.touched').bind(p.room,id,packet,now),
  db.prepare('SELECT shown,touched FROM explorers WHERE room=? AND touched>? AND player<>? ORDER BY touched DESC LIMIT 15').bind(p.room,now-12000,id)
 ]
 if(Math.random()<.028)calls.push(db.prepare('DELETE FROM explorers WHERE touched<?').bind(now-30000))
 const [,players]=await db.batch(calls)
 return send({id,others:players.results.map(q=>({...JSON.parse(q.shown),age:Math.max(0,now-q.touched)}))})
}
function Bufferless(bytes){return Array.from(new Uint8Array(bytes),n=>n.toString(16).padStart(2,'0')).join('')}
export function handle(req,env,files){
 let path=new URL(req.url).pathname
 if(path==='/play')return play(req,env.DB)
 if(path==='/presence')return sync(req,env.DB)
 if(path==='/')path='/index.html'
 if(!Object.hasOwn(files,path))return new Response('Not found',{status:404})
 const [mime,body]=files[path]
 return new Response(body,{headers:{'content-type':mime,'cache-control':'no-cache','x-content-type-options':'nosniff','referrer-policy':'same-origin'}})
}

// Compare-and-swap guards the simulation tick. D1 batches are transactional:
// only the writer that won this revision may checkpoint the modified profiles.
export async function play(req,db,now=Date.now()){
 if(req.method!=='POST'||!req.headers.get('content-type')?.startsWith('application/json'))return send({},405)
 if(req.headers.get('sec-fetch-site')==='cross-site')return send({},403)
 const text=await req.text()
 if(text.length>900)return send({},413)
 let p
 try{p=JSON.parse(text)}catch{return send({},400)}
 if(!p||typeof p.room!=='string'||typeof p.key!=='string'||!/^[a-z0-9]{5,12}$/.test(p.room)||!/^[0-9a-f]{32}$/.test(p.key))return send({},400)
 const {room,x,z,a,j,v,c,n,cmd}=p
 if(!p.leave&&(![x,z,a,j,v,c,n].every(Number.isFinite)||x*x/750+(z+1)**2/1010>1.003||Math.abs(a)>4||j<0||j>2||v<0||v>9||![n,c].every(Number.isInteger)||n<0||n>11||c<0||c>5))return send({},400)
 if(cmd&&(!['string','number'].includes(typeof cmd.arg)||typeof cmd.type!=='string'||typeof cmd.nonce!=='string'||!/^[a-f0-9]{8,32}$/.test(cmd.nonce)))return send({},400)
 const id=Bufferless(await crypto.subtle.digest('SHA-256',new TextEncoder().encode('vale-'+p.key))).slice(0,24)
 const stamp=crypto.randomUUID()
 for(let attempt=0;attempt<7;attempt++){
   const row=await db.prepare('SELECT rev,state FROM realms WHERE room=?').bind(room).first()
   const w=row?JSON.parse(row.state):createRealm()
   const before=new Map(Object.values(w.players).map(q=>[q.id,JSON.stringify(q.profile)]))
   let profile=null
   if(!p.leave&&(!w.players[id]||now-w.players[id].seen>12000)){
     const record=await db.prepare('SELECT profile FROM heroes WHERE room=? AND owner=?').bind(room,id).first()
     if(record)profile=JSON.parse(record.profile)
   }
   const frame=simulate(w,id,p,profile,now)
   if(frame.full)return send(frame,409)
   const stmts=[row?
    db.prepare('UPDATE realms SET rev=rev+1,stamp=?,state=? WHERE room=? AND rev=?').bind(stamp,JSON.stringify(w),room,row.rev):
    db.prepare('INSERT OR IGNORE INTO realms(room,rev,stamp,state) VALUES(?,1,?,?)').bind(room,stamp,JSON.stringify(w))]
   for(const q of Object.values(w.players)){
     const record=JSON.stringify(q.profile)
     if(before.get(q.id)===record)continue
     stmts.push(db.prepare('INSERT OR REPLACE INTO heroes(room,owner,profile) SELECT ?,?,? WHERE EXISTS(SELECT 1 FROM realms WHERE room=? AND stamp=?)').bind(room,q.id,record,room,stamp))
   }
   const [updated]=await db.batch(stmts)
   if(updated.meta.changes===1)return send(frame)
 }
 return send({retry:true},503)
}
