import {evidence} from './evidence.js'
import {samples} from './samples.js'
import {readFile,readURL} from './imports.js'
import {prepare,draft,review,download} from './pipeline.js'
import {history,restore,save,ownerAccess,loadCandidate} from './storage.js'
import {benchmarks} from './benchmarks.js'

const $=s=>document.querySelector(s)
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const tracks={auto:'Detect from posting',research:'Research internship',ml:'AI / ML engineering',software:'Software engineering',data:'Data Analyst internship'}
const themes={academic:'Modern Academic',technical:'Technical Professional',minimal:'Minimal ATS'}
const options=(map,value)=>Object.entries(map).map(([k,v])=>`<option value="${esc(k)}" ${k===String(value)?'selected':''}>${esc(v)}</option>`).join('')
const tag=(s,c='')=>`<span class="tag3 ${c}">${esc(s)}</span>`
const list=a=>'<ul>'+a.map(t=>'<li>'+esc(t)+'</li>').join('')+'</ul>'
const source=r=>/^https:\/\//.test(r.source)?`<a target="_blank" rel="noopener" href="${esc(r.source)}">View evidence ↗</a>`:esc(r.source)
const reportLinks=refs=>`<details class="benchmark"><summary>Benchmark report · ${refs.length} sources</summary>${refs.map(r=>`<p><a href="${esc(r.url)}" target="_blank" rel="noopener">${esc(r.title)} ↗</a><br>${esc(r.finding)}</p>`).join('')}</details>`
const entryInputs=p=>`<div class="two"><label>Contact email<input id="mail" autocomplete="off" type="email" maxlength="100" required value="${esc(p.email)}" placeholder="Required for export"></label><label>Phone (optional)<input id="phone" type="tel" maxlength="26" value="${esc(p.phone)}"></label></div>`
let base,live,s,view,owner,form={text:'',category:'auto'},last,dirty=false
function status(t,bad=false){$('#notice').className=bad?'bad':'';$('#notice').textContent=t}
function bind(id,fn){
 const el=$(id)
 if(el)el.onclick=async ev=>{
  ev.preventDefault()
  if(el.disabled)return
  el.disabled=true
  status('')
  try{await fn(ev)}catch(err){status(err.message,true);$('#notice').scrollIntoView({block:'center'})}
  finally{el.disabled=false}
 }
}
function page(where,html){
 view=where
 status('')
 $('#stage').innerHTML=html
 $('#steps').innerHTML=['Vacancy','Evidence','Editor','Review','History'].map((x,i)=>`<button id="step${i}" aria-current="${where===i?'step':'false'}" ${(i===1&&!s)||([2,3].includes(i)&&!s?.doc)?'disabled':''}><span>0${i+1}</span> ${x}</button>`).join('')
 ;[vacancy,selection,editor,assessment,archive].forEach((fn,i)=>bind('#step'+i,()=>fn()))
 window.scrollTo(0,0)
}
function vacancy(){
 page(0,`<div class="mast"><div><small>APPLICATION STUDIO</small><h1>Build a targeted CV</h1><p>Start with the vacancy. Review the evidence behind every match before you export.</p></div><button class="light" id="profile">${owner?'Edit':'View'} candidate profile</button></div>
 <div class="workspace3"><div class="card3">
 <div class="bar3"><h2>Job circular</h2><label class="upload3">Upload file<input id="file3" type="file" accept=".pdf,.docx,.txt"></label></div>
 <label>Application track<select id="track">${options(tracks,form.category)}</select></label>
 <label>Public posting URL</label><div class="inline3"><input id="url3" aria-label="Public posting URL" type="url" placeholder="https://…" value="${esc(form.url)}"><button class="light" id="fetch3" ${owner?'':'disabled'}>Import</button></div>${owner?'':'<p class="note3">URL import is available to the verified owner. Anyone can paste the vacancy or upload a PDF, DOCX or TXT file.</p>'}
 <label>Job description<textarea id="job" rows="10" maxlength="60000" placeholder="Paste the role, responsibilities, requirements and preferred qualifications…">${esc(form.text)}</textarea></label>
 <div class="bar3"><span class="note3">PDF, DOCX or TXT · 8 MB max</span><button id="analyze">Analyze vacancy →</button></div>
 ${owner?'<label><input type="checkbox" id="ai"> Use configured AI provider for analysis and drafting</label><p>Shares job text and selected evidence with your provider. Contact fields stay separate.</p>':''}
 </div><div><div class="card3 navy3"><small>CANDIDATE</small><h2>${esc(base.profile.name)}</h2><p>${esc(base.profile.degree)} · ${esc(base.profile.graduation)}</p><div class="bar3"><div><b>${base.records.filter(r=>['A','B'].includes(r.grade)).length}</b> sourced records</div><div><b>${esc(base.profile.cgpa.split('/')[0])}</b> CGPA</div></div></div>
 <div class="card3"><small>TRY A SAMPLE VACANCY</small>${Object.entries(samples).map(([k])=>`<button id="ex-${k}" class="sample3">${tracks[k]} <span>↗</span></button>`).join('')}</div>
 <div class="card3">${reportLinks(benchmarks)}<p>${owner?'Private CMS workspace':'Public workspace'} · Files are read in this browser. ${owner?'Importing a URL sends it to the site server.':'Paste or upload a vacancy to begin.'}</p></div></div></div>`)
 $('#job').oninput=()=>form.text=$('#job').value
 $('#url3').oninput=()=>form.url=$('#url3').value
 $('#track').onchange=()=>form.category=$('#track').value
 bind('#profile',()=>profilePage())
 for(const key in samples)bind('#ex-'+key,()=>{form={category:key,text:samples[key]};vacancy()})
 const imported=text=>{form.text=$('#job').value=text;status('Imported. Check the extracted text before analysis.')}
 bind('#fetch3',async()=>{status('Reading public posting…');imported(await readURL($('#url3').value))})
 $('#file3').onchange=async ev=>{try{status('Extracting text…');imported(await readFile(ev.target.files[0]))}catch(err){status(err.message,true)}finally{ev.target.value=''}}
 bind('#analyze',async()=>{
  form.text=$('#job').value.trim()
  if(form.text.length<25)throw Error('Include a job title and at least one requirement.')
  if(s?.doc&&!confirm('Start a new draft? Save your current application in Review first if needed.'))return
  status('Comparing requirements with the candidate profile…')
  s=await prepare(form.text,$('#track').value,base,!!$('#ai')?.checked)
  dirty=false
  selection()
 })
}

