// Provenance-locked interpretations of the live records. Never promote an unreviewed item.
const all = ['research', 'ml', 'software', 'data']
const science = ['research', 'ml']
const engineering = ['software']
const publicSite = 'https://cms-musfiq53062.vercel.app'
const github = 'https://github.com/Musfiq53062'
const cv = publicSite + '/cv.pdf'
const about = publicSite + '/about'
const year2026 = '2026'

function entry(kind, status, grade, category, strength, skills, bullets, year = '', source = '') {
  return {kind, status, grade, category, strength, skills:skills ? skills.split('|') : [], bullets, year, source}
}
function project(skills, bullets, strength=3, source='', category=engineering, grade='B', status='Academic project', year='') {
  return entry('project',status,grade,category,strength,skills,bullets,year,source)
}
const reviewed = {
  f11: entry('paper','First author · Accepted and presented at i-COSTE 2026 · Paper 5090','A',science,5,'Machine learning|SHAP|Explainable AI|Classification|Research|Academic writing',[
    'Analyzed how supply constraints affected load-shedding severity across nine regions of Bangladesh using SHAP to interpret model predictions.',
    'Presented the accepted first-author paper at IEEE i-COSTE 2026.'
  ],year2026,'https://vpc.aiub.edu/Files/student-research/Explainable_Machine_Learning_for_Regional_Load-Shedding_Severity_Classification_Using_Supply-Side_Co.html'),
  f13: entry('dataset','First contributor · Published on Mendeley Data · DOI 10.17632/yp5y4thtfm.1','A',science,5,'Python|PyMuPDF|Regular expressions|Data extraction|Data cleaning|Data validation|Data engineering|Data analysis|Research',[
    'Extended historical electricity records by extracting fields from Bangladesh Power Development Board reports with Python, PyMuPDF and regular expressions.',
    'Standardized dates and checked regional totals before merging 2,428 daily records across 45 variables for the 2019–2026 release.'
  ],year2026,'https://doi.org/10.17632/yp5y4thtfm.1'),
  f14: project('C#|.NET|MySQL|SQL|Windows Forms|Database design|Software engineering',[
    'Developed a C#/.NET application for pharmacy operations with administrator, pharmacist and seller workflows.',
    'Used MySQL relational data access for pharmacy operations.'
  ],5,github+'/Pharmacy_Management_System_CSharp',engineering,'A'),
  b20: entry('paper','Second author · Accepted for oral presentation at ICCIT 2026 · Paper 1610','B',science,4,'Machine learning|Deep learning|Classification|Explainable AI|Cybersecurity|Research|Ensemble learning',[
    'Co-authored a comparison of ensemble and deep learning models for multi-class cyber-attack detection, examining model size and interpretability.'
  ],year2026,cv),
  b21: entry('paper','Third author · Accepted for oral presentation at ICCIT 2026 · Paper 2253','B',science,4,'Research|Classification|Data analysis',[
    'Investigated whether divisional electricity demand and supply indicators distinguish days with national load shedding from days without it.'
  ],year2026,cv),
  b24: project('Computer vision|Deep learning|ResNet-18|Few-shot learning|Image classification|Research',[
    'Contributed to a team prototype that classified canine eye conditions using prototype learning on ResNet-18 image embeddings.',
    'PawSight was selected among the top 30 of 156 submissions at AIUB IRPC 2026.'
  ],5,cv,science,'A','Team research prototype · AIUB IRPC',year2026),
  b25: project('Python|pandas|NumPy|scikit-learn|Machine learning|SHAP|Explainable AI|Feature engineering|Model evaluation|Classification|Data analysis|Ensemble learning|Data visualization|Macro-F1',[
    'Engineered lagged and rolling features for three-class severity prediction across nine regional electricity series.',
    'Used scikit-learn for classification and SHAP for explainable model predictions.'
  ],5,github+'/Load-Shedding-Severity-Classification',science,'B','Research project',year2026),
  b26: project('C#|.NET|ASP.NET Core|MVC|Entity Framework Core|SQL Server|SQL|Backend development',[
    'Implemented user management in ASP.NET Core MVC, separating controllers, models and views.',
    'Used Entity Framework Core to persist user records in SQL Server.'
  ],5,github+'/dotnet_lab',engineering,'A','Coursework'),
  b29: project('PHP|MySQL|JavaScript|Web development|Authentication|AJAX',['Contributed e-commerce features and integration to a group Web Technologies storefront, including MySQL schema, AJAX APIs, authentication and order processing.'],3,'https://github.com/BorobhaiRion/Webtech-Group-4'),
  c10: project('JavaScript|Supabase|PostgreSQL|Vercel|Web development|GitHub|SQL|Row-level security',[
    'Deployed a JavaScript portfolio and résumé builder on Vercel with an owner-only editor and a public research archive.',
    'Used PostgreSQL row-level security in Supabase to restrict editing and keep drafts private.'
  ],5,github+'/CMS',engineering,'A','Deployed application',year2026),
}

