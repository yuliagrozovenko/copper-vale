import {offlineBundle} from './offline.mjs'
import {build} from 'esbuild'
import {zipSync} from 'fflate'
import {mkdir,writeFile,readFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {compile} from '../build.mjs'

const assets=await compile({solo:true})
for(const edition of ['yandex','vk','ok','rustore','offline']){
  const folder=edition==='offline'?'dist/offline':'dist/platforms/'+edition
  await mkdir(folder,{recursive:true})
  const {outputFiles}=await build({entryPoints:['platforms/runtime.mjs'],format:'iife',bundle:true,minify:true,
    write:false,target:'es2022',legalComments:'eof',define:{__PRODUCTION__:"true",__EDITION__:JSON.stringify(edition)}})
  const bundle={'platform.js':outputFiles[0].contents}
  for(const [path,[mime,content]] of Object.entries(assets)){
    let data=content
    if(mime==='image/webp'||mime==='audio/mpeg')data=Buffer.from(content,'base64')
    if(path==='/index.html'){
      const sdk=edition==='yandex'?'<script async id="yaSdk" src="/sdk.js" onload="this.dataset.loaded=1" onerror="this.dataset.failed=1"></script>':''
      data=content.replace(/<title>.*?<\/title>/,'<title>Долина медных вод</title>')
        .replace('href="/ui.css"','href="./ui.css"')
        .replace('<script type="module"',sdk+'<script data-required src="./platform.js"></script><script type="module"')
        .replace('src="/app.js"','src="./app.js"')
        .replace(/<meta property="og:description".*?>/,'<meta property="og:description" content="Одиночная ролевая игра о путешествии по Долине медных вод.">')
        .replace('Меню не останавливает бой. Для игры на разных устройствах откройте «Аккаунт».','Игра на паузе. Прогресс хранится на этом устройстве.')
        .replace("Золотая метка — вы, голубые — другие игроки.","Золотая метка — вы.")
        .replace(/<meta name="description".*?>/,'<meta name="description" content="Одиночная ролевая игра. Выберите класс и пройдите 31 маршрут по Долине медных вод.">')
        .replace(' G — выбрать соперника, X — снять цель. Касание игрока выбирает его, повторное атакует.','')
        .replace('J — задания, P — отряд.','J — задания.')
    }
    if(path==='/ui.css')data=content.replaceAll('url(/','url(./')+
      '\n:is([data-panel="friends"],[data-panel="chat"],[data-panel="guild"],[data-panel="market"],#aimPlayer,#full){display:none!important}'
    if(path==='/licenses.txt'&&(edition==='vk'||edition==='ok'))data+='\n'+await readFile('node_modules/@vkontakte/vk-bridge/LICENSE','utf8')
    bundle[path.slice(1)]=Buffer.from(data)
  }
  if(edition==='offline')offlineBundle(bundle)
  for(const [path,contents] of Object.entries(bundle))await writeFile(folder+'/'+path,contents)
  const zip=zipSync(bundle,{level:4,mtime:new Date(2026,0,1)})
  await writeFile(folder+'.zip',zip)
  console.log(edition,zip.length,createHash('sha256').update(zip).digest('hex'))
}
