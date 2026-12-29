
export default async function handler(req,res){
 const host=process.env.VERCEL_PROJECT_PRODUCTION_URL||req.headers.host
 if(!/^[a-z0-9.-]+$/i.test(host)) return res.status(400).end()
 const r=await fetch(process.env.SUPABASE_URL+'/rest/v1/folio_content?select=kind,id,published&kind=in.(projects,publications,data)&published=eq.true',{headers:{apikey:process.env.SUPABASE_PUBLISHABLE_KEY}})
 if(!r.ok)return res.status(503).end()
 const paths=['','projects','publications','about','cv',...new Set((await r.json()).filter(x=>x.published).map(x=>x.kind==='data'?'data':x.kind+'/'+x.id))]
 res.setHeader('Content-Type','application/xml')
 res.end('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+paths.map(p=>'<url><loc>https://'+host+'/'+p+'</loc></url>').join('')+'</urlset>')
}

