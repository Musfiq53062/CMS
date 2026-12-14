import {chromium} from 'playwright-core'
import chrome from '@sparticuz/chromium'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const b=await chromium.launch({args:chrome.args,executablePath:await chrome.executablePath()})
const p=await b.newPage()
p.on('pageerror',e=>console.log(e.message))
p.setDefaultTimeout(13000)
const host='https://cms-musfiq53062.vercel.app'
try{
for(const [width,height] of [[1440,960],[390,844],[768,1024]]){
 await p.setViewportSize({width,height})
 await p.goto(host+'/resume');await p.waitForSelector('#sample')
 await p.click('#sample');await p.fill('#job','Machine learning research intern. Python, SHAP, electricity, data analysis, AWS, Kubernetes.')
 await p.click('#generate');await p.waitForSelector('#word')
 assert((await p.innerText('#audit')).includes('AWS'))
 assert(!/ResearchGate|AWS|Kubernetes/i.test(await p.innerText('#paper')))
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'resume width '+width)
 console.log(width,'resume ok')
 if(width===1440){
 await p.screenshot({path:'builder.jpg'})
 for(const [id,ext] of [['word','docx'],['tex','tex'],['plain','txt']]){
 const [d]=await Promise.all([p.waitForEvent('download'),p.click('#'+id)])
 await d.saveAs('cv.'+ext)
 }
 await p.pdf({path:'sample.pdf',format:'A4',preferCSSPageSize:true})
 }
 await p.goto(host+'/projects');await p.waitForSelector('.project')
 await p.click('.filters button:nth-child(3)')
 assert(await p.locator('.project').count()>0)
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'project width '+width)
}
for(const path of ['/','/admin','/demo/admin','/data','/about','/publications','/projects','/resume']){
 const r=await p.goto(host+path);await p.waitForSelector('main');console.log(path,r.status(),await p.title())
 if(path==='/admin')assert(await p.locator('input[type=password]').isVisible())
}
}finally{await b.close()}
