import {analyze,rank} from './engine.js'
import {write} from './writer.js'
import {benchmarks} from './benchmarks.js'
import {inspectLayout,generate} from './documents.js'
import {audit} from './audit.js'

async function advise(task,job,evidence){
 const r=await fetch('/api/advisor',{method:'POST',headers:{Authorization:'Bearer '+sessionStorage.folioToken,'Content-Type':'application/json'},body:JSON.stringify({task,job,evidence})})
 const data=await r.json().catch(()=>null)
 if(!r.ok||!data)throw Error(data?.error||'Model unavailable. Disable AI assistance or sign in again.')
 return data
}

export async function prepare(job,category,base,ai){
 const intelligence=analyze(job,category,ai?await advise('analyze',job):null)
 const references=benchmarks.filter(x=>['all',intelligence.category].includes(x.category))
 const records=base.records
 const ranked=rank(intelligence,records)
 const selected=ranked.candidates.filter(x=>x.selected).map(x=>x.id)
 if(intelligence.category==='research'){
  const lead=ranked.candidates.find(x=>x.kind==='paper'&&x.eligible&&x.status.startsWith('First author'))
  if(lead&&!selected.includes(lead.id)){
   const duplicate=selected.findIndex(id=>id.endsWith('ae2525'))
   if(duplicate>=0)selected.splice(duplicate,1,lead.id)
   else selected.unshift(lead.id)
  }
 }
 return {analysis:intelligence,ranked,references,records,profile:base.profile,version:base.version||'Portfolio',selected,job,ai}
}

export async function review(s){
 const layout=await inspectLayout(s.doc)
 const report=audit(s.doc,s.analysis,s.ranked,s.records,s.original,layout)
 return {layout,report}
}
export async function draft(s,template,length){
 const base=write(s.analysis,s.ranked,s.selected,s.profile)
 if(!s.references.length)throw Error('Benchmark report unavailable.')
 s.doc={...base,profile:structuredClone(s.profile),template,length:Number(length)}
 s.original=structuredClone(s.doc)
 s.changes=[]
 if(s.ai){
  const evidence=s.records.filter(x=>s.selected.includes(x.id)).map(({id,title,bullets,status})=>({id,title,bullets,status}))
  const response=await advise('write',s.job,evidence)
  const suggestion=structuredClone(s.doc)
  for(const section of suggestion.sections){
   for(const entry of section.entries){
    const text=section.id==='summary'?response.summary:response.bullets?.find?.(b=>b.id===entry.id)?.text
    if(typeof text==='string'&&text.length<370&&entry.bullets.length)entry.bullets[0]=text
   }
  }
  const report=audit(suggestion,s.analysis,s.ranked,s.records,s.original)
  if(!report.errors.length){s.doc=suggestion;s.changes.push('Model suggestions applied. Verify the wording against each source.')}
  else s.changes.push('Model suggestions were rejected by the audit. Original evidence retained.')
 }
 // Prefer the strongest lines over shrinking type. Never silently remove a selected record.
 let result=await review(s)
 for(let i=0;i<8&&result.layout.overflow;i++){
  const entries=s.doc.sections.flatMap(x=>x.entries)
  const item=entries.reverse().find(x=>x.bullets.length>1)
  if(!item)break
  item.bullets.pop()
  s.changes.push('Removed a secondary bullet from '+item.title+' to fit the page target.')
  result=await review(s)
 }
 return result
}
export async function download(s,format){
 const {report}=await review(s)
 if(report.errors.length)throw Error(report.errors.join(' '))
 const file=await generate(s.doc,format)
 if(!file.size)throw Error('Empty document. Try again.')
 const el=document.createElement('a')
 el.href=URL.createObjectURL(file)
 el.download='Musfiqur_Rahman_'+s.analysis.category+'.'+format
 el.click()
 setTimeout(()=>URL.revokeObjectURL(el.href),60000)
}
