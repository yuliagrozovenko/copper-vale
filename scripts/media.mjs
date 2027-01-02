// Rebuild catalog art from the game's vector seal and a procedural valley scene.
// No platform API, external fonts, screenshot retouching or game embeds.
import {createRequire} from 'node:module'
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {dirname} from 'node:path'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const {chromium}=createRequire(import.meta.url)('playwright')
const out='dist/kit/'
const write=(path,data)=>{
  mkdirSync(dirname(out+path),{recursive:true})
  writeFileSync(out+path,data)
}
const hash=b=>createHash('sha256').update(b).digest('hex')
const archive=name=>hash(readFileSync('dist/platforms/'+name+'.zip'))
const defs=readFileSync('src/index.html','utf8').match(/<defs>[\s\S]+?<\/symbol>/)[0]+'</defs>'
const icon='<svg viewBox="0 0 64 64">'+defs+'<rect width="64" height="64" fill="#0f2837"/><use href="#seal" x="3" y="3" width="58" height="58"/></svg>'
let seed=397
const random=()=>((seed=seed*16807%2147483647)/2147483647)
const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
function trees(n,y,dy,h,color){
  return '<g fill="'+color+'">'+repeat(n,i=>{
    const x=Math.round(i*1300/n)-10
    const s=(.25+random()*.85)*h
    const base=y-dy*Math.pow(Math.abs(x-664)/650,1.6)
    return '<use href="#fir" transform="translate('+x+','+base+') scale('+s+')"/>'
  })+'</g>'
}
const art=`<svg viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice">
<defs>
<linearGradient id="dawn" x2="0" y2="1"><stop stop-color="#103449"/><stop stop-color="#568696" offset=".27"/><stop stop-color="#ffac70" offset=".54"/><stop stop-color="#ffe3a4" offset=".67"/></linearGradient>
<radialGradient id="glow"><stop stop-color="#ffe78d"/><stop stop-color="#ffa35e" stop-opacity=".7" offset=".44"/><stop stop-color="#f79658" stop-opacity="0" offset="1"/></radialGradient>
<linearGradient id="river" x2=".2" y2="1"><stop stop-color="#ffde90"/><stop stop-color="#cf7551" offset=".29"/><stop stop-color="#2a7a84" offset=".65"/><stop stop-color="#0b344c" offset="1"/></linearGradient>
<path id="fir" d="M0-100 12-69 6-71 18-48 10-52 22-28 14-32 25-10 3-14 2 15H-2L-3-14-26-10-15-33-23-28-10-52-17-48-6-71-12-69Z"/>
<path id="star" d="M0-7 2-2 7 0 2 2 0 7-2 2-7 0-2-2Z"/>
<g id="tower"><path fill="#194252" d="M-23 0V-88H23V0Z"/><path fill="#b0684b" d="M-23 0V-88H-10V0Z"/>
<path fill="#193348" d="M-31-84 0-161 31-84Z"/><path fill="#fbaf57" d="M-31-84 0-161-15-89 31-84Z"/>
<path fill="#b74c37" d="M0-157V-196L47-185 22-181 34-174 3-178V-157Z"/>
<path fill="#ffc467" d="M1-65Q6-75 11-65V-48H1Z"/></g>
</defs>
<path fill="url(#dawn)" d="M0 0H1280V720H0Z"/>
<circle fill="url(#glow)" cx="701" cy="260" r="432"/>
<g fill="#ffe2a9">${repeat(118,()=>'<use href="#star" transform="translate('+random()*1280+','+random()*224+') scale('+random()*.6+')"/>')}</g>
<circle fill="#fff5b9" cx="701" cy="260" r="113"/>
<g fill="none" stroke="#ffe4a1" stroke-width="2"><circle cx="701" cy="260" r="139"/><circle cx="701" cy="260" r="145" stroke-dasharray="2 10"/></g>
<path fill="#ffe3b2" opacity=".6" d="M409 245 750 255 558 256ZM714 221 959 208 1028 219ZM183 192 523 182 438 196Z"/>
<path fill="#937878" d="M360 414 580 263 636 339 705 306 746 339 884 254 936 435Z"/>
<path fill="#3d6173" d="M-10 394 82 112 215 240 344 65 522 251 575 231 727 414H0ZM733 403 869 211 888 244 1048 48 1086 121 1154 93 1301 299V445Z"/>
<path fill="#23465d" d="M344 65 310 290 260 249 151 372 271 160ZM1048 48 1082 233 1126 181 1235 357 1131 299 1121 340 987 185 938 255Z"/>
<path fill="#ffbb83" d="M344 65 522 251 417 171 429 221 375 161 428 329 360 240 369 259ZM1048 48 1011 177 969 191 917 277 939 214 888 244ZM869 211 842 297 773 356Z"/>
<path fill="#fff2cd" d="M344 65 415 139 369 111 393 171 346 119 325 183 321 136 245 197ZM1048 48 1078 105 1048 91 1038 132 1022 107 970 144Z"/>
<path fill="#356677" d="M0 219 403 318 493 307 685 428 1000 299 1280 144V449H0Z"/>
${trees(260,429,143,.75,'#28586a')}
<path fill="#184957" d="M0 262 220 360 398 351 654 444 819 384 995 353 1280 267V501H0Z"/>
<use href="#tower" transform="translate(909 382) scale(.95)"/><use href="#tower" transform="translate(974 374) scale(.69)"/>
<use href="#tower" transform="translate(852 395) scale(.55)"/>
<path fill="#163f50" d="M800 399 858 349H964L1067 403Z"/>
<path fill="url(#river)" d="M0 420 1280 420V720H0Z"/>
<g fill="#ffdd86">${repeat(118,()=>{
 const y=random(),x=701+(.5-random())*(124+330*y)
 return '<path transform="translate('+x+' '+(y*286+427)+')" d="M-22 0 0 -2 '+(random()*80)+' 0 0 3Z"/>'
})}</g>
<path fill="#102e42" d="M300 433Q635 296 978 416L978 486 825 460Q792 337 671 373Q575 377 533 476L300 500Z"/>
<path fill="none" stroke="#d69756" stroke-width="7" d="M300 433Q635 296 978 416M537 475Q582 379 671 373Q781 344 825 460"/>
<path fill="none" stroke="#102e42" stroke-width="6" d="M300 415Q635 278 978 398"/>
${repeat(22,i=>'<rect x="'+(316+30*i)+'" y="'+(342+((i-11)**2)*.58)+'" width="8" height="28" fill="#102e42"/>')}
<path fill="#153e4a" d="M0 306 553 486 337 511 593 527 0 632ZM1280 280 810 462 1080 481 867 498 1280 550Z"/>
${trees(160,510,164,1.46,'#133c48').replaceAll(/<use href="#fir" transform="translate\(([45-8]\d\d|90\d),[^>]+>/g,'')}
<path fill="#0e2b3b" d="M0 378 421 530 301 550 533 592 275 607 0 709ZM1280 374 933 524 1012 560 810 579 1280 687Z"/>
<g fill="#0a2031">${[-5,120,1142,1260].map((x,i)=>'<use href="#fir" transform="translate('+x+' 590) scale('+[5.5,3.65,3.9,6][i]+')"/>').join('')}</g>
<path fill="#081c2b" d="M0 492 238 579 388 564 488 585 543 629 447 637 397 720H0ZM1280 435 1040 605 958 618 877 720H1280Z"/>
<path fill="#b86846" d="M177 557 327 566 392 553 484 577 543 629 464 591 304 592Z"/>
<g transform="translate(400 406)">
<path fill="#0b2131" d="M-18-46 0-57 21-43 19-15 40-5 53 49 30 43 23 17 22 62 43 147 54 160 15 160 12 128-3 80-35 158-67 157-53 142-39 55-53 30-49-5-14-19Z"/>
<path fill="#eea34f" d="M-18-46 0-57 21-43 19-15 40-5 53 49 30 43 44 37 30 3 9-13 13-37 0-50Z"/>
<path fill="#b43932" d="M18-6Q-36-40-90 18T-216 59Q-149 119-87 89L-100 112Q-14 102 18-6"/>
<path fill="#eb7040" d="M-179 78Q-133 88-76 34T16-6Q-34-36-90 18T-179 78"/>
<path fill="#fff0b1" d="M44 51 54 48 121 145 104 137Z"/><path fill="#eaa553" d="M25 65 66 34 71 39 28 73Z"/>
</g>
<g fill="#ffb34f">${repeat(72,()=>'<use href="#star" transform="translate('+random()*1280+','+(370+random()*350)+') scale('+random()*.75+')"/>')}</g>
</svg>`
const browser=await chromium.launch({executablePath:process.env.CHROMIUM})
const log=[]
function png(name,bytes,w,h){
  assert.equal(bytes.toString('ascii',1,4),'PNG')
  assert.equal(bytes.readUInt32BE(16),w,name)
  assert.equal(bytes.readUInt32BE(20),h,name)
  assert.equal(bytes[25],2,'Expected opaque RGB '+name)
  assert.ok(bytes.length<=3000000,name)
  write(name,bytes)
  log.push([name,w,h,bytes.length,hash(bytes)])
}
try{
  const page=await browser.newPage()
  async function render(path,w,h,image=art){
    await page.setViewportSize({width:w,height:h})
    await page.setContent('<style>*{margin:0}svg{width:100%;height:100%;display:block}</style>'+image)
    png(path+'.png',await page.screenshot(),w,h)
  }
  write('sources/art/vale.svg',art.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" '))
  write('sources/art/seal.svg',icon.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" '))
  for(const path of ['yandex/common/icon','ok/media/icon','rustore/icon','google/icon','web/preview/icon'])await render(path,512,512,icon)
  for(const [name,size] of [['universal',576],['catalog',278],['small',150],['favicon',32]])
    await render('vk/icons/'+name+'-'+size,size,size,icon)
  await render('yandex/common/cover',800,470)
  await render('yandex/common/hero-desktop',1560,520)
  await render('yandex/common/hero-mobile',1400,1400)
  await render('yandex/common/maskable',512,512,icon.replace('x="3" y="3" width="58" height="58"', 'x="7" y="7" width="50" height="50"'))
  await render('vk/images/snippet-1120',1120,630)
  await render('ok/media/cover',1280,720)
  await render('google/feature',1024,500)
  await render('web/preview/share',1200,630)
}finally{await browser.close()}
for(const [id,folder,w,h,frames] of [
  ['yandex-1280','yandex/ru/desktop',1280,720,['field','quest']],
  ['yandex-360','yandex/ru/mobile',720,1280,['field','quest']],
  ['vk-1200','vk/screenshots',1200,600,['field','dialogue','quest']],
  ['ok-390','ok/media',390,844,['field','quest']],
  ['rustore-360','rustore/phone',720,1280,['field','dialogue','quest']],
  ['rustore-768','rustore/tablet',768,1024,['field','dialogue','quest']],
  ['rustore-360','google/phone',720,1280,['field','dialogue','quest']]
]){
  const report=JSON.parse(readFileSync('dist/qa/'+id+'.json'))
  assert.ok(!report.failure&&report.sha256===archive(id.split('-')[0]),id)
  for(const frame of frames)png(folder+'/'+frame+'.png',readFileSync('dist/qa/'+id+'-'+frame+'.png'),w,h)
}
for(const [aspect,proof,w,h] of [['16x9','gameplay',16,9],['9x16','gameplay-mobile',9,16]]){
const video='dist/qa/gameplay-'+aspect+'.mp4'
const {streams:[stream,...rest]}=JSON.parse(execFileSync('ffprobe',['-v','error','-show_streams','-of','json',video]))
assert.equal(readFileSync('dist/qa/'+proof+'.sha256','utf8').trim(),archive('yandex'))
const mp4=readFileSync(video)
assert.ok(!rest.length&&stream.codec_name==='h264'&&stream.height>=400&&stream.width*h===stream.height*w&&stream.duration>0&&stream.duration<=28&&mp4.length<=100000000)
for(const folder of ['yandex/ru','sources/gameplay/ru'])write(folder+'/gameplay-'+aspect+'.mp4',mp4)
log.push([video,stream.width,stream.height,mp4.length,hash(mp4)])
}
write('qa/media.tsv',[['file','width','height','bytes','sha256'],...log].map(row=>row.join('\t')+'\n').join(''))
console.log(log.length,'verified images and video')
