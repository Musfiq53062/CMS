// Generate only isolated staging DDL from the forward schema migration.
// Run from repository root: node supabase/staging/generate-stage.mjs
import { readFileSync,writeFileSync } from 'node:fs';
const main=new URL('../migrations/20261229000100_portfolio_redesign.sql',import.meta.url);
const output=new URL('./portfolio_redesign_stage.sql',import.meta.url);
let sql=readFileSync(main,'utf8');
sql=sql.slice(sql.indexOf('begin;'))
 .replace(/^\s*drop policy [^;]+;\s*$/gm,'')
 .replace(/^revoke execute on function public\.folio_admin\(\) from public,anon;\n^grant execute on function public\.folio_admin\(\) to authenticated;\n/gm,'')
 .replace(/-- Keep managed Supabase event trigger intact[\s\S]*?end \$\$;\n/,'')
 .replace(/\bfolio_(items|sections|profile|contact_messages|audit_log)\b/g,'folio_stage_$1')
 .replace(/folio_private\.portfolio_/g,'folio_private.portfolio_stage_')
 .replace(/create index folio_/g,'create index folio_stage_')
 .replace(/create policy folio_media_/g,'create policy folio_stage_media_')
 .replaceAll('folio-files','folio-stage-files')
 .replaceAll('submit_portfolio_message','submit_folio_stage_message')
 .replace('pg_advisory_xact_lock(626104,290001)','pg_advisory_xact_lock(626104,290002)');
const clone=`
-- Dedicated staging tables and bucket; no record content is copied by this SQL.
create table public.folio_stage_items (like public.folio_items including defaults including constraints including indexes);
create table public.folio_stage_profile (like public.folio_profile including defaults including constraints including indexes);
create table public.folio_stage_cv_revisions (like public.cv_revisions including defaults including constraints including indexes);
alter table public.folio_stage_cv_revisions add foreign key(owner_id) references auth.users(id);
alter table public.folio_stage_profile enable row level security;
alter table public.folio_stage_cv_revisions enable row level security;
revoke all on public.folio_stage_cv_revisions from public,anon,authenticated;
grant select(id,owner_id,created_at,kind,payload),insert(kind,payload) on public.folio_stage_cv_revisions to authenticated;
create policy stage_cv_read on public.folio_stage_cv_revisions for select to authenticated using(owner_id=(select auth.uid()) and (select public.folio_admin()));
create policy stage_cv_save on public.folio_stage_cv_revisions for insert to authenticated with check(owner_id=(select auth.uid()) and (select public.folio_admin()));
create policy stage_profile_read on public.folio_stage_profile for select to anon,authenticated using(true);
create policy stage_profile_edit on public.folio_stage_profile for update to authenticated using((select public.folio_admin())) with check((select public.folio_admin()));
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
 values('folio-stage-files','folio-stage-files',false,5242880,array['application/pdf','image/jpeg','image/webp','image/png']);
`;
sql=sql.replace('begin;','begin;\n'+clone);
writeFileSync(output,'-- Generated isolated staging mirror. Does not modify any live table/policy/function.\n-- Requires the pre-redesign production schema; apply only once in an approved staging setup.\n'+sql);
