// Audit the final document, independently of the writer's choice of words and scores.
// Only the candidate records are evidence. A vacancy is never evidence of a skill.
const normalize = s => String(s ?? '').normalize('NFKC').toLowerCase()
  .replace(/[–—‑]/g,'-').replace(/[’‘]/g,"'").replace(/\s+/g,' ').trim()
const words = s => normalize(s).split(/\s+/).filter(Boolean)
const flatten = e => [e.title,e.meta,...(e.bullets||[])].filter(Boolean).join(' ')
const evidence = r => [r.title,r.status,r.year,...(r.skills||[]),...(r.bullets||[])].join(' ')
const numbers = s => normalize(s).replace(/(\d),(?=\d{3}\b)/g,'$1').match(/\d+(?:\.\d+)?%?/g)||[]
const exact = (s,term) => new RegExp('(?:^|[^a-z0-9])'+normalize(term).replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?=$|[^a-z0-9])','i').test(s)
const unique = xs => [...new Set(xs)]
const risk = /\b(?:led|managed|supervised|founded|invented|won|awarded|certified|expert|fluent|senior|interned|employed|promoted|increased|decreased|reduced|improved|outperformed|production[- ]grade|deployed|published|accepted|presented|patented|first[- ]author|second[- ]author|third[- ]author|sole[- ]author|principal investigator|worked at|worked for|internship at)\b/gi
const technologies = /(?:^|[^a-z0-9])(aws|kubernetes|k8s|azure|gcp|tensorflow|pytorch|docker|spark|airflow|tableau|power bi|python|java|javascript|typescript|c\+\+|c#|node\.js|django|flask|fastapi|react|vue|angular|redis|kafka|mongodb|mysql|sql|postgresql|pandas|numpy|opencv|scikit-learn|transformers|cuda|hugging face|matlab|keras|langchain|rust|swift|kotlin|linux|php|laravel|git|github|graphql|spring boot|go programming|excel|sagemaker|terraform|databricks)(?=$|[^a-z0-9])/gi
const gradeOK = r => r && ['A','B'].includes(r.grade) && String(r.source||'').trim() && r.published!==false && r.kind!=='proposal'
const filler = /\b(?:highly motivated|hard[- ]working|passionate student|seeking a challenging|excellent communication|results[- ]driven|team player|go-getter|self[- ]starter|fast learner|detail[- ]oriented|dynamic individual)\b/i
const structural = new Set(['education','skills','summary','profile','interests'])
const prose = e => (e.bullets||[]).filter(b=>String(b).trim())

export function audit(doc,analysis={},ranked={},records=[],original,layout){
  const errors=[],warnings=[],recommendations=[],scores=[]
  const check=(name,n,reason,suggestion)=>{
    const score=Math.max(0,Math.min(10,Math.round(n*10)/10))
    scores.push({name,score,reason})
    if(score<9&&suggestion)recommendations.push(suggestion)
  }
  const p=doc.profile||{}, sections=doc.sections||[]
  const contact=[p.name,p.location,p.email,p.phone,...(p.links||[])].filter(Boolean).join(' ')
  if(!p.name?.trim())errors.push('Add the candidate name.')
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(p.email||''))errors.push('Add a valid contact email.')
  if(p.phone&&(!/^[+\d\s().-]+$/.test(p.phone)||!/^\d{7,15}$/.test(p.phone.replace(/\D/g,''))))errors.push('Check the phone number or leave it blank.')
  if(!sections.length)errors.push('Select evidence before exporting.')
  const duplicateIDs=sections.length!==new Set(sections.map(s=>s.id)).size
  if(duplicateIDs)errors.push('Remove duplicate sections.')
  const entries=sections.flatMap(s=>(s.entries||[]).map(e=>({...e,section:s.id})))
  const allText=[contact,...sections.map(s=>s.title),...entries.map(flatten)].join(' ')
  if(/research[\s.-]*gate/i.test(allText))errors.push('Remove ResearchGate from the document.')
  if(/\b(?:lorem ipsum|todo|tbd|insert here|your name|your email)\b|\[placeholder\]|\[object Object\]/i.test(allText))errors.push('Replace unfinished text or placeholders.')
  if(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u200B-\u200F\u202A-\u202E\uFFFD]|\p{Extended_Pictographic}/u.test(allText))errors.push('Remove icons, hidden controls or broken characters.')
  const empty=sections.filter(s=>!s.title?.trim()||!s.entries?.length||s.entries.some(e=>!flatten(e).trim()))
  if(empty.length)errors.push('Remove blank sections or complete their entries.')
  if(!['academic','technical','minimal'].includes(doc.template))errors.push('Choose a supported single-column template.')
  const structuralErrors=errors.length
  const sources=new Map(records.map(r=>[r.id,r]))
  const old=new Map((original?.sections||[]).flatMap(s=>s.entries.map(e=>[s.id+'|'+e.id,e])))
  const profileFacts=normalize([p.degree,p.university,p.cgpa,p.graduation,p.name,p.location].join(' '))
  const matches=ranked.matches||[]
  const selected=new Set(), changed=[], research=[],work=[],gradeB=new Set()
  let unsafe=0, statusIssues=0, unsupported=0, proof=0
  for(const e of entries){
    const raw=flatten(e), text=normalize(raw)
    const label=e.title||e.section
    const ids=unique(e.sourceIds||[]), refs=ids.map(id=>sources.get(id))
    const education=e.section==='education'
    const valid=refs.filter(gradeOK)
    const prior=old.get(e.section+'|'+e.id)
    const edited=prior&&normalize(flatten(prior))!==text
    if(edited)changed.push(label)
    const fail=reason=>{unsafe++;errors.push('Check '+label+'. '+reason)}
    if(valid.length!==ids.length||(!ids.length&&!(education&&profileFacts)))fail('Every claim needs a source rated A or B.')
    for(const r of valid){
      selected.add(r.id)
      if(r.grade==='B')gradeB.add(r.id)
    }
    const basis=normalize(valid.map(evidence).join(' ')+' '+(education||e.section==='summary'?profileFacts:''))
    const unsupportedNumbers=unique(numbers(text).filter(n=>!numbers(basis).includes(n)))
    if(unsupportedNumbers.length)fail('No cited source confirms '+unsupportedNumbers.join(', ')+'.')
    if(!structural.has(e.section)&&valid.some(r=>['project','dataset','teaching'].includes(r.kind)))work.push(e)
    if(!structural.has(e.section)&&valid.some(r=>['paper','manuscript','proposal'].includes(r.kind))){
      research.push(e)
      for(const r of valid.filter(r=>['paper','manuscript','proposal'].includes(r.kind))){
        const status=normalize(r.status)
        const wrong=/\bpublished\b/.test(text)&&!(/\bpublished\b/.test(status))||
          /\bpresented\b/.test(text)&&!(/presented/.test(status))||
          /\baccepted\b/.test(text)&&!(/accepted|presented/.test(status))||
          /conditional/.test(status)&&!/conditional/.test(text)||
          /presented/.test(status)&&!/presented/.test(text)||
          /accepted/.test(status)&&!/presented/.test(status)&&!/accepted/.test(text)||
          r.kind==='manuscript'&&!/preparation|in progress|revision|review|manuscript/.test(text)
        if(wrong){statusIssues++;fail('Keep the documented status “'+r.status+'”.')}
      }
    }
    if(e.section==='skills'){
      const allowed=valid.filter(r=>!['interest','proposal'].includes(r.kind)).flatMap(r=>r.skills||[])
      for(const line of prose(e)){
        const chunks=line.replace(/^[^:]{1,36}:\s+/,'').split(/[,;|·]/).map(normalize).filter(Boolean)
        for(const chunk of chunks){
          if(!allowed.some(a=>normalize(a)===chunk)){
            unsupported++;fail('The listed skill “'+chunk+'” lacks direct support.')
          }
        }
      }
    }
    const claimTerms=[...text.matchAll(technologies)].map(m=>m[1])
    const highRisk=(text.match(risk)||[]).map(t=>t.replace(/-/g,' '))
    const canonical=basis.replace(/-/g,' ')
    for(const term of unique(claimTerms)){
      if(!exact(basis,term)&&!(term==='sql'&&/mysql|postgresql/.test(basis))){
        unsupported++;fail('No linked evidence for '+term+'.')
      }
    }
    for(const term of unique(highRisk)){
      if(!exact(canonical,term)&&!(term==='accepted'&&canonical.includes('presented')))fail('The wording “'+term+'” needs evidence.')
    }
    if(edited){
      const support=normalize(basis+' '+flatten(prior))
      const newNames=raw.match(/\b[A-Z][a-zA-Z0-9]+(?:\.[A-Za-z]+)*\b/g)||[]
      const additions=newNames.filter(t=>!exact(support,t)&&!/^(?:A|An|The|As|This|That|Used|Built|Wrote|Created|Evaluated|Compared|Applied|Designed|Developed|Implemented|Analyzed|Studied|Explored|Tested|Prepared|Presented|Coordinated|Trained|Selected|Worked|Assisted|Helped|Collaborated|Supported|Conducted|Reported|Improved|Measured|Maintained|Documented|Integrated|Validated|Reviewed|Combined|Examined|Investigated|Leveraged|Processed|Performed|Built|Contributed|Automated|Collected|Audited|Proposed|Produced|Extracted|Classified|Modeled|Cleaned|Investigating|Using|With|For|In|On)$/.test(t))
      if(additions.length)fail('Confirm added names or technical terms in the master profile first ('+unique(additions).slice(0,3).join(', ')+').')
    }
    if(!structural.has(e.section)&&valid.some(r=>r.strength>=4))proof++
  }
  if(changed.length)warnings.push('Recheck the meaning of edits in '+unique(changed).join(', ')+'. Automated comparisons cannot establish factual equivalence.')
  if(gradeB.size)warnings.push(gradeB.size+' carefully worded source(s). Preserve author order, qualifications and status.')
  const substantive=entries.filter(e=>!structural.has(e.section))
  const actualIds=new Set(substantive.flatMap(e=>e.sourceIds||[]))
  const mandatory=matches.filter(m=>m.priority==='required')
  const focus=mandatory.length?mandatory:matches
  const covered=focus.filter(m=>m.state==='strong'&&m.ids?.some(id=>selected.has(id)))
  const partial=focus.filter(m=>m.state==='partial'&&m.ids?.some(id=>selected.has(id)))
  const fit=focus.length?(covered.length+partial.length*.5)/focus.length:0
  if(!focus.length)warnings.push('No specific requirements were recognized. Review the source circular.')
  const missing=mandatory.filter(m=>m.state==='missing')
  if(missing.length)warnings.push('Required qualifications without evidence include '+missing.map(m=>m.name).slice(0,6).join(', ')+'.')
  if(!substantive.length)errors.push('Add at least one supported experience, research item, project or achievement.')
  const titles=sections.map(s=>normalize(s.title))
  const unfamiliar=titles.filter(t=>!/education|skills|experience|research|project|publication|conference|paper|achievement|award|honor|certification|teaching|summary|profile|interest|dataset|manuscript|presentation|scholarship|competition/.test(t))
  const bullets=substantive.flatMap(prose)
  const repeated=bullets.length-new Set(bullets.map(normalize)).size
  const weak=entries.filter(e=>filler.test(flatten(e))).length
  const long=bullets.filter(b=>words(b).length>36).length
  const summaries=entries.filter(e=>e.section==='summary')
  const grammatical=entries.filter(e=>/\b([a-z]{3,})\s+\1\b|[,;!?]{2,}|\b(?:teh|recieve|acheived|analysys|developped|managment|sucessfully|experiance|responsiblities|reseach)\b/i.test(flatten(e))).length
  if(grammatical)errors.push('Correct repeated words, punctuation or likely spelling errors.')
  if(weak)warnings.push('Replace generic self-descriptions with specific contributions.')
  const pages=Number(doc.length)===2?2:1
  const count=words(allText).length
  const overflow=layout?.overflow||layout?.pageCount>pages
  if(overflow)errors.push('The preview exceeds the page limit. Shorten the selection or increase the page target.')
  if(layout&&layout.fontSize<10)errors.push('Use at least 10-point body text.')
  const focusWork=work.filter(e=>prose(e).some(t=>words(t).length>=8))
  const candidates=ranked.candidates||[]
  const related=candidates.filter(r=>actualIds.has(r.id)&&r.score>0)
  const projects=work.filter(e=>e.sourceIds.some(id=>sources.get(id)?.kind==='project'))
  const achievements=substantive.filter(e=>/achieve|award|certif|honor/.test(e.section)||/\d+%|\b(selected|presented|accepted|published|released|awarded)\b/i.test(flatten(e)))
  const first=sections.find(s=>!structural.has(s.id))?.id||''
  const domainFirst=analysis.category==='research'?/research|paper|publication|dataset|manuscript/.test(first):/project|experience|dataset/.test(first)
  check('Job relevance',focus.length?fit*10:3,covered.length+' direct and '+partial.length+' partial matches across '+focus.length+' priority requirements.','Prioritize direct evidence for essential requirements. Never add unsupported skills.')
  check('Accuracy of claims',unsafe?Math.max(0,5-unsafe):changed.length?7:9,unsafe+' evidence exceptions. '+changed.length+' edited entries need comparison.','Resolve evidence exceptions and verify each changed claim.')
  check('ATS compatibility',10-structuralErrors*4-unfamiliar.length*1.5,structuralErrors+' structural concerns and '+unfamiliar.length+' unfamiliar headings.','Use conventional section headings and plain contact information.')
  check('Professional writing',9-weak*2-repeated*2-(summaries.length?0:2),weak+' generic entries and '+repeated+' duplicate bullets.','Write a concise evidence-based summary and remove repetition.')
  check('Technical depth',work.length?9*focusWork.length/work.length:research.length?6:2,focusWork.length+' of '+work.length+' practical entries explain work in at least eight words.','Describe the method, contribution and supported outcome for each technical item.')
  check('Project selection',projects.length?10*projects.filter(e=>related.some(r=>e.sourceIds.includes(r.id))).length/projects.length:analysis.category==='research'&&research.length?9:3,projects.length+' projects and '+related.length+' positively ranked records selected.','Select relevant implementation work and remove unrelated projects.')
  check('Research presentation',statusIssues?1:research.length?9:analysis.category==='research'?4:9,research.length+' academic items and '+statusIssues+' status discrepancies.','Keep publication status explicit and include relevant research where supported.')
  check('Achievement presentation',achievements.length?9:proof?7:4,achievements.length+' entries contain recognition or an explicit result.','Use a documented result, selection, scholarship or recognition where relevant.')
  check('Formatting',overflow?3:layout?layout.fontSize>=10?9:4:7,layout?layout.pageCount+' measured page(s), '+layout.fontSize+' pt body.':'Page layout has not been measured.','Review the rendered PDF for line breaks, typography and spacing.')
  check('Readability',9-long-Math.max(0,words(summaries.map(flatten).join(' ')).length-65)/10,long+' bullets over 36 words.','Shorten long bullets and limit the summary to a few lines.')
  check('Grammar',grammatical?4:8,grammatical+' likely errors in simple spelling, punctuation and repetition checks. A human proofread is still necessary.','Proofread the final text, particularly any edited lines.')
  check('Information hierarchy',!sections.some(s=>s.id==='education')?4:domainFirst?9:7,'First evidence section: '+(first||'none')+'.','Show education and move the strongest role-specific section closer to the top.')
  check('Appropriate length',overflow?3:count<130?5:count>pages*550?6:layout?9:8,count+' words for a '+pages+'-page target.','Check visual density and remove unrelated work before reducing font size.')
  check('Portfolio consistency',unsafe||unsupported?3:changed.length?7:9,selected.size+' distinct linked records. '+unsupported+' unsupported skill references.','Restore verified wording or update the master evidence before regeneration.')
  const overall=Math.round(scores.reduce((sum,x)=>sum+x.score,0)*10/scores.length)/10
  return {scores,overall,errors:unique(errors),warnings:unique(warnings),recommendations:unique(recommendations)}
}
