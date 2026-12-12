-- Review NC Product Folder (Dec 2026): photos and descriptions from "01 Newcastle - Velmont 2026" and the product folders.
-- Changes only the products listed below: image links, highlights and specs (existing specs are kept, new ones added).
-- Also adds the new coming-soon range hood NC PT4SX and renames NC 20MX89 to 20L. Safe to re-run.
begin;
-- New product: Newcastle 90cm Slim Range Hood – Black (NC PT4SX), coming soon
insert into products (slug, sku, name, brand_id, category_id, short_description, description, highlights, specs, warranty, price, compare_at_price, status, is_featured, is_best_seller, is_new, installable, coming_soon, price_on_request, sort_order, flash_deal_ends_at, rating_avg, rating_count, sold_count)
values ('newcastle-90cm-slim-range-hood-black-nc-pt4sx', 'NC-PT4SX', 'Newcastle 90cm Slim Range Hood – Black (NC PT4SX)', (select id from brands where slug = 'newcastle'), (select id from categories where slug = 'range-hoods'), '90cm range hood in black.', 'A 90cm range hood in black to keep cooking smoke and smells out of your kitchen.', array['90cm slim range hood','0.5mm black powder-coated steel body with glass baffle','3-speed touch control with hand sensor and remote control','Double 100W copper motors','3-layer aluminium filters plus activated carbon','2 × 1.5W LED lights','Airflow 1000m³/h','Includes 1.5m × 120mm aluminium foil exhaust duct']::text[], '{"Width":"90cm","Colour":"Black","Model":"NC PT4SX","Airflow":"1000 m³/h","Motor":"2 × 100W copper","Controls":"3-speed touch, hand sensor, remote control","Filters":"3-layer aluminium + activated carbon","Lighting":"2 × 1.5W LED","Voltage":"230V ~ 50Hz","Product size":"895 × 130 × 495mm"}'::jsonb, 'Newcastle warranty – contact us for terms', 0, null, 'active', false, false, false, true, true, true, 47, null, 0, 0, 0) on conflict (slug) do nothing;
-- NC 20MX89 is 20 litres (Newcastle). Web address stays the same.
update products set name = 'Newcastle 20L Countertop Microwave (NC 20MX89)', short_description = '20-litre countertop (surface) microwave.', description = 'A 20-litre countertop microwave for reheating, defrosting and everyday cooking.' where sku = 'NC-20MX89';
-- Newcastle 2-Burner Table Gas Cooker – Glass Top (NCT 17)
delete from product_images where product_id = (select id from products where sku = 'NCT-17') and (url like '/products/%');
insert into product_images (product_id, url, alt, sort_order) select id, '/products/photos/nct-17.webp', 'Newcastle 2-Burner Table Gas Cooker – Glass Top (NCT 17)', 0 from products where sku = 'NCT-17';
update products set highlights = array['2-burner table gas hob','Black tempered glass panel','90mm burner heads with gold-coloured steel caps','Black 5-pronged pan supports','Stainless steel drip tray','Automatic ignition','Easy to use, heats up fast and saves energy']::text[] where sku = 'NCT-17';
update products set specs = specs || '{"Base":"690mm grey-painted frame","Burners":"90mm heads, gold-coloured steel caps","Ignition":"Automatic","Product size":"700 × 350mm"}'::jsonb where sku = 'NCT-17';
-- Newcastle 3-Burner Gas Hob – Flip-up Glass (New Edition) (NC 7506)
delete from product_images where product_id = (select id from products where sku = 'NC-7506-NEW') and (url like '/products/%');
insert into product_images (product_id, url, alt, sort_order) select id, '/products/photos/nc-7506-new-v2.webp', 'Newcastle 3-Burner Gas Hob – Flip-up Glass (New Edition) (NC 7506)', 0 from products where sku = 'NC-7506-NEW';
update products set highlights = array['3-burner flip-top built-in gas hob','8mm thick black tempered glass','Automatic gas cut-off safety device','One hob with two flame strengths','Flip-top burners that are easy to clean','5.2kW high power with 10-cavity strong flame','Automatic battery ignition','Black metal knobs with flame concentrator rings']::text[] where sku = 'NC-7506-NEW';
update products set specs = specs || '{"Glass":"8mm black tempered glass","Safety device":"Automatic gas cut-off","Main burner":"5.2kW, 10-cavity","Ignition":"Automatic (battery)","Product size":"750 × 430mm"}'::jsonb where sku = 'NC-7506-NEW';
-- Newcastle 3-Burner Gas Hob – Flip-up Glass (Previous Edition) (NC 7506)
delete from product_images where product_id = (select id from products where sku = 'NC-7506-PREV') and (url like '/products/%');
insert into product_images (product_id, url, alt, sort_order) select id, '/products/photos/nc-7506-prev-v2.webp', 'Newcastle 3-Burner Gas Hob – Flip-up Glass (Previous Edition) (NC 7506)', 0 from products where sku = 'NC-7506-PREV';
update products set highlights = array['3-burner flip-top built-in gas hob','8mm thick black tempered glass','Automatic gas cut-off safety device','One hob with two flame strengths','Flip-top burners that are easy to clean','5.2kW high power with 10-cavity strong flame','Automatic battery ignition','Black metal knobs with flame concentrator rings']::text[] where sku = 'NC-7506-PREV';
update products set specs = specs || '{"Glass":"8mm black tempered glass","Safety device":"Automatic gas cut-off","Main burner":"5.2kW, 10-cavity","Ignition":"Automatic (battery)","Product size":"750 × 430mm"}'::jsonb where sku = 'NC-7506-PREV';
-- Newcastle 3-Burner Gas Hob – Glass Top (NC 760G)
delete from product_images where product_id = (select id from products where sku = 'NC-760G') and (url like '/products/%');
insert into product_images (product_id, url, alt, sort_order) select id, '/products/photos/nc-760g-v2.webp', 'Newcastle 3-Burner Gas Hob – Glass Top (NC 760G)', 0 from products where sku = 'NC-760G';
update products set highlights = array['3-burner built-in gas hob','Black tempered glass panel','Enamel pan supports','Burner power: 2 × 3.3kW and 1 × 1.75kW','1.5V battery automatic ignition','Black metal knobs','Easy to use, heats up fast and saves energy']::text[] where sku = 'NC-760G';
update products set specs = specs || '{"Power":"3.3 + 3.3 + 1.75 kW","Pan supports":"Enamel","Ignition":"1.5V battery, automatic","Product size":"760 × 450mm"}'::jsonb where sku = 'NC-760G';
-- Newcastle 4-Burner Gas Hob – Glass Top (NC 591G)
delete from product_images where product_id = (select id from products where sku = 'NC-591G') and (url like '/products/%');
insert into product_images (product_id, url, alt, sort_order) select id, '/products/photos/nc-591g-v2.webp', 'Newcastle 4-Burner Gas Hob – Glass Top (NC 591G)', 0 from products where sku = 'NC-591G';
insert into product_images (product_id, url, alt, sort_order) select id, '/products/photos/nc-591g-2.webp', 'Newcastle 4-Burner Gas Hob – Glass Top (NC 591G)', 1 from products where sku = 'NC-591G';
update products set highlights = array['4-burner built-in gas hob','Black tempered glass panel','Heavy-duty cast iron pan supports','Chinese Sabaf burners','Burner power: 3.3 + 1.75 + 1.75 + 1.0 kW','1.5V battery automatic ignition','Black metal knobs']::text[] where sku = 'NC-591G';
update products set specs = specs || '{"Power":"3.3 + 1.75 + 1.75 + 1.0 kW","Pan supports":"Heavy-duty cast iron","Ignition":"1.5V battery, automatic","Product size":"600 × 510mm"}'::jsonb where sku = 'NC-591G';
-- Newcastle 4-Burner Gas Hob – Glass Top (New Edition) (NC 590G)
delete from product_images where product_id = (select id from products where sku = 'NC-590G-NEW') and (url like '/products/%');
insert into product_images (product_id, url, alt, sort_order) select id, '/products/photos/nc-590g-new.webp', 'Newcastle 4-Burner Gas Hob – Glass Top (New Edition) (NC 590G)', 0 from products where sku = 'NC-590G-NEW';
insert into product_images (product_id, url, alt, sort_order) select id, '/products/photos/nc-590g-new-2.webp', 'Newcastle 4-Burner Gas Hob – Glass Top (New Edition) (NC 590G)', 1 from products where sku = 'NC-590G-NEW';
update products set highlights = array['4-burner built-in gas hob','Black tempered glass panel','Heavy-duty cast iron pan supports','Chinese Sabaf burners','Burner power: 3.3 + 1.75 + 1.75 + 1.0 kW','1.5V battery automatic ignition','Black metal knobs']::text[] where sku = 'NC-590G-NEW';
update products set specs = specs || '{"Power":"3.3 + 1.75 + 1.75 + 1.0 kW","Pan supports":"Heavy-duty cast iron","Ignition":"1.5V battery, automatic","Product size":"600 × 510mm"}'::jsonb where sku = 'NC-590G-NEW';
-- Newcastle 4-Burner Gas Hob – Glass Top (Previous Edition) (NC 590G)
delete from product_images where product_id = (select id from products where sku = 'NC-590G-PREV') and (url like '/products/%');
insert into product_images (product_id, url, alt, sort_order) select id, '/products/photos/nc-590g.webp', 'Newcastle 4-Burner Gas Hob – Glass Top (Previous Edition) (NC 590G)', 0 from products where sku = 'NC-590G-PREV';
update products set highlights = array['4-burner built-in gas hob','Black tempered glass panel','Heavy-duty cast iron pan supports','Chinese Sabaf burners','Burner power: 3.3 + 1.75 + 1.75 + 1.0 kW','1.5V battery automatic ignition','Black metal knobs']::text[] where sku = 'NC-590G-PREV';
update products set specs = specs || '{"Power":"3.3 + 1.75 + 1.75 + 1.0 kW","Pan supports":"Heavy-duty cast iron","Ignition":"1.5V battery, automatic","Product size":"600 × 510mm"}'::jsonb where sku = 'NC-590G-PREV';
-- Newcastle 4-Burner Gas Hob – Black Stainless Steel (NC 590B)
delete from product_images where product_id = (select id from products where sku = 'NC-590B') and (url like '/products/%');
insert into product_images (product_id, url, alt, sort_order) select id, '/products/photos/nc-590b-v2.webp', 'Newcastle 4-Burner Gas Hob – Black Stainless Steel (NC 590B)', 0 from products where sku = 'NC-590B';
update products set highlights = array['4-burner built-in gas hob','Black shine painted panel','Heavy-duty cast iron pan supports','Chinese Sabaf burners','Burner power: 3.3 + 1.75 + 1.75 + 1.0 kW','1.5V battery automatic ignition','Black metal knobs']::text[] where sku = 'NC-590B';
update products set specs = specs || '{"Power":"3.3 + 1.75 + 1.75 + 1.0 kW","Pan supports":"Heavy-duty cast iron","Ignition":"1.5V battery, automatic","Product size":"600 × 510mm"}'::jsonb where sku = 'NC-590B';
-- Newcastle 4-Burner Gas Hob (3 gas + 1 electric) – Glass Top (NC 592GE)
delete from product_images where product_id = (select id from products where sku = 'NC-592GE') and (url like '/products/%');
insert into product_images (product_id, url, alt, sort_order) select id, '/products/photos/nc-592ge-v2.webp', 'Newcastle 4-Burner Gas Hob (3 gas + 1 electric) – Glass Top (NC 592GE)', 0 from products where sku = 'NC-592GE';
update products set highlights = array['3 gas burners plus 1 electric hot plate','Black tempered glass panel','Heavy-duty cast iron pan supports','Chinese Sabaf burners','Gas burners: 3.3 + 1.75 + 1.0 kW; ceramic hot plate: 1.2kW','220V AC automatic ignition with BS plug','Black metal knobs']::text[] where sku = 'NC-592GE';
update products set specs = specs || '{"Factory model":"NC692GE","Gas burners":"3.3 + 1.75 + 1.0 kW","Hot plate":"1.2kW ceramic","Ignition":"220V AC automatic, BS plug","Product size":"600 × 510mm"}'::jsonb where sku = 'NC-592GE';
-- Newcastle 5-Burner Gas Hob – Black Stainless Steel (NC 963SB)
delete from product_images where product_id = (select id from products where sku = 'NC-963SB') and (url like '/products/%');
insert into product_images (product_id, url, alt, sort_order) select id, '/products/photos/nc-963sb-v2.webp', 'Newcastle 5-Burner Gas Hob – Black Stainless Steel (NC 963SB)', 0 from products where sku = 'NC-963SB';
update products set highlights = array['5-burner built-in gas hob','Black stainless steel panel','Heat-resistant aluminium strip','Heavy-duty cast iron pan supports','Chinese Sabaf burners','Burner power: 3.3 + 2.75 + 1.75 + 1.75 + 1.0 kW','Automatic battery ignition','Black metal knobs']::text[] where sku = 'NC-963SB';
update products set specs = specs || '{"Power":"3.3 + 2.75 + 1.75 + 1.75 + 1.0 kW","Pan supports":"Heavy-duty cast iron","Product size":"870 × 510mm"}'::jsonb where sku = 'NC-963SB';
-- Newcastle 5-Burner Gas Hob (4 gas + 1 electric) – Flip-up Glass with Timer (NC 9001G)
delete from product_images where product_id = (select id from products where sku = 'NC-9001G') and (url like '/products/%');
insert into product_images (product_id, url, alt, sort_order) select id, '/products/photos/nc-9001g-v2.webp', 'Newcastle 5-Burner Gas Hob (4 gas + 1 electric) – Flip-up Glass with Timer (NC 9001G)', 0 from products where sku = 'NC-9001G';
insert into product_images (product_id, url, alt, sort_order) select id, '/products/photos/nc-9001g-2.webp', 'Newcastle 5-Burner Gas Hob (4 gas + 1 electric) – Flip-up Glass with Timer (NC 9001G)', 1 from products where sku = 'NC-9001G';
update products set highlights = array['Big 900 × 600mm size','4 gas burners plus 1 electric hot plate','8mm thick black tempered glass','Automatic gas cut-off safety device','Flip-top burners that are easy to clean','5.2kW high power with 10-cavity strong flame','Electric hot plate with touch control, timer and child lock','220V AC ignition with BS plug','Black metal knobs with flame concentrator rings']::text[] where sku = 'NC-9001G';
update products set specs = specs || '{"Glass":"8mm black tempered glass","Safety device":"Automatic gas cut-off","Hot plate":"Touch control, timer, child lock","Ignition":"220V AC, BS plug","Product size":"900 × 600mm"}'::jsonb where sku = 'NC-9001G';
-- Newcastle 5-Burner Gas Hob (4 gas + 1 electric) – Flip-up Glass with Timer (NC 9012G)
delete from product_images where product_id = (select id from products where sku = 'NC-9012G') and (url like '/products/%');
insert into product_images (product_id, url, alt, sort_order) select id, '/products/photos/nc-9012g.webp', 'Newcastle 5-Burner Gas Hob (4 gas + 1 electric) – Flip-up Glass with Timer (NC 9012G)', 0 from products where sku = 'NC-9012G';
insert into product_images (product_id, url, alt, sort_order) select id, '/products/photos/nc-9012g-2.webp', 'Newcastle 5-Burner Gas Hob (4 gas + 1 electric) – Flip-up Glass with Timer (NC 9012G)', 1 from products where sku = 'NC-9012G';
update products set highlights = array['4 gas burners plus 1 electric hot plate','8mm thick black tempered glass','Automatic gas cut-off safety device','Flip-top burners that are easy to clean','5.2kW high power with 10-cavity strong flame','Electric hot plate with touch control, timer and child lock','220V AC ignition with BS plug','Black metal knobs with flame concentrator rings']::text[] where sku = 'NC-9012G';
update products set specs = specs || '{"Glass":"8mm black tempered glass","Safety device":"Automatic gas cut-off","Hot plate":"Touch control, timer, child lock","Ignition":"220V AC, BS plug","Product size":"900 × 510mm"}'::jsonb where sku = 'NC-9012G';
-- Newcastle 5-Burner Gas Hob (4 gas + 1 electric) – Glass Top (NC 863)
delete from product_images where product_id = (select id from products where sku = 'NC-863') and (url like '/products/%');
insert into product_images (product_id, url, alt, sort_order) select id, '/products/photos/nc-863-v2.webp', 'Newcastle 5-Burner Gas Hob (4 gas + 1 electric) – Glass Top (NC 863)', 0 from products where sku = 'NC-863';
update products set highlights = array['4 gas burners plus 1 electric hot plate','Black tempered glass panel','Heavy-duty cast iron pan supports','Chinese Sabaf burners','Gas burners: 2.75 + 1.75 + 1.75 + 1.0 kW; ceramic hot plate: 1.2kW','220V AC automatic ignition with BS plug','Black metal knobs']::text[] where sku = 'NC-863';
update products set specs = specs || '{"Factory model":"NRC863","Gas burners":"2.75 + 1.75 + 1.75 + 1.0 kW","Hot plate":"1.2kW ceramic","Ignition":"220V AC automatic, BS plug","Product size":"860 × 510mm"}'::jsonb where sku = 'NC-863';
-- Newcastle 90cm Filter & Hand-Wave Range Hood – Black (NC E19SCMP2)
delete from product_images where product_id = (select id from products where sku = 'NC-E19SCMP2') and (url like '/products/%');
insert into product_images (product_id, url, alt, sort_order) select id, '/products/photos/nc-e19scmp2.webp', 'Newcastle 90cm Filter & Hand-Wave Range Hood – Black (NC E19SCMP2)', 0 from products where sku = 'NC-E19SCMP2';
insert into product_images (product_id, url, alt, sort_order) select id, '/products/photos/nc-e19scmp2-2.webp', 'Newcastle 90cm Filter & Hand-Wave Range Hood – Black (NC E19SCMP2)', 1 from products where sku = 'NC-E19SCMP2';
update products set highlights = array['T-shape range hood','Heat auto-clean technology','Front black glass panel','Colour touch screen and hand-sensor switch','Energy-saving LED lights','3 black 2-layer baffle filters','Multi-dimensional extraction system','Matt black vent and oil collector','Copper motor, noise under 59dB','Suction power 1000m³/h, BS plug']::text[] where sku = 'NC-E19SCMP2';
update products set specs = specs || '{"Suction":"1000 m³/h","Noise":"Under 59 dB","Filters":"3 × 2-layer baffle (black)","Controls":"Colour touch screen + hand sensor","Product size":"900 × 460 × 510mm"}'::jsonb where sku = 'NC-E19SCMP2';
-- Newcastle 90cm Slim Range Hood – Black (NC PT4SX)
delete from product_images where product_id = (select id from products where sku = 'NC-PT4SX') and (url like '/products/%');
insert into product_images (product_id, url, alt, sort_order) select id, '/products/photos/nc-pt4sx.webp', 'Newcastle 90cm Slim Range Hood – Black (NC PT4SX)', 0 from products where sku = 'NC-PT4SX';
insert into product_images (product_id, url, alt, sort_order) select id, '/products/photos/nc-pt4sx-2.webp', 'Newcastle 90cm Slim Range Hood – Black (NC PT4SX)', 1 from products where sku = 'NC-PT4SX';
update products set highlights = array['90cm slim range hood','0.5mm black powder-coated steel body with glass baffle','3-speed touch control with hand sensor and remote control','Double 100W copper motors','3-layer aluminium filters plus activated carbon','2 × 1.5W LED lights','Airflow 1000m³/h','Includes 1.5m × 120mm aluminium foil exhaust duct']::text[] where sku = 'NC-PT4SX';
update products set specs = specs || '{"Airflow":"1000 m³/h","Motor":"2 × 100W copper","Controls":"3-speed touch, hand sensor, remote control","Filters":"3-layer aluminium + activated carbon","Lighting":"2 × 1.5W LED","Voltage":"230V ~ 50Hz","Product size":"895 × 130 × 495mm"}'::jsonb where sku = 'NC-PT4SX';
-- Newcastle Built-in Electric & Gas Oven (NC B060GE)
delete from product_images where product_id = (select id from products where sku = 'NC-B060GE') and (url like '/products/%');
insert into product_images (product_id, url, alt, sort_order) select id, '/products/photos/nc-b060ge-v2.webp', 'Newcastle Built-in Electric & Gas Oven (NC B060GE)', 0 from products where sku = 'NC-B060GE';
insert into product_images (product_id, url, alt, sort_order) select id, '/products/photos/nc-b060ge-2-v2.webp', 'Newcastle Built-in Electric & Gas Oven (NC B060GE)', 1 from products where sku = 'NC-B060GE';
update products set highlights = array['75L built-in oven','Automatic cooking programmes for bread, cakes and meat','Simple one-knob menu setting','Wireless temperature probe']::text[] where sku = 'NC-B060GE';
update products set specs = specs || '{"Factory model":"NRC75BE","Capacity":"75L","Product size":"600 × 595mm"}'::jsonb where sku = 'NC-B060GE';
-- Newcastle Built-in Electric Oven (NC 6017)
delete from product_images where product_id = (select id from products where sku = 'NC-6017') and (url like '/products/%');
insert into product_images (product_id, url, alt, sort_order) select id, '/products/photos/nc-6017-v2.webp', 'Newcastle Built-in Electric Oven (NC 6017)', 0 from products where sku = 'NC-6017';
update products set highlights = array['70L, 60 × 60cm built-in electric oven','Black tempered glass panel','Mechanical controls with 2-hour timer','Thermostat, oven lamp and cooling fan','Top element 1800W inner / 1000W outer, bottom element 900W','Double glass door with removable inner glass','Stainless steel handle','Comes with one grid and one tray']::text[] where sku = 'NC-6017';
update products set specs = specs || '{"Capacity":"70L","Size":"60 × 60cm","Voltage":"220–240V, 50/60Hz, BS plug","Product size":"595 × 547 × 595mm","Controls":"Mechanical, 2-hour timer, 3 metal knobs"}'::jsonb where sku = 'NC-6017';
-- Newcastle Built-in Electric Oven (Soft Touch) (NC 6020)
delete from product_images where product_id = (select id from products where sku = 'NC-6020') and (url like '/products/%');
insert into product_images (product_id, url, alt, sort_order) select id, '/products/photos/nc-6020-v2.webp', 'Newcastle Built-in Electric Oven (Soft Touch) (NC 6020)', 0 from products where sku = 'NC-6020';
update products set highlights = array['70L, 60 × 60cm built-in electric oven','Full touch control with 8 functions','Convection fan and rotisserie','Black tempered glass panel','Thermostat, oven lamp and cooling fan','Top element 1800W inner / 1000W outer, bottom element 900W','Double glass door with removable inner glass','Stainless steel handle','Comes with one grid and one tray']::text[] where sku = 'NC-6020';
update products set specs = specs || '{"Capacity":"70L","Size":"60 × 60cm","Voltage":"220–240V, 50/60Hz, BS plug","Product size":"595 × 547 × 595mm","Controls":"Full touch, 8 functions"}'::jsonb where sku = 'NC-6020';
-- Newcastle 21L Built-in Microwave (NC 2020)
delete from product_images where product_id = (select id from products where sku = 'NC-2020') and (url like '/products/%');
insert into product_images (product_id, url, alt, sort_order) select id, '/products/photos/nc-2020-v2.webp', 'Newcastle 21L Built-in Microwave (NC 2020)', 0 from products where sku = 'NC-2020';
update products set highlights = array['21L mechanical built-in microwave','750W microwave output','35-minute mechanical timer','6 microwave power levels','285mm glass turntable','Cooking-end signal and defrost setting','Black panel and frame, grey coated cavity','Push button and white knobs, BS plug']::text[] where sku = 'NC-2020';
update products set specs = specs || '{"Factory model":"NCM2020","Capacity":"21L","Output":"750W","Voltage":"230V / 50Hz","Timer":"35 minutes, mechanical","Turntable":"285mm glass","Product size":"595 × 337 × 385mm"}'::jsonb where sku = 'NC-2020';
-- Newcastle 20L Countertop Microwave (NC 20MX89)
delete from product_images where product_id = (select id from products where sku = 'NC-20MX89') and (url like '/products/%');
insert into product_images (product_id, url, alt, sort_order) select id, '/products/photos/nc-20mx89-v2.webp', 'Newcastle 20L Countertop Microwave (NC 20MX89)', 0 from products where sku = 'NC-20MX89';
update products set highlights = array['20-litre microwave oven','30-minute mechanical timer','6 microwave power levels','700W output (1150W input), 230V ~ 50Hz','245mm glass turntable','Cooking-end signal and defrost setting','Black housing, grey cavity, glass door with chrome knob','BS plug']::text[] where sku = 'NC-20MX89';
update products set specs = specs || '{"Capacity":"20 litres","Power":"700W output, 1150W input, 230V ~ 50Hz","Timer":"30 minutes, mechanical","Turntable":"245mm glass","Power levels":"6","Product size":"440 × 280 × 260mm"}'::jsonb where sku = 'NC-20MX89';
-- Newcastle Blender (NC 1589)
delete from product_images where product_id = (select id from products where sku = 'NC-1589') and (url like '/products/%');
insert into product_images (product_id, url, alt, sort_order) select id, '/products/photos/nc-1589-v2.webp', 'Newcastle Blender (NC 1589)', 0 from products where sku = 'NC-1589';
insert into product_images (product_id, url, alt, sort_order) select id, '/products/photos/nc-1589-2.webp', 'Newcastle Blender (NC 1589)', 1 from products where sku = 'NC-1589';
update products set highlights = array['Two-in-one with 2 cups','Fast start','Strong power','6 blades','Easy to clean']::text[] where sku = 'NC-1589';
-- Newcastle Air Fryer (NC G31)
delete from product_images where product_id = (select id from products where sku = 'NC-G31') and (url like '/products/%');
insert into product_images (product_id, url, alt, sort_order) select id, '/products/photos/nc-g31.webp', 'Newcastle Air Fryer (NC G31)', 0 from products where sku = 'NC-G31';
update products set highlights = array['Extra-large 8.5L capacity','2400W','360° rapid air technology','Adjustable time and temperature','LCD touch control','Fry with little or no oil for crispy food with less fat']::text[] where sku = 'NC-G31';
update products set specs = specs || '{"Capacity":"8.5L","Power":"2400W","Controls":"LCD touch","Product size":"310 × 240 × 250mm"}'::jsonb where sku = 'NC-G31';
-- Newcastle Charcoal Stove (NC 68CK)
delete from product_images where product_id = (select id from products where sku = 'NC-68CK') and (url like '/products/%');
insert into product_images (product_id, url, alt, sort_order) select id, '/products/photos/nc-68ck.webp', 'Newcastle Charcoal Stove (NC 68CK)', 0 from products where sku = 'NC-68CK';
commit;
-- Check: should list 23 products, each with its new photos
select p.sku, p.name, p.coming_soon, string_agg(i.url, ', ' order by i.sort_order) as photos from products p left join product_images i on i.product_id = p.id where p.sku in ('NCT-17','NC-7506-NEW','NC-7506-PREV','NC-760G','NC-591G','NC-590G-NEW','NC-590G-PREV','NC-590B','NC-592GE','NC-963SB','NC-9001G','NC-9012G','NC-863','NC-E19SCMP2','NC-PT4SX','NC-B060GE','NC-6017','NC-6020','NC-2020','NC-20MX89','NC-1589','NC-G31','NC-68CK') group by p.sku, p.name, p.coming_soon order by p.sku;
