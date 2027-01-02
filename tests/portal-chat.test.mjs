import test from 'node:test'
import assert from 'node:assert/strict'
import {build} from 'esbuild'

for(const portal of [true,false]){
  test('Chat actions match the server in '+(portal?'XsenPlay':'Sites'),async t=>{
    const {outputFiles}=await build({stdin:{contents:"export {messenger} from './src/expedition.ts'",resolveDir:process.cwd()},
      platform:'node',bundle:true,format:'esm',write:false,define:{__XSENPLAY__:String(portal),__SOLO__:'false'}})
    const {messenger}=await import('data:text/javascript;base64,'+Buffer.from(outputFiles[0].contents).toString('base64'))
    const make=()=>({children:[],append(...children){this.children.push(...children)},replaceChildren(){this.children=[]},remove(){this.removed=true}})
    const nodes=new Map()
    const get=id=>{if(!nodes.has(id))nodes.set(id,make());return nodes.get(id)}
    const messages=[]
    const original=globalThis.document
    globalThis.document={getElementById:get,createElement:make,createTextNode:t=>({textContent:t})}
    t.after(()=>{if(original===undefined)delete globalThis.document;else globalThis.document=original})
    const paint=messenger((...args)=>messages.push(args),()=> 'Автор')
    const state={id:'me',chat:[{by:'other',at:123,text:'Здравствуйте'}]}
    paint(state,true)
    assert.equal(get('chatReportInfo').hidden,portal)
    const line=get('chatList').children[0]
    const report=line.children.find(item=>item.textContent==='Пожаловаться')
    assert.equal(!!report,!portal)
    if(report)report.onclick()
    assert.deepEqual(messages,portal?[]:[['report','other:123']])
    line.children.find(item=>item.textContent==='Автор').onclick()
    assert.equal(line.removed,true)
    paint(state,true)
    assert.equal(get('chatList').children.length,0)
  })
}
