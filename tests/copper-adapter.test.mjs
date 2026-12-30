import test from 'node:test'
import assert from 'node:assert/strict'
import {compile} from '../build.mjs'

// XsenPlay's delivery adapter (looks.py, copper) binds the appearance to
// the validated account in the minified client. Keep these expectations
// in sync with that adapter so incompatibilities fail before rehearsal.
test('XsenPlay can attach the Copper appearance exactly once',async()=>{
  const files=await compile({xsenplay:true})
  const src=files['/app.js'][1]
  const account='return t&&c!==r?(i="",!1):(r=c,i=c===null?"":l.ticket,'
  const helm=/(?<==)([A-Za-z_$][\w$]*)\.sandbox\?\.helm\|\|[A-Za-z_$][\w$]*\(\1\.profile,53\)(?=\?10:9;)/g
  assert.equal(src.split(account).length-1,1,'validated account binding')
  assert.equal([...src.matchAll(helm)].length,1,'helm selection')
  assert.equal(src.includes('__xsenHelm'),false,'appearance should be added only by XsenPlay')
})
