-- Hide products that still have no real photo (Giovanni, 2026-12-12). Run AFTER 0011_nc_folder_review.sql.
-- Archived products disappear from the shop but stay in Admin → Products, where they can be set back to Active.
begin;
update products set status = 'archived' where sku in (
  -- Gas hobs
  'NC-202G','NC-406G','NC-5001-NEW','NC-5001G-PREV','NC-5002GS','NC-7606GE','NC-805G','NC-806G','NC-860','NC-862','NC-905G','NC-9001GE','NC-9001GED',
  -- Range hoods
  'NC-12','NC-E010-B','NC-E011-B','NC-E017-B'
);
commit;
-- Check: should list 17 archived products
select sku, name, status from products where status = 'archived' order by sku;
