import {chromium} from 'playwright-core'
import chrome from '@sparticuz/chromium'
import assert from 'node:assert/strict'
const host=process.env.PORTFOLIO_HOST||'https://cms-musfiq53062.vercel.app'
const browser=await chromium.launch({args:chrome.args,executablePath:await chrome.executablePath()})
const ctx=await browser.newContext()
const page=await ctx.newPage()
const errors=[]
ctx.on('page',p=>p.on('pageerror',e=>errors.push(e.message)))
page.setDefaultTimeout(22000)
const visit=async path=>{await page.goto(host+path);await page.waitForSelector('main')}
try{
 await visit('/projects')
 const projects=await page.locator('.project').evaluateAll(nodes=>nodes.map(n=>n.pathname))
 assert(projects.length>=7)
 await page.fill('#findWork','pawsight')
 assert.equal(await page.locator('.project').count(),1)
 await page.click('.filters button:nth-child(3)')
 assert.equal(await page.locator('.project').count(),0)
 await page.fill('#findWork','MySQL')
 assert(await page.locator('.project').count()>0)
 await visit('/publications')
 const papers=await page.locator('.entry h3 a').evaluateAll(nodes=>nodes.map(n=>n.pathname))
 assert(papers.length>=8)
 await visit('/projects/c309ba41-512a-4f73-baa4-9ceeebae2517')
 assert.equal(await page.locator('.detail').count(),0,'repository-less project must not have a public detail page')
 const queue=[...projects,...papers,'/data']
 const total=queue.length
 await Promise.all(Array.from({length:4},async()=>{
  const p=await ctx.newPage()
  while(queue.length){
   const path=queue.shift()
   await p.goto(host+path)
   await p.waitForSelector('.detail')
   assert(await p.locator('.reading h2').count()>=2,path)
   if(path.startsWith('/projects/'))assert.equal(await p.locator('.links a[href^="https://github.com/"]').count(),1,path)
   assert(!(await p.innerText('.detail')).includes('## '),path)
   for(const width of [390,768,1440]){
    await p.setViewportSize({width,height:900})
    assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),path+' '+width)
   }
  }
 }))
 assert.deepEqual(errors,[])
 console.log(total,'entries passed at 390, 768 and 1440px. Search and filters passed.')
}finally{await browser.close()}
