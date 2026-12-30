import {cpSync,writeFileSync,readFileSync} from 'node:fs'
const {SUPABASE_URL:url,SUPABASE_PUBLISHABLE_KEY:key}=process.env
if(!/^https:\/\/[a-z0-9]+\.supabase\.co$/.test(url)||!key?.startsWith('sb_publishable_')) throw Error('Supply Supabase URL and publishable key')
cpSync('src','dist',{recursive:true,filter:path=>path!=='src/builder'})
writeFileSync('dist/config.js','const config='+JSON.stringify({url,key}))
const origin='https://cms-musfiq53062.vercel.app'
const homepage=readFileSync('src/index.html','utf8')
const pageMeta={
 publications:['Research','Conference research by Md. Musfiqur Rahman on explainable machine learning, Bangladesh electricity and cybersecurity.'],
 projects:['Projects','Software engineering and applied AI/ML projects by Md. Musfiqur Rahman, AIUB CSE undergraduate.'],
 data:['Open data','Published research data by Md. Musfiqur Rahman, including the Extended Bangladesh Electricity Dataset.'],
 about:['About','Academic background and professional interests of Md. Musfiqur Rahman, CSE undergraduate at AIUB.'],
 cv:['CV','Education, research, projects and downloadable curriculum vitae of Md. Musfiqur Rahman.'],
}
function pageShell(route,heading,description){
 const canonical=route?'<link rel="canonical" href="'+origin+'/'+route+'">':''
 const pageTitle=heading+' | Md. Musfiqur Rahman'
 return homepage
  .replace(/<title>.*?<\/title>/,'<title>'+pageTitle+'</title>')
  .replace(/<meta name="description" content="[^"]*">/,'<meta name="description" content="'+description+'">')
  .replace(/<link rel="canonical" href="[^"]*">/,canonical)
  .replace(/<meta property="og:title" content="[^"]*">/,'<meta property="og:title" content="'+pageTitle+'">')
  .replace(/<meta property="og:description" content="[^"]*">/,'<meta property="og:description" content="'+description+'">')
  .replace(/<meta property="og:url" content="[^"]*">/,route?'<meta property="og:url" content="'+origin+'/'+route+'">':'')
  .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/,'')
  .replace(/<!-- seo-body-start -->[\s\S]*?<!-- seo-body-end -->/,'<div class="intro"><h1>'+heading+'</h1><p>'+description+'</p><p>Loading portfolio…</p></div>')
}
for(const [route,[heading,description]] of Object.entries(pageMeta))writeFileSync('dist/seo-'+route+'.html',pageShell(route,heading,description))
writeFileSync('dist/seo-detail.html',pageShell('', 'Academic portfolio','Research, open data and software projects by Md. Musfiqur Rahman.'))


import {build} from 'esbuild'
await build({entryPoints:['src/builder/ui.js'],outdir:'dist/builder',format:'esm',bundle:true,platform:'browser',target:'es2022',minify:true,splitting:true,loader:{'.woff':'binary'}})
cpSync('node_modules/pdfjs-dist/build/pdf.worker.min.mjs','dist/pdf.worker.min.mjs')
for(const font of ['source-sans-3','source-serif-4'])cpSync('node_modules/@fontsource/'+font+'/LICENSE','dist/'+font+'-LICENSE.txt')

for (const [family,weight,target] of [['source-sans-3',400,'body'],['source-sans-3',700,'bold'],['source-serif-4',700,'heading']]){
 cpSync('node_modules/@fontsource/'+family+'/files/'+family+'-latin-'+weight+'-normal.woff2','dist/'+target+'.woff2')
}

