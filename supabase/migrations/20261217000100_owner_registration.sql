-- This Auth project is dedicated to the single-owner portfolio.
-- Reject registration before GoTrue can send mail for an unrelated address.
create function folio_private.require_owner_email()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from folio_private.owners where email = lower(new.email)) then
    raise exception 'Registration is restricted to the portfolio owner' using errcode = '42501';
  end if;
  return new;
end;
$$;
revoke all on function folio_private.require_owner_email() from public, anon, authenticated;
create trigger folio_owner_registration before insert on auth.users
for each row execute function folio_private.require_owner_email();
