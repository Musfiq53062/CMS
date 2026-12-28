import {environmentPath} from '../portfolio-environment.js'
const api=async(path,method='GET',data)=>{
 const r=await fetch(config.url+environmentPath('/rest/v1/'+path,config.stage===true),{method,cache:'no-store',headers:{apikey:config.key,Authorization:'Bearer '+sessionStorage.folioToken,'Content-Type':'application/json'},body:data&&JSON.stringify(data)})
 if(!r.ok)throw Error('Owner session unavailable. Sign in again.')
 return method==='GET'||path.startsWith('rpc')?r.json():null
}
export async function ownerAccess(){
 return Boolean(sessionStorage.folioToken)&&await api('rpc/folio_admin','POST',{}).catch(()=>false)
}
const bytes=s=>new TextEncoder().encode(s)
async function secret(password,salt){
 if(password.length<10)throw Error('Use at least 10 characters for the local passphrase.')
 const base=await crypto.subtle.importKey('raw',bytes(password),'PBKDF2',false,['deriveKey'])
 return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:600000,hash:'SHA-256'},base,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])
}
const pack=data=>Array.from(new Uint8Array(data))
export async function save(kind,payload,owner,password=''){
 if(owner)return api('cv_revisions','POST',{kind,payload})
 if(kind!=='application')throw Error('Sign in as the owner to edit the master profile.')
 const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12))
 const data=await crypto.subtle.encrypt({name:'AES-GCM',iv},await secret(password,salt),bytes(JSON.stringify(payload)))
 const buffer=new Uint8Array(data)
 let str=''
 for(let i=0;i<buffer.length;i+=16000)str+=String.fromCharCode(...buffer.subarray(i,i+16000))
 localStorage.setItem('cv-v3-'+crypto.randomUUID(),JSON.stringify({created_at:new Date().toISOString(),salt:pack(salt),iv:pack(iv),cipher:btoa(str)}))
}
export async function history(owner){
 if(owner)return api('cv_revisions?kind=eq.application&select=id,created_at&order=created_at.desc')
 return Object.keys(localStorage).filter(k=>k.startsWith('cv-v3-')).map(id=>({id,created_at:JSON.parse(localStorage.getItem(id)).created_at})).sort((a,b)=>b.created_at.localeCompare(a.created_at))
}
export async function restore(owner,id,password){
 if(owner)return (await api('cv_revisions?kind=eq.application&id=eq.'+encodeURIComponent(id)))[0].payload
 const {salt,iv,cipher}=JSON.parse(localStorage.getItem(id))
 const key=await secret(password,new Uint8Array(salt))
 try{return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:new Uint8Array(iv)},key,Uint8Array.from(atob(cipher),c=>c.charCodeAt(0)))))}
 catch{throw Error('Cannot decrypt this snapshot. Check the passphrase.')}
}
export async function loadCandidate(base,owner){
 if(!owner)return base
 const [saved]=await api('cv_revisions?kind=eq.profile&order=created_at.desc&limit=1')
 if(!saved)return base
 const {profile,overrides={}}=saved.payload
 const records=base.records.map(r=>overrides[r.id]?.basis===JSON.stringify(r)?overrides[r.id].record:r)
 return {...base,profile:{...base.profile,...profile},overrides,version:saved.id,records}
}
