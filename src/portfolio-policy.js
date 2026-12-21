// Shared public presentation rules; database/editor permissions remain unchanged.
export const datasetID='f309ba41-512a-4f73-baa4-9ceeebae2513'
const verifiedFallbacks={
 'b409ba41-512a-4f73-baa4-9ceeebae2524':'https://github.com/Musfiq53062/Pawsight'
}
const reservedOwners=new Set(['topics','orgs','marketplace','settings','search','collections','features','sponsors'])
export function repositoryURL(value){
 try{
  const url=new URL(String(value||'').trim())
  const segments=url.pathname.split('/').filter(Boolean)
  return url.protocol==='https:'&&url.hostname==='github.com'&&!url.port&&!url.username&&!url.password&&!url.search&&!url.hash&&
   segments.length===2&&!reservedOwners.has(segments[0].toLowerCase())&&segments.every(s=>/^[a-z0-9_.-]+$/i.test(s)&&s!=='.'&&s!=='..')
 }catch{return false}
}
export function selectPublicItems(items){
 return items.filter(row=>row.published===true).flatMap(row=>{
  if(row.kind!=='projects'||row.id===datasetID)return [row]
  if(repositoryURL(row.link))return [row]
  const link=verifiedFallbacks[row.id]
  return !row.link?.trim()&&link?[{...row,link}]:[]
 })
}
export const publicPath=row=>row.id===datasetID?'data':row.kind+'/'+row.id
