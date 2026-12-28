/** Preview isolation: use only explicitly named staging objects. */
const tables=new Set(['folio_items','folio_sections','folio_contact_messages','folio_audit_log','folio_profile','cv_revisions'])
export function environmentPath(path,stage=false){
 if(!stage)return path
 return path.replace(/^\/rest\/v1\/([^/?]+)(?=\?|\/|$)/,(all,table)=>tables.has(table)?'/rest/v1/folio_stage_'+table.replace(/^folio_/, ''):all)
  .replace(/^\/rest\/v1\/rpc\/submit_portfolio_message(?=\?|$)/,'/rest/v1/rpc/folio_stage_submit_portfolio_message')
  .replace(/^(\/storage\/v1\/object(?:\/authenticated)?\/)folio-files(?=\/|$)/,'$1folio-stage-files')
}
