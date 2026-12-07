-- Category pictures: replace the placeholder drawings with real product photos (see lib/seed-data.ts).
-- Only replaces empty, drawing or stock pictures, so a picture chosen in Admin → Categories is kept. Safe to re-run.
begin;
update categories set image_url = '/products/photos/nc-9001g.webp' where slug = 'kitchen-appliances' and (image_url is null or (image_url not like '/products/photos/%' and image_url not like '%/storage/v1/object/public/%'));
update categories set image_url = '/products/photos/nc-963sb.webp' where slug = 'gas-hobs' and (image_url is null or (image_url not like '/products/photos/%' and image_url not like '%/storage/v1/object/public/%'));
update categories set image_url = '/products/photos/nc-6020.webp' where slug = 'ovens' and (image_url is null or (image_url not like '/products/photos/%' and image_url not like '%/storage/v1/object/public/%'));
update categories set image_url = '/products/photos/nc-20mx89.webp' where slug = 'microwaves' and (image_url is null or (image_url not like '/products/photos/%' and image_url not like '%/storage/v1/object/public/%'));
update categories set image_url = '/products/photos/nc-1589.webp' where slug = 'small-appliances' and (image_url is null or (image_url not like '/products/photos/%' and image_url not like '%/storage/v1/object/public/%'));
update categories set image_url = '/products/photos/nc-12scsinv-bl.webp' where slug = 'air-conditioners' and (image_url is null or (image_url not like '/products/photos/%' and image_url not like '%/storage/v1/object/public/%'));
update categories set image_url = '/products/photos/nc-09scsinv-l.webp' where slug = '1hp-split-unit' and (image_url is null or (image_url not like '/products/photos/%' and image_url not like '%/storage/v1/object/public/%'));
update categories set image_url = '/products/photos/nc-12scsinv-bl.webp' where slug = '1-5hp-split-unit' and (image_url is null or (image_url not like '/products/photos/%' and image_url not like '%/storage/v1/object/public/%'));
update categories set image_url = '/products/photos/nc-18scsinv-y.webp' where slug = '2hp-split-unit' and (image_url is null or (image_url not like '/products/photos/%' and image_url not like '%/storage/v1/object/public/%'));
update categories set image_url = '/products/photos/nc-18cfin-gt.webp' where slug = 'standing-units' and (image_url is null or (image_url not like '/products/photos/%' and image_url not like '%/storage/v1/object/public/%'));
update categories set image_url = '/products/photos/nc-2051.webp' where slug = 'sound-system' and (image_url is null or (image_url not like '/products/photos/%' and image_url not like '%/storage/v1/object/public/%'));
update categories set image_url = '/products/photos/nc-2042.webp' where slug = 'sound-bars' and (image_url is null or (image_url not like '/products/photos/%' and image_url not like '%/storage/v1/object/public/%'));
update categories set image_url = '/products/photos/nc-1818.webp' where slug = 'home-theatre' and (image_url is null or (image_url not like '/products/photos/%' and image_url not like '%/storage/v1/object/public/%'));
update categories set image_url = '/products/photos/nc-112.webp' where slug = 'boom-box' and (image_url is null or (image_url not like '/products/photos/%' and image_url not like '%/storage/v1/object/public/%'));
commit;
