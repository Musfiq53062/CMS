-- Generated isolated staging mirror. Does not modify any live table/policy/function.
-- Requires the pre-redesign production schema; apply only once in an approved staging setup.
begin;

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


alter table public.folio_stage_items
  add column portfolio_meta jsonb not null default '{}'::jsonb,
  add column portfolio_verified boolean not null default false,
  add column updated_at timestamptz not null default now();

-- Private validation helpers: explicit search path; no dynamic SQL or network calls.
create function folio_private.portfolio_stage_safe_https(v text) returns boolean
language plpgsql immutable set search_path='' as $$
declare h text;
begin
  if v is null or length(v)>2048 or v !~ '^https://' or
     v ~ '[[:space:][:cntrl:]\\]' then return false; end if;
  h := lower(substring(v from '^https://([^/?#]+)'));
  if h is null or length(h)>253 or
     h !~ '^([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?[.])+[a-z]([a-z0-9-]{0,61}[a-z0-9])?$' or
     h ~ '[.](local|localhost|internal|home|lan|arpa|onion|invalid|test)$' then return false; end if;
  -- Reject credential-bearing or secret-like parameter names, including encoded names.
  if v ~* '[?&#][^=&#]*(token|password|secret|signature|credential|api[-_]?key|access[-_]?key)[^=&#]*='
     or v ~ '[?&#][^=&#]*%[^=&#]*=' then return false; end if;
  return true;
end $$;

create function folio_private.portfolio_stage_media_name(v text) returns boolean
language sql immutable set search_path='' as $$
 select coalesce(v ~ '^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}[.](pdf|png|jpg|webp)$',false)
$$;
create function folio_private.portfolio_stage_text(v text,n integer,required boolean default false) returns boolean
language sql immutable set search_path='' as $$
 select coalesce(length(v)<=n and (not required or length(btrim(v))>0) and
   regexp_replace(v,E'[\\n\\r\\t]','','g') !~ '[[:cntrl:]]',false)
$$;

