import {cpSync,writeFileSync} from 'node:fs'
const {SUPABASE_URL:url,SUPABASE_PUBLISHABLE_KEY:key}=process.env
if(!/^https:\/\/[a-z0-9]+\.supabase\.co$/.test(url)||!key?.startsWith('sb_publishable_')) throw Error('Supply Supabase URL and publishable key')
cpSync('src','dist',{recursive:true,filter:path=>path!=='src/builder'})
writeFileSync('dist/config.js','const config='+JSON.stringify({url,key}))

import {build} from 'esbuild'
await build({entryPoints:['src/builder/ui.js'],outdir:'dist/builder',format:'esm',bundle:true,platform:'browser',target:'es2022',minify:true,splitting:true,loader:{'.woff':'binary'}})
cpSync('node_modules/pdfjs-dist/build/pdf.worker.min.mjs','dist/pdf.worker.min.mjs')
for(const font of ['source-sans-3','source-serif-4'])cpSync('node_modules/@fontsource/'+font+'/LICENSE','dist/'+font+'-LICENSE.txt')

for (const [family,weight,target] of [['source-sans-3',400,'body'],['source-sans-3',700,'bold'],['source-serif-4',700,'heading']]){
 cpSync('node_modules/@fontsource/'+family+'/files/'+family+'-latin-'+weight+'-normal.woff2','dist/'+target+'.woff2')
}

