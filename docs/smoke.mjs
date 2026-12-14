import {chromium} from 'playwright-core'
import chrome from '@sparticuz/chromium'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const b=await chromium.launch({args:chrome.args,executablePath:await chrome.executablePath()})
const p=await b.newPage()
p.setDefaultTimeout(15000)
const goto=async path=>{await p.goto('https://cms-musfiq53062.vercel.app/'+path);await p.waitForSelector('main');assert(!(await p.innerText('main')).includes('Unable to load'))}
const shot=async name=>{
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),name)
 await p.screenshot({path:name+'.jpg',quality:78,fullPage:true})
}
try{
for(const [width,height,name] of [[1440,900,'home'],[390,844,'mobile'],[768,1024,'tablet']]){
 await p.setViewportSize({width,height})
 await goto('');await p.waitForSelector('article');await shot(name)
 if(width<900){await p.click('#menu');await p.waitForSelector('nav')}
 for (const path of ['about','data','projects','publications','admin','admin/profile']){
  await goto(path)
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),name+path)
  if(path==='projects'){await p.click('.filters button:nth-child(2)');assert(await p.locator('.project').count()>0)}
  if(path.startsWith('admin'))await p.waitForSelector('input[type=password]')
  if(path==='data')assert((await p.innerText('main')).includes('10.17632'))
  if(path==='publications')assert(!(await p.innerText('main')).includes('EndoStack'))
 }
 console.log(name,'OK')
}
await p.setViewportSize({width:1320,height:850})
for(const k of ['publications','projects']){
 await goto(k);await shot(k);await p.locator(k==='projects'?'.project':'article h3 a').first().click()
 await p.waitForSelector('.detail');await p.reload();await p.waitForSelector('.detail')
 console.log(k,await p.title())
}
await goto('admin/projects');await p.waitForSelector('input[type=password]')
await goto('demo/admin');await p.click('form button');await p.waitForSelector('.stats');await shot('dashboard')
const pdf=await (await p.request.get('https://cms-musfiq53062.vercel.app/cv.pdf')).body()
for(const k of ['publications','projects']){
 await goto('demo/admin/'+k);await shot('manage-'+k)
 await goto('demo/admin/'+k+'/new')
 for(const n of ['title','body','label'])await p.fill('[name='+n+']','Test '+n)
 await p.setInputFiles('input[type=file]',{name:'test.pdf',mimeType:'application/pdf',buffer:pdf})
 await p.check('[name=published]');await p.click('form button');await p.waitForSelector('article')
 await goto('demo/'+k);await p.getByText('Test title').click()
 const [d]=await Promise.all([p.waitForEvent('download'),p.click('#file a')])
 assert(fs.readFileSync(await d.path()).equals(pdf))
 await goto('demo/admin/'+k);await p.getByText('Test title').click()
 await p.fill('[name=title]','Edited');await p.uncheck('[name=published]');await p.click('form button');await p.waitForSelector('article')
 await goto('demo/'+k);assert(!(await p.innerText('body')).includes('Edited'))
 await goto('demo/admin/'+k);await p.getByText('Edited').click()
 p.once('dialog',d=>d.accept());await p.click('#delete');await p.waitForSelector('article')
 assert(!(await p.innerText('body')).includes('Edited'))
 console.log(k,'demo CRUD + PDF OK')
}
}finally{await b.close()}
