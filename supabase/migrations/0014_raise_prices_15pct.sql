-- Raise every product price by 15% (Giovanni, 2026-12-17): active, archived, draft and coming-soon products alike.
--  • price and compare_at_price (the crossed-out "was" price) both go up 15%, so sale items keep the same "Save %" badge.
--  • New prices are rounded to the nearest ₦1,000 (e.g. ₦310,000 → ₦357,000).
--  • cost_price, past orders, coupons and the ₦1M free-delivery threshold are NOT changed.
--  • Product names are not touched.
--  • Every change is logged in product_price_history, so it can be undone (see the bottom of this file).
--  • Safe to re-run: if this increase is already logged, nothing happens (prices never go up twice).
--
-- STEP 1 (optional, changes nothing): preview old vs new prices on the live database.
--   select sku, name, status, price as old_price, round(price * 1.15 / 1000) * 1000 as new_price,
--          compare_at_price as old_compare_at, round(compare_at_price * 1.15 / 1000) * 1000 as new_compare_at
--   from products order by status, sort_order, sku;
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
  changed_at           timestamptz not null default now()
);
create index if not exists product_price_history_ref_idx on public.product_price_history(change_ref);
alter table public.product_price_history enable row level security;  -- admin/service only; no public policies

do $$
begin
  if exists (select 1 from public.product_price_history where change_ref = 'raise-15pct-2026-12-17') then
    raise notice 'The 15%% increase was already applied – nothing changed.';
    return;
  end if;

  insert into public.product_price_history (product_id, sku, change_ref, old_price, new_price, old_compare_at_price, new_compare_at_price)
  select id, sku, 'raise-15pct-2026-12-17',
         price, round(price * 1.15 / 1000) * 1000,
         compare_at_price, round(compare_at_price * 1.15 / 1000) * 1000
  from public.products;

  update public.products p
     set price = h.new_price, compare_at_price = h.new_compare_at_price, updated_at = now()
    from public.product_price_history h
   where h.product_id = p.id and h.change_ref = 'raise-15pct-2026-12-17';
end $$;

commit;

-- Check: every product with its old and new price
select h.sku, p.name, p.status, h.old_price, p.price as new_price, h.old_compare_at_price, p.compare_at_price as new_compare_at_price
from public.product_price_history h join public.products p on p.id = h.product_id
where h.change_ref = 'raise-15pct-2026-12-17'
order by p.status, p.sort_order, h.sku;

-- UNDO (only if needed): put the old prices back
--   update public.products p set price = h.old_price, compare_at_price = h.old_compare_at_price, updated_at = now()
--   from public.product_price_history h where h.product_id = p.id and h.change_ref = 'raise-15pct-2026-12-17';
--   delete from public.product_price_history where change_ref = 'raise-15pct-2026-12-17';
