import test from 'node:test'
import assert from 'node:assert/strict'
import {analyze,rank} from '../src/builder/engine.js'
import {evidence} from '../src/builder/evidence.js'
import {audit} from '../src/builder/audit.js'
import {write} from '../src/builder/writer.js'
import {samples} from '../src/builder/samples.js'
import {lines,generate} from '../src/builder/documents.js'
import {benchmarks} from '../src/builder/benchmarks.js'
import {history,restore,save} from '../src/builder/storage.js'
const {profile,records}=evidence([],{})
profile.email='candidate@example.org'
for(const [id,kind,title,status,skills,bullet] of [
 ['a','project','ML study','Coursework',['Python','Computer vision','Machine learning'],'Compared classifiers for images using Python and evaluated predictions.'],
 ['b','paper','Regional energy analysis','First author · Accepted for presentation',['Research','SHAP','Python'],'Analyzed electricity data using SHAP to interpret regional demand.'],
 ['c','project','Web application','Coursework',['C#','ASP.NET Core','SQL'],'Built a C# web application with a relational SQL database.'],
 ['d','project','Hidden item','Draft',['Kubernetes','TensorFlow'],'Example draft.']
])records.push({id,title,kind,status,skills,bullets:[bullet],source:'Unit test',grade:id==='d'?'D':'A',category:[{a:'ml',b:'research',c:'software',d:'software'}[id]],strength:4})
function result(track){
 const a=analyze(samples[track]),r=rank(a,records)
 const selected=r.candidates.filter(x=>x.selected).map(x=>x.id)
 const doc={profile,template:'technical',length:1,...write(a,r,selected,profile)}
 return {doc,a,r,selected}
}
test('three tracks use different evidence and withhold unsupported tools',()=>{
 const summaries=new Set()
 for(const [track,id] of Object.entries({ml:'a',research:'b',software:'c'})){
  const {doc,a,r,selected}=result(track)
  assert.equal(a.category,track)
  assert(selected.includes(id))
  assert(!selected.includes('d'))
  assert(!/TensorFlow|Kubernetes/.test(JSON.stringify(doc)))
  summaries.add(doc.sections[0].entries[0].bullets[0])
  if(track==='software')assert(!selected.includes('b'))
 }
 assert.equal(summaries.size,3)
 assert(benchmarks.length>=10)
})
test('publication status, unsupported metrics and fabricated tools are blocked',()=>{
 const {doc,a,r}=result('research')
 const changed=structuredClone(doc)
 changed.sections.find(x=>x.id==='papers').entries[0].meta='Published in 2026'
 changed.sections[0].entries[0].bullets.push('Deployed TensorFlow with 99% accuracy.')
 const report=audit(changed,a,r,records,doc)
 assert.equal(report.scores.length,14)
 assert.match(report.errors.join(' '),/status/)
 assert.match(report.errors.join(' '),/99%/)
 assert.match(report.errors.join(' '),/tensorflow/i)
})
test('contact fields are required, hidden items excluded and links filtered',async()=>{
 const {doc,a,r}=result('software')
 doc.profile={...profile,email:'',links:['https://researchgate.net/']}
 assert(audit(doc,a,r,records,doc).errors.length)
 assert(!/researchgate/i.test(await (await generate(doc,'txt')).text()))
 assert.equal(lines(doc)[0].text,profile.name)
 assert.equal(evidence([{published:false}],{}).records.some(x=>x.kind==='paper'),false)
})
test('encrypted history preserves an earlier version and rejects incorrect keys',async()=>{
 globalThis.localStorage={setItem(k,v){this[k]=v},getItem(k){return this[k]}}
 const sample={title:'Private application'},key='example passphrase'
 await save('application',sample,false,key)
 sample.title='Revised'
 const [{id}]=await history(false)
 assert(!localStorage[id].includes('Private application'))
 assert.equal((await restore(false,id,key)).title,'Private application')
 await assert.rejects(restore(false,id,'wrong passphrase'))
})
