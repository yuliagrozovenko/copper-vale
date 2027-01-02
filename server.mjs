import {simulateProduct,recordFinish,breakWindow,breakStatus} from './shared/store.mjs'
import {beforeZephyr,beforeIris,beforeDream,beforeAbbey,beforeHanami,beforeRaven,beforeWyvern,beforeReef,beforeSolara,beforeMist,beforeVesper,beforeFjord,beforeGarden,beforeCrucible,beforeLotus,beforeAmber,beforeSky,beforeCrimson,beforePort,beforeSelene,beforePhoenix,beforePrism,beforeLion,beforeClock,depths,beforeAbyss,breeze,beforeTempest,compact,quiet,light,packed,beforeGrove,beforeDragon,beforeTide,beforeStars,beforeOasis} from './shared/wire.mjs'
import {parseProfile,validProfile} from './shared/profile.mjs'
import {inside,camps} from './shared/rules.mjs'
import {advanceFrame,simulate,createRealm,saveRealm,readRealm} from './battle.mjs'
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
 if(path==='/play')return play(req,env.DB,Date.now(),env.sandbox instanceof Map?env.sandbox:null)
 if(path==='/presence')return sync(req,env.DB)
 if(path==='/')path='/index.html'
 if(!Object.hasOwn(files,path))return new Response('Not found',{status:404})
 const [mime,body,etag]=files[path]
 const binary=mime==='audio/mpeg'||mime==='image/webp'
 const meta={'content-type':mime,'cache-control':binary?'public,max-age=86400':'no-cache','x-content-type-options':'nosniff','referrer-policy':'same-origin'}
 if(etag)meta.etag=etag
 const condition=req.headers.get('if-none-match')
 if(etag&&condition&&(req.method==='GET'||req.method==='HEAD')){
   const matches=condition.trim()==='*'||condition.split(',').some(t=>t.trim().replace(/^W\//,'')===etag.slice(2))
   if(matches)return new Response(null,{status:304,headers:meta})
 }
 if(req.method==='HEAD')return new Response(null,{headers:meta})
 return new Response(binary?Uint8Array.from(atob(body),c=>c.charCodeAt(0)):body,{headers:meta})
}

// Compare-and-swap guards the simulation tick. D1 batches are transactional:
// only the writer that won this revision may checkpoint the modified profiles.
export async function play(req,db,now=Date.now(),sandbox=null){
 if(req.method!=='POST'||!req.headers.get('content-type')?.startsWith('application/json'))return send({},405)
 if(req.headers.get('sec-fetch-site')==='cross-site')return send({},403)
 const text=await req.text()
 if(text.length>900)return send({},413)
 let p
 try{p=JSON.parse(text)}catch{return send({},400)}
 if(!p||typeof p.room!=='string'||typeof p.key!=='string'||!/^[a-z0-9]{5,12}$/.test(p.room)||!/^[0-9a-f]{32}$/.test(p.key))return send({},400)
 if(Number.isInteger(p.wire)&&p.wire>=12&&p.wire<=37)for(const key of ['a','v','j','c','n'])if(p[key]===undefined)p[key]=0
 const {room,x,z,a,j,v,c,n,cmd}=p
 const modern=Number.isInteger(p.wire)&&p.wire>=7&&p.wire<=37,slim=p.wire===5||p.wire===6||modern
 if(slim&&(!Number.isSafeInteger(p.seq)||p.seq<1||typeof p.session!=='string'||!/^[a-f0-9]{12}$/.test(p.session)))return send({},400)
 if(!p.leave&&(![x,z,a,j,v,c,n].every(Number.isFinite)||!inside(x,z)||Math.abs(a)>4||j<0||j>2||v<0||v>9||![n,c].every(Number.isInteger)||n<0||n>11||c<0||c>5))return send({},400)
 if(cmd&&(!['string','number'].includes(typeof cmd.arg)||typeof cmd.type!=='string'||typeof cmd.nonce!=='string'||!/^[a-f0-9]{8,32}$/.test(cmd.nonce)))return send({},400)
 // Sites injects a verified, site-scoped identity. Never accept it from the JSON body.
 const visitor=req.headers.get('oai-authenticated-user-id')
 const hash=async v=>Bufferless(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(v))).slice(0,24)
 const guest=await hash('vale-'+p.key)
 const id=visitor?await hash('member-'+visitor):guest
 // A host may switch accounts between two polls. Never execute a queued
 // action or claim a guest for the new identity on behalf of the old tab.
 if(p.expectedId!==undefined&&p.expectedId!==id)return send({accountChanged:true},409)
 // The sandbox exists only in the explicitly selected loopback dev server.
 // Entitlements are never taken from the client or persisted in a game save.
 const demo=(typeof __PRODUCTION__==="undefined"||!__PRODUCTION__)&&modern&&sandbox instanceof Map
 const stamp=crypto.randomUUID()
 for(let attempt=0;attempt<7;attempt++){
   const row=await db.prepare('SELECT rev,state FROM realms WHERE room=?').bind(room).first()
   const w=row?readRealm(row.state):createRealm()
   // During a rolling upgrade, an older worker must not simulate an
   // unfamiliar camp table or overwrite a newer room.
   if(w.mobs.length>camps.length||p.wire>37)return send({retry:true},503)
   for(const q of Object.values(w.players)){
     if(!validProfile(q.profile)){
       if(now-q.seen<=12000)return send({retry:true},503)
       delete w.players[q.id]
     }
   }
   const before=new Map(Object.values(w.players).map(q=>[q.id,JSON.stringify(q.profile)]))
   let profile=null,transfer=false
   const current=w.players[id]
   if(slim&&current){
     if(p.leave&&current.session!==p.session)return send({ok:true})
     if(current.retired?.includes(p.session))return send({retired:true},409)
     if(current.session===p.session&&current.seq>=p.seq)return send({stale:true},409)
   }
   if(visitor&&current?.device&&current.device!==guest&&now-current.seen<=12000){
     if(p.leave)return send({ok:true})
     return send({busy:true},409)
   }
   if(!p.leave&&(!w.players[id]||now-w.players[id].seen>12000)){
     const record=await db.prepare('SELECT profile FROM heroes WHERE room=? AND owner=?').bind(room,id).first()
     if(record){
       profile=parseProfile(record.profile)
       if(!profile)return send({retry:true},503)
     }else if(visitor){
       const old=await db.prepare('SELECT profile FROM heroes WHERE room=? AND owner=?').bind(room,guest).first()
       if(old){
         profile=parseProfile(old.profile)
         if(!profile)return send({retry:true},503)
         transfer=true
         if(w.players[guest])simulate(w,guest,{leave:true},null,now,true)
       }
     }
   }
   if(visitor)p.n=profile?.portrait??w.players[id]?.profile.portrait??p.n
   // Stage the local entitlement change for this frame, including an
   // immediate reset of an unearned skin. Commit only after the room write.
   let account=demo?sandbox.get(id)||{finished:0,nextAd:0}:null
   if((typeof __PRODUCTION__==='undefined'||!__PRODUCTION__)&&demo&&(cmd?.type==='simulateProduct'||p.wire>=18&&cmd?.type==='simulateRefund')&&!p.leave){
     account={...account,processed:new Set(account.processed)}
     simulateProduct(account,cmd,profile??current?.profile)
     // The shop owns this command. Keep cmd for revision retries, but do not
     // dispatch the same request as a second action in the game simulation.
     p.cmd=null
   }
   const direct=p.wire===37&&!demo
   const step=direct?advanceFrame:simulate
   const frame=step(w,id,p,profile,now,false,demo&&!!(account.tide_pass||account.voyager),demo&&p.wire>=8&&!!(account.smith_pass||account.workshop),demo&&p.wire>=9&&!!(account.forge_pass||account.workshop),demo&&p.wire>=10&&!!account.fox_gold,demo&&p.wire>=11&&!!account.armory_slot,demo&&p.wire>=12&&!!account.storm_wings,demo&&p.wire>=13&&!!account.pearl_crown,demo&&p.wire>=14&&!!account.clock_plans,demo&&p.wire>=15&&!!account.lion_helm,demo&&p.wire>=16&&!!account.prism_glow,demo&&p.wire>=17&&!!account.ember_flame,demo&&p.wire>=18&&!!account.lunar_bloom,demo&&p.wire>=20&&!!account.night_swarm,demo&&p.wire>=21&&!!account.sky_flock,demo&&p.wire>=22&&!!account.leaf_fall,demo&&p.wire>=23&&!!account.koi_dance,demo&&p.wire>=24&&!!account.sun_splinters,demo&&p.wire>=25&&!!account.royal_plume,demo&&p.wire>=26&&!!account.northern_lights,demo&&p.wire>=27&&!!account.royal_dusk,demo&&p.wire>=28&&!!account.forest_lights,demo&&p.wire>=29&&!!account.solar_rings,demo&&p.wire>=30&&!!account.reef_lights,demo&&p.wire>=31&&!!account.wyvern_plume,demo&&p.wire>=32&&!!account.raven_flock,demo&&p.wire>=33&&!!account.cherry_bloom,demo&&p.wire>=34&&!!account.heavenly_choir,demo&&p.wire>=34&&!!account.field_armory,demo&&p.wire>=35&&!!account.white_stag,demo&&p.wire>=36&&!!account.aria,demo&&p.wire>=37&&!!account.comet_trail)
   if(!p.leave&&!frame.full){
     const actor=w.players[id]
     if(slim){
       if(actor.session&&actor.session!==p.session)actor.retired=[...(actor.retired||[]),actor.session].slice(-4)
       actor.session=p.session;actor.seq=p.seq
     }
     frame.member=!!visitor
     if(visitor){
       w.players[id].device=guest
       w.players[id].profile.portrait=p.n
       frame.portrait=p.n
     }
   }
   if(frame.full)return send(frame,409)
   const changes=[]
   for(const q of Object.values(w.players)){
     const record=JSON.stringify(q.profile)
     const changed=before.get(q.id)!==record
     // Several heroes may change in one transaction. A room stamp is
     // not a profile ACK, and an older wire can omit earned progress.
     if(changed||!q.revision||q.id===id&&q.revisionWire!==p.wire)q.revision=crypto.randomUUID()
     if(q.id===id)q.revisionWire=p.wire
     if(changed)changes.push(db.prepare('INSERT OR REPLACE INTO heroes(room,owner,profile) SELECT ?,?,? WHERE EXISTS(SELECT 1 FROM realms WHERE room=? AND stamp=?)').bind(room,q.id,record,room,stamp))
   }
   const state=saveRealm(w)
   const stmts=[row?
    db.prepare('UPDATE realms SET rev=rev+1,stamp=?,state=? WHERE room=? AND rev=?').bind(stamp,state,room,row.rev):
    db.prepare('INSERT OR IGNORE INTO realms(room,rev,stamp,state) VALUES(?,1,?,?)').bind(room,stamp,state),...changes]
   if(transfer)stmts.push(db.prepare('DELETE FROM heroes WHERE room=? AND owner=? AND EXISTS(SELECT 1 FROM realms WHERE room=? AND stamp=?)').bind(room,guest,room,stamp))
   const [updated]=await db.batch(stmts)
   if(updated.meta.changes===1){
     if(p.leave)return send(frame)
     const a=w.players[id]
     if((typeof __PRODUCTION__==='undefined'||!__PRODUCTION__)&&demo){
       if(frame.events.some(e=>e.num> (account.last?.[room]||0)&&e.type==='contractWin'&&e.source===id)){
         account.last??={};account.last[room]=frame.ordinal
         if(recordFinish(frame,a,account,p.wire>=36&&p.skipBreak===true))frame.intermission=true
       }
       sandbox.set(id,account)
       frame.sandbox={...(p.wire>=37?{comet:!!account.comet_trail}:{}),...(p.wire>=36?{peacock:!!account.aria}:{}),...(p.wire>=35?{fireflies:!!account.white_stag}:{}),...(p.wire>=34?{arsenal:!!account.field_armory,choral:!!account.heavenly_choir}:{}),...(p.wire>=33?{workshop:!!account.workshop,sakura:!!account.cherry_bloom}:{}),...(p.wire>=32?{raven:!!account.raven_flock}:{}),...(p.wire>=31?{voyager:!!account.voyager,cinder:!!account.wyvern_plume}:{}),...(p.wire>=30?{nacre:!!account.reef_lights}:{}),...(p.wire>=29?{zenith:!!account.solar_rings}:{}),...(p.wire>=28?{mist:!!account.forest_lights}:{}),...(p.wire>=27?{dusk:!!account.royal_dusk}:{}),...(p.wire>=26?{polar:!!account.northern_lights}:{}),...(p.wire>=25?{plume:!!account.royal_plume}:{}),...(p.wire>=24?{sunforge:!!account.sun_splinters}:{}),...(p.wire>=23?{lotus:!!account.koi_dance}:{}),...(p.wire>=22?{amber:!!account.leaf_fall}:{}),...(p.wire>=21?{sky:!!account.sky_flock}:{}),...(p.wire>=20?{crimson:!!account.night_swarm}:{}),...(p.wire>=18?{lunar:!!account.lunar_bloom,history:p.wire>=37?account.history:account.history?.filter(q=>q.index<(p.wire>=36?33:p.wire>=35?32:p.wire>=34?31:p.wire>=33?29:p.wire>=32?27:p.wire>=31?26:p.wire>=30?24:p.wire>=29?23:p.wire>=28?22:p.wire>=27?21:p.wire>=26?20:p.wire>=25?19:p.wire>=24?18:p.wire>=23?17:p.wire>=22?16:p.wire>=21?15:p.wire>=20?14:13))}:{}),...(p.wire>=16?{ember:!!account.ember_flame,prism:!!account.prism_glow,breakStatus:breakStatus(frame,a,account),finished:account.finished,...(p.wire>=36?breakWindow(frame.now,account):{nextAd:account.nextAd})}:{}),...(p.wire>=15?{helm:!!account.lion_helm}:{}),...(p.wire>=14?{plans:!!account.clock_plans}:{}),...(p.wire>=13?{pearl:!!account.pearl_crown}:{}),...(p.wire>=12?{storm:!!account.storm_wings}:{}),...(p.wire>=11?{wardrobe:!!account.armory_slot}:{}),...(p.wire>=10?{gold:!!account.fox_gold}:{}),...(p.wire>=9?{forge:!!(account.forge_pass||account.workshop)}:{}),...(p.wire>=8?{craft:!!(account.smith_pass||account.workshop)}:{}),pass:!!(account.tide_pass||account.voyager),noAds:!!(account.no_ads||account.voyager)}
     }
     if(p.wire===37)return send(depths(frame,p.revision,a.revision,direct?w.mobs:undefined))
     const zephyrFrame=beforeZephyr(frame)
     if(p.wire===36)return send(depths(zephyrFrame,p.revision,a.revision))
     const irisFrame=beforeIris(zephyrFrame)
     if(p.wire===35)return send(depths(irisFrame,p.revision,a.revision))
     const dreamFrame=beforeDream(irisFrame)
     if(p.wire===34)return send(depths(dreamFrame,p.revision,a.revision))
     const abbeyFrame=beforeAbbey(dreamFrame)
     if(p.wire===33)return send(depths(abbeyFrame,p.revision,a.revision))
     const templeFrame=beforeHanami(abbeyFrame)
     if(p.wire===32)return send(depths(templeFrame,p.revision,a.revision))
     const ravenFrame=beforeRaven(templeFrame)
     if(p.wire===31)return send(depths(ravenFrame,p.revision,a.revision))
     const wingFrame=beforeWyvern(ravenFrame)
     if(p.wire===30)return send(depths(wingFrame,p.revision,a.revision))
     const reefFrame=beforeReef(wingFrame)
     if(p.wire===29)return send(depths(reefFrame,p.revision,a.revision))
     const sunFrame=beforeSolara(reefFrame)
     if(p.wire===28)return send(depths(sunFrame,p.revision,a.revision))
     const mistFrame=beforeMist(sunFrame)
     if(p.wire===27)return send(depths(mistFrame,p.revision,a.revision))
     const palace=beforeVesper(mistFrame)
     if(p.wire===26)return send(depths(palace,p.revision,a.revision))
     const terraces=beforeFjord(palace)
     if(p.wire===25)return send(depths(terraces,p.revision,a.revision))
     const forge=beforeGarden(terraces)
     if(p.wire===24)return send(depths(forge,p.revision,a.revision))
     const garden=beforeCrucible(forge)
     if(p.wire===23)return send(depths(garden,p.revision,a.revision))
     const forest=beforeLotus(garden)
     if(p.wire===22)return send(depths(forest,p.revision,a.revision))
     const heights=beforeAmber(forest)
     if(p.wire===21)return send(depths(heights,p.revision,a.revision))
     const cathedral=beforeSky(heights)
     if(p.wire===20)return send(depths(cathedral,p.revision,a.revision))
     const port=beforeCrimson(cathedral)
     if(p.wire===19)return send(depths(port,p.revision,a.revision))
     const selene=beforePort(port)
     if(p.wire===18)return send(depths(selene,p.revision,a.revision))
     const phoenix=beforeSelene(selene)
     if(p.wire===17)return send(depths(phoenix,p.revision,a.revision))
     const prism=beforePhoenix(phoenix)
     if(p.wire===16)return send(depths(prism,p.revision,a.revision))
     const lion=beforePrism(prism)
     if(p.wire===15)return send(depths(lion,p.revision,a.revision))
     const clock=beforeLion(lion)
     if(p.wire===14)return send(depths(clock,p.revision,a.revision))
     const abyss=beforeClock(clock)
     if(p.wire===13)return send(depths(abyss,p.revision,a.revision))
     const tempest=beforeAbyss(abyss)
     if(p.wire===12)return send(breeze(tempest,p.revision,a.revision))
     const grove=beforeTempest(tempest)
     if(p.wire===11)return send(packed(compact(grove,p.revision,a.revision,true,true)))
     const dragon=beforeGrove(grove)
     if(p.wire===10)return send(packed(compact(dragon,p.revision,a.revision,true,true)))
     const previousWorld=beforeDragon(dragon)
     if(p.wire===9)return send(light(compact(previousWorld,p.revision,a.revision,true,true),true))
     const compatible=beforeOasis(previousWorld)
     if(p.wire===8)return send(light(compact(compatible,p.revision,a.revision,true,true)))
     const previous=beforeStars(compatible)
     if(modern)return send(quiet(compact(previous,p.revision,a.revision,true)))
     const packet=beforeTide(previous,p.wire)
     return send(slim?compact(packet,p.revision,a.revision,p.wire===6):packet)
   }
 }
 return send({retry:true},503)
}
