import {publicModel,safeHttps} from './portfolio-model.js'

const esc=value=>String(value??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]))
const text=v=>typeof v==='string'?v.trim():''
const list=v=>Array.isArray(v)?v.map(text).filter(Boolean):[]
const recordData=r=>r?.data&&typeof r.data==='object'&&!Array.isArray(r.data)?r.data:{}
const meta=r=>r?.portfolio_meta&&typeof r.portfolio_meta==='object'&&!Array.isArray(r.portfolio_meta)?r.portfolio_meta:{}
const f=(v)=>esc(text(v))
const localFile=v=>['/portrait.webp','/cv.pdf'].includes(v)?v:''
const linkURL=v=>safeHttps(text(v))||localFile(text(v))
const inner=(route,id='')=>'/'+route+(id?'/'+encodeURIComponent(String(id)):'')
const summary=(v,max=260)=>{const s=text(v).split(/\n\s*\n/)[0]; return s.length>max?s.slice(0,max).trim()+'…':s}
const number=v=>typeof v==='number'&&Number.isSafeInteger(v)&&v>=0?v.toLocaleString('en-US'):''
const chips=(values,cl='')=>values.length?`<ul class="pr-chips ${cl}">${values.map(t=>`<li>${f(t)}</li>`).join('')}</ul>`:''
const empty=(label='No approved content has been published here yet.')=>`<p class="pr-empty">${esc(label)}</p>`
const ext=(url,label,cls='')=>{const href=safeHttps(url);return href?`<a class="${cls}" href="${esc(href)}" target="_blank" rel="noopener noreferrer">${esc(label)} <span aria-hidden="true">↗</span></a>`:''}
const buttonLink=(href,label,cls='')=>`<a class="pr-button ${cls}" href="${esc(href)}">${esc(label)}</a>`
const heading=(index,label,title,description='')=>`<div class="pr-heading"><span class="pr-kicker">${esc(index+' — '+label)}</span><h2>${esc(title)}</h2>${description?`<p>${esc(description)}</p>`:''}</div>`
const block=(id,html,alternate=false)=>`<section id="${id}" class="pr-section${alternate?' pr-alt':''}" aria-labelledby="${id}-title"><div class="pr-wrap">${html.replace('<h2>','<h2 id="'+id+'-title">')}</div></section>`
const paragraphs=v=>text(v).split(/\n\s*\n/).filter(Boolean).map(line=>line.startsWith('## ')?`<h2>${f(line.slice(3))}</h2>`:`<p>${f(line)}</p>`).join('')
const mediaPath=value=>typeof value==='string'&&/^[A-Za-z0-9_.-]+(?:\/[A-Za-z0-9_.-]+)*\.(?:png|jpe?g|webp|pdf)$/i.test(value)&&!value.split('/').some(x=>x==='.'||x==='..')?value:''
const imagePath=value=>/\.(?:png|jpe?g|webp)$/i.test(mediaPath(value))?mediaPath(value):''
const citation=row=>text(meta(row).citation)
const citationControls=row=>citation(row)?`<div class="pr-citation" data-pr-citation-record="${esc(row.id)}"><details><summary>Verified citation</summary><pre>${f(citation(row))}</pre></details><div class="pr-card-actions"><button type="button" data-pr-copy>Copy citation</button><button type="button" data-pr-export>Export citation</button></div><small role="status"></small></div>`:''
const itemPath=r=>meta(r).category==='Dataset'?'/data'+(r.id?'/'+encodeURIComponent(String(r.id)):''):inner(r.kind==='publications'?'publications':'projects',r.id)
const sortFeatured=arr=>[...arr].sort((a,b)=>Number(meta(b).featured===true)-Number(meta(a).featured===true))
const navItems=[['home','Home'],['about','About'],['skills','Skills'],['projects','Projects'],['research','Research'],['experience','Experience'],['education','Education'],['contact','Contact']]
export function portfolioViewModel(items=[],sections=[]){
 const model=publicModel(Array.isArray(items)?items:[],Array.isArray(sections)?sections:[])
 const byKind=kind=>model.sections.filter(row=>row.kind===kind)
 const profile=byKind('profile')[0]
 return {...model,profile:profile?recordData(profile):{},hasProfile:!!profile,byKind, social:byKind('social'),resume:byKind('resume')[0],settings:recordData(byKind('settings')[0])}
}
function initials(name){const parts=text(name).split(/\s+/).filter(Boolean);return parts.length?Array.from(parts[0])[0]+(parts.length>1?Array.from(parts.at(-1))[0]:''):'P'}
function nameMarkup(name){const parts=text(name).split(/\s+/).filter(Boolean);if(parts.length<2)return f(name||'Portfolio');return f(parts.slice(0,-1).join(' '))+'<br><em>'+f(parts.at(-1))+'</em>'}
function socialLinks(model){return model.social.map(row=>ext(recordData(row).url,text(row.title)||'Public profile')).filter(Boolean).join('')}
function cvLink(model){
 const media=recordData(model.resume).media;
 if(typeof media==='string' && /^[0-9a-f-]{36}\.pdf$/i.test(media)) return '<button class="pr-button pr-secondary" type="button" data-pr-resume>Download CV <span aria-hidden="true">↓</span></button><span role="status" data-pr-resume-status></span>';
 const url=linkURL(recordData(model.resume).url||model.profile.cv_url)
 return url?`<a class="pr-button pr-secondary" href="${esc(url)}" ${url==='/cv.pdf'?'download':'rel="noopener noreferrer"'}>Download CV <span aria-hidden="true">↓</span></a>`:''
}
function header(model,route){
 const name=text(model.profile.name)||'Portfolio'
 const active=route==='publications'?'research':route==='data'?'research':route||'home'
 return `<a class="pr-skip" href="#pr-main">Skip to content</a><header class="pr-header"><div class="pr-wrap pr-header-inner">
 <a href="/" class="pr-brand" aria-label="${esc(initials(name)+'. — '+name+' homepage')}">${f(initials(name))}<span>.</span></a>
 <button class="pr-menu" type="button" aria-expanded="false" aria-controls="pr-nav">Menu <span aria-hidden="true">☰</span></button>
 <nav id="pr-nav" aria-label="Portfolio sections">${navItems.map(([id,label])=>`<a href="/${id==='home'?'':'#'+id}" ${active===id?'aria-current="location"':''}>${label}</a>`).join('')}</nav></div></header>`
}
function footer(model){
 return `<footer class="pr-footer"><div class="pr-wrap"><span>© ${new Date().getFullYear()} ${f(model.profile.name||'Portfolio')}</span><div class="pr-footer-links">${socialLinks(model)}<a href="/resume">Résumé builder</a><a href="/demo/admin">CMS demo</a><a href="/admin">Admin</a></div></div></footer>`
}
function hero(model){
 const profile=model.profile,name=profile.name||'Portfolio',img=model.hasProfile?(linkURL(profile.photo_url)||'/portrait.webp'):''
 const badge=text(profile.cgpa)
 const {accepted,published,datasets}=model.stats
 return `<section class="pr-hero" id="home" aria-labelledby="pr-title"><div class="pr-wrap pr-hero-grid">
 <div class="pr-hero-copy"><span class="pr-kicker">${f(profile.headline||'Selected research · projects · experience')}</span><h1 id="pr-title">${nameMarkup(name)}</h1><p class="pr-intro">${f(profile.intro||'Explore the approved research, projects and profile information in this portfolio.')}</p>
 <div class="pr-actions">${buttonLink('/#projects','Explore projects →','pr-primary')}${buttonLink('/#contact','Contact me','pr-secondary')}${cvLink(model)}</div>
 ${profile.location?`<p class="pr-location"><span aria-hidden="true">⌖</span> ${f(profile.location)}</p>`:''}<div class="pr-social">${socialLinks(model)}</div></div>
 <div class="pr-hero-visual">${img?`<div class="pr-portrait-border"><img class="pr-portrait" src="${esc(img)}" width="320" height="400" alt="${esc('Portrait of '+name)}" referrerpolicy="no-referrer"></div>`:'<div class="pr-placeholder" aria-label="Portfolio illustration"><div class="pr-orbit" aria-hidden="true"><i></i><i></i><i></i><span>✳</span></div></div>'}${badge?`<div class="pr-badge"><span>Academic record</span><strong>CGPA ${f(badge)}</strong></div>`:''}</div></div>
 <div class="pr-wrap pr-metrics" aria-label="Verified public portfolio totals"><div><b>${accepted}</b><span>Accepted papers</span></div><div><b>${published}</b><span>Published papers</span></div><div><b>${datasets}</b><span>Published datasets</span></div><div><b>${model.projects.length}</b><span>Public projects</span></div></div></section>`
}
function about(model){
 const profile=model.profile,bio=paragraphs(profile.bio||profile.intro),interests=list(profile.interests)
 return block('about',heading('01','About','A bit about me')+`<div class="pr-about-grid"><div class="pr-prose">${bio||empty('No approved biography is available yet.')}</div><div><h3>Areas of interest</h3>${chips(interests,'pr-interest')||empty('No approved interests listed yet.')}</div></div>`,true)
}
function skills(model){
 const rows=model.byKind('skill')
 return block('skills',heading('02','Skills','Technical skills')+`<div class="pr-grid pr-skill-grid">${rows.map(row=>`<article class="pr-card"><h3>${f(row.title)}</h3>${chips(list(recordData(row).items),'pr-code')||empty('No listed skills in this group.')}</article>`).join('')||empty('No approved skills have been published yet.')}</div>`)
}
function projectCard(row){
 const m=meta(row)
 return `<article class="pr-card pr-project">${imagePath(row.media)?`<div class="pr-card-preview" data-pr-card-media="${esc(imagePath(row.media))}" aria-live="polite"><small>Approved image preview</small></div>`:''}<div class="pr-card-meta">${m.category?`<span class="pr-pill">${f(m.category)}</span>`:''}${m.status?`<small>${f(m.status)}</small>`:''}</div><h3><a href="${itemPath(row)}">${f(row.title||'Project')}</a></h3><p>${f(summary(row.body))}</p>${chips(list(m.technologies),'pr-code')}<div class="pr-card-actions"><a href="${itemPath(row)}">View project →</a>${ext(row.link,'Repository')}${ext(m.live_url,'Live demo')}</div></article>`
}
function projectCollection(model){
 const projects=sortFeatured(model.projects),categories=[...new Set(projects.map(row=>text(meta(row).category)).filter(Boolean))].sort((a,b)=>a.localeCompare(b))
 return `<div class="pr-project-collection"><div class="pr-project-controls"><div class="pr-filters" aria-label="Filter projects"><button type="button" data-pr-filter="" aria-pressed="true">All projects</button>${categories.map(category=>`<button type="button" data-pr-filter="${esc(category)}" aria-pressed="false">${esc(category)}</button>`).join('')}</div><label class="pr-project-search">Search projects<input type="search" data-pr-search placeholder="Title, technology or keyword" autocomplete="off"></label></div><p data-pr-result-count role="status" class="pr-result-count">${projects.length} ${projects.length===1?'project':'projects'}</p><div class="pr-grid" data-pr-results>${projects.map(projectCard).join('')||empty('No approved public projects are available yet.')}</div></div>`
}
function projects(model,archive=false){
 return block('projects',heading('03','Projects',archive?'Project archive':'Selected work','Research implementations, software applications and coursework repositories.')+`${projectCollection(model)}${!archive?`<div class="pr-section-links"><a href="/projects">Open project archive →</a></div>`:''}`,true)
}
function paperSourceLabel(row){
 const source=safeHttps(row.link);
 if(!source)return 'Source';
 const path=new URL(source).pathname;
 if(meta(row).status==='Accepted' && /^\/(?:\d{4}\/?)?$/.test(path))return 'Conference website';
 return 'Research record / source';
}
function paperCard(row){
 const m=meta(row)
 return `<article class="pr-card pr-paper"><div class="pr-card-meta"><span class="pr-pill">${f(m.status)}</span>${m.venue?`<small>${f(m.venue)}</small>`:''}</div><h3><a href="${itemPath(row)}">${f(row.title||'Research paper')}</a></h3>${m.authorship?`<p class="pr-author">${f(m.authorship)}</p>`:''}<p>${f(summary(row.body))}</p>${m.doi?`<span class="pr-doi">DOI: ${f(m.doi)}</span>`:''}<div class="pr-card-actions"><a href="${itemPath(row)}">Research details →</a>${ext(row.link,paperSourceLabel(row))}</div>${citationControls(row)}</article>`
}
function datasetCard(row){
 const m=meta(row),values=[[number(m.record_count),'Records'],[number(m.variable_count),'Variables'],[text(m.license),'License']].filter(([v])=>v!=='')
 return `<article class="pr-card pr-dataset"><div><span class="pr-pill">${f(m.status)}</span><h3><a href="${itemPath(row)}">${f(row.title||'Research dataset')}</a></h3><p>${f(summary(row.body,360))}</p>${m.doi?`<p class="pr-doi">DOI: ${f(m.doi)}</p>`:''}<div class="pr-card-actions"><a href="${itemPath(row)}">Dataset details →</a>${ext(row.link,'View dataset')}</div>${citationControls(row)}</div>${values.length?`<dl class="pr-data-metrics">${values.map(([value,label])=>`<div><dt>${f(label)}</dt><dd>${esc(value)}</dd></div>`).join('')}</dl>`:''}</article>`
}
function research(model,archive=false){
 return block('research',heading('04','Research','Research & publications','Academic status is shown as confirmed. Accepted papers are not counted as published papers.')+`<div class="pr-grid pr-grid-two">${model.papers.map(paperCard).join('')||empty('No approved accepted or published papers are available yet.')}</div><h3 class="pr-subtitle">Published datasets</h3><div class="pr-datasets">${model.datasets.map(datasetCard).join('')||empty('No approved published dataset is available yet.')}</div>${archive?'':`<div class="pr-section-links"><a href="/publications">Open research archive →</a><a href="/data">Browse datasets →</a></div>`}`)
}
function experience(model){
 const rows=model.byKind('experience')
 return block('experience',heading('05','Experience','Experience & mentoring')+`<div class="pr-grid pr-grid-two">${rows.map(row=>{const d=recordData(row);return `<article class="pr-card pr-experience"><p class="pr-author">${f(d.organization)}</p><h3>${f(d.role||row.title)}</h3>${d.period?`<small>${f(d.period)}</small>`:''}<div class="pr-prose">${Array.isArray(d.description)?`<ul>${list(d.description).map(line=>`<li>${f(line)}</li>`).join('')}</ul>`:paragraphs(d.description)}</div></article>`}).join('')||empty('No approved experience entries are available yet.')}</div>`,true)
}
function education(model){
 const rows=model.byKind('education'),awards=[...model.byKind('award'),...model.byKind('certification')]
 return block('education',heading('06','Education','Education & achievements')+`<div class="pr-timeline">${rows.map(row=>{const d=recordData(row);return `<article class="pr-card pr-education"><span class="pr-timeline-icon" aria-hidden="true">◇</span><div><h3>${f(d.institution||row.title)}</h3><p>${[d.degree,d.result].filter(v=>text(v)).map(f).join(' · ')}</p><small>${f(d.period)}</small></div></article>`}).join('')||empty('No approved education entries are available yet.')}</div><h3 class="pr-subtitle">Awards & certifications</h3><div class="pr-grid pr-grid-two">${awards.map(row=>{const d=recordData(row);return `<article class="pr-card pr-award"><h3><span aria-hidden="true">✧</span> ${f(row.title)}</h3>${d.year?`<small>${esc(d.year)}</small>`:''}<p>${f(d.description)}</p></article>`}).join('')||empty('No approved awards or certifications are available yet.')}</div>`)
}
function contact(model,enabled){
 const links=socialLinks(model)
 return block('contact',heading('07','Contact',"Let's connect")+`<div class="pr-contact-grid"><div><p>${f(model.profile.location||'Connect through the approved public profiles or use the contact form.')}</p><div class="pr-contact-links">${links||empty('No public profile links have been supplied.')}</div></div>${enabled?`<form class="pr-card pr-contact-form" data-pr-contact method="post"><p class="pr-contact-note">Send a message to the portfolio contact inbox. This does not send an email.</p><label for="pr-contact-name">Name</label><input id="pr-contact-name" name="p_name" required minlength="2" maxlength="100" autocomplete="name"><label for="pr-contact-email">Email</label><input id="pr-contact-email" name="p_email" type="email" required maxlength="254" autocomplete="email"><label for="pr-contact-subject">Subject</label><input id="pr-contact-subject" name="p_subject" required maxlength="150"><label for="pr-contact-message">Message</label><textarea id="pr-contact-message" name="p_message" required minlength="10" maxlength="2000" rows="5"></textarea><div class="pr-honeypot" aria-hidden="true"><label>Leave empty<input name="p_website" tabindex="-1" autocomplete="off"></label></div><button class="pr-button pr-primary" type="submit">Send message →</button><p role="status" data-pr-contact-status></p></form>`:empty('The contact form is not available. Use an approved public profile link.')}</div>`,true)
}
function entryDetail(model,row){
 const m=meta(row),isDataset=m.category==='Dataset',isPaper=row.kind==='publications'
 const back=isDataset||isPaper?'/publications':'/projects',dataMetrics=isDataset?[[number(m.record_count),'Records'],[number(m.variable_count),'Variables'],[text(m.license),'License']].filter(([v])=>v!==''):[]
 return `<section class="pr-section pr-detail"><div class="pr-wrap"><a class="pr-back" href="${back}">← Back to ${isDataset||isPaper?'research':'projects'}</a><span class="pr-kicker">${f(m.category||row.label||'Portfolio entry')}</span><h1>${f(row.title)}</h1><div class="pr-card-meta">${m.status?`<span class="pr-pill">${f(m.status)}</span>`:''}${m.authorship?`<span class="pr-author">${f(m.authorship)}</span>`:''}${m.venue?`<small>${f(m.venue)}</small>`:''}</div><div class="pr-detail-grid"><article class="pr-prose">${paragraphs(row.body)||empty('No description supplied.')}${mediaPath(row.media)?`<div data-pr-media aria-live="polite"><small>Loading approved attachment…</small></div>`:''}</article><aside class="pr-card pr-resource"><h2>Resources</h2>${ext(row.link,isDataset?'Open dataset':isPaper?paperSourceLabel(row):'View repository')}${ext(m.live_url,'Live demo')}${m.doi?`<small>DOI: ${f(m.doi)}</small>`:''}${chips(list(m.technologies),'pr-code')}${citationControls(row)}${dataMetrics.length?`<dl class="pr-data-metrics">${dataMetrics.map(([v,l])=>`<div><dt>${f(l)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>`:''}</aside></div></div></section>`
}
function findById(list,id){let value;try{value=decodeURIComponent(id)}catch{return undefined}return list.find(row=>String(row.id)===value)}
function routeContent(model,route,sub,contactEnabled){
 if(!route||route==='home')return {main:hero(model)+about(model)+skills(model)+projects(model)+research(model)+experience(model)+education(model)+contact(model,contactEnabled),title:model.profile.name||'Portfolio'}
 if(route==='about'&&!sub)return {main:about(model)+skills(model)+experience(model)+education(model)+contact(model,contactEnabled),title:'About'}
 if(route==='projects'&&!sub)return {main:projects(model,true),title:'Projects'}
 if(route==='publications'&&!sub)return {main:research(model,true),title:'Research'}
 if(route==='data'&&!sub&&model.datasets.length!==1)return {main:block('research',heading('04','Research','Published datasets')+`<div class="pr-datasets">${model.datasets.map(datasetCard).join('')||empty('No approved dataset is available yet.')}</div>`),title:'Datasets'}
 const row=route==='projects'?findById(model.projects,sub):route==='publications'?findById(model.papers,sub):route==='data'?(sub?findById(model.datasets,sub):model.datasets[0]):null
 if(row)return {main:entryDetail(model,row),title:row.title,row}
 return {main:block('unavailable',heading('00','Portfolio','Entry unavailable')+empty('This entry is not publicly available.')+buttonLink('/','Return home','pr-primary')),title:'Unavailable'}
}
export function portfolioMarkup(options={},route='',sub=''){
 const model=portfolioViewModel(options.items,options.sections)
 const view=routeContent(model,route,sub,typeof options.submitContact==='function')
 return {model, view, html:header(model,route)+`<main id="pr-main" class="pr-main" tabindex="-1">${view.main}</main>`+footer(model)}
}
function bindFilters(root,model,hydrateCards){
 const collection=root.querySelector('.pr-project-collection')
 if(!collection)return
 const projects=sortFeatured(model.projects),buttons=[...collection.querySelectorAll('[data-pr-filter]')],field=collection.querySelector('[data-pr-search]'),results=collection.querySelector('[data-pr-results]'),count=collection.querySelector('[data-pr-result-count]')
 let category=''
 function update(){
  const query=field.value.toLocaleLowerCase().trim()
  const filtered=projects.filter(row=>(!category||meta(row).category===category)&&[row.title,row.body,row.label,meta(row).category,...list(meta(row).technologies)].some(v=>String(v??'').toLocaleLowerCase().includes(query)))
  results.innerHTML=filtered.map(projectCard).join('')||empty('No matching projects. Try another search or category.')
  count.textContent=filtered.length+' '+(filtered.length===1?'project':'projects');hydrateCards()
 }
 buttons.forEach(button=>button.onclick=()=>{category=button.dataset.prFilter;buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));update()})
 field.oninput=update
}
function bindContact(root,submit){
 const form=root.querySelector('[data-pr-contact]')
 if(!form||typeof submit!=='function')return
 const status=form.querySelector('[data-pr-contact-status]'),button=form.querySelector('button')
 form.onsubmit=async event=>{
  event.preventDefault();button.disabled=true;status.textContent='Submitting…'
  try{
   const payload=Object.fromEntries(['p_name','p_email','p_subject','p_message','p_website'].map(key=>[key,text(form.elements.namedItem(key)?.value)]))
   await submit(payload);form.reset();status.textContent='Message received in the portfolio inbox.'
  }catch{status.textContent='Unable to submit your message. Please try again later.'}finally{button.disabled=false}
 }
}
function mediaLoader(root,getMediaUrl){
 const urls=new Map(),objectURLs=new Set()
 async function resolve(path){
  if(!mediaPath(path)||typeof getMediaUrl!=='function')return ''
  if(!urls.has(path))urls.set(path,(async()=>{
   try{
    const source=await getMediaUrl(path)
    if(typeof Blob!=='undefined'&&source instanceof Blob){
     if(imagePath(path)&&source.type&&!/^image\/(png|jpeg|webp)$/i.test(source.type))return ''
     if(path.toLowerCase().endsWith('.pdf')&&source.type&&source.type!=='application/pdf')return ''
     const href=URL.createObjectURL(source);objectURLs.add(href);return href
    }
    if(typeof source!=='string')return ''
    if(source.startsWith('blob:')){objectURLs.add(source);return source}
    return safeHttps(source)
   }catch{return ''}
  })())
  return urls.get(path)
 }
 root.ownerDocument?.defaultView?.addEventListener('pagehide',()=>objectURLs.forEach(url=>URL.revokeObjectURL(url)),{once:true})
 async function hydrate(slot,path,title){
  const href=await resolve(path)
  if(!slot.isConnected)return
  if(!href){slot.textContent='Attachment unavailable.';return}
  const ext=path.split('.').pop().toLowerCase(),isImage=imagePath(path),node=root.ownerDocument.createElement(isImage?'img':'a')
  if(isImage){node.src=href;node.alt=text(title)||'Approved project image';node.referrerPolicy='no-referrer';node.loading='lazy';node.onerror=()=>{slot.textContent='Image unavailable.'}}
  else{node.href=href;node.download='attachment.'+(ext==='pdf'?'pdf':'dat');node.rel='noopener noreferrer';node.textContent='Download attachment ↓'}
  slot.replaceChildren(node)
 }
 const bound=new WeakSet()
 function hydrateCards(){
  for(const slot of root.querySelectorAll('[data-pr-card-media]')){
   if(bound.has(slot))continue;bound.add(slot)
   const title=slot.closest('.pr-project')?.querySelector('h3')?.textContent
   if(typeof getMediaUrl!=='function'){slot.remove();continue}
   const win=root.ownerDocument.defaultView
   if(win?.IntersectionObserver){
    const observer=new win.IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){observer.disconnect();void hydrate(slot,slot.dataset.prCardMedia,title)}},{rootMargin:'120px'})
    observer.observe(slot)
   }else void hydrate(slot,slot.dataset.prCardMedia,title)
  }
 }
 return {hydrate,hydrateCards}
}
function bindCitations(root,model){
 for(const section of root.querySelectorAll('[data-pr-citation-record]')){
  const row=model.items.find(x=>String(x.id)===section.dataset.prCitationRecord),value=citation(row)
  if(!value)continue
  const status=section.querySelector('[role="status"]')
  section.querySelector('[data-pr-copy]').onclick=async()=>{
   try{const clipboard=root.ownerDocument.defaultView?.navigator?.clipboard;if(!clipboard)throw Error();await clipboard.writeText(value);status.textContent='Citation copied.'}
   catch{status.textContent='Copy unavailable; open the citation and select the text.'}
  }
  section.querySelector('[data-pr-export]').onclick=()=>{
   const blob=new Blob([value],{type:'text/plain;charset=utf-8'}),href=URL.createObjectURL(blob),a=root.ownerDocument.createElement('a')
   a.href=href;a.download='citation.'+(/^@\w+\s*\{/i.test(value)?'bib':'txt');a.click();setTimeout(()=>URL.revokeObjectURL(href),1000)
  }
 }
}
const scrollBindings=new WeakMap()
function bindActiveNav(root,route){
 scrollBindings.get(root)?.()
 if(route&&route!=='home')return
 const win=root.ownerDocument?.defaultView
 if(!win)return
 const anchors=[...root.querySelectorAll('#pr-nav a')],sections=navItems.map(([id])=>root.querySelector('#'+id)).filter(Boolean)
 if(!sections.length)return
 let scheduled=false
 function update(){
  scheduled=false
  const current=sections.filter(section=>section.getBoundingClientRect().top<=120).at(-1)||sections[0]
  anchors.forEach(a=>{const active=a.getAttribute('href')===(current.id==='home'?'/':'/#'+current.id);if(active)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')})
 }
 function requestUpdate(){if(!scheduled){scheduled=true;win.requestAnimationFrame(update)}}
 win.addEventListener('scroll',requestUpdate,{passive:true});win.addEventListener('resize',requestUpdate,{passive:true})
 scrollBindings.set(root,()=>{win.removeEventListener('scroll',requestUpdate);win.removeEventListener('resize',requestUpdate)})
 update()
}
export function mountPortfolio(root,options={},route='',sub=''){
 const {model,view,html}=portfolioMarkup(options,route,sub)
 root.classList.add('portfolio-redesign')
 root.innerHTML=html
 const doc=root.ownerDocument
 if(doc){const identity=text(model.profile.name||'Portfolio');doc.title=!route||route==='home'?identity+' | '+text(model.profile.headline||'Research and software engineering'):text(view.title)+' · '+identity;const description=doc.querySelector('meta[name="description"]');if(description)description.content=summary(view.row?.body||model.settings.description||model.profile.intro||'Approved portfolio of research and projects.',160)}
 const menu=root.querySelector('.pr-menu'),nav=root.querySelector('#pr-nav')
 if(menu&&nav){const close=()=>menu.setAttribute('aria-expanded','false');menu.onclick=()=>menu.setAttribute('aria-expanded',String(menu.getAttribute('aria-expanded')!=='true'));nav.addEventListener('click',event=>{if(event.target.closest('a'))close()});root.addEventListener('keydown',event=>{if(event.key==='Escape'&&menu.getAttribute('aria-expanded')==='true'){close();menu.focus()}})}
 const media=mediaLoader(root,options.getMediaUrl)
 const resumeButton=root.querySelector('[data-pr-resume]');
 if(resumeButton)resumeButton.onclick=async()=>{
  const status=root.querySelector('[data-pr-resume-status]');resumeButton.disabled=true;
  try{
   const file=await options.getMediaUrl(recordData(model.resume).media);
   const href=typeof file==='string'&&file.startsWith('blob:')?file:file instanceof Blob?URL.createObjectURL(file):'';
   if(!href)throw Error('Resume unavailable');
   const a=doc.createElement('a');a.href=href;a.download='CV.pdf';a.click();setTimeout(()=>URL.revokeObjectURL(href),1000);status.textContent='CV downloaded.';
  }catch{status.textContent='CV unavailable. Please retry.'}finally{resumeButton.disabled=false}
 };
 bindFilters(root,model,media.hydrateCards);media.hydrateCards();bindContact(root,options.submitContact);bindCitations(root,model);bindActiveNav(root,route)
 if(view.row&&mediaPath(view.row.media)){const slot=root.querySelector('[data-pr-media]');if(slot)void media.hydrate(slot,view.row.media,view.row.title)}
 if(doc?.defaultView&&doc.defaultView.location.hash){const id=doc.defaultView.location.hash.slice(1);if(navItems.some(([key])=>key===id))root.querySelector('#'+id)?.scrollIntoView({block:'start'})}
 return {model,view}
}