-- The schema vocabulary matches portfolio-admin.js. Values are typed JSON, never
-- arbitrary objects/HTML. Optional fields must still be valid when supplied.
create function folio_private.portfolio_stage_json_valid(doc jsonb,spec jsonb) returns boolean
language plpgsql immutable set search_path='' as $$
declare k text; val jsonb; rule text; typ text; lim integer; s text; n numeric;
begin
 if doc is null or jsonb_typeof(doc)<>'object' or octet_length(doc::text)>100000 then return false; end if;
 for k,val in select key,value from jsonb_each(doc) loop
  rule:=spec->>k;
  if rule is null then return false; end if;
  typ:=split_part(rule,':',1); lim:=nullif(split_part(rule,':',2),'')::integer;
  if typ='list' then
   if jsonb_typeof(val)<>'array' or jsonb_array_length(val)>300 then return false; end if;
   if exists(select 1 from jsonb_array_elements(val) x
     where jsonb_typeof(x)<>'string' or not folio_private.portfolio_stage_text(x #>> '{}',lim,true))
     or (select coalesce(sum(length(x #>> '{}')+1),0) from jsonb_array_elements(val) x)>lim+1
     then return false; end if;
  elsif typ='integer' then
   if jsonb_typeof(val)<>'number' then return false; end if;
   n:=(val #>> '{}')::numeric;
   if n<0 or n>lim or trunc(n)<>n then return false; end if;
  elsif typ='boolean' then
   if jsonb_typeof(val)<>'boolean' then return false; end if;
  else
   if jsonb_typeof(val)<>'string' then return false; end if;
   s:=val #>> '{}';
   if typ='text' then
    if not folio_private.portfolio_stage_text(s,lim,false) then return false; end if;
   elsif typ='url' then
    if not folio_private.portfolio_stage_safe_https(s) then return false; end if;
   elsif typ='portrait' then
    if s<>'/portrait.webp' and not folio_private.portfolio_stage_safe_https(s) then return false; end if;
   elsif typ='resume_url' then
    if s<>'/cv.pdf' and not folio_private.portfolio_stage_safe_https(s) then return false; end if;
   elsif typ='pdf' then
    if s<>'' and (not folio_private.portfolio_stage_media_name(s) or right(s,4)<>'.pdf') then return false; end if;
   elsif typ='doi' then
    if length(s)>240 or s !~* '^10[.][0-9]{4,9}/[a-z0-9._;()/:+%-]+$' then return false; end if;
   else return false;
   end if;
  end if;
 end loop;
 return true;
end $$;

create function folio_private.portfolio_stage_item_meta_valid(k text,m jsonb) returns boolean
language plpgsql immutable security definer set search_path='' as $$
declare common jsonb:='{"category":"text:160","status":"text:80","featured":"boolean","sort_order":"integer:1000000"}'; allowed jsonb;
begin
 if k='publications' then
  allowed:=common||'{"authorship":"text:240","venue":"text:240","doi":"doi","citation":"text:4000"}'::jsonb;
  if m->>'status'='Unverified / private' then allowed:=allowed||'{"technologies":"list:4000"}'::jsonb; end if;
 elsif k='projects' and m->>'category'='Dataset' then
  allowed:=common||'{"doi":"doi","record_count":"integer:1000000000","variable_count":"integer:1000000000","license":"text:160","citation":"text:4000"}'::jsonb;
 elsif k='projects' then
  allowed:=common||'{"technologies":"list:4000","live_url":"url"}'::jsonb;
 else return false; end if;
 if not folio_private.portfolio_stage_json_valid(m,allowed) then return false; end if;
 if m ? 'category' and not folio_private.portfolio_stage_text(m->>'category',160,true) then return false; end if;
 if k='publications' and m->>'category'='Dataset' then return false; end if;
 if m ? 'status' then
  if m->>'status'='Unverified / private' then return true; end if;
  if k='publications' then return m->>'status' in ('Draft','Under review','Accepted','Published','Rejected');
  elsif m->>'category'='Dataset' then return m->>'status' in ('Draft','Published');
  else return m->>'status' in ('Planned','In progress','Completed','Maintained','Archived','Coursework','Team prototype','Deployed'); end if;
 end if;
 return true;
end $$;

create function folio_private.portfolio_stage_item_public_ok(k text,m jsonb,source text) returns boolean
language plpgsql immutable security definer set search_path='' as $$
begin
 if not folio_private.portfolio_stage_item_meta_valid(k,m) or
    not folio_private.portfolio_stage_text(m->>'category',160,true) or
    not (m ? 'status') then return false; end if;
 if k='publications' then
  return m->>'status' in ('Accepted','Published') and
   folio_private.portfolio_stage_text(m->>'venue',240,true) and folio_private.portfolio_stage_text(m->>'authorship',240,true)
   and (m->>'status'<>'Published' or folio_private.portfolio_stage_safe_https(source));
 elsif m->>'category'='Dataset' then
  return m->>'status'='Published' and folio_private.portfolio_stage_safe_https(source);
 else
  return m->>'status' in ('Planned','In progress','Completed','Maintained','Coursework','Team prototype','Deployed');
 end if;
end $$;

-- NOT VALID retains all pre-existing rows, including published-but-unverified
-- flags and older long descriptions. The constraints apply to every new row and
-- UPDATE. Reconcile old rows before validating these constraints in a later migration.
alter table public.folio_stage_items
 add constraint folio_item_meta_shape check(folio_private.portfolio_stage_item_meta_valid(kind,portfolio_meta)) not valid,
 add constraint folio_item_content_bounds check(
   folio_private.portfolio_stage_text(title,240,true) and folio_private.portfolio_stage_text(label,160,true)
   and folio_private.portfolio_stage_text(body,12000,true)
   and (link is null or link='' or folio_private.portfolio_stage_safe_https(link))
   and (media is null or media='' or folio_private.portfolio_stage_media_name(media))) not valid,
 add constraint folio_item_verified_metadata check(not portfolio_verified or
   (folio_private.portfolio_stage_text(portfolio_meta->>'category',160,true) and portfolio_meta ? 'status' and portfolio_meta->>'status'<>'Unverified / private')) not valid,
 add constraint folio_item_public_gate check(not published or
   (portfolio_verified and folio_private.portfolio_stage_item_public_ok(kind,portfolio_meta,link))) not valid;

create function folio_private.portfolio_stage_section_data_valid(k text,d jsonb) returns boolean
language plpgsql immutable security definer set search_path='' as $$
declare spec jsonb;
begin
 case k
 when 'profile' then spec:='{"name":"text:160","headline":"text:240","intro":"text:2000","bio":"text:12000","location":"text:240","cgpa":"text:80","interests":"list:4000","photo_url":"portrait","cv_url":"resume_url"}';
 when 'skill' then spec:='{"items":"list:4000"}';
 when 'education' then spec:='{"institution":"text:240","degree":"text:240","result":"text:160","period":"text:160"}';
 when 'experience' then spec:='{"organization":"text:240","role":"text:240","period":"text:160","description":"list:12000"}';
 when 'award' then spec:='{"year":"text:80","description":"text:4000"}';
 when 'certification' then spec:='{"year":"text:80","description":"text:4000","url":"url"}';
 when 'social' then spec:='{"url":"url"}';
 when 'resume' then spec:='{"url":"resume_url","description":"text:2000","media":"pdf"}';
 when 'settings' then spec:='{"title":"text:160","description":"text:400","keywords":"list:2000"}';
 else return false; end case;
 if not folio_private.portfolio_stage_json_valid(d,spec) then return false; end if;
 if k='profile' then return folio_private.portfolio_stage_text(d->>'name',160,true);
 elsif k='education' then return folio_private.portfolio_stage_text(d->>'institution',240,true);
 elsif k='experience' then return folio_private.portfolio_stage_text(d->>'organization',240,true);
 elsif k='social' then return folio_private.portfolio_stage_safe_https(d->>'url');
 end if;
 return true;
end $$;

create table public.folio_stage_sections(
 id uuid primary key default gen_random_uuid(),
 kind text not null check(kind in ('profile','skill','education','experience','award','certification','social','resume','settings')),
 title text not null check(folio_private.portfolio_stage_text(title,240,true)),
 data jsonb not null default '{}'::jsonb,
 verified boolean not null default false,
 published boolean not null default false,
 sort_order integer not null default 1000 check(sort_order between 0 and 1000000),
 updated_at timestamptz not null default now(),
 constraint folio_section_data_shape check(folio_private.portfolio_stage_section_data_valid(kind,data)),
 constraint folio_section_public_gate check(not published or (verified and
  (kind<>'resume' or data ? 'url' or nullif(data->>'media','') is not null)))
);

create function folio_private.portfolio_stage_email_valid(v text) returns boolean
language sql immutable set search_path='' as $$
 select coalesce(length(v)<=254 and length(split_part(v,'@',1)) between 1 and 64
  and v ~* '^[a-z0-9.!#$%&''*+/=?^_`{|}~-]+@([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?[.])+[a-z][a-z0-9-]{1,62}$'
  and v !~ '[[:space:][:cntrl:]]',false)
$$;
create table public.folio_stage_contact_messages(
 id uuid primary key default gen_random_uuid(),
 name text not null check(folio_private.portfolio_stage_text(name,100,true) and length(btrim(name))>=2),
 email text not null check(folio_private.portfolio_stage_email_valid(email)),
 subject text not null check(folio_private.portfolio_stage_text(subject,150,true)),
 message text not null check(folio_private.portfolio_stage_text(message,2000,true) and length(btrim(message))>=10),
 status text not null default 'new' check(status in ('new','read','archived')),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);

create table public.folio_stage_audit_log(
 id uuid primary key default gen_random_uuid(),
 table_name text not null check(table_name in ('folio_stage_items','folio_stage_sections','folio_stage_profile','folio_stage_contact_messages')),
 record_id text not null,
 action text not null check(action in ('INSERT','UPDATE','PUBLISH','ARCHIVE','DELETE')),
 created_at timestamptz not null default now()
);
create index folio_stage_items_public_idx on public.folio_stage_items(kind,created_at desc) where published and portfolio_verified;
create index folio_stage_sections_public_idx on public.folio_stage_sections(kind,sort_order,id) where published and verified;
create index folio_stage_sections_sort_idx on public.folio_stage_sections(sort_order,id);
create index folio_stage_contact_status_idx on public.folio_stage_contact_messages(status,created_at desc);
create index folio_stage_contact_time_idx on public.folio_stage_contact_messages(created_at desc);
create index folio_stage_contact_sender_idx on public.folio_stage_contact_messages(lower(email),created_at desc);
create index folio_stage_audit_time_idx on public.folio_stage_audit_log(created_at desc);

create function folio_private.portfolio_stage_touch_revision() returns trigger
language plpgsql set search_path='' as $$
begin
 new.updated_at:=greatest(clock_timestamp(),old.updated_at+interval '1 microsecond');
 return new;
end $$;
create trigger folio_item_touch before update on public.folio_stage_items for each row execute function folio_private.portfolio_stage_touch_revision();
create trigger folio_section_touch before update on public.folio_stage_sections for each row execute function folio_private.portfolio_stage_touch_revision();
create trigger folio_contact_touch before update on public.folio_stage_contact_messages for each row execute function folio_private.portfolio_stage_touch_revision();

create function folio_private.portfolio_stage_audit_change() returns trigger
language plpgsql security definer set search_path='' as $$
declare event text:=tg_op; rid text; before_visible boolean; after_visible boolean;
begin
 if tg_op='DELETE' then rid:=old.id::text; else rid:=new.id::text; end if;
 if tg_op='UPDATE' and tg_table_name in ('folio_stage_items','folio_stage_sections') then
  before_visible:=coalesce((to_jsonb(old)->>'published')::boolean,false) and
   coalesce((to_jsonb(old)->>case when tg_table_name='folio_stage_items' then 'portfolio_verified' else 'verified' end)::boolean,false);
  after_visible:=coalesce((to_jsonb(new)->>'published')::boolean,false) and
   coalesce((to_jsonb(new)->>case when tg_table_name='folio_stage_items' then 'portfolio_verified' else 'verified' end)::boolean,false);
  if before_visible and not after_visible then event:='ARCHIVE';
  elsif not before_visible and after_visible then event:='PUBLISH'; end if;
 end if;
 insert into public.folio_stage_audit_log(table_name,record_id,action) values(tg_table_name,rid,event);
 return null;
end $$;
create trigger folio_items_audit after insert or update or delete on public.folio_stage_items for each row execute function folio_private.portfolio_stage_audit_change();
create trigger folio_sections_audit after insert or update or delete on public.folio_stage_sections for each row execute function folio_private.portfolio_stage_audit_change();
create trigger folio_profile_audit after update on public.folio_stage_profile for each row execute function folio_private.portfolio_stage_audit_change();
create trigger folio_contact_audit after insert or update or delete on public.folio_stage_contact_messages for each row execute function folio_private.portfolio_stage_audit_change();

-- Existing allowlisted, email-confirmed owner predicate remains the app's RPC contract.

alter table public.folio_stage_items enable row level security;
alter table public.folio_stage_sections enable row level security;
alter table public.folio_stage_contact_messages enable row level security;
alter table public.folio_stage_audit_log enable row level security;

-- Revoke broad project-level default ACLs on every new/existing exposed relation.
-- Grant only the needed columns/operations; no client DELETE/TRUNCATE on content.
revoke all on public.folio_stage_items,public.folio_stage_sections,public.folio_stage_contact_messages,public.folio_stage_audit_log,public.folio_stage_profile from public,anon,authenticated;
revoke update(intro,about,teaching,honors,skills) on public.folio_stage_profile from public,anon,authenticated;
grant select(id,kind,title,label,body,link,media,published,created_at,portfolio_meta,portfolio_verified,updated_at) on public.folio_stage_items to anon,authenticated;
grant insert(id,kind,title,label,body,link,media,published,portfolio_meta,portfolio_verified),
      update(kind,title,label,body,link,media,published,portfolio_meta,portfolio_verified) on public.folio_stage_items to authenticated;
grant select(id,kind,title,data,verified,published,sort_order,updated_at) on public.folio_stage_sections to anon,authenticated;
grant insert(id,kind,title,data,verified,published,sort_order),
      update(kind,title,data,verified,published,sort_order) on public.folio_stage_sections to authenticated;
grant select(id,name,email,subject,message,status,created_at,updated_at),update(status) on public.folio_stage_contact_messages to authenticated;
grant select(id,table_name,record_id,action,created_at) on public.folio_stage_audit_log to authenticated;
-- Keep the legacy résumé builder's approved public projection only. Future
-- columns will not be implicitly readable by anonymous users.
grant select(id,intro,about,teaching,honors,skills) on public.folio_stage_profile to anon,authenticated;
grant update(intro,about,teaching,honors,skills) on public.folio_stage_profile to authenticated;


create policy folio_public_read on public.folio_stage_items for select to anon using(published and portfolio_verified);
create policy folio_authenticated_read on public.folio_stage_items for select to authenticated using((published and portfolio_verified) or (select public.folio_admin()));
create policy folio_owner_insert on public.folio_stage_items for insert to authenticated with check((select public.folio_admin()));
create policy folio_owner_update on public.folio_stage_items for update to authenticated using((select public.folio_admin())) with check((select public.folio_admin()));

create policy sections_public_read on public.folio_stage_sections for select to anon using(published and verified);
create policy sections_authenticated_read on public.folio_stage_sections for select to authenticated using((published and verified) or (select public.folio_admin()));
create policy sections_owner_insert on public.folio_stage_sections for insert to authenticated with check((select public.folio_admin()));
create policy sections_owner_update on public.folio_stage_sections for update to authenticated using((select public.folio_admin())) with check((select public.folio_admin()));
create policy contact_owner_read on public.folio_stage_contact_messages for select to authenticated using((select public.folio_admin()));
create policy contact_owner_status on public.folio_stage_contact_messages for update to authenticated using((select public.folio_admin())) with check((select public.folio_admin()));
create policy audit_owner_read on public.folio_stage_audit_log for select to authenticated using((select public.folio_admin()));

-- Storage bucket remains private. Public reads require an approved row reference.
-- The client may upload a private pending UUID path before committing its row.


create policy folio_stage_media_public_read on storage.objects for select to anon using (
 bucket_id='folio-stage-files' and folio_private.portfolio_stage_media_name(name) and (
 exists(select 1 from public.folio_stage_items i where i.published and i.portfolio_verified and i.media=objects.name) or
 exists(select 1 from public.folio_stage_sections s where s.kind='resume' and s.published and s.verified and s.data->>'media'=objects.name)));
create policy folio_stage_media_authenticated_read on storage.objects for select to authenticated using (
 bucket_id='folio-stage-files' and ((select public.folio_admin()) or (folio_private.portfolio_stage_media_name(name) and (
 exists(select 1 from public.folio_stage_items i where i.published and i.portfolio_verified and i.media=objects.name) or
 exists(select 1 from public.folio_stage_sections s where s.kind='resume' and s.published and s.verified and s.data->>'media'=objects.name)))));
create policy folio_stage_media_owner_insert on storage.objects for insert to authenticated with check(
 bucket_id='folio-stage-files' and (select public.folio_admin()) and folio_private.portfolio_stage_media_name(name));
create policy folio_stage_media_owner_update on storage.objects for update to authenticated using(
 bucket_id='folio-stage-files' and (select public.folio_admin())) with check(
 bucket_id='folio-stage-files' and (select public.folio_admin()) and folio_private.portfolio_stage_media_name(name));
create policy folio_stage_media_owner_delete on storage.objects for delete to authenticated using(
 bucket_id='folio-stage-files' and (select public.folio_admin()) and
 not exists(select 1 from public.folio_stage_items i where i.media=objects.name) and
 not exists(select 1 from public.folio_stage_sections s where s.data->>'media'=objects.name));

-- Public inbox RPC is deliberately the only unauthenticated mutation. The single
-- transaction-scoped advisory lock serializes all sender/global throttle decisions.
-- No direct insert, recipient email or network/email side effect is exposed.
create function public.submit_folio_stage_message(p_name text,p_email text,p_subject text,p_message text,p_website text default '') returns boolean
language plpgsql security definer set search_path='' as $$
declare n text:=btrim(p_name); e text:=lower(btrim(p_email)); s text:=btrim(p_subject); m text:=btrim(p_message); t timestamptz;
begin
 if coalesce(btrim(p_website),'')<>'' then return true; end if;
 if not folio_private.portfolio_stage_text(n,100,true) or length(n)<2 or
    not folio_private.portfolio_stage_email_valid(e) or
    not folio_private.portfolio_stage_text(s,150,true) or
    not folio_private.portfolio_stage_text(m,2000,true) or length(m)<10 then
  raise exception using errcode='22023',message='Invalid contact message. Check the required fields and limits.';
 end if;
 perform pg_advisory_xact_lock(626104,290002);
 t:=clock_timestamp();
 if (select count(*) from public.folio_stage_contact_messages c where c.created_at>=t-interval '10 minutes')>=30
 or (select count(*) from public.folio_stage_contact_messages c where lower(c.email)=e and c.created_at>=t-interval '1 hour')>=3 then
  raise exception using errcode='P0001',message='Too many messages. Please try again later.';
 end if;
 insert into public.folio_stage_contact_messages(name,email,subject,message,status,created_at,updated_at) values(n,e,s,m,'new',t,t);
 return true;
end $$;
revoke all on function public.submit_folio_stage_message(text,text,text,text,text) from public,anon,authenticated;
grant execute on function public.submit_folio_stage_message(text,text,text,text,text) to anon,authenticated;

-- Helpers remain in the non-exposed schema. Only runtime checks needed by client
-- grants/RLS are executable; trigger routines are not callable by either role.
revoke all on function folio_private.portfolio_stage_safe_https(text),folio_private.portfolio_stage_media_name(text),
 folio_private.portfolio_stage_text(text,integer,boolean),folio_private.portfolio_stage_json_valid(jsonb,jsonb),
 folio_private.portfolio_stage_item_meta_valid(text,jsonb),folio_private.portfolio_stage_item_public_ok(text,jsonb,text),
 folio_private.portfolio_stage_section_data_valid(text,jsonb),folio_private.portfolio_stage_email_valid(text),
 folio_private.portfolio_stage_touch_revision(),folio_private.portfolio_stage_audit_change() from public,anon,authenticated;
grant execute on function folio_private.portfolio_stage_media_name(text) to anon,authenticated;
grant execute on function folio_private.portfolio_stage_safe_https(text),folio_private.portfolio_stage_text(text,integer,boolean),
 folio_private.portfolio_stage_json_valid(jsonb,jsonb),folio_private.portfolio_stage_item_meta_valid(text,jsonb),
 folio_private.portfolio_stage_item_public_ok(text,jsonb,text),folio_private.portfolio_stage_section_data_valid(text,jsonb),
 folio_private.portfolio_stage_email_valid(text) to authenticated;

commit;
