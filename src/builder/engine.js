// A requirement can explain the selection of a record. It cannot create a candidate fact.
const unique = xs => [...new Set(xs)]
const norm = s => String(s || '').toLowerCase().replace(/[–—-]/g,' ').replace(/\s+/g,' ').trim()
const patterns = {
  'Machine learning': /\b(?:machine learning|ml|predictive modell?ing)\b/i,
  'Deep learning': /\b(?:deep learning|neural networks?|cnn|resnet|transformers?)\b/i,
  'Natural language processing': /\b(?:natural language processing|nlp|text classification|language modelling|language modeling)\b/i,
  'Computer vision': /\b(?:computer vision|image classification|image embeddings?|image processing|object detection)\b/i,
  'Artificial intelligence': /\b(?:ai|artificial intelligence)\b/i,
  'Explainable AI': /\b(?:xai|explainable|model interpretability|interpret models|model explanations)\b/i,
  'Model evaluation': /\b(?:model evaluation|evaluate (?:ml |the |predictive )?models|benchmark models|cross validation|f1 score)\b/i,
  'Data analysis': /\b(?:analy[sz]e (?:the )?data|data analy(?:st|sis|tics)|exploratory data analysis|eda)\b/i,
  'Data engineering': /\b(?:data engineering|data extraction|extract data|etl|data pipelines?)\b/i,
  'Data preparation': /\b(?:data cleaning|data preparation|clean(?:ing)? (?:raw )?data|preprocess(?:ing)?|curate datasets?)\b/i,
  'Energy systems': /\b(?:electricity|power systems?|energy|grid|load shedding)\b/i,
  'Cybersecurity': /\b(?:cyber ?security|cyber attacks?|intrusion detection)\b/i,
  'API development': /\b(?:apis?|restful|rest endpoints?|rest)\b/i,
  'Object-oriented programming': /\b(?:oop|object oriented)\b/i,
  'Web development': /\b(?:web development|web developer|full ?stack|web applications?)\b/i,
  'Databases': /\b(?:relational databases?|databases?|rdbms|dbms)\b/i,
  'Git': /\b(?:git|version control)\b/i,
  'scikit-learn': /\b(?:sklearn|scikit learn)\b/i,
  'Entity Framework Core': /\b(?:ef core|entity framework(?: core)?)\b/i,
  'C#': /(?:^|\W)c(?:#| sharp|sharp)(?=$|\W)/i,
  'C++': /(?:^|\W)c\+\+(?=$|\W)/i,
  '.NET': /(?:^|\W)(?:\.net|dotnet)\b/i,
  'ASP.NET Core': /\basp\.net core\b/i,
  'Windows Forms': /\b(?:windows forms|winforms)\b/i,
  'Research experience': /\b(?:research experience|academic research|research projects?|conduct research|experimental research)\b/i,
  'Research writing': /\b(?:scientific writing|write papers|academic writing|manuscripts?|prepare papers)\b/i,
  'Publications': /\b(?:peer reviewed papers?|publications?|published papers?|published research|conference papers?)\b/i,
  'Software projects': /\b(?:software projects?|coding projects?|portfolio of projects)\b/i,
  'Algorithms': /\b(?:algorithms?|dsa)\b/i,
  'Teaching': /\b(?:teaching|tutor(?:ing)?|mentoring)\b/i,
  'Internship experience': /\b(?:prior|previous|completed) internships?\b/i,
  'Computer science': /\b(?:computer science|cse|cs degree)\b/i,
  'Bachelor’s degree': /\b(?:bachelor|bsc|b\.sc|undergraduate|pursuing a degree)\b/i,
  'Postgraduate degree': /\b(?:phd|ph\.d|masters?|msc|m\.sc|postgraduate)\b/i
}
for(const term of ('Python|Java|JavaScript|HTML|CSS|PHP|TypeScript|SQL|MySQL|SQL Server|PostgreSQL|MongoDB|TensorFlow|PyTorch|Docker|Linux|AWS|Azure|GCP|Kubernetes|Tableau|Power BI|Excel|GitHub|React|Vue|Angular|Node.js|Django|FastAPI|Flask|Spring Boot|MVC|Supabase|Vercel|SHAP|OpenCV|pandas|NumPy|Spark|XML|JSON|MATLAB|LaTeX|Verilog|Data structures|Statistics|Data visualization|Literature review|Graph theory|Visual question answering|Vision language models|LLM|RAG|Bangla|Unit testing|CI/CD|Microservices|MLOps|Hugging Face|Redis|Go|Rust|Keras|CMake').split('|')){
  patterns[term]=new RegExp('\\b'+norm(term).replaceAll('.','\\.')+'\\b','i')
}
const lexicon=Object.entries(patterns)
const terms=s=>lexicon.filter(([,p])=>p.test(norm(s))).map(([k])=>k)
const optional=/\b(?:nice to have|desirable|bonus|preferred|a plus|optional|asset|advantage|not required)\b/i
const mandatory=/\b(?:must|need|required|requirements?|essential|minimum|mandatory|qualifications?|proficient|proficiency|strong|at least)\b/i
const weight={context:1,preferred:2,required:4}
const roles=/\b(?:intern(?:ship)?|research assistant|engineer|developer|analyst|scientist|fellow|programmer|assistantship)\b/i
const action=/\b(?:design|develop|build|train|implement|conduct|collaborate|test|create|maintain|evaluate|deploy|document|investigate|analy[sz]e|prepare|collect|assist|support|optimize|write|review|compare|benchmark|debug|fine.tune|manage|work on)\b/i
const degree=/\b(?:education|university|degree|college|student|enrolled|cgpa|gpa|bachelor|bsc|b\.sc|undergraduate|masters?|phd|graduate|computer science)\b/i
const roleClass=s=>/\b(?:data analy(?:st|sis|tics)|business intelligence|bi analyst|reporting analyst)\b/i.test(s)?'data':
  /\b(?:research|phd|academic|laboratory|lab assistant|fellowship)\b/i.test(s)?'research':
  /\b(?:ml|ai|machine learning|deep learning|computer vision|nlp|data scien\w+|natural language|neural network)\b/i.test(s)?'ml':
  /\b(?:software|web|back ?end|front ?end|developer|full ?stack|programmer)\b/i.test(s)?'software':null

export function analyze(job,category='auto',ai=null){
  const source=String(job||'').slice(0,65000)
  const lower=norm(source)
  const grounded=value=>typeof value==='string' && value.trim() && lower.includes(norm(value)) ? value.trim() : ''
  const lines=source.split(/\r?\n|[;•]|(?<=[.!?])\s+(?=[A-Z])|(?<=\w),\s+(?=(?:but |and )?\w+ (?:preferred|required|is a plus)\b)/)
    .map(s=>s.replace(/^\s*(?:[-*]|\d+[.)])?\s*/,'').trim()).filter(Boolean)
  const field=key=>lines.find(l=>new RegExp('^(?:'+key+')\\s*[:–—-]','i').test(l))?.replace(/^[^:–—-]*[:–—-]\s*/,'')||''
  const headline=field('job title|role|position|title')||lines.find(l=>l.length<180&&roles.test(l))||''
  const role=(grounded(ai?.role)||headline.split(/\s+(?:at|@|\|)\s+|[,.:]\s+|\s+[-–—]\s+(?=we |must |required|responsibilities|requirements)/i)[0]).replace(/^.*?\b(?:hiring|looking for|seeking)\s+(?:an?\s+)?/i,'').slice(0,115)
  const employer=(grounded(ai?.employer)||field('company|organization|employer|organisation|lab')||headline.match(/\s(?:at|@)\s+([^,|.]+)/i)?.[1]||'Unspecified').slice(0,120)
  const industry=grounded(ai?.industry)||field('industry|sector')||['Healthcare','Finance','Education','Energy','E-commerce','Telecommunications','Cybersecurity','Banking','Fintech'].find(t=>new RegExp('\\b'+t+'\\b','i').test(source))||'Unspecified'
  const seniority=grounded(ai?.seniority)||role.match(/\b(?:intern(?:ship)?|trainee|entry.level|junior|undergraduate|senior|lead|graduate)\b/i)?.[0]||'Unspecified'
  const track=['ml','software','research','data'].includes(category)?category:roleClass(norm(role))||roleClass(lower)||'software'
  const req=new Map(),responsibilities=[],education=[]
  function add(name,priority,quote){
    if(!name||!quote||!Object.hasOwn(weight,priority))return
    const k=norm(name)
    if(!req.has(k)||weight[req.get(k).priority]<weight[priority])req.set(k,{name,priority,quote})
  }
  let mode='context'
  for(const line of lines){
    const n=norm(line)
    const heading=n.split(':')[0]
    if(heading.length<64 && (n.includes(':')||n.split(' ').length<=5)){
      if(/responsibilities|duties|what you.ll do|your role/.test(heading))mode='responsibilities'
      else if(optional.test(heading)&&!terms(heading).length)mode='preferred'
      else if(mandatory.test(heading)&&!terms(heading).length)mode='required'
      else if(/benefits|about us|how to apply|compensation/.test(heading))mode='ignore'
    }
    if(degree.test(n))education.push(line)
    if(mode==='ignore')continue
    if((mode==='responsibilities'||action.test(n))&&line.length>17&&!/responsibilities\s*:$/.test(n))responsibilities.push(line)
    const chunks=line.split(/\s+(?:but|while|whereas)\s+|(?=\b(?:preferred|optional|required|desirable|bonus)\s*:)/i)
    for(const chunk of chunks){
      if(/\b(?:no need|do not need|not necessary|not needed)\b/i.test(chunk))continue
      const priority=optional.test(norm(chunk))?'preferred':mandatory.test(chunk)?'required':mode==='responsibilities'?'context':mode
      const list=terms(chunk)
      for(const term of list)add(term,priority,chunk.trim())
      const years=chunk.match(/\b\d+(?:\+|\s*[-–]\s*\d+)?\s*(?:months?|years?)\b(?:\s+of\s+experience)?/i)?.[0]
      if(years)add(years,priority,chunk.trim())
      if(!list.length&&!years&&priority!=='context'&&chunk.length>3&&!chunk.endsWith(':'))add(chunk.slice(0,100),priority,chunk)
    }
  }
  // AI suggestions need a literal citation and cannot create an applicant claim.
  for(const q of Array.isArray(ai?.requirements)?ai.requirements:[]){
    const quote=grounded(q?.quote)
    if(quote&&typeof q.name==='string'&&q.name.length<=100&&norm(quote).includes(norm(q.name))&&!req.has(norm(q.name)))add(q.name,q.priority,quote)
  }
  const requirements=[...req.values()].sort((a,b)=>weight[b.priority]-weight[a.priority])
  const cited=key=>(Array.isArray(ai?.[key])?ai[key]:[]).map(grounded).filter(Boolean)
  return {role:role||'Unspecified',employer,industry,seniority,category:track,requirements,
    education:unique([...education,...cited('education')]).slice(0,6),
    responsibilities:unique([...cited('responsibilities'),...responsibilities]).slice(0,10),
    priorities:unique([...cited('priorities'),...requirements.filter(q=>q.priority==='required').map(q=>q.quote),...responsibilities,...requirements.map(q=>q.quote)]).slice(0,5)}
}

