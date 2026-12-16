-- Gas hobs back on sale (Dec 2026): photos from the manufacturer's catalogue (matched by the Lagos team), Newcastle logo added,
-- plus product size, cut-out size and heat load. Sets these 8 products back to Active. Run AFTER 0012. Safe to re-run.
-- Still archived on purpose: NC 202G, NC 5001G, NC 805G, NC 806G, NC 862.
begin;
-- NC-406G
delete from product_images where product_id = (select id from products where sku = 'NC-406G') and (url like '/products/%');
insert into product_images (product_id, url, alt, sort_order) select id, '/products/photos/nc-406g.webp', name, 0 from products where sku = 'NC-406G';
update products set specs = specs || '{"Power": "3.8 + 2.8 + 1.8 + 1.8 kW", "Product size": "600 × 520mm", "Cut-out size": "560 × 480mm"}'::jsonb, status = 'active' where sku = 'NC-406G';
-- NC-5001-NEW
delete from product_images where product_id = (select id from products where sku = 'NC-5001-NEW') and (url like '/products/%');
insert into product_images (product_id, url, alt, sort_order) select id, '/products/photos/nc-5001-new.webp', name, 0 from products where sku = 'NC-5001-NEW';
update products set specs = specs || '{"Power": "3.8 + 2.8 + 2.8 + 1.8 + 1.8 kW", "Product size": "880 × 520mm", "Cut-out size": "830 × 470mm"}'::jsonb, status = 'active' where sku = 'NC-5001-NEW';
-- NC-5002GS
delete from product_images where product_id = (select id from products where sku = 'NC-5002GS') and (url like '/products/%');
insert into product_images (product_id, url, alt, sort_order) select id, '/products/photos/nc-5002gs.webp', name, 0 from products where sku = 'NC-5002GS';
update products set specs = specs || '{"Power": "3.8 + 2.8 + 2.8 + 1.8 + 1.8 kW", "Product size": "880 × 520mm", "Cut-out size": "830 × 470mm"}'::jsonb, status = 'active' where sku = 'NC-5002GS';
-- NC-7606GE
delete from product_images where product_id = (select id from products where sku = 'NC-7606GE') and (url like '/products/%');
insert into product_images (product_id, url, alt, sort_order) select id, '/products/photos/nc-7606ge.webp', name, 0 from products where sku = 'NC-7606GE';
update products set specs = specs || '{"Gas burners": "4.5 + 4.5 kW", "Hot plate": "1.2kW electric", "Product size": "780 × 510mm", "Cut-out size": "730 × 470mm"}'::jsonb, status = 'active' where sku = 'NC-7606GE';
-- NC-860
delete from product_images where product_id = (select id from products where sku = 'NC-860') and (url like '/products/%');
insert into product_images (product_id, url, alt, sort_order) select id, '/products/photos/nc-860.webp', name, 0 from products where sku = 'NC-860';
update products set specs = specs || '{"Power": "3.3 + 3.0 + 1.75 + 1.75 + 1.0 kW", "Product size": "860 × 510mm", "Cut-out size": "830 × 470mm"}'::jsonb, status = 'active' where sku = 'NC-860';
-- NC-905G
delete from product_images where product_id = (select id from products where sku = 'NC-905G') and (url like '/products/%');
insert into product_images (product_id, url, alt, sort_order) select id, '/products/photos/nc-905g.webp', name, 0 from products where sku = 'NC-905G';
update products set specs = specs || '{"Power": "3.3 + 3.0 + 1.75 + 1.75 + 1.0 kW", "Product size": "880 × 520mm", "Cut-out size": "830 × 470mm"}'::jsonb, status = 'active' where sku = 'NC-905G';
-- NC-9001GE
delete from product_images where product_id = (select id from products where sku = 'NC-9001GE') and (url like '/products/%');
insert into product_images (product_id, url, alt, sort_order) select id, '/products/photos/nc-9001ge.webp', name, 0 from products where sku = 'NC-9001GE';
update products set specs = specs || '{"Gas burners": "4 × 3.8 kW", "Hot plate": "1.2kW electric", "Product size": "880 × 520mm", "Cut-out size": "830 × 470mm"}'::jsonb, status = 'active' where sku = 'NC-9001GE';
-- NC-9001GED
delete from product_images where product_id = (select id from products where sku = 'NC-9001GED') and (url like '/products/%');
insert into product_images (product_id, url, alt, sort_order) select id, '/products/photos/nc-9001ge.webp', name, 0 from products where sku = 'NC-9001GED';
update products set specs = specs || '{"Gas burners": "4 × 3.8 kW", "Hot plate": "1.2kW electric", "Product size": "880 × 520mm", "Cut-out size": "830 × 470mm"}'::jsonb, status = 'active' where sku = 'NC-9001GED';
commit;
-- Check: should list the 8 gas hobs as active, each with its photo
select p.sku, p.status, i.url from products p left join product_images i on i.product_id = p.id where p.sku in ('NC-406G','NC-5001-NEW','NC-5002GS','NC-7606GE','NC-860','NC-905G','NC-9001GE','NC-9001GED') order by p.sku;
