// Provenance-locked interpretations of the live records. Never promote an unreviewed item.
const all = ['research', 'ml', 'software', 'data']
const science = ['research', 'ml']
const engineering = ['software']
const publicSite = 'https://cms-musfiq53062.vercel.app'
const github = 'https://github.com/Musfiq53062'
const cv = publicSite + '/cv'
const about = publicSite + '/about'
const year2026 = '2026'

function entry(kind, status, grade, category, strength, skills, bullets, year = '', source = '') {
  return {kind, status, grade, category, strength, skills:skills ? skills.split('|') : [], bullets, year, source}
}
function project(skills, bullets, strength=3, source='', category=engineering, grade='B', status='Academic project', year='') {
  return entry('project',status,grade,category,strength,skills,bullets,year,source)
}
function proposal(text, category=science) {
  return entry('proposal','Proposal', 'B',category,1,'',[text])
}
const catalogReviews={
  "f309ba41-512a-4f73-baa4-9ceeebae2511": 517767853,
  "b409ba41-512a-4f73-baa4-9ceeebae2520": 2153736365,
  "b409ba41-512a-4f73-baa4-9ceeebae2521": 1094690385,
  "f309ba41-512a-4f73-baa4-9ceeebae2513": 64799785,
  "10000000-0000-4000-8000-000000000007": 143275595,
  "b409ba41-512a-4f73-baa4-9ceeebae2525": 1632608446,
  "b409ba41-512a-4f73-baa4-9ceeebae2524": 2769832405,
  "f309ba41-512a-4f73-baa4-9ceeebae2514": 2020294038,
  "c309ba41-512a-4f73-baa4-9ceeebae2510": 702939152,
  "b409ba41-512a-4f73-baa4-9ceeebae2526": 1119982277,
  "b409ba41-512a-4f73-baa4-9ceeebae2529": 1166246671,
  "b409ba41-512a-4f73-baa4-9ceeebae2531": 1863779274,
  "b409ba41-512a-4f73-baa4-9ceeebae2528": 3284217561,
  "b409ba41-512a-4f73-baa4-9ceeebae2527": 1999013574,
  "b409ba41-512a-4f73-baa4-9ceeebae2530": 423727313,
  "c309ba41-512a-4f73-baa4-9ceeebae2516": 515829942
}
const reviewed = {
  '107': project('JavaScript|Supabase|Software engineering',['Built a private workspace for tracking research and retrieving answers from saved sources.'],4,github+'/LifeOs',engineering,'B'),
  f11: entry('paper','First author · Presented at i-COSTE 2026 · Paper 5090','A',science,5,'Machine learning|SHAP|Explainable AI|Classification|Research|Academic writing',[
    'Analyzed how supply constraints affected load-shedding severity across nine regions of Bangladesh using SHAP to interpret model predictions.',
    'Presented the findings in Cox’s Bazar on 2 November 2026.'
  ],year2026,'https://vpc.aiub.edu/Files/student-research/Explainable_Machine_Learning_for_Regional_Load-Shedding_Severity_Classification_Using_Supply-Side_Co.html'),
  f13: entry('dataset','First contributor · Published on Mendeley Data · DOI 10.17632/yp5y4thtfm.1','A',science,5,'Python|PyMuPDF|Regular expressions|Data extraction|Data cleaning|Data validation|Data engineering|Data analysis|Research',[
    'Extended historical electricity records by extracting fields from Bangladesh Power Development Board reports with Python, PyMuPDF and regular expressions.',
    'Standardized dates and checked regional totals before merging 2,428 daily records across 45 variables for the 2019–2026 release.'
  ],year2026,'https://doi.org/10.17632/yp5y4thtfm.1'),
  f14: project('C#|.NET|MySQL|SQL|Windows Forms|Database design|Software engineering',[
    'Built a C# Windows Forms application with separate workflows for administrators, pharmacists and sellers.',
    'Connected inventory, sales and billing operations to a MySQL database.'
  ],5,github+'/Pharmacy_Management_System_CSharp',engineering,'A'),
  f15: project('ESP8266|Blynk|IoT|Embedded systems',['Connected an ESP8266 to a Blynk dashboard to monitor plant sensor readings remotely.']),
  b20: entry('paper','Second author · Accepted for oral presentation at ICCIT 2026 · Paper 1610','B',science,4,'Machine learning|Deep learning|Classification|Explainable AI|Cybersecurity|Research|Ensemble learning',[
    'Co-authored a comparison of ensemble and deep learning models for multi-class cyber-attack detection, examining model size and interpretability.'
  ],year2026,cv),
  b21: entry('paper','Third author · Accepted for oral presentation at ICCIT 2026 · Paper 2253','B',science,4,'Research|Classification|Data analysis',[
    'Investigated whether regional electricity demand and supply indicators distinguish days with national load shedding from days without it.'
  ],year2026,cv),
  b22: entry('manuscript','Second author · Manuscript in preparation','B',science,3,'Natural language processing|NLP|Text classification|Research',[
    'Investigating whether joint emotion and hate speech classification improves recognition of underrepresented classes in Bangla text.'
  ]),
  b23: entry('manuscript','Journal manuscript in preparation','B',science,3,'Computer vision|Research|Object detection',[
    'Studying how image correction affects detection quality and inference time under adverse visual conditions.'
  ]),
  b24: project('Computer vision|Deep learning|ResNet-18|Few-shot learning|Image classification|Research',[
    'Contributed to a team prototype that classified canine eye conditions using prototype learning on ResNet-18 image embeddings.',
    'Presented the PawSight poster at AIUB IRPC after the team advanced to the second round, one of 30 selected from 156 submissions.'
  ],5,cv,science,'A','Team research prototype · AIUB IRPC',year2026),
  b25: project('Python|pandas|NumPy|scikit-learn|Machine learning|SHAP|Explainable AI|Feature engineering|Model evaluation|Classification|Data analysis|Ensemble learning|Data visualization|Macro-F1',[
    'Engineered lagged supply constraints, rolling summaries and demand-to-generation ratios for three-class severity prediction across nine regional series.',
    'Evaluated a soft-voting ensemble with scikit-learn and interpreted predictions using SHAP. The model achieved 92.24% accuracy and 0.7766 macro-F1 on a random split.'
  ],5,github+'/Load-Shedding-Severity-Classification',science,'B','Research project',year2026),
  b26: project('C#|.NET|ASP.NET Core|MVC|Entity Framework Core|SQL Server|SQL|Backend development',[
    'Implemented user management in ASP.NET Core MVC, separating controllers, models and views.',
    'Used Entity Framework Core to persist user records in SQL Server.'
  ],5,github+'/dotnet_lab',engineering,'A','Coursework'),
  b27: project('PHP|MVC|Web development|JSON|Backend development',[
    'Developed library and student management applications using PHP MVC and database operations.',
    'Handled sessions, cookies, JSON data and file uploads in web coursework.'
  ],4,github+'/WTechSpring_25-26',engineering,'A','Coursework'),
  b28: project('Digital logic|Bitwise operations',['Designed a PIN comparison circuit with bitwise logic, comparators and flip-flops.'],3,github+'/SmartDoorLockUsingBitwiseAuthentication'),
  b29: project('Web development',['Collaborated on an online store for a Web Technologies group assignment.'],2,'https://github.com/BorobhaiRion/Webtech-Group-4'),
  b30: project('MATLAB|Simulation|Digital communications',['Simulated digital modulation schemes in MATLAB to compare bit error rates under noise.'],3,github+'/DATA-COM-LAB-REPORTS',['research','software']),
  b31: project('Machine learning|NLP|Natural language processing|Text classification|Logistic regression|SVM|Naive Bayes|Model evaluation',[
    'Compared Naive Bayes, logistic regression and linear support vector machines on Bangla hate speech and emotion classification tasks.'
  ],4,'',science,'B','Research project'),
  c10: project('JavaScript|Supabase|PostgreSQL|Vercel|Web development|GitHub|SQL|Row-level security',[
    'Deployed a JavaScript portfolio and résumé builder on Vercel with an owner-only editor and a public research archive.',
    'Used PostgreSQL row-level security in Supabase to restrict editing and keep drafts private.'
  ],5,github+'/CMS',engineering,'A','Deployed application',year2026),
  c11: project('C#|MySQL|SQL',['Built a C# desktop application to track inventory, customers, transactions and billing in MySQL.']),
  c12: project('Java|MySQL|SQL|Object-oriented programming',['Modeled restaurant operations with Java objects and stored application records in MySQL.']),
  c13: project('HTML|CSS|JavaScript|MySQL|Web development|Authentication',['Built a bilingual management interface with Bangla and English views, user authentication and MySQL records.']),
  c14: project('MVC|ASP.NET Core|.NET',['Organized an ASP.NET Core application around models, views and controllers.'],2,github+'/dotnet_lab'),
  c15: project('HTML|CSS|JavaScript|Frontend development',['Implemented form validation, quantity-based totals and coupon handling in a JavaScript product management page.']),
  c16: project('React|TypeScript|GitHub Pages|Frontend development',['Organized portfolio entries into reusable React components with TypeScript and project filters for deployment on GitHub Pages.'],4,'https://github.com/musfiqurrahmanse-hash/musfiqur-rahman-portfolio'),
  c17: proposal('Proposed a system to track inventory records and stock movements.',engineering),
  c18: project('C++|OpenGL|Computer graphics',['Implemented rendering and game interaction in a C++ graphics project using OpenGL.']),
  c19: project('OpenGL|Computer graphics',['Composed an outdoor scene using geometric primitives in OpenGL.'],2),
  c20: project('Verilog|Digital logic',['Implemented counters and explored sequential logic and finite-state machines in Verilog.']),
  c21: project('Networking|VLAN|NAT|OSPF|EIGRP|RIP',['Simulated VLANs, trunking and network address translation and compared routing protocols in lab exercises.']),
  c22: project('8086 assembly',['Used bit masks, shifts and conditional jumps to manipulate 8086 registers and process hexadecimal input.'],2),
  c23: project('Algorithms|Artificial intelligence|Genetic algorithms',['Applied a genetic algorithm to the five-queens problem and explored breadth-first search, depth-first search, A* and alpha-beta pruning.'],3,'',all),
  c24: project('Algorithms|Dynamic programming',['Solved longest common subsequence and knapsack problems using dynamic programming.']),
  c25: proposal('Proposed a study of the detection quality and latency trade-off when processing degraded surveillance images.'),
  c26: proposal('Proposed a study of sensor data for distinguishing faults from attacks in cyber-physical systems.'),
  c27: proposal('Proposed evaluating how reliably uncertainty identifies fault and attack classifications that require review.')
}

