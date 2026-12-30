const origin='https://cms-musfiq53062.vercel.app'
export default async function handler(req,res){
 const r=await fetch(process.env.SUPABASE_URL+'/rest/v1/folio_content?select=kind,id,published&kind=in.(projects,publications,data)&published=eq.true',{headers:{apikey:process.env.SUPABASE_PUBLISHABLE_KEY}})
 if(!r.ok)return res.status(503).end()
 const rows=(await r.json()).filter(x=>x.published===true&&['projects','publications','data'].includes(x.kind)&&/^[a-z0-9-]+$/i.test(x.id))
 const paths=['','projects','publications','about','cv','data',...new Set(rows.map(x=>x.kind+'/'+x.id))]
 res.setHeader('Content-Type','application/xml')
 res.end('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+paths.map(p=>'<url><loc>'+origin+'/'+p+'</loc></url>').join('')+'</urlset>')
}
