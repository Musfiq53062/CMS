import {analyze,resume} from './match.js'
import {docx,latex} from './export.js'

const $=id=>document.getElementById(id)
const sample='Research Intern — Machine Learning\nExperience with Python, scikit-learn, data analysis, SHAP and explainable AI. Experience with electricity datasets is a plus.'
function download(data,ext){
 const link=document.createElement('a')
 link.href=URL.createObjectURL(data instanceof Blob?data:new Blob([data],{type:'text/plain;charset=utf-8'}))
 link.download='Md_Musfiqur_Rahman_Resume.'+ext
 link.click()
 setTimeout(()=>URL.revokeObjectURL(link.href),10000)
}
export function mount(items,profile,shell){
 shell(`<section class="builder"><small>Application tools &nbsp; / &nbsp; Résumé builder</small>
 <h1>Tailor a résumé</h1><p>Paste a job circular to select related work from Musfiqur’s public portfolio. Matching runs in this tab. Review every claim before applying.</p>
 <div class="workspace"><div class="controls">
 <form id="builderForm"><label>Target role<input id="role" maxlength="90" placeholder="Machine Learning Intern"></label>
 <label>Job circular<textarea id="job" required maxlength="60000" rows="8" placeholder="Paste the requirements and responsibilities here…"></textarea></label>
 <div class="fileline"><button class="secondary" type="button" id="sample">Try example</button><label class="btn secondary">Import TXT<input class="sr" type="file" id="import" accept=".txt,.md,text/plain"></label></div>
 <details><summary>Contact details for this export</summary><label>Email<input autocomplete="off" id="email" type="email" maxlength="120"></label><label>Phone<input autocomplete="off" id="phone" type="tel" maxlength="28" pattern="[0-9 +\\(\\)\\-]+"></label></details>
 <button id="generate">Match experience →</button></form>
 <div id="audit" aria-live="polite"></div><div id="choices"></div></div>
 <div class="preview"><div class="row"><strong>Résumé preview</strong><span>Single column · A4</span></div>
 <div id="paper"><h2>Start with a circular</h2><p>Your selected experience, skills and education will appear here.</p></div>
 <div id="exports" hidden><div class="buttons"><button id="word">DOCX ↓</button><button id="pdf">Print / Save PDF</button><button id="tex" class="secondary">LaTeX ↓</button><button id="plain" class="secondary">Text ↓</button></div>
 <p>For PDF, disable browser headers and footers. Check page breaks and contact details. Hiring systems vary, so no screening result is guaranteed.</p></div>
 </div></div></section>`,'Résumé builder')
 document.querySelector('main').classList.add('resumePage')
 const meta=document.createElement('meta');meta.name='robots';meta.content='noindex';document.head.append(meta)
 let rows=[],result,selected
 const clear=()=>{$('exports').hidden=true;$('choices').replaceChildren();$('audit').textContent='';$('paper').textContent='Select Match experience to refresh your résumé.';rows=[];result=null}
 $('job').oninput=()=>{clear();$('audit').removeAttribute('data-contact')}
 $('sample').onclick=()=>{clear();$('role').value='Machine Learning Research Intern';$('job').value=sample}
 $('import').onchange=async ev=>{
  const file=ev.target.files[0];if(!file)return
  clear()
  if(file.size>200000||!/[.](txt|md)$/i.test(file.name)){$('audit').textContent='Use a TXT or Markdown file under 200 KB.';return}
  const input=await file.text()
  if(input.length>60000){$('audit').textContent='Paste up to 60,000 characters.';return}
  $('job').value=input
 }
 const node=(tag,text)=>{const el=document.createElement(tag);el.textContent=text;return el}
 function render(){
  if(!result)return
  const picked=result.candidates.filter(c=>selected.has(c.id))
  const valid=$('builderForm').checkValidity()
  $('exports').hidden=!valid||(!picked.length&&!result.match.length)
  if($('exports').hidden){$('paper').textContent=valid?'No supported matches. Check the job title and requirements.':'Check the contact fields.';rows=[];return}
  rows=resume(result,picked,{email:$('email').value.trim(),phone:$('phone').value.trim()},$('role').value.trim())
  $('paper').replaceChildren(...rows.map(({style,text})=>{const el=node('div',text);el.className='cv-'+style;return el}))
  if(!$('email').value)$('audit').setAttribute('data-contact','Add a contact email before submitting.')
  else $('audit').removeAttribute('data-contact')
 }
 for(const id of ['email','phone','role'])$(id).oninput=render
 $('builderForm').onsubmit=ev=>{
  ev.preventDefault()
  result=analyze($('job').value,items,profile)
  $('audit').replaceChildren(node('h3','Requirement review'),node('p','Supported terms · '+(result.match.join(', ')||'None recognized')),node('p','Check manually · '+(result.gaps.join(', ')||'No other recognized terms')),node('p','This keyword check may miss requirements such as years of experience or eligibility.'))
  selected=new Set(result.candidates.slice(0,4).map(x=>x.id))
  $('choices').replaceChildren(node('strong','Related experience'))
  for(const c of result.candidates){
   const label=node('label',''),box=document.createElement('input')
   box.type='checkbox';box.checked=selected.has(c.id)
   box.onchange=()=>{if(box.checked)selected.add(c.id);else selected.delete(c.id);render()}
   label.append(box,node('span',c.title),node('small',c.direct.length?c.direct.join(', '):'Related to '+c.near.join(', ')))
   $('choices').append(label)
  }
  render()
 }
 $('word').onclick=()=>download(docx(rows),'docx')
 $('tex').onclick=()=>download(latex(rows),'tex')
 $('plain').onclick=()=>download(rows.map(r=>r.text).join('\n'),'txt')
 $('pdf').onclick=()=>window.print()
}
