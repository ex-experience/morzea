-- MORZEA V8 catalog update. Target: uqvmmthvnllgllkyqguy.
begin;
do $guard$
begin
 if (select count(*) from public.morzea_products where code in ('01','02','03')) <> 3 then raise exception 'Unexpected catalog'; end if;
end;
$guard$;
alter table public.morzea_products alter column price_sar drop not null;
alter table public.morzea_products drop constraint morzea_products_status_check;
alter table public.morzea_products add constraint morzea_products_status_check check (status in ('draft','active','coming_soon','archived'));
alter table public.morzea_products add constraint morzea_products_public_price_check check ((status <> 'active' or price_sar is not null) and (status <> 'coming_soon' or price_sar is null));
update public.morzea_products set size_label='250g / 150g', subtitle_en='Moroccan black soap · MICRO LOT · 250g / 150g', subtitle_ar='صابون بلدي مغربي · MICRO LOT · 250g / 150g', status='active' where code='01';
update public.morzea_products set price_sar=null,status='coming_soon' where code in ('02','03');
alter policy morzea_products_public_read on public.morzea_products using (status in ('active','coming_soon'));
do $verify$
begin
 if not exists(select 1 from public.morzea_products where code='01' and status='active' and size_label='250g / 150g' and price_sar=110) then raise exception 'Soap verification failed'; end if;
 if (select count(*) from public.morzea_products where code in ('02','03') and status='coming_soon' and price_sar is null)<>2 then raise exception 'Coming soon verification failed'; end if;
end;
$verify$;
commit;
