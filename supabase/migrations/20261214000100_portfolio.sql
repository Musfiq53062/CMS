create schema folio_private;
create table folio_private.owners(email text primary key);
revoke all on schema folio_private from public,anon,authenticated;
create function public.folio_admin() returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from auth.users u join folio_private.owners a on lower(u.email)=a.email
 where u.id=auth.uid() and u.email_confirmed_at is not null and u.deleted_at is null and (u.banned_until is null or u.banned_until<now()))
$$;
revoke execute on function public.folio_admin() from public,anon;
grant execute on function public.folio_admin() to authenticated;
create table public.folio_items(
 id uuid primary key default gen_random_uuid(),
 kind text not null check(kind in ('projects','publications')),
 title text not null check(length(trim(title)) between 1 and 240),
 label text not null, body text not null, link text default '' check(link='' or link like 'https://%'),
 media text default '' check(media='' or media ~ '^[a-f0-9-]+[.](pdf|png|jpg|webp)$'),
 published boolean not null default false, created_at timestamptz default now()
);
alter table public.folio_items enable row level security;
revoke all on public.folio_items from public,anon,authenticated;
grant select on public.folio_items to anon;
grant select,insert,update,delete on public.folio_items to authenticated;
create policy folio_read on public.folio_items for select to anon,authenticated using(published);
create policy folio_write on public.folio_items for all to authenticated using((select public.folio_admin())) with check((select public.folio_admin()));
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
 values('folio-files','folio-files',false,5242880,array['application/pdf','image/jpeg','image/webp','image/png']);
create policy folio_upload on storage.objects for all to authenticated using(bucket_id='folio-files' and (select public.folio_admin())) with check(bucket_id='folio-files' and (select public.folio_admin()));
create policy folio_download on storage.objects for select to anon,authenticated using(bucket_id='folio-files' and exists(select 1 from public.folio_items i where i.published and i.media=storage.objects.name));
