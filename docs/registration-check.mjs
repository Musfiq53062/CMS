import {chromium} from 'playwright-core'
import chrome from '@sparticuz/chromium'
import assert from 'node:assert/strict'
const b=await chromium.launch({args:chrome.args,executablePath:await chrome.executablePath()})
const site=process.env.PORTFOLIO_HOST||'https://cms-musfiq53062.vercel.app'
try{
 const p=await b.newPage()
 p.setDefaultTimeout(12000)
 for(const width of [390,768,1440]){
  await p.setViewportSize({width,height:900})
  await p.goto(site+'/admin')
  await p.getByText('Register owner account →').click()
  await p.waitForURL(site+'/admin/register')
  await p.reload()
  await p.waitForSelector('.enroll')
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 }
 console.log('Login link, reload and three widths OK')
 // Keep credentials synthetic and intercept all signup attempts locally.
 let posted=0
 await p.route('**/auth/v1/signup**',async route=>{
  const data=route.request().postDataJSON()
  assert.equal(data.email,'test@example.invalid')
  assert.equal(data.code_challenge_method,'s256')
  assert.equal(data.code_challenge.length,43)
  posted++
  await route.fulfill({status:posted===1?429:200,json:{}})
 })
 await p.fill('[name=email]','test@example.invalid')
 await p.fill('[name=password]','synthetic only 2026')
 await p.fill('[name=repeat]','different string 2026')
 await p.click('form button')
 await p.getByText('Passwords do not match.').waitFor()
 assert.equal(posted,0)
 await p.fill('[name=repeat]','synthetic only 2026')
 await p.click('form button')
 await p.getByText(/Too many requests/).waitFor()
 await p.click('form button')
 await p.getByText('Check your email',{exact:true}).waitFor()
 await p.click('.enroll .btn')
 await p.waitForSelector('[autocomplete=current-password]')
 await p.goto(site+'/admin/projects')
 await p.waitForSelector('[autocomplete=current-password]')
 console.log('Mismatch, mocked rate limit and confirmation, login and route protection OK')
}finally{await b.close()}
