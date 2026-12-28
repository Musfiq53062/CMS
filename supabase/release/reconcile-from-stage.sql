-- Run after the production schema migration but before its COMMIT.
-- The owner-approved, verified preview content is authoritative; no raw seed in Git.
do $$ begin
 if (select count(*) from public.folio_items)<>35 then raise exception 'Production inventory changed: reconcile before release';end if;
 if (select count(*) from public.folio_stage_items where published and portfolio_verified)<>10 then raise exception 'Staging collection changed';end if;
 if (select count(*) from public.folio_stage_items where published and portfolio_verified and kind='publications' and portfolio_meta->>'status'='Accepted')<>3 then raise exception 'Expected three accepted papers';end if;
 if (select count(*) from public.folio_stage_items where published and portfolio_verified and kind='publications' and portfolio_meta->>'status'='Published')<>0 then raise exception 'Unexpected published paper';end if;
 if (select count(*) from public.folio_stage_items where published and portfolio_verified and portfolio_meta->>'category'='Dataset' and portfolio_meta->>'status'='Published')<>1 then raise exception 'Expected one published dataset';end if;
 if (select count(*) from public.folio_stage_items where published and portfolio_verified and kind='projects' and portfolio_meta->>'category'<>'Dataset')<>6 then raise exception 'Expected six approved projects';end if;
 if (select count(*) from public.folio_stage_sections where published and verified)<>16 then raise exception 'Staging sections changed';end if;
 if (select count(*) from public.folio_stage_profile where id=1)<>1 or (select count(*) from public.folio_profile where id=1)<>1 then raise exception 'Profile inventory changed';end if;
 if exists(select 1 from public.folio_stage_items s where s.published and s.portfolio_verified and not exists(select 1 from public.folio_items p where p.id=s.id)) then raise exception 'Staging ID not in preserved production records';end if;
 -- Stage and production storage are isolated. A new or replaced attachment
 -- requires an explicitly reviewed promotion of the actual bytes. This release
 -- is intentionally limited to the approved inventory without bucket media.
 if exists(select 1 from public.folio_stage_items s join public.folio_items p on p.id=s.id
     where s.published and s.portfolio_verified and
       (nullif(s.media,'') is not null or nullif(p.media,'') is not null))
 or exists(select 1 from public.folio_stage_sections s where s.published and s.verified and nullif(s.data->>'media','') is not null)
 then raise exception 'Approved attachments require separate storage promotion';end if;
end $$;
-- Hide unapproved material without deleting, editing or overwriting its original text.
update public.folio_items p set published=false,portfolio_verified=false,portfolio_meta='{}'::jsonb
 where not exists(select 1 from public.folio_stage_items s where s.id=p.id and s.published and s.portfolio_verified);
-- Copy approved staged corrections, preserving original IDs/created_at and any existing media.
update public.folio_items p set
 kind=s.kind,title=s.title,label=s.label,body=s.body,link=s.link,published=true,
 portfolio_verified=true,portfolio_meta=s.portfolio_meta
 from public.folio_stage_items s
 where p.id=s.id and s.published and s.portfolio_verified;
insert into public.folio_sections(id,kind,title,data,verified,published,sort_order)
 select id,kind,title,data,verified,published,sort_order from public.folio_stage_sections where published and verified;
update public.folio_profile p set intro=s.intro,about=s.about,teaching=s.teaching,honors=s.honors,skills=s.skills
 from public.folio_stage_profile s where p.id=s.id;
alter table public.folio_items validate constraint folio_item_meta_shape;
alter table public.folio_items validate constraint folio_item_content_bounds;
alter table public.folio_items validate constraint folio_item_verified_metadata;
alter table public.folio_items validate constraint folio_item_public_gate;
do $$ begin
 if (select count(*) from public.folio_items)<>35 then raise exception 'Record loss';end if;
 if (select count(*) from public.folio_items where published and portfolio_verified)<>10 then raise exception 'Incorrect public inventory';end if;
 if (select count(*) from public.folio_sections where published and verified)<>16 then raise exception 'Incorrect section inventory';end if;
 if coalesce((select jsonb_array_length(prior_items) from folio_private.portfolio_redesign_backup_20261229 where release='portfolio-redesign-20261229'),0)<>35 then raise exception 'Backup not verified';end if;
 if exists(select 1 from folio_private.portfolio_redesign_backup_20261229 b cross join lateral jsonb_array_elements(b.prior_items) prior where b.release='portfolio-redesign-20261229' and not exists(select 1 from public.folio_items p where p.id=(prior->>'id')::uuid)) then raise exception 'Original record ID missing';end if;
end $$;
