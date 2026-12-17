-- Raise every product price (Giovanni, 2026-12-17): active, archived, draft and coming-soon products alike.
--  • Gas hobs and range hoods: +18%
--  • Small appliances (blenders, air fryers, charcoal stoves), built-in ovens and the whole Sound System range: +20%
--  • Everything else (air conditioners, microwaves, solar): +15%
--  • price and compare_at_price (the crossed-out "was" price) both go up, so sale items keep their "Save %" badge.
--  • New prices are rounded to the nearest ₦1,000 (e.g. ₦310,000 +15% → ₦357,000).
--  • cost_price, past orders, coupons and the ₦1M free-delivery threshold are NOT changed. Product names are not touched.
--  • Every change is logged in product_price_history, so it can be undone (see the bottom of this file).
--  • Safe to re-run: new prices are always worked out from the ORIGINAL logged price, so prices never go up twice.
--    (If an earlier 15%-everywhere version of this file was already run, running this one corrects it.)
--
-- STEP 1 (optional, changes nothing): preview old vs new prices on the live database.
--   with pct as (
--     select p.id, case when c.slug in ('gas-hobs','range-hoods') then 18
--                       when c.slug in ('small-appliances','ovens','sound-system') or pc.slug = 'sound-system' then 20
--                       else 15 end as pct
--     from products p join categories c on c.id = p.category_id left join categories pc on pc.id = c.parent_id)
--   select p.sku, p.name, p.status, c.slug as category, x.pct,
--          coalesce(h.old_price, p.price) as old_price, round(coalesce(h.old_price, p.price) * (100 + x.pct) / 100000) * 1000 as new_price,
--          coalesce(h.old_compare_at_price, p.compare_at_price) as old_compare_at,
--          round(coalesce(h.old_compare_at_price, p.compare_at_price) * (100 + x.pct) / 100000) * 1000 as new_compare_at
--   from products p join categories c on c.id = p.category_id join pct x on x.id = p.id
--   left join product_price_history h on h.product_id = p.id and h.change_ref = 'raise-15pct-2026-12-17'
--   order by x.pct, p.status, p.sort_order, p.sku;
--   (If product_price_history doesn't exist yet, delete the "left join product_price_history" line and use p.price / p.compare_at_price.)
--
-- STEP 2: run this whole file.

begin;

create table if not exists public.product_price_history (
  id                   bigint generated always as identity primary key,
  product_id           uuid not null references public.products(id) on delete cascade,
  sku                  text not null,
  change_ref           text not null,
  old_price            numeric(12,2) not null,
  new_price            numeric(12,2) not null,
  old_compare_at_price numeric(12,2),
  new_compare_at_price numeric(12,2),
  changed_at           timestamptz not null default now(),
  unique (product_id, change_ref)
);
alter table public.product_price_history enable row level security;  -- admin/service only; no public policies

-- 1) Remember each product's original price (only once per product)
insert into public.product_price_history (product_id, sku, change_ref, old_price, new_price, old_compare_at_price, new_compare_at_price)
select p.id, p.sku, 'raise-15pct-2026-12-17', p.price, p.price, p.compare_at_price, p.compare_at_price
from public.products p
where not exists (select 1 from public.product_price_history h where h.product_id = p.id and h.change_ref = 'raise-15pct-2026-12-17');

-- 2) Work out the new price from the original price, by category
update public.product_price_history h
   set new_price            = round(h.old_price * (100 + x.pct) / 100000) * 1000,
       new_compare_at_price = round(h.old_compare_at_price * (100 + x.pct) / 100000) * 1000,
       changed_at           = now()
  from (select p.id, case when c.slug in ('gas-hobs','range-hoods') then 18
                          when c.slug in ('small-appliances','ovens','sound-system') or pc.slug = 'sound-system' then 20
                          else 15 end as pct
          from public.products p
          join public.categories c on c.id = p.category_id
          left join public.categories pc on pc.id = c.parent_id) x
 where x.id = h.product_id and h.change_ref = 'raise-15pct-2026-12-17';

-- 3) Apply it
update public.products p
   set price = h.new_price, compare_at_price = h.new_compare_at_price, updated_at = now()
  from public.product_price_history h
 where h.product_id = p.id and h.change_ref = 'raise-15pct-2026-12-17'
   and (p.price is distinct from h.new_price or p.compare_at_price is distinct from h.new_compare_at_price);

commit;

-- Check: every product with its category, old and new price
select h.sku, p.name, p.status, c.slug as category, h.old_price, p.price as new_price,
       round((p.price / nullif(h.old_price, 0) - 1) * 100, 1) as pct_up, h.old_compare_at_price, p.compare_at_price as new_compare_at_price
from public.product_price_history h
join public.products p on p.id = h.product_id
join public.categories c on c.id = p.category_id
where h.change_ref = 'raise-15pct-2026-12-17'
order by pct_up, p.status, p.sort_order, h.sku;

-- UNDO (only if needed): put the original prices back
--   update public.products p set price = h.old_price, compare_at_price = h.old_compare_at_price, updated_at = now()
--   from public.product_price_history h where h.product_id = p.id and h.change_ref = 'raise-15pct-2026-12-17';
--   delete from public.product_price_history where change_ref = 'raise-15pct-2026-12-17';
