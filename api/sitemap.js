import {publicModel} from '../src/portfolio-model.js'
import {CANONICAL_ORIGIN,STAGE_ENV} from '../src/portfolio-seo.js'

const uuid=/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i
const xmlEscape=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&apos;')
export function sitemapPaths(rows){
 const model=publicModel(Array.isArray(rows)?rows:[])
 const paths=['','projects','publications','about','data']
 for(const [collection,route] of [[model.projects,'projects'],[model.papers,'publications'],[model.datasets,'data']]){
  // A single dataset already has canonical archive/detail route /data.
  if(route==='data'&&collection.length===1)continue
  for(const item of collection)if(typeof item.id==='string'&&uuid.test(item.id))paths.push(route+'/'+item.id)
 }
 return [...new Set(paths)]
}
export default async function handler(req,res){
 res.setHeader('X-Content-Type-Options','nosniff')
 // No preview sitemap or production DB access from staging.
 if(STAGE_ENV(process.env)){
  res.setHeader('X-Robots-Tag','noindex, nofollow')
  res.setHeader('Cache-Control','no-store')
  return res.status(404).end()
 }
 if(req.method&&req.method!=='GET'&&req.method!=='HEAD')return res.status(405).end()
 const {SUPABASE_URL:url,SUPABASE_PUBLISHABLE_KEY:key}=process.env
 if(!/^https:\/\/[a-z0-9]+\.supabase\.co$/.test(url||'')||!key?.startsWith('sb_publishable_')){
  res.setHeader('Cache-Control','no-store')
  return res.status(503).end()
 }
 try{
  const r=await fetch(url+'/rest/v1/folio_items?select=kind,id,portfolio_meta,published,portfolio_verified&published=eq.true&portfolio_verified=eq.true',{headers:{apikey:key},signal:AbortSignal.timeout(5000),redirect:'error'})
  if(!r.ok)throw Error('Content unavailable.')
  const rows=await r.json()
  if(!Array.isArray(rows))throw Error('Invalid content response.')
  const paths=sitemapPaths(rows)
  res.setHeader('Content-Type','application/xml; charset=utf-8')
  res.setHeader('Cache-Control','public, max-age=60, s-maxage=300')
  res.end('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+paths.map(p=>'<url><loc>'+xmlEscape(CANONICAL_ORIGIN+'/'+p)+'</loc></url>').join('')+'</urlset>')
 }catch{
  res.setHeader('Cache-Control','no-store')
  return res.status(503).end()
 }
}
