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

test('sitemap uses verified visibility and fixed production origin',async()=>{
 const {default:handler}=await import('../api/sitemap.js')
 const fetchOriginal=globalThis.fetch
 const names=['SUPABASE_URL','SUPABASE_PUBLISHABLE_KEY','VERCEL_PROJECT_PRODUCTION_URL','PORTFOLIO_STAGE_MODE','VERCEL_ENV']
 const old=Object.fromEntries(names.map(k=>[k,process.env[k]]))
 for(const k of names)delete process.env[k]
 process.env.SUPABASE_URL='https://example.supabase.co'
 process.env.SUPABASE_PUBLISHABLE_KEY='sb_publishable_fixture'
 const verified=(id,kind,status,category,extra={})=>({id,kind,published:true,portfolio_verified:true,portfolio_meta:{status,category},...extra})
 const project='c309ba41-512a-4f73-baa4-9ceeebae2513'
 const paper='a309ba41-512a-4f73-baa4-9ceeebae2511'
 const hidden='c309ba41-512a-4f73-baa4-9ceeebae2520'
 const proposal='c309ba41-512a-4f73-baa4-9ceeebae2521'
 const stored=[verified(datasetID,'projects','Published','Dataset'),verified(project,'projects','Completed','Software'),verified(paper,'publications','Accepted','Research'),verified(hidden,'projects','Completed','Software',{portfolio_verified:false}),verified(proposal,'publications','Proposal','Research'),verified('xml<bad>','projects','Completed','Software')]
 try{
  globalThis.fetch=async(url)=>{assert.match(url,/portfolio_verified=eq.true/);return new Response(JSON.stringify(stored))}
  let xml
  await handler({method:'GET',headers:{host:'untrusted.example'}},{setHeader(){},end(content){xml=content}})
  assert.match(xml,/https:\/\/cms-musfiq53062.vercel.app\/data<\/loc>/)
  assert(xml.includes('/projects/'+project))
  assert(xml.includes('/publications/'+paper))
  assert(!xml.includes(hidden));assert(!xml.includes(proposal));assert(!xml.includes('xml<bad>'));assert(!xml.includes('untrusted.example'))
  process.env.VERCEL_PROJECT_PRODUCTION_URL='untrusted.example'
  await handler({method:'GET',headers:{host:'untrusted.example'}},{setHeader(){},end(content){xml=content}})
  assert(!xml.includes('untrusted.example'))
  process.env.PORTFOLIO_STAGE_MODE='1'
  globalThis.fetch=async()=>{throw Error('Stage should never query production sitemap')}
  let status,headers={}
  await handler({method:'GET',headers:{host:'staging.example'}},{setHeader(k,v){headers[k]=v},status(value){status=value;return this},end(){}})
  assert.equal(status,404);assert.match(headers['X-Robots-Tag'],/noindex/)
 }finally{
  globalThis.fetch=fetchOriginal
  for(const k of names){if(old[k]===undefined)delete process.env[k];else process.env[k]=old[k]}
 }
})