const relatives={
 'Artificial intelligence':['Machine learning','Deep learning','Computer vision','Natural language processing'],
 'Machine learning':['Deep learning','Model evaluation','Natural language processing','Explainable AI','Computer vision'],
 'Deep learning':['Computer vision','Natural language processing'],
 'Data analysis':['Data engineering','Data preparation','Data visualization','Statistics'],
 'Data engineering':['Data preparation','SQL','PyMuPDF'],
 'Data preparation':['Data engineering','Data analysis'],
 'Databases':['SQL','MySQL','SQL Server','PostgreSQL'],
 'SQL':['MySQL','SQL Server','PostgreSQL'],
 '.NET':['ASP.NET Core','C#','Entity Framework Core'],
 'Web development':['MVC','PHP','HTML','JavaScript','ASP.NET Core'],
 'Explainable AI':['SHAP']
}
const trusted=x=>['A','B'].includes(x.grade)&&Boolean(String(x.source||'').trim())&&x.published!==false
const generic=new Set(['Artificial intelligence','Computer science','Bachelor’s degree','Research experience','Publications','Research writing','Software projects','Teaching','Postgraduate degree'])
const canonical=skill=>lexicon.find(([key])=>norm(key)===norm(skill))?.[0]||terms(skill)[0]||skill
const known=new Map()
function support(x,requirement){
 const name=requirement.name
 if(!trusted(x)||x.kind==='proposal')return 0
 if(x.kind==='education'){
  if(['Computer science','Bachelor’s degree'].includes(name))return /pursuing|enrolled|student|undergraduate/i.test(requirement.quote)||name==='Computer science'?2:1
  return 0
 }
 if(x.kind==='interest')return 0
 if(name==='Research experience'&&['paper','dataset','manuscript'].includes(x.kind))return x.kind==='manuscript'?1:2
 if(name==='Research writing'&&['paper','manuscript'].includes(x.kind))return 1
 if(name==='Publications'&&x.kind==='paper')return /\bpublished\b/i.test(x.status)&&!/not published/i.test(x.status)?2:1
 if(name==='Software projects'&&x.kind==='project'&&x.category.includes('software'))return 2
 if(name==='Teaching'&&x.kind==='teaching')return 2
 const skills=known.get(x)
 if(skills.includes(name))return ['manuscript','skill'].includes(x.kind)?1:2
 if(relatives[name]?.some(s=>skills.includes(s)))return 1
 // Domain evidence is useful for topical fit but does not establish professional expertise.
 if(['Energy systems','Cybersecurity','Bangla','Computer vision','Natural language processing','Explainable AI'].includes(name)&&patterns[name].test(norm(x.title)))return 1
 return 0
}
const lane={
 research:{paper:10,dataset:8,project:4,manuscript:5,award:4,certificate:1,teaching:1},
 ml:{project:10,dataset:7,paper:5,manuscript:1,award:2,certificate:1},
 software:{project:10,certificate:4,award:2,teaching:1},
 data:{dataset:18,project:10,paper:3,certificate:5,award:2}
}
function assess(record,analysis){
 const {category,requirements}=analysis
 const domain=record.category.includes(category)
 const relevance=requirements.map(q=>({...q,level:support(record,q)})).filter(q=>q.level&&q.name!=='Bachelor’s degree'&&q.name!=='Computer science')
 const specific=relevance.filter(q=>!generic.has(q.name))
 const requested=requirements.some(q=>!generic.has(q.name)&&lexicon.some(([k])=>k===q.name))
 const relevanceScore=relevance.reduce((sum,q)=>sum+(generic.has(q.name)?1:3)*weight[q.priority]*q.level,0)
 const strength=Math.max(0,Math.min(5,Number(record.strength)||0))
 const methods=Math.min(unique(record.skills).length,4)
 const contribution=record.bullets.some(b=>/\b(?:built|implemented|designed|trained|compared|developed|evaluated|analyzed|validated|extracted|presented|deployed|released|classified|tested)\b/i.test(b))
 const outcome=record.bullets.some(b=>/\d[%.,\d]|\b(?:published|deployed|selected|accepted|presented|validated)\b/i.test(b))
 // A specific task shared by the evidence and the vacancy can distinguish
 // specialists from records with many general tools.
 const taskPairs=[
  /image embeddings?|few.shot|resnet/i, /text classification|hate speech|bangla/i,
  /object detection|object detectors/i, /load.shedding|electricity demand/i,
  /user management|user workflows/i, /inventory|billing/i
 ]
 const brief=[analysis.role,...analysis.responsibilities,...requirements.map(q=>q.quote)].join(' ')
 const detail=[record.title,...record.bullets,...record.skills].join(' ')
 const exactTask=taskPairs.find(re=>re.test(brief)&&re.test(detail))
 const score=(exactTask?60:0)+relevanceScore+strength*2+methods+Number(contribution)*2+Number(outcome)*3+(domain?9:0)+(lane[category][record.kind]||0)
 let eligible=trusted(record)&&record.kind in lane[category]&&(domain||specific.length>0)
 if(category==='software'&&record.kind==='project'&&!domain)eligible=false
 if(category==='data'&&['project','dataset','paper'].includes(record.kind)&&!domain)eligible=false
 if(record.kind==='teaching'&&!relevance.some(q=>q.name==='Teaching'))eligible=false
 if(record.kind==='certificate'&&!specific.length)eligible=false
 if(record.kind==='award'&&!/dean|scholar/i.test(record.title)&&!specific.length)eligible=false
 if(requested&&!specific.length&&!['award'].includes(record.kind))eligible=false
 const reason=!trusted(record)?'Unconfirmed or unsupported evidence':record.kind==='proposal'?'Proposal only':record.kind==='interest'?'Interest only, excluded from technical skills':
  relevance.length?(exactTask?'Specific task match · ':'')+relevance.map(q=>(q.level===1?'Related to ':'')+q.name+' ('+q.priority+')').join(', '):
  eligible?'Relevant academic or project evidence for this track':'No supported role-specific contribution'
 return {...record,eligible,selected:false,score:trusted(record)?score:0,reason,fit:specific.map(q=>q.name),direct:specific.filter(q=>q.level===2).map(q=>q.name)}
}

