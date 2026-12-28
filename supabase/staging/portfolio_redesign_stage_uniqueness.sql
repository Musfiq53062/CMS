-- Apply only to the approved isolated staging objects.
create unique index folio_stage_items_kind_title_uq on public.folio_stage_items(kind,lower(btrim(title)));
create unique index folio_stage_sections_kind_title_uq on public.folio_stage_sections(kind,lower(btrim(title)));
create unique index folio_stage_sections_single_active_uq on public.folio_stage_sections(kind)
 where published and verified and kind in ('profile','settings','resume');
