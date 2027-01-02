import {build,transform} from 'esbuild'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile,cp} from 'node:fs/promises'
import {pathToFileURL} from 'node:url'
export async function compile({xsenplay=false,solo=false,sandbox=false}={}){
 if(xsenplay&&solo||sandbox&&(solo||xsenplay))throw Error('Choose exactly one edition')
 const out=await build({entryPoints:['src/main.ts'],format:'esm',target:'es2022',minify:true,bundle:true,write:false,legalComments:'eof',define:{__PRODUCTION__:JSON.stringify(!sandbox),__XSENPLAY__:JSON.stringify(xsenplay),__SOLO__:JSON.stringify(solo)}})
 let css=(await transform(await readFile('src/ui.css','utf8'),{loader:'css',minify:true,target:['chrome90','safari14','firefox92']})).code
 for(let [font,w] of [['alegreya',700],['manrope',600]])for(let sub of ['latin','cyrillic']){
   const buf=await readFile('node_modules/@fontsource/'+font+'/files/'+font+'-'+sub+'-'+w+'-normal.woff2')
   css+='\n@font-face{font-family:'+font+';font-weight:'+w+';font-display:swap;unicode-range:'+(sub==='latin'?'U+0000-024F,U+2000-206F':'U+0400-052F,U+2116')+';src:url(data:font/woff2;base64,'+buf.toString('base64')+') format("woff2")}'
 }
 const licenses=(await Promise.all(['@babylonjs/core/license.md','@babylonjs/core/NOTICE.md','@fontsource/alegreya/LICENSE','@fontsource/manrope/LICENSE'].map(async name=>name+'\n'+await readFile('node_modules/'+name,'utf8')))).join('\n\n')
 let html=await readFile('src/index.html','utf8')
 if(!sandbox)html=html.replace(/<dialog id="adTest".*?<\/dialog>/,'<dialog id="adTest"></dialog>')
 const files={'/licenses.txt':['text/plain;charset=utf-8',licenses],'/index.html':['text/html;charset=utf-8',html],'/app.js':['text/javascript;charset=utf-8',out.outputFiles[0].text],'/ui.css':['text/css;charset=utf-8',css]}
 for(const name of ['moon','dawn','tide','stars','oasis','dragon','grove','tempest','abyss','duelist','conjurer','city','keeper','chrono','valgard','knight','ranger','prism','dancer','astro','aurora','phoenix','sentinel','guide','selene','valor','oracle','stormport','corsair','hunter','crimson','vampire','violin','skywhale','aegis','parasol','amber','druid','huntress','lotus','brush','bell','furnace','ashen','pyre','garden','windguard','weaver','fjord','berserker','skald','viarra','guardsman','cartomancer','mist','tracker','enchantress','solara','templar','navigator','reef','deepknight','priestess','wyvern','dragoon','kestrel','raven','herald','warlock','hanami','spring','miko','abbey','inquisitor','cantor','dream','moonhunter','dreamer','iris','vanguard','maestro','zephyr','aeronaut','fulgur',...Array.from({length:7},(_,i)=>'folk'+i)])files['/'+name+'.webp']=['image/webp',(await readFile('assets/'+name+'.webp')).toString('base64')]
 for(const name of ['music03','fx03'])files['/'+name+'.mp3']=['audio/mpeg',(await readFile('assets/'+name+'.mp3')).toString('base64')]
 // Validators are derived from the exact representation at build time.
 // Revalidation skips decoding large assets on the Worker as well.
 for(const file of Object.values(files)){
   const digest=createHash('sha256').update(file[0]).update(file[1]).digest('hex')
   file.push('W/"'+digest+'"')
 }
 return files
}
if(import.meta.url===pathToFileURL(process.argv[1]).href){
 const assets=await compile()
 await mkdir('dist/server',{recursive:true})
 await cp('.openai','dist/.openai',{recursive:true})
 await cp('drizzle','dist/drizzle',{recursive:true})
 const server=await build({entryPoints:['server.mjs'],minifySyntax:true,define:{__PRODUCTION__:'true'},bundle:true,format:'esm',target:'es2022',write:false})
 await writeFile('dist/server/index.js',server.outputFiles[0].text+'\nconst files='+JSON.stringify(assets)+';\nexport default { fetch(request,env){return handle(request,env,files)} };')
 console.log('Код клиента:',assets['/app.js'][1].length)
}
