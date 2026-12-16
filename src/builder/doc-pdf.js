import {PDFDocument, PDFString, rgb} from 'pdf-lib'
import fontkit from '@pdf-lib/fontkit'
import sans from '@fontsource/source-sans-3/files/source-sans-3-latin-400-normal.woff'
import sansBold from '@fontsource/source-sans-3/files/source-sans-3-latin-700-normal.woff'
import serif from '@fontsource/source-serif-4/files/source-serif-4-latin-400-normal.woff'
import serifBold from '@fontsource/source-serif-4/files/source-serif-4-latin-700-normal.woff'
import {heavy,themeFor,color,uri} from './documents.js'

const W=595.28,H=841.89
const features={liga:false,clig:false,kern:false}
const bytes=doc=>doc.template==='academic'?[serif,serifBold]:[sans,sansBold]
const cache=new Map()
const face=data=>{
  if(!cache.has(data))cache.set(data,fontkit.create(data))
  return cache.get(data)
}
function width(font,size,text){
  let units=0
  // PDF viewers use embedded advances, not browser kerning.
  for(const ch of text){
    const code=ch.codePointAt(0)
    if(!font.hasGlyphForCodePoint(code))throw new Error('Unsupported PDF character “'+ch+'”. Please transliterate this text.')
    units+=font.glyphForCodePoint(code).advanceWidth
  }
  return units*size/font.unitsPerEm
}
function wrap(text,limit,measure){
  const lines=[]
  let current=''
  for(let word of text.split(' ')){
    if(current && measure(current+' '+word)>limit){lines.push(current);current=''}
    while(measure(word)>limit){
      let n=1
      while(n<word.length && measure(word.slice(0,n+1))<=limit)n++
      lines.push(word.slice(0,n))
      word=word.slice(n)
    }
    current+=(current?' ':'')+word
  }
  if(current)lines.push(current)
  return lines
}

function paginate(rows,theme,fonts){
  const usable=H-2*theme.margin
  const groups=[]
  for(const row of rows){
    const size=theme.size[row.style]
    const bold=heavy(row.style)
    const indent=row.style==='bullet'?13:0
    const textWidth=str=>width(fonts[+bold],size,str)
    const fragments=wrap(row.text,W-theme.margin*2-indent,textWidth)
    const line=size*theme.leading
    const gap=theme.gap[row.style]
    const h=fragments.length*line+gap
    if(h>usable)throw new Error('Shorten this paragraph before exporting: '+row.text.slice(0,50)+'…')
    if(groups.at(-1)?.id!==row.group)groups.push({id:row.group,h:0,rows:[]})
    groups.at(-1).h+=h
    groups.at(-1).rows.push({...row,fragments,size,bold,indent,line,gap,h})
  }
  const pages=[[]]
  let y=0
  function next(){pages.push([]);y=0}
  for(const group of groups){
    if(y && y+Math.min(group.h,usable)>usable)next()
    for(const row of group.rows){
      if(y+row.h>usable)next()
      pages.at(-1).push({...row,y:H-theme.margin-y-row.gap-row.size})
      y+=row.h
    }
  }
  return {pages,theme}
}
export async function measure(doc,rows){
  const fonts=bytes(doc).map(face)
  const normal=paginate(rows,themeFor(doc),fonts)
  const target=Number(doc.length)===2?2:1
  if(normal.pages.length<=target)return normal
  const compact=paginate(rows,themeFor(doc,true),fonts)
  return compact.pages.length<normal.pages.length?compact:normal
}
function addLinks(document,page,text,x,y,size,font){
  let start=0
  for(const token of text.split(' | ')){
    const href=uri(token)
    if(href){
      const x0=x+width(font,size,text.slice(0,start))
      const annotation=document.context.obj({
        Type:'Annot',Subtype:'Link',Rect:[x0,y-2,x0+width(font,size,token),y+size],
        Border:[0,0,0],A:{Type:'Action',S:'URI',URI:PDFString.of(href)}
      })
      page.node.addAnnot(document.context.register(annotation))
    }
    start+=token.length+3
  }
}
export async function pdf(doc,rows){
  const {pages,theme}=await measure(doc,rows)
  const document=await PDFDocument.create()
  document.setTitle(doc.profile.name+' — Curriculum vitae')
  document.setLanguage('en')
  document.registerFontkit(fontkit)
  const fonts=await Promise.all(bytes(doc).map(data=>document.embedFont(data,{subset:true,features})))
  for(const block of pages){
    const page=document.addPage([W,H])
    for(const row of block){
      const font=fonts[+row.bold],size=row.size
      const ink=rgb(...color(row.style,theme).match(/../g).map(pair=>parseInt(pair,16)/255))
      for(const [i,text] of row.fragments.entries()){
        const y=row.y-i*row.line
        const x=theme.margin+row.indent
        if(row.indent && !i)page.drawText('•',{x:theme.margin+2,y,font,size,color:ink})
        page.drawText(text,{x,y,size,font,color:ink})
        if(row.style==='contact')addLinks(document,page,text,x,y,size,face(bytes(doc)[0]))
      }
    }
  }
  return new Blob([await document.save()],{type:'application/pdf'})
}
