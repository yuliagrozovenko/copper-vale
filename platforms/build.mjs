import {build} from 'esbuild'
import {zipSync} from 'fflate'
import {mkdir,writeFile,readFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {compile} from '../build.mjs'

const assets=await compile({solo:true})
for(const edition of ['yandex','vk','ok','rustore']){
  const folder='dist/platforms/'+edition
  await mkdir(folder,{recursive:true})
  const {outputFiles}=await build({entryPoints:['platforms/runtime.mjs'],format:'iife',bundle:true,minify:true,
    write:false,target:'es2022',legalComments:'eof',define:{__EDITION__:JSON.stringify(edition)}})
  const bundle={'platform.js':outputFiles[0].contents}
  for(const [path,[mime,content]] of Object.entries(assets)){
    let data=content
    if(mime==='image/webp'||mime==='audio/mpeg')data=Buffer.from(content,'base64')
    if(path==='/index.html'){
      const sdk=edition==='yandex'?'<script src="/sdk.js"></script>':''
      data=content.replace('href="/ui.css"','href="./ui.css"')
        .replace('<script type="module" src="/app.js">',sdk+'<script src="./platform.js"></script><script type="module" src="./app.js">')
        .replace(/<meta name="description".*?>/,'<meta name="description" content="Одиночная ролевая игра. Выберите класс и пройдите 30 маршрутов по Долине медных вод.">')
        .replace(' G — выбрать соперника, X — снять цель. Касание игрока выбирает его, повторное атакует.','')
        .replace('J — задания, P — отряд.','J — задания.')
    }
    if(path==='/ui.css')data=content.replaceAll('url(/','url(./')+
      '\n:is([data-panel="friends"],[data-panel="chat"],[data-panel="guild"],[data-panel="market"],#aimPlayer,#full){display:none!important}'
    if(path==='/licenses.txt'&&(edition==='vk'||edition==='ok'))data+='\n'+await readFile('node_modules/@vkontakte/vk-bridge/LICENSE','utf8')
    bundle[path.slice(1)]=Buffer.from(data)
  }
  for(const [path,contents] of Object.entries(bundle))await writeFile(folder+'/'+path,contents)
  const zip=zipSync(bundle,{level:4,mtime:new Date(2026,0,1)})
  await writeFile(folder+'.zip',zip)
  console.log(edition,zip.length,createHash('sha256').update(zip).digest('hex'))
}
