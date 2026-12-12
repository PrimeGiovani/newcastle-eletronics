-- Already run on the live database on 2026-12-07.
-- Adds the photo to the 1.5HP Inverter AC White. The live product's model is NC 12SCSINV/Y,
-- so the earlier photo update (0007, which looked for NC 12SCSINV/L/Y) skipped it. Safe to re-run.
begin;
delete from product_images
 where product_id in (select id from products where slug in ('newcastle-1-5hp-inverter-split-ac-white-nc-12scsinv-y', 'newcastle-1-5hp-inverter-split-ac-white-nc-12scsinv-l-y'));
insert into product_images (product_id, url, alt, sort_order)
select id, '/products/photos/nc-12scsinv-l-y.webp', name, 0
  from products where slug in ('newcastle-1-5hp-inverter-split-ac-white-nc-12scsinv-y', 'newcastle-1-5hp-inverter-split-ac-white-nc-12scsinv-l-y');
update products
   set highlights = array['1.5HP cooling capacity','DC inverter compressor for lower power use','Wide voltage range: works from 150V to 285V','Quick cooling and low noise','Copper pipes','Automatic restart after a power cut','Eco-friendly R410a refrigerant']::text[]
 where slug in ('newcastle-1-5hp-inverter-split-ac-white-nc-12scsinv-y', 'newcastle-1-5hp-inverter-split-ac-white-nc-12scsinv-l-y');
commit;
