import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {resolve,extname} from 'node:path';
import {chromium} from 'playwright-core';
const dist=resolve('dist');
const config=await readFile(resolve(dist,'config.js'),'utf8');
assert.match(config,/fixture\.supabase\.co/,'Browser CI must use the fixture build, never a live database.');
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const item=(id,kind,title,category,status,more={})=>({id,kind,title,body:'Synthetic public fixture description',label:'Synthetic fixture',link:'https://example.org/resource',published:true,portfolio_verified:true,portfolio_meta:{category,status,...more}});
const items=[item('project','projects','Fixture software','Software','Completed',{technologies:['Python']}),item('paper','publications','Fixture research','Conference paper','Accepted',{venue:'Fixture',authorship:'First author'}),item('dataset','projects','Fixture dataset','Dataset','Published',{record_count:12,variable_count:3,license:'CC BY 4.0'}),{...item('draft','publications','PRIVATE FIXTURE','Conference paper','Draft'),portfolio_verified:false}];
const sections=[{kind:'profile',title:'Profile',data:{name:'Fixture Student',headline:'Student researcher',intro:'Synthetic fixture only.',bio:'Fixture biography',location:'Example',cgpa:'3.90 / 4.00',interests:['Research'],cv_url:'/cv.pdf'},verified:true,published:true,sort_order:0},{kind:'skill',title:'Programming',data:{items:['Python']},verified:true,published:true,sort_order:1}];
const routeFile=pathname=>{
 if(pathname==='/')return 'index.html';
 if(/^\/(admin|demo|resume)(\/|$)/.test(pathname))return '_shell/private.html';
 const parts=pathname.slice(1).split('/');
 if(['projects','publications','data','about'].includes(parts[0]))return '_shell/'+(parts.length===1?parts[0]:'detail')+'.html';
 return pathname.slice(1);
};
const mime={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.woff2':'font/woff2','.webp':'image/webp','.pdf':'application/pdf'};
let checked=0;
try{
 for(const width of [320,375,390,768,1024,1440,1920]){
  const page=await browser.newPage({viewport:{width,height:900}});const errors=[];page.on('pageerror',e=>errors.push(String(e)));
  await page.route('http://portfolio.fixture/**',async route=>{
   const path=routeFile(new URL(route.request().url()).pathname);
   try{await route.fulfill({contentType:mime[extname(path)]||'application/octet-stream',body:await readFile(resolve(dist,path))})}catch{await route.fulfill({status:404,body:'Not found'})}
  });
  await page.route('https://fixture.supabase.co/**',async route=>{
   const url=route.request().url();const payload=url.includes('folio_stage_items')||url.includes('folio_items')?items:url.includes('folio_stage_sections')||url.includes('folio_sections')?sections:url.includes('submit_')?true:url.includes('folio_admin')?false:[];
   await route.fulfill({status:200,contentType:'application/json',headers:{'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*'},body:JSON.stringify(payload)});
  });
  await page.goto('http://portfolio.fixture/');await page.locator('#contact').waitFor();
  for(const section of ['home','about','skills','projects','research','experience','education','contact'])assert.equal(await page.locator('#'+section).count(),1);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false);
  assert.equal((await page.locator('body').innerText()).includes('PRIVATE FIXTURE'),false);
  assert.equal(errors.length,0,errors.join('; '));checked++;
  if(width===390){
   await page.locator('.pr-menu').click();assert.equal(await page.locator('.pr-menu').getAttribute('aria-expanded'),'true');await page.keyboard.press('Escape');assert.equal(await page.locator('.pr-menu').getAttribute('aria-expanded'),'false');
   for(const [path,expected] of [['/projects','Fixture software'],['/projects/project','Fixture software'],['/publications','Fixture research'],['/publications/paper','Fixture research'],['/data','Fixture dataset'],['/data/dataset','Fixture dataset'],['/publications/draft','Entry unavailable'],['/admin','Editor sign in'],['/admin/forgot-password','Forgot your password?'],['/admin/reset-password','Recovery link unavailable']]){
    await page.goto('http://portfolio.fixture'+path);await page.getByText(expected,{exact:false}).first().waitFor();checked++;
   }
  }
  await page.close();
 }
 console.log('Browser smoke passed:',checked,'viewport/route checkpoints, no live writes.');
}finally{await browser.close()}
