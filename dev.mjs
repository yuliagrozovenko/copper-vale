import {createServer} from 'node:http'
import {compile} from './build.mjs'
import {localDB} from './localdb.mjs'
import {handle} from './server.mjs'
import {watch} from 'node:fs'
const flag=(name)=>process.argv.includes(name)?process.argv[process.argv.indexOf(name)+1]:null
let files=await compile({sandbox:process.argv.includes('--sandbox')}),port=Number(flag("--port")||process.env.PORT||5173)
const sandbox=process.argv.includes('--sandbox')
let env={DB:localDB(),...(sandbox?{sandbox:new Map()}:null)},timer
watch('src',()=>{clearTimeout(timer);timer=setTimeout(async()=>{try{files=await compile({sandbox});console.log('compiled')}catch(e){console.error(e)}},200)})
createServer(async(req,res)=>{
 try{
   delete req.headers['oai-authenticated-user-id']
   let raw=''
   for await(let buf of req){raw+=buf;if(raw.length>1024){res.writeHead(413);res.end();return}}
   const result=await handle(new Request('http://game'+req.url,{method:req.method,headers:req.headers,body:raw||undefined}),env,files)
   res.writeHead(result.status,Object.fromEntries(result.headers))
   res.end(new Uint8Array(await result.arrayBuffer()))
 }catch(err){console.error(err);res.end('error')}
}).listen(port,sandbox?'127.0.0.1':flag("--host")||'0.0.0.0',()=>console.log('http://localhost:'+port))