export function rank(analysis,records){
 known.clear()
 for(const x of records)known.set(x,unique(x.skills.map(canonical)))
 const matches=analysis.requirements.map(q=>{
  const evidence=records.map(x=>({id:x.id,level:support(x,q)})).filter(v=>v.level).sort((a,b)=>b.level-a.level)
  return {...q,state:evidence[0]?.level===2?'strong':evidence.length?'partial':'missing',ids:evidence.map(x=>x.id)}
 })
 const candidates=records.map(r=>assess(r,analysis)).sort((a,b)=>b.score-a.score)
 const covered=new Set(),counts={},picked=[]
 const limits={paper:analysis.category==='research'?2:1,project:analysis.category==='research'?2:3,manuscript:1,dataset:1,teaching:1,award:1,certificate:1}
 const choices=candidates.filter(x=>x.eligible&&x.kind!=='award')
 for(let i=0;i<4&&choices.length;i++){
  // Reward complementary coverage instead of repeating the same stack four times.
  const value=x=>x.score+x.direct.filter(t=>!covered.has(t)).length*7
  choices.sort((a,b)=>value(b)-value(a))
  const next=choices.shift()
  if((counts[next.kind]||0)>=limits[next.kind]){i--;continue}
  if(/ae25(?:11|25)$/.test(next.id)&&picked.some(x=>/ae25(?:11|25)$/.test(x.id))){i--;continue}
  if(next.kind==='manuscript'&&!next.fit.length){i--;continue}
  if(picked.length>=2&&!next.fit.length&&next.kind==='project'){i--;continue}
  next.selected=true
  picked.push(next)
  counts[next.kind]=(counts[next.kind]||0)+1
  next.direct.forEach(t=>covered.add(t))
 }
 const award=candidates.find(x=>x.kind==='award'&&x.eligible)
 if(award&&picked.length<4&&analysis.category==='research')award.selected=true
 const skills=selectedSkills(analysis,picked)
 known.clear()
 return {candidates,matches,skills}
}

export function selectedSkills(analysis,selection){
 const required=analysis.requirements.map(q=>q.name)
 const evidence=selection.filter(x=>trusted(x)&&['project','paper','dataset','certificate','skill'].includes(x.kind))
 const all=unique(evidence.flatMap(x=>x.skills)).filter(s=>s&&!/research\s*gate/i.test(s))
 const importance=skill=>{
  const at=required.indexOf(canonical(skill))
  return at===-1?Infinity:at
 }
 return all.sort((a,b)=>importance(a)-importance(b)).slice(0,9)
}
