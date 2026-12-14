// Only known evidence is eligible. A job description never supplies applicant facts.
const dictionary = {
 'Machine learning':['ml','machine learning','predictive modeling','classification','predictive modelling'],
 'Deep learning':['deep learning','neural networks','cnn','resnet','transformer','transformers'],
 'Computer vision':['computer vision','image processing','object detection','image classification'],
 'Natural language processing':['nlp','natural language processing','text classification','bangla'],
 'Explainable AI':['xai','explainable ai','explainable machine learning','model interpretability'],
 'Data analysis':['data analyst','analytics','data analysis','data analytics','data cleaning','data science'],
 'Data engineering':['data engineer','data engineering','etl','data extraction','data pipelines'],
 'Research':['research','researcher','research assistant','scientific writing','literature review'],
 'Software engineering':['software engineering','software engineer','software developer','software development'],
 'Web development':['web development','web developer','full stack','full-stack','backend','front end','frontend'],
 'SQL':['sql','relational databases','database management','databases','relational database'],
 'C#':['c#','c sharp','csharp'],'.NET':['.net','dotnet','asp.net core','asp.net'],
 'Entity Framework Core':['ef core','entity framework','entity framework core'],
 'Embedded systems':['embedded','iot','microcontroller','internet of things'],
 'Cybersecurity':['cybersecurity','cyber security','intrusion detection','cyber attack'],
 'Power systems':['energy','electricity','power systems','load shedding','load-shedding'],
 'Teaching':['teacher','teaching','tutoring','tutor','instructor','mentoring'],
 'Artificial intelligence':['ai','artificial intelligence'],
 'scikit-learn':['sklearn','scikit-learn','scikit learn']
}
for(const t of ['Python','Java','JavaScript','PHP','C++','HTML','CSS','MATLAB','MySQL','SQL Server','Git','GitHub','Docker','Linux','Excel','Power BI','Tableau','AWS','Kubernetes','React','TypeScript','Node.js','pandas','SHAP','OpenCV','PyTorch','TensorFlow','Verilog','ESP8266','MVC','PyMuPDF','Supabase','PostgreSQL','Vercel','WinForms','Windows Forms','LaTeX','NLP','API','Statistics','Data visualization','Figma','FastAPI','Django','Spark','R','Testing'])dictionary[t]??=[t.toLowerCase()]
delete dictionary.NLP
const related = {
 'Machine learning':['Artificial intelligence','Deep learning','Explainable AI','Computer vision','Natural language processing'],
 'Artificial intelligence':['Machine learning','Computer vision','Natural language processing','Deep learning'],
 'Data analysis':['Data engineering','SQL','pandas','Data visualization'],
 'Data engineering':['SQL','Data analysis','PyMuPDF'],
 'Software engineering':['Web development','.NET','Java','C#','PHP'],
 'Web development':['PHP','MVC','JavaScript','HTML','CSS'],
 'SQL':['MySQL','SQL Server','PostgreSQL'],'.NET':['C#','MVC','Entity Framework Core'],
 'Deep learning':['Computer vision','Natural language processing'],
 'Embedded systems':['ESP8266','Verilog']
}
function contains(text,word){
 const escaped=word.replace(/[.*+?^$()|[\]\\]/g,'\\$&')
 return new RegExp('(?:^|[^a-z0-9])'+escaped+'(?=$|[^a-z0-9])','i').test(text)
}
export function terms(text){
 return Object.keys(dictionary).filter(t=>dictionary[t].some(k=>contains(text,k)))
}
// Tags describe the work behind specific records. Never infer a skill solely from a vacancy.
const tags={
 'f309ba41-512a-4f73-baa4-9ceeebae2511':'Python Machine learning Research SHAP Explainable AI',
 'f309ba41-512a-4f73-baa4-9ceeebae2513':'Python Data engineering Data analysis Research PyMuPDF',
 'f309ba41-512a-4f73-baa4-9ceeebae2514':'Software engineering .NET C# MySQL SQL Windows Forms',
 'f309ba41-512a-4f73-baa4-9ceeebae2515':'IoT ESP8266',
 'b409ba41-512a-4f73-baa4-9ceeebae2520':'Cybersecurity Research Machine learning',
 'b409ba41-512a-4f73-baa4-9ceeebae2524':'Research Computer vision Deep learning',
 'b409ba41-512a-4f73-baa4-9ceeebae2525':'Machine learning Python SHAP Explainable AI',
 'b409ba41-512a-4f73-baa4-9ceeebae2526':'C# .NET SQL Server Entity Framework Core Software engineering',
 'b409ba41-512a-4f73-baa4-9ceeebae2527':'Web development PHP MVC',
 'b409ba41-512a-4f73-baa4-9ceeebae2531':'Natural language processing Machine learning'
}
export function analyze(job,items,profile){
 const requested=terms(job)
 const records=items.filter(x=>x.published).map(x=>({...x}))
 if(profile.teaching)records.push({title:'Private and academic peer tutor',body:profile.teaching,label:'Teaching',kind:'teaching',id:'tutoring'})
 const candidates=records.map(x=>{
  const known=terms([x.title,x.label,x.body,tags[x.id],x.kind==='publications'?'Research':''].join(' '))
  const direct=requested.filter(t=>known.includes(t))
  const near=requested.filter(t=>!direct.includes(t)&&related[t]?.some(v=>known.includes(v)))
  const genericOnly=direct.length===1 && direct[0]==='Research' && requested.length>1
  const score=genericOnly && !near.length?0:direct.length*5+near.length
  return {...x,known,direct,near,score}
 }).filter(x=>x.score>0).sort((a,b)=>b.score-a.score)
 const verified=terms(profile.skills||'')
 const match=requested.filter(t=>verified.includes(t)||candidates.some(c=>c.direct.includes(t)))
 return {requested,candidates,verified,match,gaps:requested.filter(t=>!match.includes(t))}
}
const clean=s=>String(s).split(/\r?\n/).filter(x=>!/research\s*gate/i.test(x)).join(' ').replace(/\s+/g,' ').trim()
export function resume(result,selected,contact,role){
 const rows=[]
 const add=(style,text)=>{const value=clean(text);if(value)rows.push({style,text:value})}
 add('name','Md. Musfiqur Rahman')
 add('body',['Dhaka, Bangladesh',contact.email,contact.phone].filter(Boolean).join(' | '))
 add('body','github.com/Musfiq53062 | linkedin.com/in/md-musfiqur-rahman-060623248')
 if(role)add('title','Target role: '+role)
 add('section','Education')
 add('title','American International University–Bangladesh')
 add('body','BSc in Computer Science and Engineering | Expected 2027 | CGPA 3.93/4.00')
 const skills=result.match.filter(t=>!['Research','Teaching','Power systems'].includes(t)&&(result.verified.includes(t)||selected.some(c=>c.direct.includes(t))))
 if(skills.length){add('section','Relevant skills');add('body',skills.join(', '))}
 const groups={projects:'Selected projects',publications:'Research',teaching:'Teaching experience'}
 const order=[...new Set(selected.map(x=>x.kind))]
 for(const kind of order){
  add('section',groups[kind])
  for(const x of selected.filter(v=>v.kind===kind)){
   add('title',x.title)
   if(kind==='publications'){
    const status=x.body.split('\n').find(s=>/author.*paper/i.test(s))
    add('body',x.label+(status?' | '+status:x.body.startsWith('Second author')?' | Second author':''))
   }else if(x.id.endsWith('ae2513')){
    add('body','Co-created a dataset of 2,428 records and 45 variables using Python and PyMuPDF to extract and validate daily power reports. Mendeley Data, DOI 10.17632/yp5y4thtfm.1.')
   }else add('body',x.body.split('\n')[0])
  }
 }
 return rows
}