function profilePage(index=0){
 const r=base.records[index],p=base.profile
 page(5,`<div class="mast"><h1>Candidate profile</h1><button id="back3">Back to vacancy</button></div><div class="workspace3"><div class="card3">
 <h2>${esc(p.name)}</h2><p>${esc(p.university)} · CGPA ${esc(p.cgpa)}</p>
 ${owner?Object.entries(p).filter(([k])=>!['email','phone'].includes(k)).map(([k,v])=>`<label>${esc(k)}<input data-person="${k}" value="${esc(Array.isArray(v)?v.join(', '):v)}"></label>`).join('')+entryInputs(p):'<p>Sign in through the <a href="/admin">owner dashboard</a> to maintain evidence and save private contact details.</p>'}
 <label>Evidence record<select id="record">${base.records.map((v,i)=>`<option value="${i}" ${index===i?'selected':''}>${v.grade} · ${esc(v.title)}</option>`).join('')}</select></label>
 ${owner?['title','kind','status','year','source','category','skills','bullets','grade'].map(k=>`<label>${k}<textarea rows="${k==='bullets'?5:1}" data-record="${k}">${esc(Array.isArray(r[k])?r[k].join(k==='bullets'?'\n':', '):r[k])}</textarea></label>`).join('')+'<button id="revision">Save a new version</button>':`<h3>${esc(r.title)}</h3>${tag(r.grade)} ${esc(r.status)}${list(r.bullets)}<p>${r.skills.map(t=>tag(t)).join(' ')}</p>${source(r)}`}
 </div><div class="card3"><h2>Evidence policy</h2><p>A · Documented and ready<br>B · Use the stated qualifications<br>C · Needs confirmation<br>D · Excluded</p><p>Interests are never counted as skills. New or changed portfolio entries require review. Save one record at a time. Separate skills, tracks and links with commas. Use one bullet per line.</p><p>Available tracks are research, ml, software and data. Saved applications preserve their evidence and document versions.</p></div></div>`)
 $('#record').onchange=ev=>profilePage(Number(ev.target.value))
 bind('#back3',vacancy)
 bind('#revision',async()=>{
  const profile={...p,email:$('#mail').value.trim(),phone:$('#phone').value.trim()},record={...r,custom:true}
  const split=v=>v.split(',').map(x=>x.trim()).filter(Boolean)
  document.querySelectorAll('[data-person]').forEach(el=>{const k=el.dataset.person;profile[k]=k==='links'?split(el.value):el.value.trim()})
  document.querySelectorAll('[data-record]').forEach(el=>{const k=el.dataset.record;record[k]=k==='bullets'?el.value.split('\n').filter(Boolean):['skills','category'].includes(k)?split(el.value):el.value.trim()})
  if(!/^[ABCD]$/.test(record.grade)||!record.source||!record.title||!record.status||!record.category.every(v=>['research','ml','software','data'].includes(v))||!record.category.length||!['project','paper','teaching','dataset','certificate','award','manuscript','proposal','skill','education','interest'].includes(record.kind))throw Error('Check the grade, source, title, status, type and tracks.')
  if(profile.links.some(x=>!x.startsWith('https://')||/researchgate/i.test(x)))throw Error('Use HTTPS professional links without ResearchGate.')
  const overrides={...base.overrides,[r.id]:{basis:JSON.stringify(live.records.find(v=>v.id===r.id)),record}}
  await save('profile',{profile,overrides},owner)
  base=await loadCandidate(live,owner);profilePage(index);status('Profile saved. New analyses will use this revision.')
 })
}

