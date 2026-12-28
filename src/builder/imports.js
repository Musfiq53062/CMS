// Files stay in this browser. Only the URL flow calls our same-origin server.
const maxFile=8*1024*1024
const maxText=60000
const maxXML=4*1024*1024
const utf8=new TextDecoder('utf-8',{fatal:true})

function clean(text){
  const value=text.replace(/\r\n?/g,'\n').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,'').replace(/\n{3,}/g,'\n\n').trim()
  if(value.length<12)throw new Error('Not enough readable text. For a scanned PDF, paste the circular or upload an OCR text copy.')
  if(value.length>maxText)throw new Error('The circular exceeds 60,000 characters. Paste the relevant sections instead.')
  return value
}

async function pdfText(bytes){
  const {getDocument,GlobalWorkerOptions}=await import('pdfjs-dist/build/pdf.mjs')
  GlobalWorkerOptions.workerSrc='/pdf.worker.min.mjs'
  const task=getDocument({data:bytes,isEvalSupported:false,useWorkerFetch:false,disableFontFace:true,enableXfa:false,
    useWasm:false,maxImageSize:10000000})
  let timer
  try{
    const extract=async()=>{
      const doc=await task.promise
      if(doc.numPages>40)throw new Error('Use a circular of 40 pages or fewer.')
      let out=''
      for(let i=1;i<=doc.numPages;i++){
        const page=await doc.getPage(i)
        const content=await page.getTextContent()
        let prev
        for(const item of content.items){
          if(typeof item.str!=='string')continue
          if(prev && !prev.hasEOL){
            const dy=Math.abs(item.transform[5]-prev.transform[5])
            const gap=item.transform[4]-prev.transform[4]-prev.width
            if(dy>Math.max(2,item.height*.55))out+='\n'
            else if(gap>Math.max(.9,item.height*.12))out+=' '
          }
          out+=item.str+(item.hasEOL?'\n':'')
          if(out.length>maxText+1000)throw new Error('The PDF is too long. Paste the relevant sections.')
          prev=item
        }
        out+='\n'
        page.cleanup()
      }
      return out
    }
    return await Promise.race([extract(),new Promise((_,reject)=>{
      timer=setTimeout(()=>reject(new Error('PDF extraction timed out. Paste the job description.')),20000)
    })])
  }catch(err){
    if(err.name==='PasswordException')throw new Error('Use an unlocked PDF or paste the circular.')
    if(/too long|40 pages|timed out/.test(err.message))throw err
    throw new Error('Could not read this PDF. Retry with a text-based PDF or paste the description.')
  }finally{
    clearTimeout(timer)
    await task.destroy().catch(()=>{})
  }
}

// Read only the main WordprocessingML part; never evaluate relationships,
// embedded files, HTML objects, macros or linked images.
export async function documentXML(bytes){
  const view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength)
  const u16=at=>view.getUint16(at,true),u32=at=>view.getUint32(at,true)
  const invalid=()=>{throw new Error('Invalid or protected DOCX. Save as a standard Word document and retry.')}
  let end=bytes.length-22
  while(end>=Math.max(0,bytes.length-65557) && u32(end)!==0x06054b50)end--
  if(end<Math.max(0,bytes.length-65557) || u16(end+4) || u16(end+6) || u16(end+10)>4096)invalid()
  let cursor=u32(end+16)
  for(let index=0;index<u16(end+10);index++){
    if(cursor+46>end || u32(cursor)!==0x02014b50)invalid()
    const nameLength=u16(cursor+28), name=bytes.subarray(cursor+46,cursor+46+nameLength)
    if(nameLength===17 && String.fromCharCode(...name)==='word/document.xml'){
      const method=u16(cursor+10), size=u32(cursor+20), plain=u32(cursor+24),offset=u32(cursor+42)
      if((u16(cursor+8)&1)||![0,8].includes(method)||plain>maxXML||offset+30>cursor||u32(offset)!==0x04034b50)invalid()
      const start=offset+30+u16(offset+26)+u16(offset+28)
      if(start+size>cursor || (method===0 && size!==plain))invalid()
      const data=bytes.subarray(start,start+size)
      if(!method)return utf8.decode(data)
      const stream=new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'))
      const reader=stream.getReader(),out=new Uint8Array(plain)
      let length=0
      while(true){
        const {done,value}=await reader.read()
        if(done)break
        if(length+value.length>plain){await reader.cancel();invalid()}
        out.set(value,length)
        length+=value.length
      }
      if(length!==plain)invalid()
      return utf8.decode(out)
    }
    cursor+=46+nameLength+u16(cursor+30)+u16(cursor+32)
  }
  invalid()
}

async function docxText(bytes){
  try{
    const xml=await documentXML(bytes)
    if(/<!DOCTYPE|<!ENTITY/i.test(xml))throw new Error()
    const tree=new DOMParser().parseFromString(xml,'application/xml')
    if(tree.querySelector('parsererror'))throw new Error()
    const result=[]
    const iterator=tree.createTreeWalker(tree.documentElement,NodeFilter.SHOW_ELEMENT)
    while(iterator.nextNode()){
      const node=iterator.currentNode
      if(node.localName==='t')result.push(node.textContent)
      else if(['p','br','cr'].includes(node.localName))result.push('\n')
      else if(node.localName==='tab')result.push(' ')
    }
    return result.join('')
  }catch{
    throw new Error('Could not read the DOCX. Save an unlocked document in Word or paste the text.')
  }
}

export async function readFile(file){
  if(!file?.size)throw new Error('Choose a non-empty file.')
  if(file.size>maxFile)throw new Error('Choose a file up to 8 MB.')
  const suffix=file.name.split('.').pop().toLowerCase()
  if(!['pdf','docx','txt','md'].includes(suffix))throw new Error('Use a PDF, DOCX or TXT circular.')
  const bytes=new Uint8Array(await file.arrayBuffer())
  if(suffix==='pdf')return clean(await pdfText(bytes))
  if(suffix==='docx')return clean(await docxText(bytes))
  let raw
  try{
    const encoding=bytes[0]===255&&bytes[1]===254?'utf-16le':bytes[0]===254&&bytes[1]===255?'utf-16be':'utf-8'
    raw=new TextDecoder(encoding,{fatal:true}).decode(bytes)
    if(raw.includes('\u0000'))throw new Error()
  }catch{throw new Error('Save this text as UTF-8 and retry.')}
  return clean(raw)
}

export async function readURL(url){
  // Same-origin endpoint verifies owner role before remote DNS/fetch.
  // Guest paste and local-file extraction remain available without sign-in.
  const authorization=sessionStorage.folioToken
  if(!authorization)throw new Error('Remote URL imports require the verified owner sign-in. Paste the job description or upload its file instead.')
  let response
  try{
    response=await fetch('/api/circular',{method:'POST',referrerPolicy:'same-origin',headers:{'Content-Type':'application/json',Authorization:'Bearer '+authorization},
      body:JSON.stringify({url:url.trim()}),signal:AbortSignal.timeout(16000),credentials:'omit'})
  }catch{throw new Error('Job page unavailable. Retry or paste the description.')}
  const mime=response.headers.get('content-type')||''
  if(response.ok && (mime.includes('application/pdf')||mime.includes('wordprocessingml'))){
    return readFile(new File([await response.blob()],mime.includes('pdf')?'circular.pdf':'circular.docx'))
  }
  const payload=await response.json().catch(()=>null)
  if(!response.ok || typeof payload?.text!=='string')throw new Error(payload?.error||'No readable listing. Paste the job description.')
  return clean(payload.text)
}
