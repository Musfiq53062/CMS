-- Duplicate prevention for both direct API and concurrent editor requests.
create unique index folio_items_kind_title_uq on public.folio_items(kind,lower(btrim(title)));
create unique index folio_sections_kind_title_uq on public.folio_sections(kind,lower(btrim(title)));
create unique index folio_sections_single_active_uq on public.folio_sections(kind)
 where published and verified and kind in ('profile','settings','resume');