// A content check, never an authentication mechanism. A changed source requires review.
function fingerprint(item) {
  const input = JSON.stringify([item.kind,item.title,item.label,item.body])
  let hash = 2166136261
  for (let i=0;i<input.length;i++) hash = Math.imul(hash ^ input.charCodeAt(i),16777619)
  return hash >>> 0
}
const reviewedFingerprints = {
  "b409ba41-512a-4f73-baa4-9ceeebae2529": [
    4019252858,
    1348424908
  ],
  "f309ba41-512a-4f73-baa4-9ceeebae2513": [
    4246198039
  ],
  "b409ba41-512a-4f73-baa4-9ceeebae2524": [
    2682135282,
    3098712887
  ],
  "f309ba41-512a-4f73-baa4-9ceeebae2514": [
    1983054875,
    4221603063
  ],
  "c309ba41-512a-4f73-baa4-9ceeebae2510": [
    1019959314,
    759177669
  ],
  "b409ba41-512a-4f73-baa4-9ceeebae2525": [
    402362005,
    3853716351
  ],
  "b409ba41-512a-4f73-baa4-9ceeebae2526": [
    1056014040,
    3553015409
  ],
  "b409ba41-512a-4f73-baa4-9ceeebae2521": [
    4007505298,
    648664354
  ],
  "b409ba41-512a-4f73-baa4-9ceeebae2520": [
    2840697562,
    2648617642
  ],
  "f309ba41-512a-4f73-baa4-9ceeebae2511": [
    1012802651,
    8128052
  ]
}


const approvedSkills='Python|scikit-learn|SHAP|pandas|OpenCV|C#|.NET|SQL|MySQL|Java|PHP|JavaScript|Git'.split('|')
const topicList=['Artificial intelligence','Machine learning','Natural language processing','Computer vision','Graph theory','Vision-language models','Visual question answering']

export function evidence(items=[],folioProfile={}){
  const profile={
    name:'Md. Musfiqur Rahman',degree:'BSc in Computer Science and Engineering',
    university:'American International University–Bangladesh',cgpa:'3.93/4.00',
    graduation:'2027',location:'Dhaka, Bangladesh',email:'',phone:'',
    links:[github,'https://www.linkedin.com/in/md-musfiqur-rahman-060623248']
  }
  const records=[]
  function add(id,title,record){records.push({id,title,...record})}
  // Only records with demonstrated data extraction, analysis or SQL work belong in this lane.
  const dataKeys=new Set(['f13','f14','b21','b25','b26','c10'])
  const list=items.filter(x=>x.published===true&&x.portfolio_verified===true)
  for(const row of list){
    const key=row.id.slice(0,1)+row.id.slice(-2)
    const source=publicSite+'/'+row.kind+'/'+row.id
    if(!reviewedFingerprints[row.id]?.includes(fingerprint(row))||!reviewed[key]){
      add(row.id,row.title,entry(row.kind==='publications'?'paper':'project','Needs review after source change','C',all,1,'',[],'',source))
      continue
    }
    const doc=reviewed[key]
    add(row.id,row.title,{...doc,category:[...doc.category,...(dataKeys.has(key)?['data']:[])],skills:[...doc.skills],bullets:[...doc.bullets],source:doc.source||source})
  }
  add('degree',profile.degree,entry('education','Expected graduation in 2027','A',all,5,'Computer science',['CGPA 3.93/4.00 at American International University–Bangladesh.'],'2027',cv))
  add('deans','Three-time Dean’s List, AIUB',entry('award','Academic distinction','A',all,4,'',['Recognized on the Dean’s List three times.'],'',cv))
  const skills=(folioProfile.skills||'').split(',').map(s=>s.trim())
  for(const skill of skills.filter(Boolean)){
    const supported=approvedSkills.includes(skill)
    add('skill:'+skill.toLowerCase(),skill,entry('skill',supported?'Listed in technical profile':'Needs review',supported?'B':'C',all,2,supported?skill:'',[],'',about))
  }
  for(const topic of topicList){
    add('interest:'+topic.toLowerCase(),topic,entry('interest','Research interest only','B',science,1,'',[],'','Candidate statement of research interests'))
  }
  add('unverified-employment','Prior professional internships',entry('project','No documented employment record','D',all,1,'',[],'','Portfolio audit'))
  return {profile,records}
}
