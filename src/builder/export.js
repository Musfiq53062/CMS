const utf8 = s => new TextEncoder().encode(s)
function crc32(data){
 let c=0xffffffff
 for(const b of data){
  c^=b
  for(let i=0;i<8;i++)c=c&1?0xedb88320^(c>>>1):c>>>1
 }
 return (c^0xffffffff)>>>0
}
function word(n){return [n&255,n>>>8&255]}
function dword(n){return [...word(n),...word(n>>>16)]}
// The three OpenXML parts are stored without compression for browser-only exports.
function zip(files){
 const local=[],directory=[]
 let offset=0,count=0
 for(const [name,content] of Object.entries(files)){
  const path=utf8(name),data=utf8(content)
  const fields=[20,0,0,0,0,0,0,0,33,0,...dword(crc32(data)),...dword(data.length),...dword(data.length),...word(path.length),0,0]
  const header=new Uint8Array([80,75,3,4,...fields,...path])
  local.push(header,data)
  directory.push(...[80,75,1,2,20,0,...fields,0,0,0,0,0,0,0,0,0,0,...dword(offset),...path])
  offset+=header.length+data.length
  count++
 }
 return new Blob([...local,new Uint8Array(directory),new Uint8Array([80,75,5,6,0,0,0,0,...word(count),...word(count),...dword(directory.length),...dword(offset),0,0])],{type:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'})
}
const xml=s=>s.replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g,'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
export function docx(rows){
 const paras=rows.map(({style,text})=>{
  const size={name:36,section:25,title:22,body:21}[style]
  return '<w:p><w:pPr>'+(style==='body'?'':'<w:keepNext/>')+'<w:spacing w:before="'+(style==='section'?165:25)+'" w:after="45"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial"/>'+(style==='body'?'':'<w:b/>')+'<w:sz w:val="'+size+'"/></w:rPr><w:t>'+xml(text)+'</w:t></w:r></w:p>'
 }).join('')
 return zip({
  '[Content_Types].xml':'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>',
  '_rels/.rels':'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>',
  'word/document.xml':'<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>'+paras+'<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="850" w:bottom="850" w:left="950" w:right="950"/></w:sectPr></w:body></w:document>'
 })
}
const escapeTex=s=>s.replace(/[\\{}$%&#_^~]/g,c=>({'\\':'\\textbackslash{}','^':'\\textasciicircum{}','~':'\\textasciitilde{}'}[c]||'\\'+c))
export function latex(rows){
 return ['% Compile with XeLaTeX','\\documentclass[11pt,a4paper]{article}','\\usepackage[margin=18mm]{geometry}','\\usepackage{fontspec}','\\setmainfont{TeX Gyre Heros}','\\setlength{\\parindent}{0pt}','\\setlength{\\parskip}{4pt}','\\pagestyle{empty}','\\begin{document}','\\raggedright',...rows.map(({style,text})=>({name:'{\\Large\\bfseries ',section:'\\medskip{\\large\\bfseries ',title:'{\\bfseries ',body:'{'}[style]+escapeTex(text)+'}\\par')),'\\end{document}'].join('\n')
}
