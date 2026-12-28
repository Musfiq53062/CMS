// Remote URL import is owner-only. Public users can still paste/upload job text.
// Never forward the owner token, cookies, credentials, request headers, or
// links extracted from an imported document to a remote job page.
import { resolve4 } from 'node:dns/promises'
import { BlockList, isIP } from 'node:net'
import http from 'node:http'
import https from 'node:https'

const block = new BlockList()
for (const [base, prefix] of [
  ['0.0.0.0',8], ['10.0.0.0',8], ['100.64.0.0',10], ['127.0.0.0',8],
  ['169.254.0.0',16], ['172.16.0.0',12], ['192.0.0.0',24], ['192.0.2.0',24],
  ['192.88.99.0',24], ['192.168.0.0',16], ['198.18.0.0',15], ['198.51.100.0',24],
  ['203.0.113.0',24], ['224.0.0.0',4], ['240.0.0.0',4], ['168.63.129.16',32]
]) block.addSubnet(base,prefix,'ipv4')

const maxBytes = 3 * 1024 * 1024
class InputError extends Error {}
const rejectURL = () => { throw new InputError('Use a public HTTP or HTTPS job page with a domain name and no credentials or secret query parameters.') }
const credentialParameter=/(?:token|password|passphrase|credential|signature|secret|api[-_]?key|access[-_]?key|x-amz-|x-goog-|session|oauth|bearer|jwt|sso)|^(?:auth|key|sig|code|pwd|sas)$/i

export function publicURL(input) {
  if(typeof input !== 'string' || input.length > 2048) rejectURL()
  let url
  try { url = new URL(input) } catch { rejectURL() }
  const host = url.hostname
  if(!['https:','http:'].includes(url.protocol) || url.port || url.username || url.password ||
     isIP(host) || host.length > 253 || !host.includes('.') ||
     !host.split('.').every(s => /^[a-z0-9-]{1,63}$/i.test(s)) ||
     /\.(local|localhost|internal|home|lan|arpa|onion|invalid|test)$/i.test(host)) rejectURL()
  // Signed or authenticated URLs are not public job listings. Apply to every redirect.
  if([...url.searchParams.keys()].some(key=>credentialParameter.test(key))) rejectURL()
  url.hash = ''
  return url
}

export async function publicAddress(host, resolve = resolve4) {
  // IPv6-only destinations are unsupported. Never allow automatic family fallback.
  const addresses = await resolve(host)
  if(!addresses.length || addresses.some(ip=>isIP(ip)!==4 || block.check(ip,'ipv4'))) rejectURL()
  return addresses[0]
}

function requestPage(url, address, signal) {
  const client = url.protocol === 'https:' ? https : http
  return new Promise((resolve,reject)=>{
    // Connect only to the vetted address. The original hostname remains in
    // the Host header and TLS servername for certificate verification.
    const req = client.get(url, {
      agent:false, signal, family:4, autoSelectFamily:false,
      lookup:(_host,_options,done)=>done(null,address,4),
      headers:{'User-Agent':'PortfolioJobReader/1.0','Accept-Encoding':'identity',
        Accept:'text/html, text/plain, application/pdf, application/vnd.openxmlformats-officedocument.wordprocessingml.document'}
    }, resolve)
    req.on('error',reject)
  })
}

async function fetchPage(input,signal) {
  let url = publicURL(input)
  for(let hop=0;hop<=3;hop++){
    const address = await publicAddress(url.hostname)
    signal.throwIfAborted()
    const res = await requestPage(url,address,signal)
    if([301,302,303,307,308].includes(res.statusCode) && res.headers.location){
      res.destroy()
      const target = publicURL(new URL(res.headers.location,url).href)
      if(url.protocol === 'https:' && target.protocol !== 'https:') rejectURL()
      url = target
      continue
    }
    if(res.statusCode!==200){
      res.destroy()
      throw new InputError('The listing was unavailable. Paste the description or upload the circular.')
    }
    const mime = String(res.headers['content-type'] || '').split(';')[0].trim().toLowerCase()
    if(!['text/html','text/plain','application/xhtml+xml','application/pdf','application/vnd.openxmlformats-officedocument.wordprocessingml.document'].includes(mime) ||
       (res.headers['content-encoding'] && res.headers['content-encoding']!=='identity')){
      res.destroy()
      throw new InputError('Unsupported page format. Try uploading PDF, DOCX or TXT instead.')
    }
    if(Number(res.headers['content-length']) > maxBytes){
      res.destroy()
      throw new InputError('Remote file exceeds 3 MB. Use file upload instead.')
    }
    let bytes=0
    const chunks=[]
    for await (const chunk of res){
      bytes+=chunk.length
      if(bytes>maxBytes) throw new InputError('Page exceeds 3 MB. Paste the job text instead.')
      chunks.push(chunk)
    }
    return {mime, data:Buffer.concat(chunks)}
  }
  throw new InputError('Too many redirects. Paste the final listing URL instead.')
}

