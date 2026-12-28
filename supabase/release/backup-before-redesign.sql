-- Run inside the SAME transaction as the production schema and reconciler,
-- before ALTERing existing tables. Never expose or export this private snapshot.
-- Lock the inventory through commit: a simultaneous owner edit must not make
-- the rollback snapshot older than the rows actually reconciled. Stage remains
-- readable but cannot be edited until the cutover commits or rolls back.
lock table public.folio_items, public.folio_profile in access exclusive mode;
lock table public.folio_stage_items, public.folio_stage_sections, public.folio_stage_profile in share mode;
create table folio_private.portfolio_redesign_backup_20261229(
  release text primary key, captured_at timestamptz not null default now(),
  prior_items jsonb not null, prior_profile jsonb not null
);
alter table folio_private.portfolio_redesign_backup_20261229 enable row level security;
revoke all on folio_private.portfolio_redesign_backup_20261229 from public,anon,authenticated;
insert into folio_private.portfolio_redesign_backup_20261229(release,prior_items,prior_profile)
select 'portfolio-redesign-20261229',
       (select jsonb_agg(to_jsonb(i) order by i.id) from public.folio_items i),
       (select jsonb_agg(to_jsonb(p) order by p.id) from public.folio_profile p);
