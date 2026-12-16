create table public.cv_revisions(
 id uuid primary key default gen_random_uuid(), owner_id uuid not null default auth.uid() references auth.users(id),
 created_at timestamptz not null default now(), kind text not null check(kind in ('profile','application')),
 payload jsonb not null check(jsonb_typeof(payload)='object' and octet_length(payload::text)<1200000)
);
create index cv_revision_idx on public.cv_revisions(owner_id,kind,created_at desc);
alter table public.cv_revisions enable row level security;
revoke all on public.cv_revisions from public,anon,authenticated;
grant select,insert on public.cv_revisions to authenticated;
create policy cv_read on public.cv_revisions for select to authenticated using(owner_id=(select auth.uid()) and (select public.folio_admin()));
create policy cv_save on public.cv_revisions for insert to authenticated with check(owner_id=(select auth.uid()) and (select public.folio_admin()));
update public.folio_items set link='https://github.com/Musfiq53062/dotnet_lab' where id='b409ba41-512a-4f73-baa4-9ceeebae2526' and link='https://github.com/musfiqurrahmanse-hash/CMS';
update public.folio_items set link='https://github.com/Musfiq53062/WTechSpring_25-26' where id='b409ba41-512a-4f73-baa4-9ceeebae2527' and link='https://github.com/Musfiq53062/dotnet_lab';
update public.folio_items set link='https://github.com/Musfiq53062/DATA-COM-LAB-REPORTS' where id='b409ba41-512a-4f73-baa4-9ceeebae2530' and link='https://github.com/Musfiq53062/WTechSpring_25-26';
