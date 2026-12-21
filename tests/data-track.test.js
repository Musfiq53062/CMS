import test from 'node:test'
import assert from 'node:assert/strict'
import {analyze,rank} from '../src/builder/engine.js'
import {write} from '../src/builder/writer.js'
import {samples} from '../src/builder/samples.js'

const profile={university:'Example University',degree:'BSc CSE',graduation:'2027',cgpa:'3.9/4.0'}
const item=(id,kind,title,category,skills,bullets)=>({id,kind,title,category,skills,bullets,source:'Verified source',status:'Academic work',grade:'A',strength:5})
const records=[
 item('data','dataset','Electricity records',['data'],['Python','pandas','Data analysis','Data preparation'],['Extracted and validated electricity records using Python and pandas.']),
 item('sql','project','SQL reporting',['data','software'],['SQL','MySQL'],['Queried related tables and produced tabular summaries using SQL.']),
 item('ml','project','Image classifier',['ml'],['Computer vision','Deep learning','Python'],['Evaluated an image classifier using Python.']),
 item('hidden','project','Unverified dashboard',['data'],['Power BI'],['Built dashboards.'])
]
records[3].grade='C'
test('explicit and automatic Data Analyst track is distinct from ML and research',()=>{
 assert.equal(analyze('Data Analyst Intern\nRequired: SQL and Python').category,'data')
 assert.equal(analyze('Business Intelligence Analyst\nPreferred: Tableau and Excel').category,'data')
 assert.equal(analyze('Data Scientist Intern\nRequired: Python and machine learning').category,'ml')
 assert.equal(analyze('Research Assistant\nRequired: data analysis').category,'research')
 assert.equal(analyze('Software internship','data').category,'data')
 assert.match(samples.data,/Data Analyst Intern/)
})
test('data track selects data evidence, not generic ML or unverified BI tools',()=>{
 const a=analyze('Data Analyst Intern\nRequired: Python, SQL, pandas, Power BI\nPreferred: Tableau and Excel')
 const r=rank(a,records)
 const ids=r.candidates.filter(x=>x.selected).map(x=>x.id)
 assert(ids.includes('data')&&ids.includes('sql'))
 assert(!ids.includes('ml')&&!ids.includes('hidden'))
 const d=write(a,r,ids,profile)
 assert.equal(d.sections.find(s=>s.id==='dataset').title,'Research Datasets')
 assert(d.sections.findIndex(s=>s.id==='dataset')<d.sections.findIndex(s=>s.id==='projects'))
 assert.match(d.sections[0].entries[0].bullets[0],/electricity records/)
 assert(!/Power BI|Tableau|Excel/.test(JSON.stringify(d)))
 assert.equal(r.matches.find(x=>x.name==='Power BI').state,'missing')
})