const excluded = new Set(['style','nav','script','noscript','iframe','template','svg','aside','footer','form','canvas','object','head'])
const breaks = new Set(['div','article','section','p','li','h1','h2','h3','h4','br','tr','dd','dt'])
function* walk(root,skip = new Set()){
  const stack = [root]
  let count=0
  while(stack.length){
    const n=stack.pop()
    if(++count>120000)throw new InputError('Page is too complex. Paste the job text instead.')
    if(skip.has(n.tagName))continue
    yield n
    const children=n.childNodes || []
    for(let i=children.length-1;i>=0;i--)stack.push(children[i])
  }
}
function visible(root){
  const out=[]
  for(const n of walk(root,excluded)){
    if(breaks.has(n.tagName))out.push('\n')
    if(n.nodeName==='#text')out.push(n.value.replace(/\s+/g,' '))
  }
  return out.join(' ').replace(/[ \t]+/g,' ').replace(/ *\n[ \n]*/g,'\n').trim()
}

export async function listing(html){
  const {parse,parseFragment}=await import('parse5')
  const tree=parse(html)
  let main,article
  for(const n of walk(tree)){
    if(n.tagName==='main')main??=n
    if(n.tagName==='article')article??=n
    if(n.tagName!=='script' || !n.attrs.some(a=>a.name==='type' && a.value.toLowerCase()==='application/ld+json'))continue
    let data
    try{data=JSON.parse(n.childNodes[0]?.value)}catch{continue}
    const postings=Array.isArray(data)?data:Array.isArray(data?.['@graph'])?data['@graph']:[data]
    const job=postings.find(x=>[x?.['@type']].flat().includes('JobPosting') && typeof x.description==='string')
    if(job){
      const org=job.hiringOrganization?.name
      return [job.title,typeof org==='string'?'Employer: '+org:'',job.description,job.responsibilities,job.qualifications,job.skills,job.educationRequirements,job.experienceRequirements]
        .filter(x=>typeof x==='string' && x.trim()).map(x=>visible(parseFragment(x))).join('\n')
    }
  }
  return visible(main || article || tree)
}

// Memory-only quota is defense in depth for the verified single-owner endpoint,
// not a distributed rate-limit guarantee. No token/IP or remote URL is logged.
const recent=[]
let active=0
function takeQuota(now=Date.now()){
  while(recent.length&&recent[0]<now-60000)recent.shift()
  if(recent.length>=8||active>=2)return false
  recent.push(now);active++
  return true
}
export async function ownerAuthorized(authorization,fetcher=fetch){
  if(typeof authorization!=='string'||!/^Bearer [A-Za-z0-9._~-]{10,8192}$/.test(authorization))return false
  const {SUPABASE_URL:url,SUPABASE_PUBLISHABLE_KEY:key}=process.env
  if(!/^https:\/\/[a-z0-9]+\.supabase\.co$/.test(url||'')||!key?.startsWith('sb_publishable_'))return false
  try{
    const response=await fetcher(url+'/rest/v1/rpc/folio_admin',{method:'POST',headers:{apikey:key,authorization,'Content-Type':'application/json'},body:'{}',signal:AbortSignal.timeout(5000),redirect:'error'})
    return response.ok&&await response.json()===true
  }catch{return false}
}

export default async function handler(req,res){
  res.setHeader('Cache-Control','no-store')
  res.setHeader('X-Content-Type-Options','nosniff')
  if(req.method!=='POST')return res.status(405).json({error:'POST required.'})
  const host=req.headers.host
  const expected=(/^localhost(:\d+)?$/.test(host)?'http://':'https://')+host
  const sameSite=typeof host==='string'&&/^[a-z0-9.:-]+$/i.test(host)&&(req.headers.origin ? req.headers.origin===expected :
    req.headers['sec-fetch-site']==='same-origin' && req.headers.referer?.startsWith(expected+'/'))
  if(!/^application\/json(?:;|$)/i.test(req.headers['content-type']||'') || !sameSite)
    return res.status(403).json({error:'Import from the résumé builder.'})
  // Origin and Fetch Metadata are browser safeguards, not authorization.
  // Reject unauthenticated caller before DNS or remote fetch.
  if(!await ownerAuthorized(req.headers.authorization))
    return res.status(403).json({error:'Remote URL imports require the verified owner session. Paste the circular or upload its file instead.'})
  try{publicURL(req.body?.url)}catch(error){return res.status(422).json({error:error.message})}
  if(!takeQuota()){
    res.setHeader('Retry-After','60')
    return res.status(429).json({error:'Remote import limit reached. Try again in a minute, paste the description or upload its file.'})
  }
  const controller=new AbortController()
  let timer
  try{
    const deadline=new Promise((_,reject)=>{timer=setTimeout(()=>{controller.abort();reject(new InputError('Job page timed out. Retry or paste the circular.'))},10000)})
    const {mime,data}=await Promise.race([fetchPage(req.body?.url,controller.signal),deadline])
    if(mime==='application/pdf'||mime.includes('wordprocessingml')){
      res.setHeader('Content-Type',mime)
      res.setHeader('Content-Disposition','attachment')
      return res.status(200).send(data)
    }
    const content=data.toString('utf8')
    const text=mime==='text/plain'?content:await listing(content)
    if(text.trim().length<30 || text.length>60000)throw new InputError('Could not isolate a readable circular. Paste up to 60,000 characters instead.')
    return res.status(200).json({text})
  }catch(error){
    return res.status(422).json({error:error instanceof InputError?error.message:'Could not read this public listing. Paste the circular or upload a file.'})
  }finally{clearTimeout(timer);active--}
}
