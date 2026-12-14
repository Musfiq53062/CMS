import {test} from 'node:test'
import assert from 'node:assert/strict'
import {analyze,resume,terms} from '../src/builder/match.js'
import {docx,latex} from '../src/builder/export.js'
const profile={skills:'SQL, Python, C#, Java'}
const data=[
 {id:'p',kind:'projects',published:true,title:'Forecasting',body:'Used Python and SHAP.',label:'Machine learning'},
 {id:'s',kind:'projects',published:true,title:'Inventory',body:'Used SQL and C#.',label:'.NET'},
 {id:'d',kind:'projects',published:false,title:'Draft',body:'Kubernetes AWS.',label:'Python'}
]
test('keyword boundaries and aliases',()=>{
 assert(terms('C# .NET ML').includes('Machine learning'))
 assert(!terms('JavaScript').includes('Java'))
 assert(!terms('internet').includes('.NET'))
})
test('uses published matching evidence only',()=>{
 const r=analyze('Python SHAP AWS Kubernetes',data,profile)
 assert.deepEqual(r.candidates.map(c=>c.id),['p'])
 assert.deepEqual(r.gaps.sort(),['AWS','Kubernetes'])
 assert.equal(analyze('dentistry',data,profile).candidates.length,0)
})
test('exports contain no vacancy-only claims or excluded profiles',async()=>{
 const r=analyze('C# .NET Kubernetes',data,profile)
 const rows=resume(r,r.candidates,{},'ResearchGate')
 assert(!/ResearchGate|Kubernetes|Forecasting/i.test(JSON.stringify(rows)))
 assert(latex(rows).includes('C\\#'))
 assert((await docx(rows).text()).includes('word/document.xml'))
})
