import test from 'node:test'
import assert from 'node:assert/strict'
import {execFile} from 'node:child_process'
import {promisify} from 'node:util'

for(const width of [390,1440])test('Клиент '+width+' · экраны, касания, задания, пробный удар, маяки и возврат в песочнице',async()=>{
 const args=['scripts/check-client.mjs']
 if(width===1440)args.push('desktop')
 const {stdout}=await promisify(execFile)(process.execPath,args,{timeout:90_000})
 assert.ok(stdout.includes('Проверены все разделы 48 '+width))
 assert.ok(stdout.includes('Керн · OK '+width))
})
