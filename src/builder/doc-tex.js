import {heavy,color,uri} from './documents.js'
import {measure} from './doc-pdf.js'

// Escape all text, including braces, before introducing any control sequences.
const texEscape = text => text.replace(/[\\{}$%&#_^~]/g, c=>({
  '\\':'\\textbackslash{}','^':'\\textasciicircum{}','~':'\\textasciitilde{}'
}[c]||'\\'+c))
function contact(text){
  return text.split(' | ').map(token=>{
    const link=uri(token)
    const display=texEscape(token)
    return link&&/^[a-z0-9@./:+_-]+$/i.test(link)?'\\href{'+texEscape(link)+'}{'+display+'}':display
  }).join(' | ')
}
export async function tex(doc,rows){
  const {theme}=await measure(doc,rows)
  const out=[
    '% Compile with XeLaTeX',
    '\\documentclass[11pt,a4paper]{article}',
    '\\usepackage[margin='+theme.margin+'bp]{geometry}',
    '\\usepackage{fontspec}',
    '\\usepackage{xcolor}',
    '\\usepackage[hidelinks]{hyperref}',
    '\\setmainfont{'+theme.tex+'}[Ligatures=NoCommon]',
    '\\pagestyle{empty}',
    '\\setlength{\\parindent}{0pt}',
    '\\setlength{\\parskip}{0pt}',
    '\\setlength{\\emergencystretch}{2em}',
    '\\begin{document}',
    '\\raggedright'
  ]
  for(const [i,row] of rows.entries()){
    const style=row.style, size=theme.size[style]
    const text=style==='contact'?contact(row.text):texEscape(row.text)
    const lead=(size*theme.leading).toFixed(2)
    const indent=style==='bullet'?'\\hangindent=13bp\\hangafter=1\\makebox[13bp][l]{\\textbullet}':''
    if(i && rows[i-1].group===row.group)out.push('\\nopagebreak[4]')
    out.push('\\vspace{'+theme.gap[style]+'bp}'+
      '{\\fontsize{'+size+'bp}{'+lead+'bp}\\selectfont'+(heavy(style)?'\\bfseries':'')+
      '\\color[HTML]{'+color(style,theme)+'}\\interlinepenalty=10000 '+indent+text+'\\par}')
  }
  out.push('\\end{document}')
  return new Blob([out.join('\n')],{type:'application/x-tex;charset=utf-8'})
}
