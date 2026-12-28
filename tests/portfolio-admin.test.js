import test from 'node:test'
import assert from 'node:assert/strict'
import {assertUniqueTitle,validateMedia} from '../src/portfolio-admin.js'

test('duplicate titles are refused before admin writes, except the record being edited',()=>{
 const rows=[{id:'one',kind:'projects',title:'Fixture project '},{id:'two',kind:'skill',title:'Fixture group'}]
 assert.throws(()=>assertUniqueTitle(rows,'projects',' fixture PROJECT '),/already exists/)
 assert.throws(()=>assertUniqueTitle(rows,'skill','FIXTURE GROUP'),/already exists/)
 assert.doesNotThrow(()=>assertUniqueTitle(rows,'projects','Fixture project','one'))
 assert.doesNotThrow(()=>assertUniqueTitle(rows,'publications','Fixture project'))
 assert.doesNotThrow(()=>assertUniqueTitle(rows,'projects','Distinct title'))
})

test('attachment validation checks MIME, signature and file limit',async()=>{
 assert.equal(await validateMedia(new Blob(['%PDF-1.4'],{type:'application/pdf'})),'pdf')
 assert.equal(await validateMedia(new Blob([Uint8Array.of(137,80,78,71,13,10,26,10)],{type:'image/png'})),'png')
 await assert.rejects(validateMedia(new Blob(['wrong'],{type:'application/pdf'})),/header/)
 await assert.rejects(validateMedia(new Blob(['<svg/>'],{type:'image/svg+xml'})),/MIME/)
 await assert.rejects(validateMedia(new Blob([new Uint8Array(5*1024*1024+1)],{type:'application/pdf'})),/5 MiB/)
})
