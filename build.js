import {cpSync,writeFileSync,mkdirSync} from 'node:fs'
const {SUPABASE_URL:url,SUPABASE_PUBLISHABLE_KEY:key}=process.env
if(!/^https:\/\/[a-z0-9]+\.supabase\.co$/.test(url)||!key?.startsWith('sb_publishable_')) throw Error('Supply Supabase URL and publishable key')
cpSync('src','dist',{recursive:true,filter:path=>path!=='src/builder'})
writeFileSync('dist/config.js','const config='+JSON.stringify({url,key,stage:process.env.PORTFOLIO_STAGE_MODE==='1'}))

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
