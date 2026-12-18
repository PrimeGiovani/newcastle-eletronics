-- Gas hob photos from the manufacturer's catalogue on a white background with the Newcastle logo (Dec 2026).
-- Replaces the photos of 9 live gas hobs, puts NC 202G, NC 5001G and NC 805G back on sale, and corrects NC 5001's
-- burners (4 gas + 1 electric, per the catalogue sheet). Run AFTER 0014. Safe to re-run.
-- Still archived on purpose: NC 806G, NC 862.
begin;
-- NC-202G
delete from product_images where product_id = (select id from products where sku = 'NC-202G') and url like '/products/%';
insert into product_images (product_id, url, alt, sort_order) select id, '/products/photos/nc-202g-w.webp', name, 0 from products where sku = 'NC-202G';
update products set specs = (specs) || '{"Power": "4.5 kW per burner (LPG), 5.0 kW (natural gas)", "Product size": "750 × 430mm", "Cut-out size": "630 × 330mm"}'::jsonb, status = 'active' where sku = 'NC-202G';
-- NC-406G
delete from product_images where product_id = (select id from products where sku = 'NC-406G') and url like '/products/%';
insert into product_images (product_id, url, alt, sort_order) select id, '/products/photos/nc-406g-w.webp', name, 0 from products where sku = 'NC-406G';
-- NC-5001-NEW
delete from product_images where product_id = (select id from products where sku = 'NC-5001-NEW') and url like '/products/%';
insert into product_images (product_id, url, alt, sort_order) select id, '/products/photos/nc-5001-new-w.webp', name, 0 from products where sku = 'NC-5001-NEW';
update products set specs = (specs - 'Power') || '{"Gas burners": "4 × 4.5 kW", "Hot plate": "1.2kW electric", "Pan supports": "Large (bigger than NC 5001G)", "Product size": "880 × 520mm", "Cut-out size": "830 × 470mm"}'::jsonb where sku = 'NC-5001-NEW';
-- NC-5001G-PREV
delete from product_images where product_id = (select id from products where sku = 'NC-5001G-PREV') and url like '/products/%';
insert into product_images (product_id, url, alt, sort_order) select id, '/products/photos/nc-5001-new-w.webp', name, 0 from products where sku = 'NC-5001G-PREV';
update products set specs = (specs - 'Power') || '{"Gas burners": "4 × 4.5 kW", "Hot plate": "1.2kW electric", "Pan supports": "Standard (smaller than NC 5001)", "Product size": "880 × 520mm", "Cut-out size": "830 × 470mm"}'::jsonb, status = 'active' where sku = 'NC-5001G-PREV';
-- NC-5002GS
delete from product_images where product_id = (select id from products where sku = 'NC-5002GS') and url like '/products/%';
insert into product_images (product_id, url, alt, sort_order) select id, '/products/photos/nc-5002gs-w.webp', name, 0 from products where sku = 'NC-5002GS';
-- NC-7606GE
delete from product_images where product_id = (select id from products where sku = 'NC-7606GE') and url like '/products/%';
insert into product_images (product_id, url, alt, sort_order) select id, '/products/photos/nc-7606ge-w.webp', name, 0 from products where sku = 'NC-7606GE';
-- NC-805G
delete from product_images where product_id = (select id from products where sku = 'NC-805G') and url like '/products/%';
insert into product_images (product_id, url, alt, sort_order) select id, '/products/photos/nc-805g-w.webp', name, 0 from products where sku = 'NC-805G';
update products set specs = (specs) || '{"Power": "3.3 + 3.0 + 1.75 + 1.75 + 1.0 kW", "Product size": "880 × 520mm", "Cut-out size": "830 × 470mm"}'::jsonb, status = 'active' where sku = 'NC-805G';
-- NC-860
delete from product_images where product_id = (select id from products where sku = 'NC-860') and url like '/products/%';
insert into product_images (product_id, url, alt, sort_order) select id, '/products/photos/nc-860-w.webp', name, 0 from products where sku = 'NC-860';
-- NC-863
delete from product_images where product_id = (select id from products where sku = 'NC-863') and url like '/products/%';
insert into product_images (product_id, url, alt, sort_order) select id, '/products/photos/nc-863-w.webp', name, 0 from products where sku = 'NC-863';
-- NC-905G
delete from product_images where product_id = (select id from products where sku = 'NC-905G') and url like '/products/%';
insert into product_images (product_id, url, alt, sort_order) select id, '/products/photos/nc-905g-w.webp', name, 0 from products where sku = 'NC-905G';
insert into product_images (product_id, url, alt, sort_order) select id, '/products/photos/nc-905g-2-w.webp', name, 1 from products where sku = 'NC-905G';
-- NC-9001GE
delete from product_images where product_id = (select id from products where sku = 'NC-9001GE') and url like '/products/%';
insert into product_images (product_id, url, alt, sort_order) select id, '/products/photos/nc-9001ge-w.webp', name, 0 from products where sku = 'NC-9001GE';
-- NC-9001GED
delete from product_images where product_id = (select id from products where sku = 'NC-9001GED') and url like '/products/%';
insert into product_images (product_id, url, alt, sort_order) select id, '/products/photos/nc-9001ge-w.webp', name, 0 from products where sku = 'NC-9001GED';
commit;
-- Check: each gas hob with its new photo(s) and status
select p.sku, p.status, i.sort_order, i.url from products p left join product_images i on i.product_id = p.id where p.sku in ('NC-202G','NC-406G','NC-5001-NEW','NC-5001G-PREV','NC-5002GS','NC-7606GE','NC-805G','NC-860','NC-863','NC-905G','NC-9001GE','NC-9001GED') order by p.sku, i.sort_order;
