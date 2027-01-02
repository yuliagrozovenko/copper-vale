import {build} from 'esbuild'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {compile} from '../build.mjs'

const files=await compile({xsenplay:true})
const root='dist/xsenplay'
await mkdir(root+'/public',{recursive:true})
const manifest={}
for(const [path,[mime,body]] of Object.entries(files)){
  let data=body
  if(mime==='image/webp'||mime==='audio/mpeg')data=Buffer.from(body,'base64')
  if(path==='/index.html')data=body.replace('href="/ui.css"','href="./ui.css"').replace('src="/app.js"','src="./app.js"')
  if(path==='/ui.css')data=body.replaceAll('url(/','url(./')
  await writeFile(root+'/public'+path,data)
  manifest['public'+path]=createHash('sha256').update(data).digest('hex')
}
await build({entryPoints:['xsenplay/server.mjs'],minifySyntax:true,define:{__PRODUCTION__:'true'},outfile:root+'/server.mjs',platform:'node',bundle:true,external:['pg'],format:'esm',target:'node22',legalComments:'eof'})
await writeFile(root+'/schema.sql',await readFile('xsenplay/schema.sql'))
for(const name of ['schema.sql','server.mjs'])manifest[name]=createHash('sha256').update(await readFile(root+'/'+name)).digest('hex')
await writeFile(root+'/SHA256SUMS',Object.entries(manifest).map(([file,hash])=>hash+'  '+file+'\n').join(''))
console.log(root+' · '+Object.keys(manifest).length+' files')
