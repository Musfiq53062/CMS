import {datasetID,selectPublicItems} from './portfolio-policy.js'
import {publicModel} from './portfolio-model.js'
import {environmentPath} from './portfolio-environment.js'

const page=document.querySelector('#page')
const demo=/^\/demo(\/|$)/.test(location.pathname), base=demo?'/demo':''
const [route='',sub='',id='']=location.pathname.slice(base.length+1).split('/')
const admin=route==='admin', kinds=['publications','projects']
const name=demo?'Avery Reed':'Md. Musfiqur Rahman'
const e=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const cap=s=>s[0].toUpperCase()+s.slice(1)
const go=p=>location.assign(base+p)
const a=(p,label,cls='')=>`<a class="${cls}" href="${base+p}">${label}</a>`
const samples=[
 {id:'paper',kind:'publications',label:'Workshop · 2026',title:'Mapping shade on city streets',body:'A study of how trees change walking conditions on summer afternoons.',published:true},
 {id:'map',kind:'projects',label:'Python · GIS',title:'Neighborhood shade atlas',body:'An interactive map of shaded walking routes between public parks.',published:true},
 {id:'draft',kind:'projects',label:'Sensors',title:'Garden weather log',body:'A small temperature logger for school gardens.',published:false}]
let items=[], token=admin&&!demo?sessionStorage.folioToken:''
async function api(path,method='GET',data,{headers:extraHeaders={}}={}){
 path=environmentPath(path,config.stage===true)
 const headers={apikey:config.key,...extraHeaders}
 if(token)headers.Authorization='Bearer '+token
 if(data)headers['Content-Type']=data instanceof File?data.type:'application/json'
 const r=await fetch(config.url+path,{method,headers,body:data instanceof File?data:JSON.stringify(data),cache:'no-store',signal:AbortSignal.timeout(20000)})
 if(!r.ok){
  if(r.status===401&&token&&!path.startsWith('/auth')){delete sessionStorage.folioToken;token='';throw Error('Your session expired. Open Admin sign-in again before retrying.')}
  throw Error(path.startsWith('/auth')?'Sign-in failed. Check your verified account and password.':'Request failed ('+r.status+'). Check access and try again.')
 }
 if(path.startsWith('/storage')&&method==='GET')return r.blob()
 const s=await r.text()
 return s?JSON.parse(s):null
}
const table='/rest/v1/folio_items'
function layout(html,title,manage=false){
 if(admin&&!demo&&!manage){
  page.classList.add('portfolio-admin-auth');
  if(!document.querySelector('link[href="/portfolio-admin.css"]')){const css=document.createElement('link');css.rel='stylesheet';css.href='/portfolio-admin.css';document.head.append(css)}
 }
 document.title=title+' · '+name
 if(admin||demo){const m=document.createElement('meta');m.name='robots';m.content='noindex';document.head.append(m)}
 const links=manage?['admin','admin/publications','admin/projects','']:['','publications','projects','about']
 page.innerHTML=(demo?'<aside>Interactive demo · Fictional records · This tab only &nbsp; <a href="/">Exit demo</a></aside>':'')+
 `<header>${a('/',`<b>${name[0]}</b><strong>${name}</strong>`,'brand')}<button id="menu" class="secondary" aria-expanded="false">Menu</button>
 <nav>${links.map((l,i)=>a('/'+l,(manage?['Dashboard','Publications','Projects','View site']:['Home','Publications','Projects','About'])[i],l===[route,sub].filter(Boolean).join('/')?'active':'')).join('')}
 ${manage?'<button id="logout">Sign out</button>':a('/admin',demo?'Demo login':'Admin','secondary btn')}</nav></header>
 <main>${html}<output></output></main>
 <footer>© 2026 ${name} ${demo?'<button id="reset" class="secondary">Reset demo</button>':'<a href="/demo/admin">Try the CMS demo ↗</a>'}</footer>`
 const menu=document.querySelector('#menu')
 menu.onclick=()=>menu.setAttribute('aria-expanded',document.querySelector('nav').classList.toggle('open'))
 if(demo)document.querySelector('#reset').onclick=()=>{delete sessionStorage.samples;delete sessionStorage.trial;go('/admin')}
 if(manage)document.querySelector('#logout').onclick=async()=>{
 delete sessionStorage.trial;delete sessionStorage.folioToken
 if(!demo)await api('/auth/v1/logout','POST').catch(()=>{})
 go('/admin')}
}
function showError(err){document.querySelector('output').textContent=err.message}
function registration(){
 layout(`<section class="panel enroll"><small>Portfolio CMS · Owner setup</small>
 <h2>Register owner account</h2>
 <p>Use the approved administrator email. You’ll need to confirm your address before you can edit the portfolio.</p>
 <form method="post">
 <label>Owner email<input name="email" autocomplete="username" type="email" required></label>
 <label>New password<input name="password" autocomplete="new-password" type="password" minlength="12" required></label>
 <span class="hint">Use at least 12 characters and a unique password.</span>
 <label>Confirm password<input name="repeat" autocomplete="new-password" type="password" minlength="12" required></label>
 <output role="status"></output><div class="buttons"><button>Create account</button></div></form>
 <div class="join">Already registered? <a href="/admin">Sign in →</a></div></section>`,'Owner registration')
 const form=document.querySelector('.enroll form')
 const status=form.querySelector('output'),button=form.querySelector('button')
 form.onsubmit=async ev=>{
  ev.preventDefault()
  const {email,password,repeat}=Object.fromEntries(new FormData(form))
  if(password!==repeat){status.textContent='Passwords do not match.';return}
  button.disabled=true
  status.textContent='Requesting confirmation…'
  try{
   // Require a separate password sign-in after confirmation. PKCE keeps
   // session tokens out of the confirmation URL. No code is exchanged here.
   const bytes=crypto.getRandomValues(new Uint8Array(32))
   const challenge=btoa(String.fromCharCode(...bytes)).replaceAll('+','-').replaceAll('/','_').replaceAll('=','')
   const res=await fetch(config.url+'/auth/v1/signup?redirect_to='+encodeURIComponent(location.origin+'/admin'),{
    method:'POST',headers:{apikey:config.key,'Content-Type':'application/json'},
    body:JSON.stringify({email:email.trim().toLowerCase(),password,code_challenge:challenge,code_challenge_method:'s256'}),
    signal:AbortSignal.timeout(20000)
   })
   const result=await res.json()
   if(!res.ok){
    if(res.status===429)status.textContent='Too many requests. Wait before trying again.'
    else if(result.code==='weak_password')status.textContent='Choose a stronger password and try again.'
    else if(result.code==='email_address_not_authorized'||result.code==='unexpected_failure'&&/sending/i.test(result.msg||''))status.textContent='Confirmation email could not be sent. Check Supabase email delivery settings.'
    else status.textContent='Registration unavailable. Check the approved email or sign in if you already registered.'
    return
   }
   form.reset()
   form.innerHTML='<h3>Check your email</h3><p>For a new account, open the confirmation link in your inbox, then return here to sign in. If you already confirmed your account, sign in now.</p><a class="btn" href="/admin">Go to sign in →</a>'
  }catch{status.textContent='Could not reach the registration service. Check your connection and retry.'}
  finally{button.disabled=false}
 }
}
// Password recovery is deliberately independent of the normal sessionStorage token.
// It never installs a recovery session as the administrator's workspace session.
function recoveryAccessToken(fragment){
 const fields=new URLSearchParams(String(fragment||'').replace(/^#/,''));
 if(fields.getAll('type').length!==1||fields.get('type')!=='recovery'||fields.getAll('access_token').length!==1||fields.has('error')||fields.has('error_code'))return '';
 const access=fields.get('access_token')||'';
 return access.length<=8192&&/^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(access)?access:'';
}
function recoveryRequest(path,method,body,access=''){
 const headers={apikey:config.key,'Content-Type':'application/json'};
 if(access)headers.Authorization='Bearer '+access;
 return fetch(config.url+path,{method,headers,body:JSON.stringify(body),cache:'no-store',redirect:'error',signal:AbortSignal.timeout(20000)});
}
async function recoveryOwner(access){
 const response=await recoveryRequest('/rest/v1/rpc/folio_admin','POST',{},access);
 return response.ok&&await response.json()===true;
}
async function releaseRecoverySession(access){
 if(access)await recoveryRequest('/auth/v1/logout?scope=local','POST',{},access).catch(()=>{});
}
function forgotPassword(){
 layout(`<section class="panel enroll"><small>Portfolio CMS · Account recovery</small><h2>Forgot your password?</h2>
 <p>Enter the email address used for the verified administrator account. You will choose a new password after opening the recovery link.</p>
 <form method="post" class="recovery-form"><label>Account email<input type="email" name="email" autocomplete="email" maxlength="254" required></label>
 <output role="status"></output><div class="buttons"><button type="submit">Send reset link</button><a href="/admin">Back to sign in</a></div></form></section>`,'Password recovery');
 const form=document.querySelector('.recovery-form'),status=form.querySelector('output'),button=form.querySelector('button');
 form.onsubmit=async event=>{
  event.preventDefault();if(button.disabled)return;
  const email=String(new FormData(form).get('email')||'').trim().toLowerCase();
  if(!email||email.length>254){status.textContent='Enter a valid email address.';return;}
  button.disabled=true;status.textContent='Requesting a reset link…';
  try{
   // Use Supabase's implicit recovery flow for this browser-only frontend. The
   // redirect is fixed to this deployment's dedicated reset route.
   await recoveryRequest('/auth/v1/recover?redirect_to='+encodeURIComponent(location.origin+'/admin/reset-password'),'POST',{email});
   form.reset();status.textContent='If this email is eligible for recovery, a reset link will arrive shortly. Check your inbox and spam folder. If nothing arrives, wait a few minutes before trying again.';
  }catch{status.textContent='Unable to reach the recovery service. Please try again later.';}
  finally{button.disabled=false;}
 };
}
function resetUnavailable(){
 layout(`<section class="panel enroll"><small>Portfolio CMS · Account recovery</small><h2>Recovery link unavailable</h2><p>This link is missing, invalid, expired, or cannot access the administrator account. Request a new link and open it in this browser.</p><div class="buttons"><a class="btn" href="/admin/forgot-password">Request a new link</a><a href="/admin">Back to sign in</a></div></section>`,'Recovery link unavailable');
}
async function resetPassword(){
 // Remove all fragments and query parameters before any request or rendering.
 // In particular, discard refresh_token rather than preserving it anywhere.
 let access=recoveryAccessToken(location.hash);
 history.replaceState(null,'','/admin/reset-password');
 token='';delete sessionStorage.folioToken;
 if(!access)return resetUnavailable();
 try{if(!await recoveryOwner(access)){access='';return resetUnavailable()}}catch{access='';return resetUnavailable()}
 layout(`<section class="panel enroll"><small>Portfolio CMS · Account recovery</small><h2>Choose a new password</h2><p>Use a unique password with at least 12 characters. Your recovery session will not sign you into the workspace.</p>
 <form class="recovery-form" method="post"><label>New password<input type="password" name="password" autocomplete="new-password" minlength="12" maxlength="128" required></label>
 <label>Confirm new password<input type="password" name="repeat" autocomplete="new-password" minlength="12" maxlength="128" required></label>
 <output role="status"></output><div class="buttons"><button type="submit">Update password</button><a href="/admin/forgot-password" data-cancel-recovery>Cancel</a></div></form></section>`,'Reset password');
 const form=document.querySelector('.recovery-form'),button=form.querySelector('button'),status=form.querySelector('output');
 form.querySelector('[data-cancel-recovery]').onclick=async event=>{
  event.preventDefault();if(button.disabled)return;button.disabled=true;
  const current=access;access='';form.reset();await releaseRecoverySession(current);go('/admin/forgot-password');
 };
 form.onsubmit=async event=>{
  event.preventDefault();if(button.disabled)return;
  const {password,repeat}=Object.fromEntries(new FormData(form));
  if(typeof password!=='string'||password.length<12||password.length>128||password!==repeat){status.textContent='Enter matching passwords of 12–128 characters.';return;}
  if(!access)return resetUnavailable();
  button.disabled=true;status.textContent='Updating password…';
  try{
   if(!await recoveryOwner(access)){access='';form.reset();return resetUnavailable();}
   const response=await recoveryRequest('/auth/v1/user','PUT',{password},access);
   if(!response.ok){
    if([401,403].includes(response.status)){access='';form.reset();return resetUnavailable();}
    status.textContent='Password was not updated. Choose a different strong password or request a new recovery link.';return;
   }
   const current=access;access='';form.reset();
   await releaseRecoverySession(current);
   layout(`<section class="panel enroll"><small>Portfolio CMS · Account recovery</small><h2>Password updated</h2><p>Sign in again with your new password. The recovery session has been discarded.</p><a class="btn" href="/admin">Go to sign in →</a></section>`,'Password updated');
  }catch{status.textContent='Could not confirm the password update. Try signing in with the new password or request a fresh recovery link.';}
  finally{button.disabled=false;}
 };
}
function login(msg=''){
 layout(`<section class="panel"><small>${demo?'Demo workspace':'Portfolio CMS'}</small><h2>Editor sign in</h2>
 <p>${demo?'Try creating a publication, attaching a PDF or editing a project. Use View site to check published changes. Demo files stay in this tab.':'Access is restricted to the verified portfolio administrator.'}</p>
 <form>${demo?'':'<label>Email<input required type="email" autocomplete="username" name="email"></label><label>Password<input required type="password" autocomplete="current-password" name="password"></label>'}
 <div class="buttons"><button>${demo?'Sign in as demo editor':'Sign in'}</button>${demo?a('/','Browse sample site'):a('/demo/admin','Try the demo')}</div></form><p role="status">${e(msg)}</p>${demo?'':'<div class="join"><a href="/admin/forgot-password">Forgot password?</a><br>First visit? <a href="/admin/register">Register owner account →</a></div>'}</section>`,'Sign in')
 document.querySelector('form').onsubmit=async ev=>{
 ev.preventDefault()
 try{
 if(demo)sessionStorage.trial='1'
 else{
 const data=await api('/auth/v1/token?grant_type=password','POST',Object.fromEntries(new FormData(ev.target)))
 token=data.access_token
 if(!await api('/rest/v1/rpc/folio_admin','POST',{}))throw Error('Administrator access required.')
 sessionStorage.folioToken=token
 }
 go('/admin')
 }catch(err){token='';showError(err)}
 }
}
function rows(list,edit=false){
 return list.map(x=>`<article><small>${e(x.label)}${edit?'<br>'+(x.published?'Published':'Draft'):''}</small><div><h3>${a('/'+(edit?'admin/':'')+x.kind+'/'+x.id,e(x.title))}</h3>${edit?'':'<p>'+e(x.body.slice(0,145))+(x.body.length>145?'…':'')+'</p>'}</div>
 ${edit?a('/admin/'+x.kind+'/'+x.id,'Edit','btn secondary'):a('/'+x.kind+'/'+x.id,'↗','arrow')}</article>`).join('')||'<p>No entries yet.</p>'
}
let profile
const socials=`<a href="https://orcid.org/0009-0003-5287-8755">ORCID ↗</a><a href="https://github.com/Musfiq53062">GitHub ↗</a><a href="https://www.linkedin.com/in/md-musfiqur-rahman-060623248/">LinkedIn ↗</a><a href="https://www.researchgate.net/profile/Md-Musfiqur-Rahman-12">ResearchGate ↗</a>`
function shell(html,title){
 const paths=['','publications','projects','data','about']
 document.title=title+' · '+name
 page.innerHTML=`<header><a href="/" class="brand"><b>MR</b> Musfiqur Rahman</a><button id="menu" class="secondary" aria-expanded="false">Menu</button>
 <nav>${paths.map((p,i)=>a('/'+p,['Home','Research','Projects','Dataset','About'][i],route===p?'active':'')).join('')}<a class="btn secondary" href="/cv.pdf" download>CV ↓</a></nav></header>
 <main>${html}<output></output></main>
 <footer><div><strong>Md. Musfiqur Rahman</strong><br>Dhaka, Bangladesh</div><div class="social">${socials}</div><div class="social"><a href="/resume">Résumé builder</a><a href="/demo/admin">CMS demo</a><a href="/admin">Sign in</a><a href="/admin/register">Owner registration</a></div></footer>`
 const menu=document.querySelector('#menu')
 menu.onclick=()=>menu.setAttribute('aria-expanded',document.querySelector('nav').classList.toggle('open'))
}
function profileEditor(){
 const labels={intro:'Homepage introduction',about:'Biography',teaching:'Teaching experience',honors:'Honors and certificates (one per line)',skills:'Skills (comma separated)'}
 layout(`<form class="panel"><small>Portfolio</small><h2>Edit profile</h2>${Object.entries(labels).map(([key,label])=>`<label>${label}<textarea required rows="4" name="${key}">${e(profile[key])}</textarea></label>`).join('')}<div class="buttons"><button>Save profile</button><a href="/admin">Cancel</a></div><output></output></form>`,'Profile',true)
 document.querySelector('form').onsubmit=async ev=>{
 ev.preventDefault()
 try{await api('/rest/v1/folio_profile?id=eq.1','PATCH',Object.fromEntries(new FormData(ev.target)));go('/about')}catch(err){showError(err)}
 }
}
function references(x){
 const refs={
  'f309ba41-512a-4f73-baa4-9ceeebae2511':[['AIUB research record','https://vpc.aiub.edu/Files/student-research/Explainable_Machine_Learning_for_Regional_Load-Shedding_Severity_Classification_Using_Supply-Side_Co.html']],
  [datasetID]:[['Dataset DOI','https://doi.org/10.17632/yp5y4thtfm.1'],['Original 2019–2024 dataset','https://doi.org/10.17632/x7r7wdb39k.1'],['BPDB archive','https://misc.bpdb.gov.bd/daily-generation-archive']],
  'b409ba41-512a-4f73-baa4-9ceeebae2522':[['Source dataset · Bangla text','https://doi.org/10.17632/2py5gb6xh7.1']]
 }
 return (refs[x.id]||[]).map(([label,url])=>'<a href="'+url+'">'+label+' ↗</a>').join('')
}
// Decorative line studies. The motifs distinguish subject areas and carry no data.
function motif(n,id=''){
 const flip=parseInt(id.slice(-2),10)||0
 const paths=Array.from({length:19},(_,i)=>{
  const y=6+i*6
  if(n===2)return `M-5 ${y} H95 L145 ${y-36} H212 L264 ${y+18} H370`
  if(n===3)return `M-5 ${y} H${65+i*5} v-34 h80 v67 h84 v-33 H370`
  if(n===4)return `M-5 ${y} Q${90+i*6} ${168-i*9} 190 58 T370 ${y}`
  return `M-5 ${y+16} C80 ${y-88} 128 ${180-i*3} 210 ${80-i*4} S308 ${y-25} 370 ${y+30}`
 })
 return `<svg class="motif tone${n}" aria-hidden="true" viewBox="0 0 360 120" preserveAspectRatio="none"><g transform="translate(${flip%2?360:0} ${flip%3?0:120}) scale(${flip%2?-1:1} ${flip%3?1:-1})"><circle cx="${260-flip%5*27}" cy="57" r="38" fill="currentColor" opacity=".15"/><path d="${paths.join(' ')}" stroke="currentColor" stroke-width="1.15" fill="none"/></g></svg>`
}
function portfolio(){
 document.body.classList.add('folio')
 const research=items.filter(x=>x.kind==='publications')
 const proposals=research.filter(x=>/^Proposal/i.test(x.label))
 const papers=research.filter(x=>!proposals.includes(x))
 const data=items.find(x=>x.id===datasetID)
 const projects=items.filter(x=>x.kind==='projects'&&x!==data)
 const lead=papers.find(x=>x.id.endsWith('ae2511'))
 const portrait=`<div class="portrait">${motif(1)}<img src="/portrait.webp" width="460" height="460" alt="Md. Musfiqur Rahman"><span>Dhaka, Bangladesh</span></div>`
 const dataCard=data?`<a class="dataCard" href="/data"><div><small>Open dataset &nbsp; / &nbsp; Mendeley Data</small><h2>${e(data.title)}</h2><strong>Explore the dataset →</strong></div><div class="dataNumbers"><strong>2,428</strong> daily records<strong>45</strong> variables</div></a>`:''
 const list=(arr)=>arr.map(x=>`<article class="entry"><div><small>${e(x.label)}</small></div><div><h3>${a('/'+x.kind+'/'+x.id,e(x.title))}</h3><p>${e(x.body.split('\n')[0])}</p></div><span class="arrow">↗</span></article>`).join('')||'<p>No entries to display.</p>'
 const heading=(label,path)=>`<div class="row sectionTitle"><h2>${label}</h2>${a('/'+path,'View all →')}</div>`
 const group=x=>/IRPC|SHAP|NLP|Python|vision/i.test(x.label)?1:/logic|MATLAB|ESP8266|Networking|Assembly/i.test(x.label)?3:/Algorithms|OpenGL|Coursework/i.test(x.label)?4:2
 const cards=arr=>`<div class="cards">${arr.map(x=>`<a class="project" href="/projects/${x.id}">${motif(group(x),x.id)}<small>${e(x.label)} ↗</small><h3>${e(x.title)}</h3><p>${e(x.body.split('\n')[0])}</p></a>`).join('')}</div>`
 if(!route){
 shell(`<div class="intro"><div><small class="kicker">CSE undergraduate &nbsp; · &nbsp; AIUB</small><h1>Md. Musfiqur<br><em>Rahman</em></h1>
 <p>${e(profile.intro)}</p><div class="buttons"><a class="btn" href="/publications">Read my research →</a><a class="btn secondary" href="/cv.pdf" download>Download CV ↓</a></div><div class="social">${socials}</div></div>${portrait}</div>
 <div class="highlights"><div><b>3.93 <span>/ 4.00</span></b>CGPA at AIUB</div><div><b>${papers.filter(p=>!p.label.includes('In progress')).length}</b>Conference papers</div><div><b>${projects.length}</b>Projects & studies</div></div>
 ${heading('Selected research','publications')}${list((lead?[lead,...papers.filter(x=>x!==lead)]:papers).slice(0,3))}
 ${dataCard}${heading('Selected projects','projects')}${cards(['b24','c10','f14'].map(k=>projects.find(x=>x.id[0]+x.id.slice(-2)===k)).filter(Boolean).concat(projects.filter(x=>!['b24','c10','f14'].includes(x.id[0]+x.id.slice(-2)))).slice(0,3))}`,'Machine learning & software')
 }else if(route==='about'){
 shell(`<section class="bio"><div><small>About me</small><h1>Md. Musfiqur Rahman</h1><p>${e(profile.about)}</p><div class="social">${socials}</div></div>${portrait}</section>
 <section class="facts"><h2>Education</h2><div><h3>American International University–Bangladesh</h3><p>BSc in Computer Science and Engineering · 2023–2027 (expected)<br>CGPA 3.93 / 4.00</p><p>Dhaka Residential Model College · HSC 2021 · GPA 5.00<br>Patuakhali Govt. Jubilee High School · SSC 2019 · GPA 5.00</p></div>
 <h2>Technical skills</h2><div>${profile.skills.split(',').map(s=>'<span class="chip">'+e(s.trim())+'</span>').join('')}</div>
 <h2>Teaching</h2><p>${e(profile.teaching)}</p>
 <h2>Honors & credentials</h2><ul>${profile.honors.split('\n').map(t=>'<li>'+e(t)+'</li>').join('')}</ul></section>`,'About')
 }else if(route==='publications'&&!sub){
 shell(`<section><small>Research archive</small><h1>Papers & manuscripts</h1><p class="deck">My research spans energy systems, Bangla language processing and computer vision. Each entry identifies its current stage, from an initial proposal to a conference presentation.</p><h2>Conference papers</h2>${list(papers.filter(x=>!x.label.includes('In progress')))}<h2>In progress</h2>${list(papers.filter(x=>x.label.includes('In progress')))}<h2>Research proposals</h2>${list(proposals)}</section>${dataCard}`,'Research')
 }else if(route==='projects'&&!sub){
 const types=['All','Machine learning','Software','Hardware & networks','Coursework']
 shell(`<section><small>Engineering & experiments</small><h1>Projects</h1><p class="deck">Explore projects with linked code repositories. Search by problem, method or technology.</p><input type="search" id="findWork" aria-label="Search projects" placeholder="Search projects, e.g. Python or MySQL"><div class="distribution" aria-label="Projects by area">${types.slice(1).map((type,i)=>{const n=projects.filter(x=>group(x)===i+1).length;return `<div><strong>${n}</strong> ${type}<meter min="0" max="${projects.length||1}" value="${n}" aria-label="${type}"></meter></div>`}).join('')}</div><div class="filters">${types.map((t,i)=>`<button aria-pressed="${!i}">${t}</button>`).join('')}</div><div id="results">${cards(projects)}</div></section>`,'Projects')
 const filters=document.querySelectorAll('.filters button')
 let category=0
 const field=document.querySelector('#findWork')
 function filter(){
  const q=field.value.trim().toLowerCase()
  const shown=projects.filter(x=>(!category||group(x)===category)&&[x.label,x.body,x.title].join(' ').toLowerCase().includes(q))
  document.querySelector('#results').innerHTML=shown.length?cards(shown):'<p>No matching projects. Try a different term or category.</p>'
 }
 field.oninput=filter
 filters.forEach((btn,i)=>btn.onclick=()=>{category=i;filters.forEach(b=>b.setAttribute('aria-pressed',b===btn));filter()})
 }else{
 const x=route==='data'?data:items.find(v=>v.kind===route&&v.id===sub)
 if(!x)return shell('<h2>Entry unavailable</h2>'+a('/','Return home'),'Unavailable')
 const article=x.body.split(/\n\s*\n/).map((s,i)=>s.startsWith('## ')?`<h2>${e(s.slice(3))}</h2>`:`<p class="${i?'':'lede'}">${e(s)}</p>`).join('')
 const pairs={f11:['b25','f13','b21'],b21:['f13','f11'],b25:['f11','f13'],f13:['f11','b21'],b22:['b31'],b31:['b22'],c25:['b23'],b23:['c25'],c26:['c27'],c27:['c26'],c14:['b26'],b26:['c14'],c16:['c10'],c10:['c16'],b28:['c20'],c20:['b28']}
 const key=r=>r.id[0]+r.id.slice(-2)
 const related=items.filter(r=>pairs[key(x)]?.includes(key(r)))
 const more=related.map(r=>a(r===data?'/data':'/'+r.kind+'/'+r.id,e(r.title)+' ↗')).join('')
 const resource=x.link?.startsWith('https://')?`<a class="btn" href="${e(x.link)}">${x===data?'Open dataset':x.link.startsWith('https://github.com/')?'View code':x.link.includes('iccit.org')?'Conference website':'Visit resource'} ↗</a>`:''
 const extras=references(x)+(key(x)==='c10'?a('/resume','Try the résumé builder →'):'')
 shell(`<section class="detail">${a(x===data?'/':'/'+x.kind,'← '+(x===data?'Home':x.kind==='projects'?'Projects':'Research'))}<div class="eyebrow"><small>${e(x.label)}</small></div><h1>${e(x.title)}</h1>
 ${x===data?'<div class="highlights"><div><b>2,428</b>Days recorded</div><div><b>45</b>Variables</div><div><b>CC BY</b>4.0 license</div></div>':''}
 <div class="reading"><div>${article}<div id="file"></div></div><div class="links">${motif(x.kind==='projects'?group(x):1,x.id)}${resource||extras?'<small>Resources</small>'+resource+extras:''}${more?'<small>Related work</small>'+more:''}</div></div></section>`,x.title)
 document.querySelector('meta[name=description]').content=x.body.slice(0,160)
 if(x.media)displayFile(x).catch(showError)
 }
}

function publicView(){
 if(!demo)return portfolio()
 const live=items.filter(x=>x.published)
 if(!route){
 layout(`<div class="hero"><div><small>${demo?'Urban ecology · Demo':'Dhaka, Bangladesh · AIUB'}</small>
 <h1>${demo?'Avery Reed':'Md. Musfiqur<br>Rahman'}</h1>
 <p>${demo?'I study the spaces where cities and nature meet.':'I study computer science at AIUB. My research explores how machine learning can explain patterns in electricity supply, language and health.'}</p>
 <div class="buttons">${a('/publications','Explore research ↓','btn')}${demo?a('/admin','Open demo CMS','btn secondary'):'<a href="/cv.pdf" download class="btn secondary">Download CV ↓</a>'}</div></div>
 <figure><canvas width="900" height="680" aria-label="Abstract line illustration of a rolling landscape"></canvas><figcaption>Fig. 01 <span>Signal study</span></figcaption></figure></div>`+
 kinds.map(k=>`<div class="row"><h2>${cap(k)}</h2>${a('/'+k,'All '+k+' →')}</div>`+rows(live.filter(x=>x.kind===k).slice(0,2))).join(''),'Research & software')
 const c=document.querySelector('canvas').getContext('2d')
 c.fillStyle='#ffb479';c.beginPath();c.arc(596,209,107,0,7);c.fill()
 for(let i=0;i<59;i++){
 c.beginPath()
 for(let x=0;x<=900;x+=3){
 const y=332+i*7+65*Math.cos(x/117+i/16)+34*Math.sin(x/79-i/14)-128*Math.exp(-((x-316-i*6)**2)/26200)
 c.lineTo(x,y)}
 c.strokeStyle=i%8?'#82d8bf':'#e5fbe0';c.lineWidth=1.7;c.stroke()
 c.lineTo(900,800);c.lineTo(0,800);c.fillStyle='#103c3e';c.fill()
 }
 }else if(route==='about')layout('<section><small>About</small><h1>'+name+'</h1><p>'+(demo?'This fictional portfolio is a private sandbox for trying the CMS.':'I’m a BSc student in Computer Science and Engineering at American International University–Bangladesh. My work spans explainable machine learning, Bangla NLP and computer vision. I also build software using Python, C# and SQL and tutor students in programming and mathematics.')+'</p>'+(demo?'':'<a href="/cv.pdf" download>Download CV ↓</a>')+'</section>','About')
 else if(kinds.includes(route)&&!sub)layout('<section><small>Portfolio</small><h1>'+cap(route)+'</h1>'+rows(live.filter(x=>x.kind===route))+'</section>',cap(route))
 else{
 const x=live.find(v=>v.kind===route&&v.id===sub)
 if(!x)return layout('<h2>Entry unavailable</h2>'+a('/','Home'),'Unavailable')
 layout(`<section class="detail">${a('/'+route,'← '+cap(route))}<h1>${e(x.title)}</h1><small>${e(x.label)}</small><p>${e(x.body)}</p>${x.link?.startsWith('https://')?'<a href="'+e(x.link)+'">Visit resource ↗</a>':''}<div class="resources">${references(x)}</div><div id="file"></div></section>`,x.title)
 document.querySelector('meta[name=description]').content=x.body.slice(0,160)
 if(x.media)displayFile(x).catch(showError)
 }
}
async function displayFile(x){
 const url=demo?x.data:URL.createObjectURL(await api('/storage/v1/object/authenticated/folio-files/'+x.media))
 const el=document.createElement(x.media.endsWith('.pdf')?'a':'img')
 if(el.tagName==='A'){el.href=url;el.download=x.media;el.textContent='Download PDF ↓'}
 else{el.src=url;el.alt=x.title}
 document.querySelector('#file').append(el)
}
function dashboard(){
 if(!demo&&sub==='profile')return profileEditor()
 if(!sub)return layout(`<section><small>Editor workspace</small><h1>Dashboard</h1>${demo?'':'<a class="btn secondary" href="/admin/profile">Edit profile</a> <a class="btn secondary" href="/resume?profile=1">CV profile</a> <a class="btn" href="/resume">Build résumé</a>'}
 <div class="stats">${[...kinds,'drafts'].map(k=>'<div><b>'+items.filter(x=>k==='drafts'?!x.published:x.kind===k).length+'</b>'+cap(k)+'</div>').join('')}</div>
 <div class="buttons">${kinds.map(k=>a('/admin/'+k+'/new','New '+k.slice(0,-1),'btn')).join('')}</div><h2>Content</h2>${rows(items,true)}</section>`,'Dashboard',true)
 if(!kinds.includes(sub))return go('/admin')
 const list=items.filter(x=>x.kind===sub)
 if(!id)return layout(`<section><div class="row"><h1>${cap(sub)}</h1>${a('/admin/'+sub+'/new','New '+sub.slice(0,-1),'btn')}</div>${rows(list,true)}</section>`,cap(sub),true)
 const x=id==='new'?{kind:sub}:list.find(v=>v.id===id)
 if(!x)return go('/admin/'+sub)
 const heading=(x.id?'Edit ':'New ')+sub.slice(0,-1)
 layout(`<form class="panel"><small>Content editor</small><h2>${heading}</h2>
 <label>Title<input required maxlength="240" name="title" value="${e(x.title)}"></label>
 <label>Venue or technology and year<input required name="label" value="${e(x.label)}"></label>
 <label>Description <span class="hint">Use the first line for the preview. Separate paragraphs with blank lines. Start a heading with ## and a space.</span><textarea required rows="12" name="body">${e(x.body)}</textarea></label>
 <label>Resource URL <span class="hint">Public projects need a GitHub repository URL. Papers and the dataset can use other resources.</span><input type="url" name="link" pattern="https://.*" placeholder="https://" value="${e(x.link)}"></label>
 <label>PDF or image (up to ${demo?2:5} MB)<input name="upload" type="file" accept="application/pdf,image/png,image/jpeg,image/webp"></label>
 ${x.media?'<label><input type="checkbox" name="remove"> Remove attachment</label>':''}
 <label><input type="checkbox" name="published" ${x.published?'checked':''}> Published</label>
 <div class="buttons"><button>Save changes</button>${a('/admin/'+sub,'Cancel')}${x.id?'<button type="button" id="delete" class="secondary">Delete</button>':''}</div><output></output></form>`,heading,true)
 const form=document.querySelector('form')
 async function save(remove){
 const btn=form.querySelector('button')
 btn.disabled=true
 try{
 const f=new FormData(form),file=f.get('upload')
 const entry={kind:sub,title:f.get('title').trim(),body:f.get('body').trim(),label:f.get('label').trim(),link:f.get('link'),published:f.has('published'),media:f.has('remove')?'':x.media||''}
 if(!remove&&(!entry.title||!entry.body||!entry.label))throw Error('Complete the required fields.')
 if(!remove&&file.size){
 const ext={'application/pdf':'pdf','image/jpeg':'jpg','image/png':'png','image/webp':'webp'}[file.type]
 if(!ext||file.size>(demo?2:5)*1048576)throw Error('Check the file format and size.')
 entry.media=crypto.randomUUID()+'.'+ext
 if(demo)entry.data=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=reject;reader.readAsDataURL(file)})
 else await api('/storage/v1/object/folio-files/'+entry.media,'POST',file)
 }
 if(demo){
 const next=items.filter(v=>v.id!==x.id)
 if(!remove)next.unshift({...x,...entry,id:x.id||crypto.randomUUID()})
 sessionStorage.samples=JSON.stringify(next)
 }else{
 await api(table+(x.id?'?id=eq.'+x.id:''),remove?'DELETE':x.id?'PATCH':'POST',remove?undefined:entry)
 if(x.media&&(remove||entry.media!==x.media))await api('/storage/v1/object/folio-files','DELETE',{prefixes:[x.media]}).catch(()=>{})
 }
 go('/admin/'+sub)
 }catch(err){showError(err);btn.disabled=false}
 }
 form.onsubmit=ev=>{ev.preventDefault();save(false)}
 if(x.id)document.querySelector('#delete').onclick=()=>{if(confirm('Permanently delete this entry?'))save(true)}
}
async function start(){
 if(admin){
 if(!demo&&sub==='reset-password')return resetPassword();
 if(!demo&&sub==='forgot-password'){if(location.search||location.hash)history.replaceState(null,'','/admin/forgot-password');return forgotPassword();}
 if(!demo&&sub==='register'&&!token)return registration()
 if(!demo&&!token&&(location.search||location.hash)){
  const failed=new URLSearchParams(location.search).has('error')||location.hash.includes('error=')
  history.replaceState(null,'','/admin')
  return login(failed?'Confirmation link expired or invalid. Check your latest email.':'Sign in with your confirmed email and password.')
 }
 if(demo?!sessionStorage.trial:!token)return login()
 if(!demo){
 try{if(!await api('/rest/v1/rpc/folio_admin','POST',{}))throw Error()}
 catch{delete sessionStorage.folioToken;token='';return sub==='register'?registration():login('Please sign in again.')}
 }
 }
 if(!demo&&route==='resume')profile=(await api('/rest/v1/folio_profile?id=eq.1'))[0]
 let publicSections,publicRenderer;
 const publicRedesign=!demo&&!admin&&route!=='resume';
 if(publicRedesign){
  page.classList.add('portfolio-redesign');
  const cssPromise=new Promise(resolve=>{
   let css=document.querySelector('link[href="/portfolio-redesign.css"]');
   if(css?.sheet){resolve();return;}
   if(!css){css=document.createElement('link');css.rel='stylesheet';css.href='/portfolio-redesign.css';document.head.append(css)}
   css.addEventListener('load',resolve,{once:true});css.addEventListener('error',resolve,{once:true});
   setTimeout(resolve,3000);
  });
  [items,publicSections,publicRenderer]=await Promise.all([
   api(table+'?order=created_at.desc&published=eq.true'),
   api('/rest/v1/folio_sections?published=eq.true&verified=eq.true&order=sort_order.asc'),
   import('./portfolio-redesign.js'),
   cssPromise
  ]);
 }else items=demo?JSON.parse(sessionStorage.samples||JSON.stringify(samples)):await api(table+'?order=created_at.desc'+(admin?'':'&published=eq.true'))
 if(!demo&&!admin)items=publicModel(items).items
 if(!demo&&route==='resume'){
  const {mount}=await import('/builder/ui.js')
  return mount(items.filter(x=>x.published),profile,shell)
 }
 if(admin&&sub==='register')return go('/admin')
 if(admin&&demo)dashboard();
 else if(admin){
  const [sections,messages,audit]=await Promise.all([
   api('/rest/v1/folio_sections?order=sort_order.asc'),
   api('/rest/v1/folio_contact_messages?order=created_at.desc&limit=200'),
   api('/rest/v1/folio_audit_log?select=id,table_name,record_id,action,created_at&order=created_at.desc&limit=100')
  ]);
  const {mountAdmin}=await import('./portfolio-admin.js');
  const css=document.createElement('link');css.rel='stylesheet';css.href='/portfolio-admin.css';document.head.append(css);
  page.removeAttribute('aria-live');
  return mountAdmin(page,{api,items,sections,messages,audit,logout:async()=>{
   await api('/auth/v1/logout','POST').catch(()=>{});delete sessionStorage.folioToken;token='';go('/admin');
  }},sub,id);
 }
 else if(demo)publicView();
 else {
  const {mountPortfolio}=publicRenderer;
  const model=publicModel(items, publicSections);
  page.removeAttribute('aria-live');
  return mountPortfolio(page, {
   items:model.items, sections:model.sections, profile:null,
   submitContact: data => api('/rest/v1/rpc/submit_portfolio_message','POST',data),
   getMediaUrl: async media => URL.createObjectURL(await api('/storage/v1/object/authenticated/folio-files/'+encodeURIComponent(media)))
  }, route, sub);
 }
}
window.addEventListener('pageshow',ev=>{if(ev.persisted)location.reload()})
start().catch(err=>layout('<h2>Unable to load content</h2><p>'+e(err.message)+'</p><a href="/demo/admin">Open the independent demo</a>','Connection error'))
