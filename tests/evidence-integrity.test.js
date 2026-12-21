import test from 'node:test'
import assert from 'node:assert/strict'
import {analyze, rank} from '../src/builder/engine.js'
import {write} from '../src/builder/writer.js'
import {audit} from '../src/builder/audit.js'
const profile={name:'Candidate',email:'candidate@example.org',degree:'BSc CSE',university:'Example University',graduation:'2027',cgpa:'3.9/4.0',links:[]}
const record={id:'draft-record',kind:'project',title:'Unpublished project',status:'Draft',category:['data'],skills:['Python'],bullets:['Analyzed data with Python.'],source:'Reviewed source',grade:'A',strength:4,published:false}
const published={...record,id:'published',title:'Published project',status:'Academic project',published:true}
const a=analyze('Data Analyst Intern\nRequired: Python')
test('manually selected unpublished evidence cannot bypass candidate ranking',()=>{
 const r=rank(a,[record,published])
 const result=write(a,r,[record.id,published.id],profile)
 assert(!JSON.stringify(result).includes(record.title))
 assert(JSON.stringify(result).includes(published.title))
})
test('independent audit rejects a manually inserted unpublished source',()=>{
 const r=rank(a,[record,published])
 const doc={...write(a,r,[published.id],profile),profile,template:'technical',length:1}
 doc.sections.find(s=>s.id==='projects').entries.push({id:record.id,title:record.title,meta:record.status,bullets:record.bullets,sourceIds:[record.id]})
 assert.match(audit(doc,a,r,[record,published],doc).errors.join(' '),/Check Unpublished project\. Every claim needs a source rated A or B/)
})
