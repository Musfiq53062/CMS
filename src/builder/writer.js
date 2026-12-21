import {selectedSkills} from './engine.js'

const sections={
 summary:'Professional Summary', education:'Education', skills:'Technical Skills', projects:'Projects',
 papers:'Conference Papers', research:'Research Experience', dataset:'Research Datasets',
 teaching:'Teaching Experience', awards:'Achievements', certificate:'Certifications',
 interests:'Research Interests', manuscript:'Manuscripts in Preparation'
}
const sequences={
 research:['summary','education','papers','research','dataset','manuscript','skills','interests','awards','certificate','teaching'],
 ml:['summary','skills','projects','dataset','papers','manuscript','education','awards','certificate','teaching','interests'],
 software:['summary','skills','projects','education','certificate','awards','teaching','papers','dataset','manuscript','interests'],
 data:['summary','skills','dataset','projects','education','certificate','papers','awards']
}
const intro={
 f11:'Presented first-author research on regional power shortages in Bangladesh, using SHAP to explain severity predictions.',
 b25:'Evaluated a voting ensemble for three-class load-shedding prediction and used SHAP to interpret its decisions.',
 f13:'Co-created an open electricity dataset by extracting daily power reports with Python and checking regional totals.',
 b24:'Applied prototype learning to ResNet-18 image embeddings to classify canine eye conditions from few examples.',
 b26:'Built database-backed user workflows with ASP.NET Core MVC, Entity Framework Core and SQL Server.',
 f14:'Developed inventory and billing workflows in C# and MySQL for three pharmacy staff roles.',
 c10:'Built a portfolio CMS with a browser-based résumé editor, private administration and database access policies.',
 b27:'Developed PHP applications with database operations, session management and file uploads.',
 b20:'Co-authored research comparing ensemble and deep learning models for multi-class cyber-attack detection.',
 b21:'Studied how regional electricity indicators can help detect national load-shedding events.'
}
const key=x=>x.id[0]+x.id.slice(-2)
export function write(analysis,ranked,selectedIds,profile){
 const chosen=ranked.candidates.filter(x=>selectedIds.includes(x.id)&&['A','B'].includes(x.grade)&&String(x.source||'').trim()&&x.published!==false&&!['proposal','education'].includes(x.kind))
 const track=analysis.category, groups={}
 const add=(section,id,title,meta,bullets,sourceIds=[id])=>(groups[section]??=[]).push({id,title,meta,bullets,sourceIds})
 add('education','degree',profile.university,profile.degree+' | Expected '+profile.graduation+' | CGPA '+profile.cgpa,[])
 const work=chosen.filter(x=>['paper','dataset','project','teaching','manuscript'].includes(x.kind))
 const primary=work.find(x=>track==='research'?x.kind==='paper':track==='data'?x.kind==='dataset':x.kind==='project')||work[0]
 if(primary){
  const focus=selectedSkills(analysis,work).filter(x=>ranked.matches.some(m=>m.name.toLowerCase()===x.toLowerCase()&&m.state==='strong')).slice(0,2)
  const lead='Computer science and engineering undergraduate'+(focus.length?' with project experience in '+focus.map(x=>/^(Machine learning|Computer vision|Deep learning|Model evaluation|Data analysis|Image classification|Natural language processing|Data engineering|Data preparation|Explainable AI)$/.test(x)?x[0].toLowerCase()+x.slice(1):x).join(' and '):'')+'.'
  const sentence=(primary.id.length===36&&intro[key(primary)]&&!primary.custom)?intro[key(primary)]:primary.bullets[0]
  add('summary','summary','', '',[lead+' '+(sentence||'')],work.map(x=>x.id))
 }
 const skills=selectedSkills(analysis,chosen).filter(s=>!['Research','Software engineering','Academic writing','NLP'].includes(s))
 if(skills.length)add('skills','skills','','',[skills.join(', ')],chosen.filter(x=>skills.some(s=>x.skills.includes(s))).map(x=>x.id))
 for(const x of chosen){
  const section={project:track==='research'?'research':'projects',paper:'papers',dataset:'dataset',teaching:'teaching',certificate:'certificate',award:'awards',manuscript:'manuscript'}[x.kind]
  if(!section)continue
  const meta=[x.status,x.year&&!x.status.includes(x.year)?x.year:''].filter(Boolean).join(' · ')
  add(section,x.id,x.title,meta,x.bullets.slice(0,x.kind==='project'||x.kind==='dataset'?2:1))
 }
 const interests=chosen.filter(x=>x.kind==='interest')
 if(interests.length)add('interests','interests','','',[interests.map(x=>x.title).join(', ')],interests.map(x=>x.id))
 return {sections:sequences[track].filter(id=>groups[id]).map(id=>({id,title:sections[id],entries:groups[id]}))}
}
