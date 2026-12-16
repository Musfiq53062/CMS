// Single semantic intermediate document for preview, plain text, PDF, Word and TeX.
const clean = value => {
  const text = String(value ?? '').normalize('NFC')
    .replace(/[\u0000-\u001f\u007f-\u009f\u00ad\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]/gu, ' ')
    .replace(/\s+/gu,' ').trim()
  return /research\s*gate/i.test(text) ? '' : text
}

function paragraphs(doc) {
  const rows=[]
  const put=(style,value,group)=>{
    const text=clean(value)
    if(text) rows.push({style,text,group})
  }
  const p=doc.profile
  const contact=values=>put('contact',values.map(clean).filter(Boolean).join(' | '),'contact')
  put('name',p.name,'contact')
  contact([p.location,p.email,p.phone])
  contact(p.links || [])
  doc.sections.forEach((section,s)=>{
    const start=rows.length
    const paragraph=/^(summary|skills|education|interests|profile|professional summary|technical skills|research interests)$/i.test(section.id)
    section.entries.forEach((entry,i)=>{
      const group=s+'-'+i
      put('title',entry.title,group)
      put('meta',entry.meta,group)
      for(const body of entry.bullets || [])put(paragraph?'body':'bullet',clean(body).replace(/^[•●▪-]\s+/,''),group)
    })
    const text=clean(section.title)
    if(rows.length>start && text)rows.splice(start,0,{style:'section',text,group:rows[start].group})
  })
  return rows
}
export function lines(doc){return paragraphs(doc).map(({style,text})=>({style,text}))}

function plain(rows){
  return rows.map(({style,text})=>(style==='section'?'\n':style==='bullet'?'- ':'')+text).join('\n')+'\n'
}

const templates={
  academic:{margin:50,word:'Times New Roman',tex:'TeX Gyre Termes',body:11,header:13,name:21,accent:'213949'},
  technical:{margin:46,word:'Calibri',tex:'TeX Gyre Heros',body:11,header:12.5,name:20,accent:'163E70'},
  minimal:{margin:50,word:'Arial',tex:'TeX Gyre Heros',body:11,header:12,name:19,accent:'111111'}
}
export const themeFor = (doc,compact=false)=>{
  const t=templates[doc.template]||templates.technical
  const body=t.body-(compact?.5:0)
  return {
    ...t,body,margin:compact?38:t.margin,
    size:{name:t.name,contact:10,section:t.header,title:body+.5,meta:10,body,bullet:body},
    gap:{name:0,contact:1,section:compact?5:8,title:compact?3:5,meta:1,body:2,bullet:2},
    leading:compact?1.18:1.28
  }
}
export const heavy=style=>['name','section','title'].includes(style)
export const color=(style,theme)=>['section','name'].includes(style)?theme.accent:style==='meta'?'364152':'14191E'
export const uri=text=>{
  if(/^https:\/\/[^\s]+$/i.test(text)) return text
  if(/^[\w.+-]+@[\w.-]+\.[a-z]+$/i.test(text))return 'mailto:'+text
  if(/^(?:www\.|github\.com\/|linkedin\.com\/|orcid\.org\/|[\w.-]+\.vercel\.app)/i.test(text))return 'https://'+text
  return ''
}

export async function inspectLayout(doc){
  const {measure}=await import('./doc-pdf.js')
  const {pages,theme}=await measure(doc,paragraphs(doc))
  const target=Number(doc.length)===2?2:1
  return {pageCount:pages.length,target,overflow:pages.length>target,fontSize:theme.body,
    pages:pages.map(page=>page.map(({style,text})=>({style,text})))}
}
export async function generate(doc,format){
  const rows=paragraphs(doc)
  if(format==='txt')return new Blob([plain(rows)],{type:'text/plain;charset=utf-8'})
  if(format==='pdf')return (await import('./doc-pdf.js')).pdf(doc,rows)
  if(format==='docx')return (await import('./doc-word.js')).word(doc,rows)
  if(format==='tex')return (await import('./doc-tex.js')).tex(doc,rows)
  throw new Error('Unsupported export format.')
}
