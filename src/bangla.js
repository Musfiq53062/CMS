
const root=document.querySelector('#page')
const [route,id]=location.pathname.slice(1).split('/')
const admin=route==='admin'
if(admin){const meta=document.createElement('meta');meta.name='robots';meta.content='noindex';document.head.append(meta)}
const names={profile:'পরিচয়',about:'আমার কথা',publications:'গবেষণা',projects:'প্রকল্প',data:'ডেটাসেট',education:'শিক্ষা',skill:'দক্ষতা',experience:'অভিজ্ঞতা',award:'স্বীকৃতি',social:'যোগাযোগ'}
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const num=n=>n.toLocaleString('bn-BD')
const $=s=>root.querySelector(s)
let rows=[],token=admin?sessionStorage.folioToken:''
const group=k=>rows.filter(x=>x.kind===k)
const endpoint='/rest/v1/folio_bn'
async function request(path,method='GET',data){
 const headers={apikey:config.key}
 if(token)headers.Authorization='Bearer '+token
 if(data)headers['Content-Type']='application/json'
 if(method!=='GET'&&path.startsWith(endpoint))headers.Prefer='return=representation'
 const res=await fetch(config.url+path,{method,headers,body:JSON.stringify(data),cache:'no-store'})
 if(!res.ok)throw new Error(String(res.status))
 return res.status===204?null:res.json()
}
function external(x,title){
 return /^https:\/\//.test(x.url)?`<a class="out" href="${esc(x.url)}" rel="noopener">${esc(title)} ↗</a>`:''
}
function shell(content,title){
 const name=esc(group('profile')[0]?.title||'পোর্টফোলিও')
 if(title)document.title=title+' · '+(admin?'সম্পাদনা':group('profile')[0]?.title||'পোর্টফোলিও')
 root.innerHTML=`<a class="skip" href="#main">মূল অংশে যান</a><header><a class="brand" href="/"><b>মু</b>${name}</a><nav>${['publications','projects','data','about'].map(k=>`<a ${route===k?'aria-current="page"':''} href="/${k}">${names[k]}</a>`).join('')}</nav>${admin&&token?'<button id="exit">বের হোন</button>':'<a class="pill" href="/cv">জীবনবৃত্তান্ত ↗</a>'}</header><main id="main">${content}</main><footer id="contact"><div><strong>যোগাযোগ</strong> ${group('social').map(x=>external(x,x.title)).join(' ')}</div><a href="/admin">প্রশাসন</a></footer>`
 if($('#exit'))$('#exit').onclick=async()=>{delete sessionStorage.folioToken;try{await fetch(config.url+'/auth/v1/logout?scope=local',{method:'POST',headers:{apikey:config.key,Authorization:'Bearer '+token}})}finally{location.replace('/admin')}}
}
const summary=x=>`<small>${esc(x.label)}</small><h3>${esc(x.title)}</h3><p>${esc(x.body)}</p>`
const link=x=>`/${x.kind}/${x.id}`
function list(k,limit){
 return group(k).slice(0,limit).map((x,i)=>`<a class="row" href="${link(x)}"><span>${num(i+1).padStart(2,'০')}</span><div>${summary(x)}</div><i>↗</i></a>`).join('')||'<p>এখনো কিছু প্রকাশিত হয়নি।</p>'
}
function section(k,content,more=false){
 return `<section><div class="head"><h2>${names[k]}</h2>${more?`<a href="/${k}">সব দেখুন (${num(group(k).length)}) →</a>`:''}</div>${content}</section>`
}
function publicPage(){
 const p=group('profile')[0],bio=group('about')[0]
 const title=esc(p?.title)
 if(!route){
 const hero=`<div class="hero"><div><small><em></em>${esc(p?.label)}</small><h1>${title}</h1><p>${esc(p?.body)}</p><div class="actions"><a class="pill" href="/publications">গবেষণা দেখুন →</a><a href="#contact">যোগাযোগ ↓</a></div></div><div class="portrait"><img src="/portrait.webp" width="460" height="460" alt="${title}"></div></div>`
 const stats=['publications','projects','data'].map(k=>`<a href="/${k}"><b>${num(group(k).length)}</b> ${k==='publications'?'সম্মেলনপত্র':names[k]} <i>↗</i></a>`).join('')
 shell(hero+`<div class="stats">${stats}</div>`+section('projects',`<div class="grid">${group('projects').slice(0,3).map(x=>`<a class="card" href="${link(x)}"><i>↗</i>${summary(x)}</a>`).join('')}</div>`,true)+section('publications',list('publications',3),true)+section('data',list('data',1),true))
 }else if(route==='cv'||route==='about'){
 const cv=route==='cv'
 shell(`<div class="intro"><small>${esc(bio?.label)}</small><h1>${cv?title:esc(bio?.title)}</h1><p>${esc(bio?.body)}</p>${cv?'<button id="print">প্রিন্ট বা পিডিএফ সংরক্ষণ</button> <a href="/cv.pdf">ইংরেজি কপি ↓</a>':''}</div>`+
 (cv?['education','skill','publications','data','projects','experience','award']:['education','skill','experience','award']).map(k=>section(k,group(k).map(x=>`<article>${summary(x)}${external(x,'উৎস')}</article>`).join(''))).join(''),cv?'জীবনবৃত্তান্ত':names.about)
 if(cv)$('#print').onclick=()=>window.print()
 }else if(['projects','publications','data'].includes(route)&&!id){
 shell(`<div class="intro"><h1>${names[route]} (${num(group(route).length)})</h1>${route==='data'?'':'<input type="search" placeholder="শিরোনাম বা বিষয় খুঁজুন" aria-label="খুঁজুন">'}</div><div id="results">${list(route)}</div><p id="empty" hidden>কিছু পাওয়া যায়নি।</p>`,names[route])
 if($('input'))$('input').oninput=ev=>{
 const q=ev.target.value.trim().normalize()
 for(const el of root.querySelectorAll('.row'))el.hidden=!el.textContent.normalize().includes(q)
 $('#empty').hidden=!!$('.row:not([hidden])')
 }
 }else{
 const x=rows.find(y=>y.kind===route&&y.id===id)
 shell(x?`<div class="intro"><a href="/${route}">← ${names[route]}</a><h1>${esc(x.title)}</h1><small>${esc(x.label)}</small><p>${esc(x.body)}</p>${external(x,x.url.includes('github.com')?'কোড দেখুন':route==='data'?'ডেটাসেট খুলুন':'সূত্র দেখুন')}</div>`:'<h1>পাতাটি পাওয়া যায়নি</h1><a href="/">প্রথম পাতায় ফিরুন</a>',x?.title)
 }
}
function login(message=''){
 delete sessionStorage.folioToken
 token=''
 shell(`<form class="panel"><h2>প্রশাসকের প্রবেশ</h2><label>ইমেইল<input name="email" type="email" autocomplete="username" required></label><label>পাসওয়ার্ড<input name="password" type="password" autocomplete="current-password" required></label><button>প্রবেশ করুন</button><output role="alert">${message}</output></form>`,'প্রবেশ')
 $('form').onsubmit=async ev=>{
 ev.preventDefault()
 $('button').disabled=true
 try{
 const auth=await request('/auth/v1/token?grant_type=password','POST',Object.fromEntries(new FormData(ev.target)))
 token=auth.access_token
 await start()
 }catch{login('প্রবেশ করা যায়নি। ইমেইল ও পাসওয়ার্ড যাচাই করুন।')}
 }
}
const options=k=>Object.entries(names).map(([v,t])=>`<option value="${v}" ${k===v?'selected':''}>${t}</option>`).join('')
function dashboard(){
 shell(`<div class="head"><h1>সম্পাদনা</h1><button id="add">+ নতুন তথ্য</button></div><p>${num(rows.filter(x=>x.published).length)} প্রকাশিত · ${num(rows.filter(x=>!x.published).length)} খসড়া</p><div class="filters"><input aria-label="খুঁজুন" placeholder="তথ্য খুঁজুন"><select aria-label="বিভাগ"><option value="">সব বিভাগ</option>${options()}</select><select id="state" aria-label="অবস্থা"><option value="">সব অবস্থা</option><option value="true">প্রকাশিত</option><option value="false">খসড়া</option></select></div><div id="records"></div>`,'তথ্য ব্যবস্থাপনা')
 const filter=()=>{
 const result=rows.filter(x=>(!$('select').value||x.kind===$('select').value)&&(!$('#state').value||String(x.published)===$('#state').value)&&(x.title+x.body+x.label).normalize().includes($('input').value.trim().normalize()))
 $('#records').innerHTML=result.map(x=>`<button class="record" data-key="${x.id}"><small>${names[x.kind]}</small>${esc(x.title)}<span>${x.published?'প্রকাশিত':'খসড়া'} ✎</span></button>`).join('')||'<p>কিছু পাওয়া যায়নি।</p>'
 }
 $('.filters').oninput=filter
 $('#add').onclick=()=>edit({kind:$('select').value||'projects',position:rows.length*10})
 $('#records').onclick=e=>{const key=e.target.closest('button')?.dataset.key;if(key)edit(rows.find(x=>x.id===key))}
 filter()
}
function edit(x){
 shell(`<form class="panel wide"><a href="/admin">← তালিকা</a><h2>${x.id?'তথ্য পরিবর্তন':'নতুন তথ্য'}</h2>
 <label>বিভাগ<select name="kind">${options(x.kind)}</select></label>
 <label>শিরোনাম<input name="title" maxlength="250" required value="${esc(x.title)}"></label>
 <label>উপশিরোনাম<input name="label" maxlength="250" value="${esc(x.label)}"></label>
 <label>বিবরণ<textarea name="body" maxlength="15000" rows="5">${esc(x.body)}</textarea></label>
 <label>লিংক<input type="url" name="url" pattern="https://.+" value="${esc(x.url)}"></label>
 <label>ক্রম<input type="number" name="position" required value="${x.position}"></label>
 <label><input type="checkbox" name="published" ${x.published?'checked':''}> সবার জন্য প্রকাশ করুন</label>
 <details><summary>আগে দেখুন</summary><article></article></details>
 <button>সংরক্ষণ করুন</button> ${x.id?'<button type="button" id="remove">মুছুন</button>':''}<output role="alert"></output></form>`,'সম্পাদনা')
 const form=$('form')
 const read=()=>({...Object.fromEntries(new FormData(form)),position:Number(form.elements.position.value),published:form.elements.published.checked})
 form.oninput=()=>{$('article').innerHTML=summary(read())+external(read(),'লিংক')}
 form.oninput()
 async function save(remove){
 const data=read()
 if(!remove&&data.kind==='social'&&!data.url){$('output').textContent='যোগাযোগের লিংক দিন।';return}
 const query=x.id?'?id=eq.'+x.id+'&updated_at=eq.'+encodeURIComponent(x.updated_at):''
 form.querySelectorAll('button').forEach(b=>b.disabled=true)
 try{
 const result=await request(endpoint+query,remove?'DELETE':x.id?'PATCH':'POST',remove?undefined:data)
 if(!result.length)throw Error('stale')
 location.replace('/admin')
 }catch(err){
 $('output').textContent=err.message==='stale'?'তথ্য ইতিমধ্যে বদলেছে। তালিকা থেকে আবার খুলুন।':err.message==='409'?'এই বিভাগে একটি পরিচয় আগেই প্রকাশিত আছে।':'সংরক্ষণ করা যায়নি। তথ্য ও প্রবেশের মেয়াদ যাচাই করুন।'
 form.querySelectorAll('button').forEach(b=>b.disabled=false)
 }
 }
 form.onsubmit=ev=>{ev.preventDefault();save(false)}
 if(x.id)$('#remove').onclick=()=>{if(confirm('এই তথ্যটি মুছে ফেলবেন?'))save(true)}
}
async function start(){
 if(admin){
 if(!token)return login()
 if(!await request('/rest/v1/rpc/folio_admin','POST',{}))return login('শুধু প্রশাসক প্রবেশ করতে পারবেন।')
 sessionStorage.folioToken=token
 }
 rows=await request(endpoint+'?order=position.asc,id.asc'+(admin?'':'&published=eq.true'))
 admin?dashboard():publicPage()
}
window.addEventListener('pageshow',ev=>{if(ev.persisted&&admin)location.reload()})
start().catch(()=>admin?login('আবার প্রবেশ করুন।'):root.innerHTML='<p>তথ্য আনা যায়নি। <a href="/">আবার চেষ্টা করুন</a></p>')

