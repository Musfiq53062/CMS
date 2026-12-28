import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import circular,{publicURL,publicAddress,ownerAuthorized,listing} from '../api/circular.js'
import {sitemapPaths} from '../api/sitemap.js'
import {seoHead,robotsText,STAGE_ENV} from '../src/portfolio-seo.js'

test('URL importer rejects local addresses, signed links and encoded credential keys',async()=>{
 for(const url of ['https://127.0.0.1/','http://[::1]/','https://person:password@example.org/','https://jobs.example.org/vacancy?token=fake','https://example.org/list?%61pi_key=fixture','https://example.org/dl?X-Amz-Signature=fixture','https://example.org/dl?sig=fixture','https://metadata.google.internal/'])assert.throws(()=>publicURL(url),/credentials/)
 assert.equal(publicURL('https://jobs.example.org/vacancy?id=123').search,'?id=123')
 for(const addresses of [['127.0.0.1'],['169.254.169.254'],['8.8.8.8','10.0.0.1'],['::1']])await assert.rejects(publicAddress('unused.example',async()=>addresses),/credentials/)
 assert.equal(await publicAddress('unused.example',async()=>['8.8.8.8']),'8.8.8.8')
})
test('guest cannot use remote importer even with spoofed same-origin headers',async()=>{
 let status,reply,headers={}
 await circular({method:'POST',headers:{host:'portfolio.example',origin:'https://portfolio.example','content-type':'application/json'},body:{url:'https://example.org'}},{setHeader(k,v){headers[k]=v},status(n){status=n;return this},json(value){reply=value}})
 assert.equal(status,403);assert.match(reply.error,/owner/);assert.match(reply.error,/Paste/);assert.equal(headers['Cache-Control'],'no-store')
})
test('remote-import authorization requires explicit true from the owner RPC and no credentials in URLs',async()=>{
 const oldURL=process.env.SUPABASE_URL,oldKey=process.env.SUPABASE_PUBLISHABLE_KEY
 process.env.SUPABASE_URL='https://example.supabase.co';process.env.SUPABASE_PUBLISHABLE_KEY='sb_publishable_test'
 try{
  let calls=0
  const request=async(url,init)=>{calls++;assert.equal(url,'https://example.supabase.co/rest/v1/rpc/folio_admin');assert.equal(init.headers.authorization,'Bearer synthetic-token');assert.equal(init.redirect,'error');return new Response('true')}
  assert.equal(await ownerAuthorized('',request),false);assert.equal(calls,0)
  assert.equal(await ownerAuthorized('Bearer synthetic-token',request),true);assert.equal(calls,1)
  assert.equal(await ownerAuthorized('Bearer synthetic-token',async()=>new Response('"true"')),false)
  assert.equal(await ownerAuthorized('Bearer synthetic-token',async()=>new Response('false')),false)
 }finally{if(oldURL===undefined)delete process.env.SUPABASE_URL;else process.env.SUPABASE_URL=oldURL;if(oldKey===undefined)delete process.env.SUPABASE_PUBLISHABLE_KEY;else process.env.SUPABASE_PUBLISHABLE_KEY=oldKey}
})
test('patched HTML parser extracts job text and ignores scripts, preserves legitimate Unicode',async()=>{
 const meta=JSON.parse(readFileSync(new URL('../package.json',import.meta.url),'utf8'))
 assert.equal(meta.dependencies.parse5,'8.1.1')
 const text=await listing('<main><h1>Backend engineer</h1><p>Build REST APIs and verify SQL queries. বাংলা</p><script>malicious()</script></main>')
 assert.match(text,/Backend engineer/);assert.match(text,/বাংলা/);assert.doesNotMatch(text,/malicious/)
})
test('SEO archive shells have unique canonical URLs; private, preview and generic detail do not falsely canonicalize to home',()=>{
 assert.match(seoHead('/projects'),/rel="canonical" href="https:\/\/cms-musfiq53062.vercel.app\/projects"/)
 assert.match(seoHead('/publications'),/\/publications"/)
 assert.match(seoHead('/'),/application\/ld\+json/)
 assert.doesNotMatch(seoHead('detail'),/rel="canonical"/)
 for(const route of ['/','/projects','detail','private']){
  assert.match(seoHead(route,true),/noindex, nofollow/)
  assert.doesNotMatch(seoHead(route,true),/rel="canonical"|application\/ld\+json|og:url/)
 }
 assert.match(seoHead('private'),/noindex, nofollow/)
 assert.equal(STAGE_ENV({PORTFOLIO_STAGE_MODE:'1'}),true);assert.equal(STAGE_ENV({VERCEL_ENV:'preview'}),true)
 assert.match(robotsText(true),/Disallow: \//);assert.match(robotsText(false),/https:\/\/cms-musfiq53062.vercel.app\/sitemap.xml/)
})
test('multi-dataset detail URLs use full UUID and route matches the new portfolio model',()=>{
 const ids=['aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa','bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb']
 const rows=ids.map(id=>({id,kind:'projects',published:true,portfolio_verified:true,portfolio_meta:{status:'Published',category:'Dataset'}}))
 const paths=sitemapPaths(rows)
 assert(paths.includes('data'));assert(paths.includes('data/'+ids[0]));assert(paths.includes('data/'+ids[1]))
 const config=JSON.parse(readFileSync(new URL('../vercel.json',import.meta.url),'utf8'))
 assert(config.headers.some(rule=>rule.missing?.some(x=>x.type==='host')&&rule.headers.some(x=>x.key==='X-Robots-Tag')))
 assert(config.rewrites.some(rule=>rule.source.includes('(projects|publications|data|about)')))
})
