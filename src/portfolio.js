const root=document.querySelector('#page')
const [route,id]=location.pathname.slice(1).split('/')
const admin=route==='admin'
const phone=!admin&&location.search==='?preview=phone'
const origin='https://cms-musfiq53062.vercel.app'
const homeTitle='Md. Musfiqur Rahman | AIUB CSE, AI/ML Research & Software Engineering'
if(admin||phone){const meta=document.createElement('meta');meta.name='robots';meta.content='noindex';document.head.append(meta)}
if(phone)document.body.classList.add('phone')
const names={profile:'Profile',about:'About',publications:'Research',projects:'Projects',data:'Data',education:'Education',skill:'Skills',experience:'Experience',award:'Recognition',social:'Contact'}
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const $=s=>root.querySelector(s)
let rows=[],token=admin?sessionStorage.folioToken:''
const group=k=>rows.filter(x=>x.kind===k)
const endpoint='/rest/v1/folio_content'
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
const path=x=>`/${x.kind}/${x.id}`
const person=()=>group('profile').find(x=>x.published)?.title||'Portfolio'
function shell(content,title){
 document.title=admin?'Portfolio editor':route?(title||names[route]||'Academic portfolio')+' | '+person():homeTitle
 if(!admin&&!phone){
  const publicRoutes=['publications','projects','data','about','cv']
  const exactRoute=!route||publicRoutes.includes(route)&&(!id||rows.some(x=>x.published&&x.kind===route&&x.id===id))
  if(exactRoute){
   let canonical=document.querySelector('link[rel="canonical"]')
   if(!canonical){canonical=document.createElement('link');canonical.rel='canonical';document.head.append(canonical)}
   canonical.href=origin+(route?'/'+route+(id?'/'+encodeURIComponent(id):''):'/')
   let ogUrl=document.querySelector('meta[property="og:url"]')
   if(!ogUrl){ogUrl=document.createElement('meta');ogUrl.setAttribute?.('property','og:url');document.head.append(ogUrl)}
   ogUrl.content=canonical.href
   const ogTitle=document.querySelector('meta[property="og:title"]')
   if(ogTitle)ogTitle.content=document.title
  }else{
   const noindex=document.createElement('meta');noindex.name='robots';noindex.content='noindex';document.head.append(noindex)
  }
 }
 root.innerHTML=`<a class="skip" href="#main">Skip to content</a><header><a class="brand" href="/"><b>MR</b><span>${esc(person())}</span></a><nav>${['publications','projects','data','about'].map(k=>`<a ${route===k?'aria-current="page"':''} href="/${k}">${names[k]}</a>`).join('')}</nav>${admin&&token?'<button id="exit">Sign out</button>':'<a class="pill" href="/cv">View CV ↗</a>'}</header><main id="main">${content}</main><footer id="contact"><div><strong>Connect</strong> <a href="https://musfiq53062.github.io/Portfolio/">Primary portfolio ↗</a> ${group('social').filter(x=>x.published).map(x=>external(x,x.title)).join(' ')}</div><a href="/admin">Admin</a></footer>`
 if($('#exit'))$('#exit').onclick=async()=>{delete sessionStorage.folioToken;try{await fetch(config.url+'/auth/v1/logout?scope=local',{method:'POST',headers:{apikey:config.key,Authorization:'Bearer '+token}})}finally{location.replace('/admin')}}
}
const summary=x=>`<small>${esc(x.label)}</small><h3>${esc(x.title)}</h3><p>${esc(x.body)}</p>`
const certificateLabels={"aiub-deans-list-2025.jpg":"AIUB Dean's List Honors · Fall 2024–25 · GPA 3.96 · Issued 26 June 2025","hsc-certificate-2021.jpg":"Higher Secondary Certificate · Dhaka Board · 2021 · Public copy — sensitive personal information redacted","ssc-certificate-2019.jpg":"Secondary School Certificate · Barisal Board · 2019 · Public copy — sensitive personal information redacted","ssc-transcript-2019.jpg":"SSC Academic Transcript · Barisal Board · 2019 · Public copy — sensitive personal information redacted","aiub-irpc-2026.jpg":"AIUB Research and Development Club · 26 November 2026 · Certificate of Participation","icoste-2026-presentation.jpg":"IEEE i-COSTE 2026 · Paper 5090 · Certificate of Presentation · Full certificate"}
const certificateExtras={'f309ba41-512a-4f73-baa4-9ceeebae2511':'https://raw.githubusercontent.com/Musfiq53062/Portfolio/main/public/assets/certificates/icoste-2026-presentation.jpg'}
const isCertificateUrl=u=>/^https:\/\/raw\.githubusercontent\.com\/Musfiq53062\/Portfolio\/main\/public\/assets\/certificates\/[a-z0-9-]+\.jpg$/.test(u||'')
const certificate=x=>['award','publications','education'].includes(x.kind)?[x.demo,x.url,certificateExtras[x.id]].filter((u,i,a)=>isCertificateUrl(u)&&a.indexOf(u)===i).map(u=>{const label=certificateLabels[u.split('/').pop()]||'Full certificate'; const imageUrl=label.includes('Public copy')?u+'?v=privacy-grey-20261231':u;return `<figure class="certificate-preview"><a href="${esc(imageUrl)}" target="_blank" rel="noopener noreferrer" aria-label="Open full-size certificate: ${esc(label)}"><img src="${esc(imageUrl)}" alt="${esc(label)} for ${esc(x.title)}" loading="lazy" decoding="async"><span>View certificate ↗</span></a><figcaption>${esc(label)}</figcaption></figure>`}).join(''):''
const links=x=>(isCertificateUrl(x.url)?'':external(x,x.url?.includes('github.com')?'Source code':x.url?.includes('iccit.org')?'Conference':x.kind==='data'?'Open dataset':x.url?.includes('aiub.edu')?'University record':'Source'))+(!isCertificateUrl(x.demo)?external({url:x.demo},x.demo?.includes('github.com')?'Source code':'Visit site'):'')
function list(items){
 return items.map((x,i)=>`<a class="row" href="${path(x)}"><span>${String(i+1).padStart(2,'0')}</span><div>${summary(x)}</div><i>↗</i></a>`).join('')||'<p>No published entries yet.</p>'
}
function section(k,content,more=false){
 return `<section><div class="head"><h2>${more&&k==='projects'?'Selected projects':k==='data'?'Open data':names[k]}</h2>${more?`<a href="/${k}">View all (${group(k).length}) →</a>`:''}</div>${content}</section>`
}
const ongoingResearch=[{"title":"Reducing Defect Escapes in Multi-View Industrial Inspection Through Visibility Prediction and Selective Processing","status":"Implementation and experimental validation in progress."},{"title":"Position-Sensitive Evidence Extraction for Long-Context Bangla Question Answering","status":"Manuscript under revision."},{"title":"Gene Expression Prediction","status":"Research in progress."}]
function ongoingSection(){
 return `<section id="ongoing-research"><div class="head"><h2>Ongoing Research</h2></div>${ongoingResearch.map(x=>`<article><h3>${esc(x.title)}</h3><p>${esc(x.status)}</p></article>`).join('')}</section>`
}
function art(i){
 let lines=''
 for(let j=0;j<19;j++){
 const a=20+j*4
 lines+=i%3===0?`<rect x="${113+j*2}" y="23" width="82" height="82" rx="13" transform="rotate(${j*4} 160 64)"/>`:i%3===1?`<path d="M-4 ${a} Q60 ${150-j*3} 120 ${82-j*2} T220 ${a} T340 ${a-9}"/>`:`<ellipse cx="160" cy="64" rx="104" ry="${18+j}" transform="rotate(${j*2-18} 160 64)"/>`
 }
 return `<svg class="art" aria-hidden="true" viewBox="0 0 320 128" fill="none" stroke="currentColor" stroke-width="1.1">${lines}</svg>`
}
function publicPage(){
 const p=group('profile')[0],bio=group('about')[0]
 const title=esc(p?.title)
 if(!route){
 const hero=`<div class="hero"><div><small><em></em>${esc(p?.label)}</small><h1>${title}</h1><p>${esc(p?.body)}</p><p>Computer Science and Engineering, American International University–Bangladesh (AIUB).</p><div class="actions"><a class="pill" href="/publications">Explore research →</a><a href="#contact">Get in touch ↓</a></div></div><div class="portrait"><img src="/portrait.webp" width="900" height="1125" alt="${title}"></div></div>`
 const stats=['publications','projects','data'].map(k=>`<a href="/${k}"><b>${String(group(k).length).padStart(2,'0')}</b> ${k==='publications'?'Conference papers':k==='data'?'Open data':names[k]} <i>↗</i></a>`).join('')
 let picks=group('projects').filter(x=>x.featured)
 if(!picks.length)picks=group('projects').slice(0,3)
 shell(hero+`<div class="stats">${stats}</div>`+section('projects',`<div class="grid">${picks.map((x,i)=>`<a class="card" href="${path(x)}">${art(i)}<div><i>↗</i>${summary(x)}</div></a>`).join('')}</div>`,true)+section('publications',list(group('publications').slice(0,3)),true)+ongoingSection()+section('data',list(group('data').slice(0,1))))
 }else if(route==='cv'||route==='about'){
 const cv=route==='cv'
 shell(`<div class="intro"><small>${esc(bio?.label)}</small><h1>${cv?title:esc(bio?.title)}</h1><p>${esc(bio?.body)}</p><p>${esc(bio?.detail)}</p>${cv?'<a class="pill" href="/cv.pdf" download="Md. Musfiqur Rahman - General CV.pdf">Download CV (PDF) ↓</a> <a href="/resume">Résumé builder ↗</a>':''}</div>`+
 (cv?['education','skill','publications','data','projects','experience','award']:['education','skill','experience','award']).map(k=>section(k,group(k).filter(x=>!cv||k!=='projects'||x.featured).map(x=>`<article>${summary(x)}${links(x)}${certificate(x)}</article>`).join(''))).join(''),cv?'CV':'About')
 }else if(['projects','publications','data'].includes(route)&&!id){
 const data=route==='data'
 shell(`<div class="intro"><h1>${data?'Open data':names[route]}</h1>${data?'':`<input type="search" placeholder="Search ${names[route].toLowerCase()} by title, topic or technology" aria-label="Search">`}</div><div id="results">${data?group('data').map(x=>`<article>${summary(x)}<p>${esc(x.detail)}</p>${links(x)}</article>`).join(''):list(group(route))}</div><p id="empty" hidden>No matches. Try a shorter search.</p>${route==='publications'?ongoingSection():''}`,names[route])
 if($('input'))$('input').oninput=ev=>{
 const q=ev.target.value.trim().toLowerCase()
 for(const el of root.querySelectorAll('.row'))el.hidden=!el.textContent.toLowerCase().includes(q)
 $('#empty').hidden=!!$('.row:not([hidden])')
 }
 }else{
 const x=rows.find(y=>y.kind===route&&y.id===id)
 if(x?.published&&!admin&&!phone){
  const description=document.querySelector('meta[name="description"]'),ogDescription=document.querySelector('meta[property="og:description"]')
  if(description)description.content=String(x.body||x.title||'').slice(0,220)
  if(ogDescription)ogDescription.content=String(x.body||x.title||'').slice(0,220)
 }
 const related=rows.filter(y=>['projects','publications','data'].includes(y.kind)&&y.id!==x?.id&&((x?.url&&y.demo===x.url)||(x?.demo&&x.demo===y.url)||(x?.url&&x.url===y.url&&x.kind!==y.kind)))
 shell(x?`<div class="intro"><a href="/${route}">← ${names[route]}</a><h1>${esc(x.title)}</h1><small>${esc(x.label)}</small><p>${esc(x.body)}</p><p>${esc(x.detail)}</p>${links(x)}${certificate(x)}</div>${related.length?'<h2>Related work</h2>'+list(related):''}`:'<h1>Page unavailable</h1><a href="/">Return home</a>',x?.title)
 }
}
function login(message=''){
 delete sessionStorage.folioToken
 token=''
 shell(`<form class="panel"><small>Portfolio CMS</small><h2>Owner sign in</h2><label>Email<input name="email" type="email" autocomplete="username" required></label><label>Password<input name="password" type="password" autocomplete="current-password" required></label><button>Sign in</button><output role="alert">${message}</output></form>`,'Sign in')
 $('form').onsubmit=async ev=>{
 ev.preventDefault()
 $('button').disabled=true
 try{
 const auth=await request('/auth/v1/token?grant_type=password','POST',Object.fromEntries(new FormData(ev.target)))
 token=auth.access_token
 await start()
 }catch{login('Could not sign in. Check your email and password.')}
 }
}
const options=k=>Object.entries(names).map(([v,t])=>`<option value="${v}" ${k===v?'selected':''}>${t}</option>`).join('')
async function historyPage(){
 shell('<a href="/admin">← All records</a><h1>Revision history</h1><p>Open an earlier version to review it before saving. Restored items start as drafts.</p><div id="records">Loading…</div>','History')
 try{
 const data=await request('/rest/v1/rpc/folio_revisions','POST',{})
 $('#records').innerHTML=data.map(({operation,record,saved_at},i)=>`<button class="record" data-index="${i}"><small>${operation==='DELETE'?'Deleted':'Edited'}</small>${esc(record.title)}<span>${new Date(saved_at).toLocaleString('en-GB')}</span></button>`).join('')||'<p>No previous versions yet.</p>'
 $('#records').onclick=e=>{
 const entry=data[e.target.closest('button')?.dataset.index]
 if(!entry)return
 const current=rows.find(x=>x.id===entry.record.id)
 edit({...entry.record,id:current?.id,updated_at:current?.updated_at,published:false})
 }
 }catch{$('#records').textContent='Unable to load history. Sign in again.'}
}
function dashboard(){
 shell(`<div class="head"><h1>Content</h1><button id="add">+ New entry</button></div><div class="tools"><strong>${rows.filter(x=>x.published).length} published · ${rows.filter(x=>!x.published).length} drafts</strong><a href="/admin/history">Revision history</a><a href="/?preview=phone" target="_blank" rel="noopener">Phone preview ↗</a><a href="/resume">Résumé builder ↗</a></div><div class="filters"><input aria-label="Search records" placeholder="Search records"><select aria-label="Section"><option value="">All sections</option>${options()}</select><select id="state" aria-label="Visibility"><option value="">All statuses</option><option value="true">Published</option><option value="false">Draft</option></select></div><div id="records"></div>`,'Content')
 const filter=()=>{
 const result=rows.filter(x=>(!$('select').value||x.kind===$('select').value)&&(!$('#state').value||String(x.published)===$('#state').value)&&(x.title+x.body+x.label+x.detail).toLowerCase().includes($('input').value.trim().toLowerCase()))
 $('#records').innerHTML=result.map(x=>`<button class="record" data-key="${x.id}"><small>${names[x.kind]}</small>${esc(x.title)}<span class="${x.published?'live':'draft'}">${x.published?'Published':'Draft'} ✎</span></button>`).join('')||'<p>No matches.</p>'
 }
 $('.filters').oninput=filter
 $('#add').onclick=()=>edit({kind:$('select').value||'projects',position:rows.length*10})
 $('#records').onclick=e=>{const key=e.target.closest('button')?.dataset.key;if(key)edit(rows.find(x=>x.id===key))}
 filter()
}
function edit(x){
 shell(`<form class="panel wide"><a href="/admin">← All records</a><h2>${x.id?'Edit entry':'New entry'}</h2>
 <div class="pair"><label>Section<select name="kind">${options(x.kind)}</select></label>
 <label>Display order<input type="number" name="position" required value="${x.position}"></label></div>
 <label>Title<input name="title" maxlength="250" required value="${esc(x.title)}"></label>
 <label>Subtitle or status<input name="label" maxlength="250" value="${esc(x.label)}"></label>
 <label>Summary<textarea name="body" maxlength="15000" rows="3">${esc(x.body)}</textarea></label>
 <label>Full description<textarea name="detail" maxlength="30000" rows="5">${esc(x.detail)}</textarea></label>
 <label>Source or contact URL<input type="url" name="url" pattern="https://.+" value="${esc(x.url)}"></label>
 <label>Live demo or repository URL<input type="url" name="demo" pattern="https://.+" value="${esc(x.demo)}"></label>
 <label><input type="checkbox" name="featured" ${x.featured?'checked':''}> Feature this project on the homepage and CV</label>
 <details><summary>Preview entry</summary><article></article></details>
 <div class="savebar"><label><input type="checkbox" name="published" ${x.published?'checked':''}> Published</label>
 <button>Save</button> ${x.id?'<button type="button" id="remove">Delete</button>':''}<output role="alert"></output></div></form>`,'Edit')
 const form=$('form')
 const read=()=>({...Object.fromEntries(new FormData(form)),position:Number(form.elements.position.value),published:form.elements.published.checked,featured:form.elements.featured.checked})
 form.oninput=()=>{const d=read();$('article').innerHTML=summary(d)+`<p>${esc(d.detail)}</p>`+links(d)}
 form.oninput()
 async function save(remove){
 const data=read()
 if(!remove&&data.kind==='social'&&!data.url){$('output').textContent='Enter a contact link.';return}
 if(x.published&&(!data.published||remove)&&['profile','about'].includes(x.kind)){ $('output').textContent='Keep your main profile and bio published. Edit their text instead.';return }
 const query=x.id?'?id=eq.'+x.id+'&updated_at=eq.'+encodeURIComponent(x.updated_at):''
 form.querySelectorAll('button').forEach(b=>b.disabled=true)
 try{
 const result=await request(endpoint+query,remove?'DELETE':x.id?'PATCH':'POST',remove?undefined:data)
 if(!result.length)throw Error('stale')
 location.replace('/admin')
 }catch(err){
 $('output').textContent=err.message==='stale'?'Another edit was saved. Reopen this entry.':err.message==='409'?'A record is already published in this section.':'Save failed. Check the form or sign in again.'
 form.querySelectorAll('button').forEach(b=>b.disabled=false)
 }
 }
 form.onsubmit=ev=>{ev.preventDefault();save(false)}
 if(x.id)$('#remove').onclick=()=>{if(confirm('Delete this entry? Its previous version will remain in history.'))save(true)}
}
async function start(){
 if(admin){
 if(!token)return login()
 if(!await request('/rest/v1/rpc/folio_admin','POST',{}))return login('Only the portfolio owner can sign in.')
 sessionStorage.folioToken=token
 }
 rows=await request(endpoint+'?order=position.asc,id.asc'+(admin?'':'&published=eq.true'))
 if(!admin)return publicPage()
 if(id==='history')return historyPage()
 dashboard()
}
window.addEventListener('pageshow',ev=>{if(ev.persisted&&admin)location.reload()})
start().catch(()=>{if(admin)return login('Sign in again.');if(route){const meta=document.createElement('meta');meta.name='robots';meta.content='noindex';document.head.append(meta);root.innerHTML='<p>Could not load the portfolio. <a href="/">Try again</a></p>'}})
