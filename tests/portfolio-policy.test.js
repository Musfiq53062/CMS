import test from 'node:test'
import assert from 'node:assert/strict'
import {selectPublicItems, datasetID, publicPath, repositoryURL} from '../src/portfolio-policy.js'

const row=(id,kind,link,published=true)=>({id,kind,link,published})
test('public collection omits projects without repository links, keeps datasets and papers',()=>{
 const repo=row('repo','projects','https://github.com/example/demo')
 const records=[repo,row('no-repo','projects',''),row('website','projects','https://example.org'),row('paper','publications',''),row(datasetID,'projects','https://doi.org/example'),row('draft','projects','https://github.com/example/draft',false)]
 assert.deepEqual(selectPublicItems(records).map(x=>x.id),['repo','paper',datasetID])
 assert.equal(records.length,6,'editor source records must not be removed')
})
test('verified PawSight repository resolves an existing blank link without altering stored row',()=>{
 const original=row('b409ba41-512a-4f73-baa4-9ceeebae2524','projects','')
 const visible=selectPublicItems([original])
 assert.equal(visible[0].link,'https://github.com/Musfiq53062/Pawsight')
 assert.equal(original.link,'')
 assert.equal(selectPublicItems([{...original,published:false}]).length,0)
})
test('dataset route uses the complete exact identifier, not a shared suffix',()=>{
 assert.equal(publicPath(row(datasetID,'projects','')),'data')
 assert.equal(publicPath(row('c309ba41-512a-4f73-baa4-9ceeebae2513','projects','')),'projects/c309ba41-512a-4f73-baa4-9ceeebae2513')
})
test('only repository root HTTPS URLs qualify',()=>{
 for(const value of ['https://github.com/example/repo','https://github.com/example/repo/','https://github.com/example/repo.git'])assert(repositoryURL(value))
 for(const value of ['https://github.com/example','https://github.com/topics/python','https://github.com.evil.example/example/repo','http://github.com/example/repo','https://github.com/example/repo?x=1','https://github.com/example/repo/issues'])assert(!repositoryURL(value),value)
})

test('sitemap uses the same visibility policy and exact dataset identifier',async()=>{
 const {default:handler}=await import('../api/sitemap.js')
 const fetchOriginal=globalThis.fetch
 const oldURL=process.env.SUPABASE_URL
 const oldKey=process.env.SUPABASE_PUBLISHABLE_KEY
 const oldHost=process.env.VERCEL_PROJECT_PRODUCTION_URL
 // Isolate the test from Vercel build-time environment variables.
 delete process.env.VERCEL_PROJECT_PRODUCTION_URL
 process.env.SUPABASE_URL='https://example.supabase.co'
 process.env.SUPABASE_PUBLISHABLE_KEY='example'
 const stored=[row(datasetID,'data','https://doi.org/test'),row('c309ba41-512a-4f73-baa4-9ceeebae2513','projects','https://github.com/example/demo'),row('hidden','projects','',false)]
 try{
  globalThis.fetch=async(url)=>{assert.match(url,/folio_content\?select=kind,id,published.*published=eq.true/);return new Response(JSON.stringify(stored))}
  let xml
  await handler({headers:{host:'portfolio.example'}},{setHeader(){},end(content){xml=content}})
  assert.match(xml,/https:\/\/cms-musfiq53062\.vercel\.app\/data<\/loc>/)
  assert.match(xml,/cms-musfiq53062\.vercel\.app\/projects\/c309ba41-512a-4f73-baa4-9ceeebae2513<\/loc>/)
  assert(!xml.includes('/hidden'))
  process.env.VERCEL_PROJECT_PRODUCTION_URL='canonical.example'
  await handler({headers:{host:'portfolio.example'}},{setHeader(){},end(content){xml=content}})
  assert.match(xml,/https:\/\/cms-musfiq53062\.vercel\.app\/data<\/loc>/)
  assert(!xml.includes('canonical.example'))
  assert(!xml.includes('/admin'))
  assert(!xml.includes('/resume'))
 }finally{
  globalThis.fetch=fetchOriginal
  if(oldHost===undefined)delete process.env.VERCEL_PROJECT_PRODUCTION_URL;else process.env.VERCEL_PROJECT_PRODUCTION_URL=oldHost
  if(oldURL===undefined)delete process.env.SUPABASE_URL;else process.env.SUPABASE_URL=oldURL
  if(oldKey===undefined)delete process.env.SUPABASE_PUBLISHABLE_KEY;else process.env.SUPABASE_PUBLISHABLE_KEY=oldKey
 }
})

