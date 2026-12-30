import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import vm from 'node:vm'
import {evidence} from '../src/builder/evidence.js'

const source=readFileSync(new URL('../src/portfolio.js',import.meta.url),'utf8')
const item={id:'abc',kind:'projects',title:'<script>sample</script>',body:'Text',url:'https://example.com',published:true,position:1,updated_at:'2026-12-30T00:00:00+00:00'}
async function page(path,session=false,owner=false){
 const calls=[],el={}
 const find=q=>el[q]??={value:'',querySelector:find,querySelectorAll:()=>[],elements:{featured:{checked:false},published:{checked:false},position:{value:2}}}
 const document={createElement:()=>({}),head:{append(){}},querySelector:find}
 const ctx={document,window:{addEventListener(){}},location:{pathname:path,search:''},sessionStorage:{folioToken:session?'test':''},config:{url:'https://example.test',key:'test'},
  FormData:class extends Array{constructor(){super(['title','Test'],['kind','projects'])}},
  fetch:async(url,opt)=>{
   calls.push([url,opt])
   return {ok:true,json:()=>url.includes('folio_admin')?owner:opt.method==='GET'?[{...item,demo:''},{...item,kind:'profile',url:'',id:'bio',title:'Owner'},{...item,id:'other',url:'',title:'No URL'}]:[]}
  }}
 vm.runInNewContext(source,ctx)
 await new Promise(r=>setImmediate(r))
 return {calls,el,find,html:()=>el['#page'].innerHTML}
}
test('public portfolio paths read published English content only',async()=>{
 for(const path of ['/','/about','/data','/projects','/publications','/cv','/projects/abc']){
  const p=await page(path)
  assert.match(p.calls[0][0],/folio_content.*published=eq.true/)
  assert.match(p.html(),/<main/)
  assert.doesNotMatch(p.html(),/[\u0980-\u09ff]|<script>sample/)
 }
})
test('admin login does not fetch private content before authorization',async()=>{
 const unauth=await page('/admin')
 assert.equal(unauth.calls.length,0)
 const member=await page('/admin',true,false)
 assert.equal(member.calls.length,1)
 assert.match(member.html(),/Only the portfolio owner/)
})
test('CMS previews safely, defaults to draft and handles stale writes',async()=>{
 const p=await page('/admin',true,true)
 assert.match(p.el['#records'].innerHTML,/&lt;script&gt;/)
 p.el['#records'].onclick({target:{closest:()=>({dataset:{key:'abc'}})}})
 await p.el.form.onsubmit({preventDefault(){}})
 await new Promise(r=>setImmediate(r))
 const [url,opt]=p.calls.at(-1)
 assert.match(url,/id=eq.abc&updated_at=eq.*%2B/)
 assert.equal(opt.method,'PATCH')
 assert.equal(JSON.parse(opt.body).published,false)
 assert.match(p.el.output.textContent,/Another edit/)
})
test('unreviewed catalog changes stay ineligible and drafts stay absent',()=>{
 const input=[item,{...item,id:'private',published:false}]
 const records=evidence(input,{catalog:true}).records
 assert.equal(records.find(x=>x.id==='abc').grade,'C')
 assert.equal(records.some(x=>x.id==='private'),false)
})
test('empty links never create unrelated project recommendations',async()=>{
 const p=await page('/projects/abc')
 assert.doesNotMatch(p.html(),/Related work|href="\/profile\/bio"/)
})
test('public CV route downloads the approved PDF and preserves the résumé builder',async()=>{
 const p=await page('/cv')
 assert.match(p.html(),/<a class="pill" href="\/cv\.pdf" download="Md\. Musfiqur Rahman - General CV\.pdf">Download CV \(PDF\)/)
 assert.equal((p.html().match(/href="\/cv\.pdf"/g)||[]).length,1)
 assert.match(p.html(),/href="\/resume"/)
 assert.doesNotMatch(p.html(),/Print or save PDF|id="print"/)
 const pdf=readFileSync(new URL('../src/cv.pdf',import.meta.url))
 assert.equal(pdf.subarray(0,5).toString(),'%PDF-')
 assert.ok(pdf.length>10000)
})

test('crawlable identity HTML has canonical profile data and real public navigation',()=>{
 const html=readFileSync(new URL('../src/index.html',import.meta.url),'utf8')
 assert.match(html,/<h1>Md\. Musfiqur Rahman<\/h1>/)
 assert.match(html,/American International University–Bangladesh \(AIUB\)/)
 assert.match(html,/rel="canonical" href="https:\/\/cms-musfiq53062\.vercel\.app\/"/)
 const schema=JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])
 assert.equal(schema['@type'],'ProfilePage')
 assert.equal(schema.mainEntity['@type'],'Person')
 assert.equal(schema.mainEntity['@id'],'https://musfiq53062.github.io/Portfolio/#person')
 assert.equal(schema.mainEntity.name,'Md. Musfiqur Rahman')
 assert(schema.mainEntity.sameAs.includes('https://github.com/Musfiq53062'))
 assert.match(html,/href="https:\/\/musfiq53062\.github\.io\/Portfolio\/"/)
 assert.match(html,/href="\/cv"/)
 const vercel=JSON.parse(readFileSync(new URL('../vercel.json',import.meta.url),'utf8'))
 for(const route of ['publications','projects','data','about','cv'])assert(vercel.rewrites.some(x=>x.source==='/'+route&&x.destination==='/seo-'+route+'.html'))
 assert(vercel.headers.some(x=>x.source.includes('admin')&&x.headers.some(h=>h.key==='X-Robots-Tag'&&h.value.includes('noindex'))))
 assert(vercel.headers.some(x=>x.source.includes('resume')&&x.headers.some(h=>h.key==='X-Robots-Tag'&&h.value.includes('noindex'))))
 assert.equal(readFileSync(new URL('../src/google2ecfd725b187fad7.html',import.meta.url),'utf8'),'google-site-verification: google2ecfd725b187fad7.html')
})
test('public routes preserve meaningful page titles, canonical paths and primary portfolio link',async()=>{
 const home=await page('/')
 assert.match(home.html(),/American International University–Bangladesh \(AIUB\)/)
 assert.match(home.html(),/Primary portfolio/)
 assert.equal(home.el['link[rel="canonical"]'].href,'https://cms-musfiq53062.vercel.app/')
 const projects=await page('/projects')
 assert.equal(projects.el['link[rel="canonical"]'].href,'https://cms-musfiq53062.vercel.app/projects')
 const detail=await page('/projects/abc')
 assert.equal(detail.el['link[rel="canonical"]'].href,'https://cms-musfiq53062.vercel.app/projects/abc')
})
