import {cpSync,writeFileSync} from 'node:fs'
const {SUPABASE_URL:url,SUPABASE_PUBLISHABLE_KEY:key}=process.env
if(!/^https:\/\/[a-z0-9]+\.supabase\.co$/.test(url)||!key?.startsWith('sb_publishable_')) throw Error('Supply Supabase URL and publishable key')
cpSync('src','dist',{recursive:true})
writeFileSync('dist/config.js','const config='+JSON.stringify({url,key}))
