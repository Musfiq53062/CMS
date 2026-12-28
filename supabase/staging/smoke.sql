begin;
-- The role tests are fully rolled back. No actual messages or test records persist.
select set_config('request.jwt.claim.sub',(select u.id::text from auth.users u join folio_private.owners o on lower(u.email)=o.email where u.email_confirmed_at is not null limit 1),true) is not null as owner_claim_ready;
select set_config('request.jwt.claims',json_build_object('sub',current_setting('request.jwt.claim.sub'),'role','authenticated')::text,true) is not null as claims_ready;
set local role authenticated;
do $$ begin
 if not public.folio_admin() then raise exception 'owner authorization missing'; end if;
 if (select count(*) from public.folio_stage_items)<>10 then raise exception 'unexpected stage item count'; end if;
 insert into public.folio_stage_items(id,kind,title,label,body,link,media,published,portfolio_verified,portfolio_meta)
 values('fe000000-0000-4000-8000-000000000001','projects','Synthetic private test','Fixture','Synthetic private test record only.','','',false,false,'{}');
 if not exists(select 1 from public.folio_stage_items where id='fe000000-0000-4000-8000-000000000001') then raise exception 'owner insert missing'; end if;
 update public.folio_stage_items set title='Synthetic private update' where id='fe000000-0000-4000-8000-000000000001';
 if not found then raise exception 'owner update missing';end if;
 begin
 delete from public.folio_stage_items where id='fe000000-0000-4000-8000-000000000001';
 raise exception 'permanent delete allowed'; exception when insufficient_privilege then null; end;
end $$;
reset role;
select set_config('request.jwt.claim.sub','fe000000-0000-4000-8000-000000000099',true) is not null;
select set_config('request.jwt.claims','{"sub":"fe000000-0000-4000-8000-000000000099","role":"authenticated"}',true) is not null;
set local role authenticated;
do $$ begin
 if public.folio_admin() then raise exception 'nonowner elevated'; end if;
 if (select count(*) from public.folio_stage_items)<>10 then raise exception 'nonowner item visibility'; end if;
 if (select count(*) from public.folio_stage_sections)<>16 then raise exception 'nonowner section visibility';end if;
 update public.folio_stage_items set title='Unauthorized modification' where id='fe000000-0000-4000-8000-000000000001';
 if found then raise exception 'nonowner updated private row';end if;
 if (select count(*) from public.folio_stage_contact_messages)<>0 then raise exception 'nonowner contact visibility';end if;
end $$;
reset role;
set local role anon;
do $$ begin
 if (select count(*) from public.folio_stage_items)<>10 then raise exception 'anon item count';end if;
 if (select count(*) from public.folio_stage_items where kind='publications' and portfolio_meta->>'status'='Accepted')<>3 then raise exception 'incorrect accepted count';end if;
 if (select count(*) from public.folio_stage_items where portfolio_meta->>'category'='Dataset' and portfolio_meta->>'status'='Published')<>1 then raise exception 'incorrect dataset count';end if;
 if (select count(*) from public.folio_stage_sections)<>16 then raise exception 'anon section count';end if;
 begin
 perform count(*) from public.folio_stage_contact_messages;raise exception 'anon contact read allowed';
 exception when insufficient_privilege then null; end;
 begin
 insert into public.folio_stage_items(kind,title,label,body) values('projects','Unauthorized','Fixture','Unauthorized test');raise exception 'anon insert allowed';
 exception when insufficient_privilege then null; end;
 if not public.submit_folio_stage_message('Synthetic tester','synthetic@example.invalid','Test only','Rollback-only staging test message.','') then raise exception 'contact RPC rejected';end if;
 if not public.submit_folio_stage_message('Robot fixture','bot@example.invalid','Fixture','Rollback-only honeypot fixture.','spam') then raise exception 'honeypot response differs';end if;
end $$;
reset role;
do $$ begin
 if (select count(*) from public.folio_stage_contact_messages where email='synthetic@example.invalid')<>1 then raise exception 'valid contact not stored once';end if;
 if exists(select 1 from public.folio_stage_contact_messages where email='bot@example.invalid') then raise exception 'honeypot stored spam';end if;
end $$;
rollback;
select 'stage positive/negative RLS checks passed; rolled back' as outcome;
