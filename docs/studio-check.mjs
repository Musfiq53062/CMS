import {chromium} from 'playwright-core'
import chrome from '@sparticuz/chromium'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const b=await chromium.launch({args:chrome.args,executablePath:await chrome.executablePath()})
const p=await b.newPage()
p.setDefaultTimeout(11000)
const host=process.env.STUDIO_HOST||'https://cms-musfiq53062.vercel.app'
const dir=process.env.OUTPUT_DIR||'/tmp'
p.on('pageerror',e=>console.log('Page error',e.message))
const click=s=>p.locator(s).click()
const fit=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Horizontal overflow '+await p.title())
try{
 for(const [track,width,height,template] of [['research',1440,1000,'academic'],['ml',390,844,'technical'],['software',768,1024,'minimal']]){
  await p.setViewportSize({width,height})
  await p.goto(host+'/resume');await p.waitForSelector('#analyze');await fit()
  await click('#ex-'+track)
  if(width===1440)await p.screenshot({path:dir+'/studio.jpg'})
  await click('#analyze');await p.waitForSelector('#draft');await fit()
  await click('#draft');await p.waitForSelector('#review');await fit()
  assert.equal(await p.inputValue('#template'),template)
  await p.fill('#mail','candidate@example.org')
  await p.fill('#phone','+880 100 000 0000')
  await click('#review');await p.waitForSelector('#save3');await fit()
  console.log(track,await p.innerText('.navy3 h2'),await p.locator('.bad').allTextContents())
  for(const [i,ext] of ['pdf','docx','tex','txt'].entries()){
    const [d]=await Promise.all([p.waitForEvent('download'),click('#out'+i)])
    await d.saveAs(dir+'/'+track+'.'+ext)
  }
  const text=fs.readFileSync(dir+'/'+track+'.txt','utf8')
  assert(!/ResearchGate|TensorFlow|Kubernetes/i.test(text))
  if(track==='software')assert(!text.includes('ICCIT'))
  if(track==='research'){
   await p.fill('#pass3','local-test-2026')
   await click('#save3');await p.getByText('Application saved.',{exact:false}).waitFor()
   await p.reload();await click('#step4');await p.fill('#pass3','local-test-2026');await click('#load0')
   assert.equal(await p.inputValue('#mail'),'candidate@example.org')
   console.log('Restored encrypted snapshot')
  }
 }
 await p.goto(host+'/resume')
 for(const ext of ['pdf','docx','txt']){
  await p.setInputFiles('#file3',dir+'/software.'+ext)
  await p.waitForFunction(()=>document.querySelector('#notice').textContent.startsWith('Imported'))
  assert((await p.inputValue('#job')).includes('Musfiqur'))
  console.log('Imported '+ext);await p.fill('#job','')
  await p.evaluate(()=>document.querySelector('#notice').textContent='')
 }
 if(host.startsWith('https')){
  await p.fill('#url3',host+'/cv.pdf');await click('#fetch3')
  await p.waitForFunction(()=>document.querySelector('#notice').textContent!=='Reading public posting…')
  console.log('URL:',await p.innerText('#notice'))
  assert.match(await p.innerText('#notice'),/^Imported/)
 }
} catch(err){console.log((await p.locator('#notice').allTextContents()).join(' ').slice(0,400));throw err}
finally{await b.close()}