function selection(){
 const {analysis:a,ranked:r,selected}=s
 const valid=x=>['A','B'].includes(x.grade)&&String(x.source||'').trim()&&x.published!==false&&!['proposal','education'].includes(x.kind)
 const matches=r.matches
 const groups=['strong','partial','missing']
 const choices=[...r.candidates].sort((x,y)=>Number(selected.includes(y.id))-Number(selected.includes(x.id)))
 page(1,`<div class="mast"><div><small>${tracks[a.category]}</small><h1>${esc(a.role)}</h1><p>${esc([a.employer,a.industry,a.seniority].join(' · '))}</p></div><button id="draft">Generate CV →</button></div>
 <div class="workspace3"><div><div class="card3"><h2>Requirement coverage</h2><div class="counts">${groups.map((g,i)=>{const n=matches.filter(m=>m.state===g).length;return `<div><b>${n}</b>${['Supported','Partial','Missing'][i]}<progress max="${matches.length||1}" value="${n}"></progress></div>`}).join('')}</div>
 ${matches.map(m=>`<details><summary>${tag(m.state,m.state)} ${esc(m.name)} · ${esc(m.priority)}</summary><p>${esc(m.quote)}</p>${list(m.ids.map(id=>s.records.find(x=>x.id===id)?.title))}</details>`).join('')||'<p>No specific requirements recognized. Add more detail.</p>'}</div>
 <div class="card3"><h2>Recruiter brief</h2>${['priorities','responsibilities','education'].map(k=>`<details><summary>${k}</summary>${list(a[k])}</details>`).join('')}${reportLinks(s.references)}<p>${s.ai?'Model-assisted analysis':'Local analysis'} · Review employer requirements before applying.</p></div></div>
 <div class="card3"><h2 id="count3">Selected evidence · ${selected.length}</h2><p>Expand a record to review its source and why it matched. A and B records can be included.</p>
 <input type="search" id="filter3" placeholder="Filter by skill, status or title" aria-label="Filter evidence">
 <div class="recordList">${choices.map((x,i)=>`<div class="record3" data-index="${i}"><input type="checkbox" aria-label="${esc(x.title)}" value="${esc(x.id)}" ${valid(x)?'':'disabled'} ${selected.includes(x.id)?'checked':''}><details><summary>${esc(x.title)}<br>${tag(x.grade+' · '+x.kind)} ${esc(x.status)}</summary><p>${esc(x.reason)} · Evidence strength ${x.strength}/5</p>${list(x.bullets)}<p>${x.skills.map(t=>tag(t)).join(' ')}</p>${source(x)}</details></div>`).join('')}</div></div></div>`)
 $('#filter3').oninput=ev=>document.querySelectorAll('.record3').forEach(el=>el.hidden=!JSON.stringify(choices[el.dataset.index]).toLowerCase().includes(ev.target.value.toLowerCase()))
 document.querySelectorAll('.record3 input').forEach(el=>el.onchange=()=>{
  s.selected=Array.from(document.querySelectorAll('.record3 input:checked'),x=>x.value)
  $('#count3').textContent='Selected evidence · '+s.selected.length
  dirty=true
 })
 bind('#draft',async()=>{
  if(!s.selected.length)throw Error('Choose at least one relevant item.')
  if(s.doc&&!confirm('Regenerate the document from selected evidence? This replaces unsaved edits.'))return
  status('Writing sections and measuring page breaks…')
  last=await draft(s,s.doc?.template||({research:'academic',ml:'technical',software:'minimal',data:'technical'}[a.category]),s.doc?.length||1)
  dirty=false;editor()
 })
}
function preview(){
 const doc=s.doc
 return `<div class="preview3 ${doc.template}">${doc.profile.name?`<div class="cvname">${esc(doc.profile.name)}</div>`:''}<div>${[doc.profile.location,doc.profile.email||'Add your email',doc.profile.phone].filter(Boolean).map(esc).join(' | ')}</div><div>${doc.profile.links.map(esc).join(' | ')}</div>
 ${doc.sections.map(section=>`<div class="cvheading">${esc(section.title)}</div>${section.entries.map(t=>`<div class="cvtitle">${esc(t.title)}</div><div class="cvmeta">${esc(t.meta)}</div>${['summary','education','skills','interests'].includes(section.id)?t.bullets.map(b=>'<div>'+esc(b)+'</div>').join(''):list(t.bullets)}`).join('')}`).join('')}</div>`
}
function editor(){
 const doc=s.doc
 page(2,`<div class="mast"><div><small>DOCUMENT EDITOR</small><h1>Refine your CV</h1></div><button id="review">Run quality review →</button></div>
 <div class="workspace3 edit3"><div class="card3"><label>Template<select id="template">${options(themes,doc.template)}</select></label>
 <label>Maximum length<select id="length">${options({1:'One page',2:'Two pages'},doc.length)}</select></label>
 ${entryInputs(doc.profile)}
 <h3>Sections</h3><p>Open a section to edit. Use a new line for each bullet.</p>
 ${doc.sections.map((sec,i)=>`<details><summary>${esc(sec.title)}</summary><div class="bar3"><button class="light" data-move="${i}" value="-1">↑ Up</button><button class="light" data-move="${i}" value="1">↓ Down</button><button class="light" data-move="${i}" value="0">Remove</button></div>
 ${sec.entries.map((x,j)=>`<strong>${esc(x.title||sec.title)}</strong><p>${esc(x.meta)}</p><label>Text<textarea rows="5" data-edit="${i},${j}">${esc(x.bullets.join('\n'))}</textarea></label><p>Sources · ${x.sourceIds.map(id=>esc(s.records.find(r=>r.id===id)?.title)).join(', ')}</p>`).join('')}</details>`).join('')}
 <p>Change projects or papers in Evidence, then regenerate. Editing the draft leaves the master profile unchanged.</p>
 <button class="light" id="secondReview">Review and export</button></div><div><div class="bar3"><small>LIVE PREVIEW</small><span id="pageCount"></span></div><div id="paper3">${preview()}</div><p>Preview spacing is approximate. The review measures actual PDF pagination.</p></div></div>`)
 let trigger
 const refresh=()=>{
  $('#paper3').innerHTML=preview()
  $('#pageCount').textContent='Measuring…'
  clearTimeout(trigger)
  trigger=setTimeout(async()=>{
   try{const r=await review(s);if(view===2)$('#pageCount').textContent=r.layout.pageCount+' PDF page(s)'}catch(err){if(view===2)$('#pageCount').textContent=err.message}
  },250)
 }
 $('#mail').oninput=ev=>{doc.profile.email=ev.target.value.trim();refresh()}
 $('#phone').oninput=ev=>{doc.profile.phone=ev.target.value.trim();refresh()}
 $('#template').onchange=ev=>{doc.template=ev.target.value;refresh()}
 $('#length').onchange=ev=>{doc.length=Number(ev.target.value);refresh()}
 document.querySelectorAll('[data-edit]').forEach(el=>el.oninput=()=>{
  const [i,j]=el.dataset.edit.split(',')
  doc.sections[i].entries[j].bullets=el.value.split('\n').map(b=>b.trim()).filter(Boolean);refresh()
 })
 document.querySelectorAll('[data-move]').forEach(el=>el.onclick=()=>{
  const index=+el.dataset.move,offset=+el.value
  if(index+offset<0||index+offset>=doc.sections.length)return
  const [section]=doc.sections.splice(index,1)
  if(offset)doc.sections.splice(index+offset,0,section)
  editor()
 })
 refresh()
 bind('#review',assessment);bind('#secondReview',assessment)
}
function passwordBox(){
 return owner?'<p>Private owner storage in Supabase. Saves a new snapshot each time.</p>':'<label>Local passphrase<input type="password" id="pass3" minlength="10" autocomplete="off" placeholder="At least 10 characters"></label><p>Encrypted on this device. Clearing browser storage removes your snapshots. Lost passphrases cannot be recovered.</p>'
}
async function assessment(){
 if(dirty)throw Error('Regenerate from Evidence to include changed selections.')
 last=await review(s)
 const {report:r,layout}=last
 page(3,`<div class="mast"><div><small>INDEPENDENT CHECKS</small><h1>Document review</h1><p>${layout.pageCount} PDF page(s) · ${layout.fontSize} pt body · ${themes[s.doc.template]}</p></div><button class="light" id="revise">Return to editor</button></div>
 <div class="workspace3"><div><div class="card3 navy3"><small>HEURISTIC QUALITY SCORE</small><h2>${r.overall} / 10</h2><p>Target 9.0 · This estimate cannot predict ATS decisions or certify factual accuracy.</p></div>
 <div class="card3"><h2>${r.errors.length?'Resolve before export':'Export documents'}</h2>
 <div class="bad">${list(r.errors)}</div>
 ${r.errors.length?'':`<div class="two">${['PDF','DOCX','LaTeX','TXT'].map((n,i)=>`<button id="out${i}">${n} ↓</button>`).join('')}</div><p>PDF uses embedded fonts. Compile LaTeX with XeLaTeX. Inspect line breaks after any edits.</p>`}
 <h3>Save application</h3>${passwordBox()}<button id="save3">Save snapshot</button></div></div>
 <div class="card3"><h2>Quality assessment</h2>
 ${r.scores.map(x=>`<details><summary>${tag(x.score+'/10',x.score>=9?'strong':'partial')} ${esc(x.name)}</summary><p>${esc(x.reason)}</p></details>`).join('')}
 <h3>Review notes</h3>${list([...s.changes,...r.warnings,...r.recommendations])}
 <details><summary>Processing record</summary>${list(['Recruitment analysis · '+s.analysis.role,'Benchmark review · '+s.references.length+' sources','Profile audit · '+s.records.length+' records','Academic selection · '+s.selected.filter(id=>['paper','manuscript','dataset'].includes(s.records.find(x=>x.id===id)?.kind)).length+' records','Technical selection · '+s.ranked.skills.join(', '),'ATS structure · single column','Writing · '+s.doc.sections.length+' sections','Layout · '+layout.pageCount+' PDF page(s)','Quality audit · '+r.scores.length+' checks','Exports · generated on demand'])}</details></div></div>`)
 bind('#revise',editor)
 ;['pdf','docx','tex','txt'].forEach((ext,i)=>bind('#out'+i,async()=>{status('Preparing '+ext+'…');await download(s,ext);status('Download prepared.')}))
 bind('#save3',async()=>{await save('application',s,owner,$('#pass3')?.value);status('Application saved. Open History to restore this version.')})
}
async function archive(){
 const rows=await history(owner)
 page(4,`<div class="mast"><h1>Application history</h1><button id="new3">New application</button></div><div class="card3">${passwordBox()}${rows.map((r,i)=>`<div class="bar3 saved3"><span>${esc(new Date(r.created_at).toLocaleString())}</span><button class="light" id="load${i}">Open snapshot</button></div>`).join('')||'<p>No saved applications yet.</p>'}</div>`)
 rows.forEach((row,i)=>bind('#load'+i,async()=>{
  s=await restore(owner,row.id,$('#pass3')?.value);form={text:s.job,category:s.analysis.category};dirty=false;editor()
 }))
 bind('#new3',()=>{s=null;form={category:'auto',text:''};vacancy()})
}
export async function mount(items,profile,shell){
 const style=document.createElement('link');style.rel='stylesheet';style.href='/studio.css';document.head.append(style)
 const meta=document.createElement('meta');meta.name='robots';meta.content='noindex';document.head.append(meta)
 shell('<div id="studio"><div id="steps"></div><div id="notice" role="status"></div><div id="stage">Loading candidate records…</div></div>','CV Studio')
 owner=await ownerAccess()
 live=evidence(items,profile);base=await loadCandidate(live,owner)
 if(location.search.includes('profile=1'))profilePage()
 else vacancy()
}
