import {cpSync,writeFileSync,mkdirSync,rmSync,readFileSync} from 'node:fs'
import {seoHead,robotsText,STAGE_ENV} from './src/portfolio-seo.js'
const {SUPABASE_URL:url,SUPABASE_PUBLISHABLE_KEY:key}=process.env
if(!/^https:\/\/[a-z0-9]+\.supabase\.co$/.test(url)||!key?.startsWith('sb_publishable_')) throw Error('Supply Supabase URL and publishable key')
const stage=STAGE_ENV(process.env)
// Remove old hashed bundles and stale HTML before making an isolated build.
rmSync('dist',{recursive:true,force:true})
cpSync('src','dist',{recursive:true,filter:path=>path!=='src/builder'})
writeFileSync('dist/config.js','const config='+JSON.stringify({url,key,stage}))
const template=readFileSync('src/index.html','utf8')
const shell=route=>template.replace(/<!-- PORTFOLIO_SEO_START -->[\s\S]*?<!-- PORTFOLIO_SEO_END -->/,seoHead(route,stage)+(route!=='private'?'\n<link rel="preconnect" href="'+url+'" crossorigin>':'')+(route==='/'?'\n<link rel="preload" href="/portrait.webp" as="image">':''))
writeFileSync('dist/index.html',shell('/'))
mkdirSync('dist/_shell',{recursive:true})
for(const name of ['projects','publications','data','about'])writeFileSync('dist/_shell/'+name+'.html',shell('/'+name))
writeFileSync('dist/_shell/detail.html',shell('detail'))
writeFileSync('dist/_shell/private.html',shell('private'))
writeFileSync('dist/robots.txt',robotsText(stage))

import {build} from 'esbuild'
await build({entryPoints:['src/builder/ui.js'],outdir:'dist/builder',format:'esm',bundle:true,platform:'browser',target:'es2022',minify:true,splitting:true,loader:{'.woff':'binary'}})
cpSync('node_modules/pdfjs-dist/build/pdf.worker.min.mjs','dist/pdf.worker.min.mjs')
for(const font of ['source-sans-3','source-serif-4'])cpSync('node_modules/@fontsource/'+font+'/LICENSE','dist/'+font+'-LICENSE.txt')

mkdirSync('dist/fonts',{recursive:true})
for(const [font,weights] of Object.entries({'instrument-sans':['400-normal','500-normal','600-normal','700-normal'],'fraunces':['400-normal','500-normal','600-normal','400-italic','600-italic'],'jetbrains-mono':['400-normal','500-normal']})) {
 for(const weight of weights) {
  const file=font+'-latin-'+weight+'.woff2';
  cpSync('node_modules/@fontsource/'+font+'/files/'+file,'dist/fonts/'+file);
 }
 cpSync('node_modules/@fontsource/'+font+'/LICENSE','dist/'+font+'-LICENSE.txt');
}