// A content check, never an authentication mechanism. A changed source requires review.
function fingerprint(item) {
  const input = JSON.stringify([item.kind,item.title,item.label,item.body])
  let hash = 2166136261
  for (let i=0;i<input.length;i++) hash = Math.imul(hash ^ input.charCodeAt(i),16777619)
  return hash >>> 0
}
const expanded = {
  "b409ba41-512a-4f73-baa4-9ceeebae2520": 2648617642,
  "b409ba41-512a-4f73-baa4-9ceeebae2521": 4007505298,
  "b409ba41-512a-4f73-baa4-9ceeebae2522": 888254238,
  "b409ba41-512a-4f73-baa4-9ceeebae2523": 3791843888,
  "b409ba41-512a-4f73-baa4-9ceeebae2524": 3098712887,
  "b409ba41-512a-4f73-baa4-9ceeebae2525": 3853716351,
  "b409ba41-512a-4f73-baa4-9ceeebae2526": 3553015409,
  "b409ba41-512a-4f73-baa4-9ceeebae2527": 971801561,
  "b409ba41-512a-4f73-baa4-9ceeebae2528": 2669491876,
  "b409ba41-512a-4f73-baa4-9ceeebae2529": 4019252858,
  "b409ba41-512a-4f73-baa4-9ceeebae2530": 3478932697,
  "b409ba41-512a-4f73-baa4-9ceeebae2531": 267800588,
  "c309ba41-512a-4f73-baa4-9ceeebae2510": 759177669,
  "c309ba41-512a-4f73-baa4-9ceeebae2511": 1717309456,
  "c309ba41-512a-4f73-baa4-9ceeebae2512": 847129514,
  "c309ba41-512a-4f73-baa4-9ceeebae2513": 461341561,
  "c309ba41-512a-4f73-baa4-9ceeebae2514": 2967029807,
  "c309ba41-512a-4f73-baa4-9ceeebae2515": 4078626318,
  "c309ba41-512a-4f73-baa4-9ceeebae2516": 2537621572,
  "c309ba41-512a-4f73-baa4-9ceeebae2517": 4113016619,
  "c309ba41-512a-4f73-baa4-9ceeebae2518": 3201982442,
  "c309ba41-512a-4f73-baa4-9ceeebae2519": 640978003,
  "c309ba41-512a-4f73-baa4-9ceeebae2520": 1434170106,
  "c309ba41-512a-4f73-baa4-9ceeebae2521": 3829310322,
  "c309ba41-512a-4f73-baa4-9ceeebae2522": 1984081149,
  "c309ba41-512a-4f73-baa4-9ceeebae2523": 3398398176,
  "c309ba41-512a-4f73-baa4-9ceeebae2524": 2576374337,
  "c309ba41-512a-4f73-baa4-9ceeebae2525": 3589842815,
  "c309ba41-512a-4f73-baa4-9ceeebae2526": 4013596597,
  "c309ba41-512a-4f73-baa4-9ceeebae2527": 3957326541,
  "f309ba41-512a-4f73-baa4-9ceeebae2511": 8128052,
  "f309ba41-512a-4f73-baa4-9ceeebae2513": 4246198039,
  "f309ba41-512a-4f73-baa4-9ceeebae2514": 1983054875,
  "f309ba41-512a-4f73-baa4-9ceeebae2515": 319897414
}
const fingerprints = {
  'b409ba41-512a-4f73-baa4-9ceeebae2520': 2218835105,
  'b409ba41-512a-4f73-baa4-9ceeebae2521': 3281798420,
  'b409ba41-512a-4f73-baa4-9ceeebae2522': 2879193916,
  'b409ba41-512a-4f73-baa4-9ceeebae2523': 4098197048,
  'b409ba41-512a-4f73-baa4-9ceeebae2524': 2475627997,
  'b409ba41-512a-4f73-baa4-9ceeebae2525': 3212411356,
  'b409ba41-512a-4f73-baa4-9ceeebae2526': 2357496336,
  'b409ba41-512a-4f73-baa4-9ceeebae2527': 1139854597,
  'b409ba41-512a-4f73-baa4-9ceeebae2528': 136486478,
  'b409ba41-512a-4f73-baa4-9ceeebae2529': 1585756987,
  'b409ba41-512a-4f73-baa4-9ceeebae2530': 2138065849,
  'b409ba41-512a-4f73-baa4-9ceeebae2531': 803983118,
  'c309ba41-512a-4f73-baa4-9ceeebae2510': 2070341707,
  'c309ba41-512a-4f73-baa4-9ceeebae2511': 1657465829,
  'c309ba41-512a-4f73-baa4-9ceeebae2512': 2196964013,
  'c309ba41-512a-4f73-baa4-9ceeebae2513': 1389054729,
  'c309ba41-512a-4f73-baa4-9ceeebae2514': 513077180,
  'c309ba41-512a-4f73-baa4-9ceeebae2515': 2698334477,
  'c309ba41-512a-4f73-baa4-9ceeebae2516': 994528160,
  'c309ba41-512a-4f73-baa4-9ceeebae2517': 2712267563,
  'c309ba41-512a-4f73-baa4-9ceeebae2518': 1553373867,
  'c309ba41-512a-4f73-baa4-9ceeebae2519': 1606798747,
  'c309ba41-512a-4f73-baa4-9ceeebae2520': 1571501058,
  'c309ba41-512a-4f73-baa4-9ceeebae2521': 4122202120,
  'c309ba41-512a-4f73-baa4-9ceeebae2522': 3478073473,
  'c309ba41-512a-4f73-baa4-9ceeebae2523': 3532609469,
  'c309ba41-512a-4f73-baa4-9ceeebae2524': 611695374,
  'c309ba41-512a-4f73-baa4-9ceeebae2525': 797187296,
  'c309ba41-512a-4f73-baa4-9ceeebae2526': 3688569869,
  'c309ba41-512a-4f73-baa4-9ceeebae2527': 505495577,
  'f309ba41-512a-4f73-baa4-9ceeebae2511': 993407686,
  'f309ba41-512a-4f73-baa4-9ceeebae2513': 4245291937,
  'f309ba41-512a-4f73-baa4-9ceeebae2514': 692573353,
  'f309ba41-512a-4f73-baa4-9ceeebae2515': 497527384,
}

