-- Range hood photos (see lib/product-media.ts). Only changes the image links of the 7 range hoods below.
-- SKUs checked against the live site on 2026-12-10. Names, prices, specs are not touched. Safe to re-run.
begin;
-- Newcastle 90cm Range Hood – Silver (NC E010)
delete from product_images where product_id = (select id from products where sku = 'NC-E010');
insert into product_images (product_id, url, alt, sort_order) select id, '/products/photos/nc-e010.webp', 'Newcastle 90cm Range Hood – Silver (NC E010)', 0 from products where sku = 'NC-E010';
-- Newcastle 90cm Filter Range Hood – Silver (NC E011)
delete from product_images where product_id = (select id from products where sku = 'NC-E011');
insert into product_images (product_id, url, alt, sort_order) select id, '/products/photos/nc-e011.webp', 'Newcastle 90cm Filter Range Hood – Silver (NC E011)', 0 from products where sku = 'NC-E011';
-- Newcastle 90cm Range Hood – Silver (NC 9-010)
delete from product_images where product_id = (select id from products where sku = 'NC-9-010');
insert into product_images (product_id, url, alt, sort_order) select id, '/products/photos/nc-9-010.webp', 'Newcastle 90cm Range Hood – Silver (NC 9-010)', 0 from products where sku = 'NC-9-010';
-- Newcastle 60cm Range Hood – Black (NC E015)
delete from product_images where product_id = (select id from products where sku = 'NC-E015');
insert into product_images (product_id, url, alt, sort_order) select id, '/products/photos/nc-e015.webp', 'Newcastle 60cm Range Hood – Black (NC E015)', 0 from products where sku = 'NC-E015';
-- Newcastle 60cm Filter Range Hood – Black (NC E016)
delete from product_images where product_id = (select id from products where sku = 'NC-E016');
insert into product_images (product_id, url, alt, sort_order) select id, '/products/photos/nc-e016.webp', 'Newcastle 60cm Filter Range Hood – Black (NC E016)', 0 from products where sku = 'NC-E016';
-- Newcastle 90cm Filter & Hand-Wave Range Hood – Silver (NC E017[T])
delete from product_images where product_id = (select id from products where sku = 'NC-E017-T');
insert into product_images (product_id, url, alt, sort_order) select id, '/products/photos/nc-e017-t.webp', 'Newcastle 90cm Filter & Hand-Wave Range Hood – Silver (NC E017[T])', 0 from products where sku = 'NC-E017-T';
-- Newcastle 90cm Plasma Range Hood – Black (NC E018[P])
delete from product_images where product_id = (select id from products where sku = 'NC-E018-P');
insert into product_images (product_id, url, alt, sort_order) select id, '/products/photos/nc-e018-p.webp', 'Newcastle 90cm Plasma Range Hood – Black (NC E018[P])', 0 from products where sku = 'NC-E018-P';
commit;
-- Check: should return 7 rows, each with one /products/photos/ image
select p.sku, i.url from products p join product_images i on i.product_id = p.id where p.sku in ('NC-E010','NC-E011','NC-9-010','NC-E015','NC-E016','NC-E017-T','NC-E018-P') order by p.sku;
