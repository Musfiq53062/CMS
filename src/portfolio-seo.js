// Canonical public origin is not derived from user-controlled request headers.
// Only this named production domain is indexable.
export const CANONICAL_ORIGIN='https://cms-musfiq53062.vercel.app'
export const STAGE_ENV=environment=>environment.PORTFOLIO_STAGE_MODE==='1'||environment.VERCEL_ENV==='preview'||environment.VERCEL_ENV==='development'
export const ARCHIVE_METADATA=Object.freeze({
 '/':{title:'Md. Musfiqur Rahman | Research & software engineering',description:'Explore verified research, open datasets and software projects by Md. Musfiqur Rahman, a CSE student at AIUB in Bangladesh.'},
 '/projects':{title:'Projects | Md. Musfiqur Rahman',description:'Browse approved research implementations, software projects and academic coursework.'},
 '/publications':{title:'Research & publications | Md. Musfiqur Rahman',description:'Explore verified accepted and published papers, research contributions and open datasets.'},
 '/data':{title:'Open datasets | Md. Musfiqur Rahman',description:'Explore approved published datasets, provenance and research resources.'},
 '/about':{title:'About | Md. Musfiqur Rahman',description:'Academic background, interests, technical skills and experience.'}
})
const html=s=>String(s).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;')
export function seoHead(route='/',stage=false){
 const isArchive=Object.hasOwn(ARCHIVE_METADATA,route)
 const isPrivate=route==='private'
 const indexable=isArchive&&!stage&&!isPrivate
 const {title,description}=isArchive?ARCHIVE_METADATA[route]:isPrivate?{title:'Portfolio workspace',description:'Private administrator workspace and independent résumé tools.'}:{title:'Research and project detail | Md. Musfiqur Rahman',description:'Read an approved research or project detail.'}
 const out=['<title>'+html(title)+'</title>','<meta name="description" content="'+html(description)+'">','<meta name="robots" content="'+(stage||isPrivate?'noindex, nofollow':'index, follow')+'">','<meta property="og:type" content="website">','<meta property="og:title" content="'+html(title)+'">','<meta property="og:description" content="'+html(description)+'">','<meta name="twitter:card" content="summary">']
 if(!isPrivate){
  // Only critical above-the-fold faces, not the full family.
  out.push('<link rel="preload" href="/fonts/instrument-sans-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>','<link rel="preload" href="/fonts/fraunces-latin-600-normal.woff2" as="font" type="font/woff2" crossorigin>')
 }
 if(!stage&&!isPrivate){
  out.push('<meta property="og:image" content="'+CANONICAL_ORIGIN+'/portrait.webp">','<meta property="og:site_name" content="Md. Musfiqur Rahman">')
  if(indexable){
   const canonical=CANONICAL_ORIGIN+route
   out.push('<link rel="canonical" href="'+canonical+'">','<meta property="og:url" content="'+canonical+'">')
  }
  if(route==='/'){
   const person={'@context':'https://schema.org','@type':'Person',name:'Md. Musfiqur Rahman',url:CANONICAL_ORIGIN+'/',image:CANONICAL_ORIGIN+'/portrait.webp'}
   out.push('<script type="application/ld+json">'+JSON.stringify(person).replaceAll('<','\\u003c')+'</script>')
  }
 }
 return out.join('\n')
}
export function robotsText(stage=false){
 return stage?'User-agent: *\nDisallow: /\n':'User-agent: *\nAllow: /\nSitemap: '+CANONICAL_ORIGIN+'/sitemap.xml\n'
}
