import {Document,Paragraph,TextRun,Packer,ExternalHyperlink,LevelFormat,AlignmentType} from 'docx'
import { heavy,color,uri} from './documents.js'
import {measure} from './doc-pdf.js'

const styleNames={name:'Candidate name',contact:'Contact information',section:'Section heading',title:'Entry title',meta:'Publication details',body:'Body text',bullet:'Project bullet'}
const styleID=style=>'Cv'+style
function spans(row,theme) {
  if(row.style!=='contact')return [new TextRun(row.text)]
  return row.text.split(' | ').flatMap((token,i)=>{
    const link=uri(token)
    const run=new TextRun({text:token,font:theme.word,size:20,color:theme.accent})
    return [...(i?[new TextRun(' | ')]:[]),link?new ExternalHyperlink({link,children:[run]}):run]
  })
}
export async function word(doc,rows){
  const {theme}=await measure(doc,rows)
  const margin=Math.round(theme.margin*20)
  const paragraphStyles=Object.entries(styleNames).map(([style,name])=>({
    id:styleID(style),name,basedOn:'Normal',next:styleID('body'),quickFormat:true,
    run:{font:theme.word,size:theme.size[style]*2,bold:heavy(style),color:color(style,theme)},
    paragraph:{spacing:{before:Math.round(theme.gap[style]*20),after:0,line:Math.round(240*theme.leading/1.2)},widowControl:true}
  }))
  const children=rows.map((row,i)=>new Paragraph({
    style:styleID(row.style),
    keepLines:true,
    keepNext:rows[i+1]?.group===row.group,
    ...(row.style==='bullet'?{numbering:{reference:'cv-bullets',level:0}}:{}),
    children:spans(row,theme)
  }))
  const document=new Document({
    creator:doc.profile.name,title:doc.profile.name+' — Curriculum vitae',
    styles:{paragraphStyles},
    numbering:{config:[{reference:'cv-bullets',levels:[{
      level:0,format:LevelFormat.BULLET,text:'•',alignment:AlignmentType.LEFT,
      style:{paragraph:{indent:{left:260,hanging:240}},run:{font:theme.word}}
    }]}]},
    sections:[{properties:{page:{size:{width:11906,height:16838},margin:{top:margin,bottom:margin,left:margin,right:margin}}},children}]
  })
  return Packer.toBlob(document)
}