const qualifications = [
  ['deans',/Dean.s List honors at AIUB/i,'Dean’s List Honors, AIUB','award','','Named to the Dean’s List three times.'],
  ['scholarships',/General-grade scholarships at the PSC, JSC, SSC and HSC levels/i,'General-grade scholarships','award','2013–2021','Received scholarships at the PSC, JSC, SSC and HSC levels.'],
  ['sql',/HackerRank SQL \(Basic\) · March 2025/i,'SQL (Basic), HackerRank','certificate','2025','Credential ID 96F88018F5FA.'],
  ['aimd',/AIMD Symposium · AIUB · July 2026/i,'AIMD Symposium, AIUB','certificate','2026','Participated in the symposium on computing at the molecular scale.'],
  ['trust',/Trust, Transparency, and Optimization seminar · AIUB · April 2026/i,'Trust, Transparency, and Optimization, AIUB','certificate','2026','Attended a seminar on the adoption of AI systems.']
]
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
  const dataKeys=new Set(['f13','f14','b21','b25','b26','b27','c10'])
  const list=items.filter(x=>x.published===true)
  for(const row of list){
    const key=row.id.slice(0,1)+row.id.slice(-2)
    const source=publicSite+'/'+row.kind+'/'+row.id
    const checked=folioProfile.catalog
      ? catalogReviews[row.id]===fingerprint({...row,body:JSON.stringify([row.body,row.detail,row.url,row.demo])})
      : [fingerprints[row.id],expanded[row.id]].includes(fingerprint(row))
    if(!checked||!reviewed[key]){
      add(row.id,row.title,entry(row.kind==='publications'?'paper':'project','Needs review after source change','C',all,1,'',[],'',source))
      continue
    }
    const doc=reviewed[key]
    add(row.id,row.title,{...doc,category:[...doc.category,...(dataKeys.has(key)?['data']:[])],skills:[...doc.skills],bullets:[...doc.bullets],source:doc.source||source})
  }
  add('degree',profile.degree,entry('education','Expected graduation in 2027','A',all,5,'Computer science',['CGPA 3.93/4.00 at American International University–Bangladesh.'],'2027',cv))
  for(const [id,regex,title,kind,year,bullet] of qualifications){
    if(regex.test(folioProfile.honors||'')|| (id==='deans'&&folioProfile.honors?.includes('Dean’s List · AIUB · Recognized three times')))add(id,title,entry(kind,id==='sql'?'Certificate of accomplishment':kind==='award'?'Academic distinction':'Participation','B',id==='sql'?['software','ml','data']:all,id==='deans'?4:id==='sql'?3:2,id==='sql'?'SQL':'',[bullet],year,about))
  }
  if(folioProfile.teaching){
    const ok=folioProfile.teaching==="I taught school mathematics, science and ICT, and helped university students practice programming, data structures, databases and algorithms."||folioProfile.teaching==='Over roughly three years of private and peer tutoring, I’ve taught school mathematics, science and ICT, and helped university students work through programming, data structures, databases and algorithms.'
    add('teaching','Private and academic peer tutor',entry('teaching',ok?'Part-time · Approximately three years':'Needs review',ok?'B':'C',all,3,ok?'Teaching|Data structures|Algorithms|Databases':'',ok?['Tutored school students in mathematics, science and ICT and guided university peers through programming, data structures, algorithms and databases.']:[],'',about))
  }
  const skills=(folioProfile.skills||'').split(',').map(s=>s.trim())
  for(const skill of skills.filter(Boolean)){
    const supported=approvedSkills.includes(skill)
    add('skill:'+skill.toLowerCase(),skill,entry('skill',supported?'Listed in technical profile':'Needs review',supported?'B':'C',all,2,supported?skill:'',[],'',about))
  }
  for(const topic of topicList){
    add('interest:'+topic.toLowerCase(),topic,entry('interest','Research interest only','B',science,1,'',[],'','Candidate statement of research interests'))
  }
  add('awards-unconfirmed','Number of Dean’s Awards',entry('award','Conflicting counts across records','C',all,1,'',[],'','Academic directory and internship CVs'))
  add('unverified-employment','Prior professional internships',entry('project','No documented employment record','D',all,1,'',[],'','Portfolio audit'))
  return {profile,records}
}

