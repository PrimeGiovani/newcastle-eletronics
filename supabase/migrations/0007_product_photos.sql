-- Real product photos and flyer features for products that have them (see lib/product-media.ts).
-- Only touches the products listed below: their image links, highlights and specs. Safe to re-run.
begin;
-- Boom box model corrected from NC 2059 to NC 112 (data/product-list.csv)
update products set sku = 'NC-112', slug = 'newcastle-boom-box-mp-player-nc-112', name = 'Newcastle Boom Box MP Player (NC 112)', specs = specs || '{"Model":"NC 112"}'::jsonb where sku = 'NC-2059';
-- Newcastle 1HP Inverter Split AC – White (NC 09SCSINV/L)
delete from product_images where product_id = (select id from products where sku = 'NC-09SCSINV-L');
insert into product_images (product_id, url, alt, sort_order) select id, '/products/photos/nc-09scsinv-l.webp', 'Newcastle 1HP Inverter Split AC – White (NC 09SCSINV/L)', 0 from products where sku = 'NC-09SCSINV-L';
update products set highlights = array['1HP cooling capacity','DC inverter compressor for lower power use','Wide voltage range: works from 150V to 285V','Quick cooling and low noise','Copper pipes','Automatic restart after a power cut','Eco-friendly R410a refrigerant']::text[], specs = '{"Capacity":"1HP","Type":"Wall-mounted split unit","Compressor":"Inverter","Colour":"White","Model":"NC 09SCSINV/L"}'::jsonb where sku = 'NC-09SCSINV-L';
-- Newcastle 1.5HP Inverter Split AC – Black (NC 12SCSINV/BL)
delete from product_images where product_id = (select id from products where sku = 'NC-12SCSINV-BL');
insert into product_images (product_id, url, alt, sort_order) select id, '/products/photos/nc-12scsinv-bl.webp', 'Newcastle 1.5HP Inverter Split AC – Black (NC 12SCSINV/BL)', 0 from products where sku = 'NC-12SCSINV-BL';
update products set highlights = array['1.5HP cooling capacity','DC inverter compressor for lower power use','Wide voltage range: works from 150V to 285V','Quick cooling and low noise','Copper pipes','Automatic restart after a power cut','Eco-friendly R410a refrigerant','Black finish']::text[], specs = '{"Capacity":"1.5HP","Type":"Wall-mounted split unit","Compressor":"Inverter","Colour":"Black","Model":"NC 12SCSINV/BL"}'::jsonb where sku = 'NC-12SCSINV-BL';
-- Newcastle 1.5HP Inverter Split AC – White (NC 12SCSINV/L/Y)
delete from product_images where product_id = (select id from products where sku = 'NC-12SCSINV-L-Y');
insert into product_images (product_id, url, alt, sort_order) select id, '/products/photos/nc-12scsinv-l-y.webp', 'Newcastle 1.5HP Inverter Split AC – White (NC 12SCSINV/L/Y)', 0 from products where sku = 'NC-12SCSINV-L-Y';
update products set highlights = array['1.5HP cooling capacity','DC inverter compressor for lower power use','Wide voltage range: works from 150V to 285V','Quick cooling and low noise','Copper pipes','Automatic restart after a power cut','Eco-friendly R410a refrigerant']::text[], specs = '{"Capacity":"1.5HP","Type":"Wall-mounted split unit","Compressor":"Inverter","Colour":"White","Model":"NC 12SCSINV/L/Y"}'::jsonb where sku = 'NC-12SCSINV-L-Y';
-- Newcastle 2 Tons Inverter Round Standing AC – Black (NC 18CFIN/TB)
delete from product_images where product_id = (select id from products where sku = 'NC-18CFIN-TB');
insert into product_images (product_id, url, alt, sort_order) select id, '/products/photos/nc-18cfin-tb.webp', 'Newcastle 2 Tons Inverter Round Standing AC – Black (NC 18CFIN/TB)', 0 from products where sku = 'NC-18CFIN-TB';
update products set highlights = array['2-ton round floor-standing unit','DC inverter compressor for lower power use','Strong, quick cooling with low noise','100% pure-copper condenser with golden fin','Sleep mode and automatic restart after a power cut','R32 refrigerant','Black finish']::text[], specs = '{"Capacity":"2 Tons","Type":"Floor-standing (round)","Compressor":"Inverter","Colour":"Black","Model":"NC 18CFIN/TB"}'::jsonb where sku = 'NC-18CFIN-TB';
-- Newcastle 2 Tons Inverter Round Standing AC – Rose Gold (NC 18CFIN/GT)
delete from product_images where product_id = (select id from products where sku = 'NC-18CFIN-GT');
insert into product_images (product_id, url, alt, sort_order) select id, '/products/photos/nc-18cfin-gt.webp', 'Newcastle 2 Tons Inverter Round Standing AC – Rose Gold (NC 18CFIN/GT)', 0 from products where sku = 'NC-18CFIN-GT';
update products set highlights = array['2-ton round floor-standing unit','DC inverter compressor for lower power use','Strong, quick cooling with low noise','100% pure-copper condenser with golden fin','Sleep mode and automatic restart after a power cut','R32 refrigerant','Rose gold finish']::text[], specs = '{"Capacity":"2 Tons","Type":"Floor-standing (round)","Compressor":"Inverter","Colour":"Rose Gold","Model":"NC 18CFIN/GT"}'::jsonb where sku = 'NC-18CFIN-GT';
-- Newcastle 2 Tons Inverter Block Standing AC – White (NC 18CFINV/ST)
delete from product_images where product_id = (select id from products where sku = 'NC-18CFINV-ST');
insert into product_images (product_id, url, alt, sort_order) select id, '/products/photos/nc-18cfinv-st.webp', 'Newcastle 2 Tons Inverter Block Standing AC – White (NC 18CFINV/ST)', 0 from products where sku = 'NC-18CFINV-ST';
update products set highlights = array['2-ton floor-standing unit','DC inverter compressor for lower power use','Strong, quick cooling with low noise','100% pure-copper condenser with golden fin','Sleep mode and automatic restart after a power cut','R32 refrigerant']::text[], specs = '{"Capacity":"2 Tons","Type":"Floor-standing (block)","Compressor":"Inverter","Colour":"White","Model":"NC 18CFINV/ST"}'::jsonb where sku = 'NC-18CFINV-ST';
-- Newcastle 2HP Inverter Split AC – White (NC 18SCSINV/Y)
delete from product_images where product_id = (select id from products where sku = 'NC-18SCSINV-Y');
insert into product_images (product_id, url, alt, sort_order) select id, '/products/photos/nc-18scsinv-y.webp', 'Newcastle 2HP Inverter Split AC – White (NC 18SCSINV/Y)', 0 from products where sku = 'NC-18SCSINV-Y';
update products set highlights = array['2HP cooling capacity','DC inverter compressor for lower power use','Wide voltage range: works from 150V to 285V','Quick cooling and low noise','Copper pipes','Automatic restart after a power cut','Eco-friendly R410a refrigerant']::text[], specs = '{"Capacity":"2HP","Type":"Wall-mounted split unit","Compressor":"Inverter","Colour":"White","Model":"NC 18SCSINV/Y"}'::jsonb where sku = 'NC-18SCSINV-Y';
-- Newcastle 3 Tons Non-Inverter Block Standing AC – White (NC 24CF)
delete from product_images where product_id = (select id from products where sku = 'NC-24CF');
insert into product_images (product_id, url, alt, sort_order) select id, '/products/photos/nc-24cf.webp', 'Newcastle 3 Tons Non-Inverter Block Standing AC – White (NC 24CF)', 0 from products where sku = 'NC-24CF';
update products set highlights = array['3 Tons cooling capacity','Robust fixed-speed compressor','Floor-standing (block)','White finish']::text[], specs = '{"Capacity":"3 Tons","Type":"Floor-standing (block)","Compressor":"Non-inverter (fixed speed)","Colour":"White","Model":"NC 24CF"}'::jsonb where sku = 'NC-24CF';
-- Newcastle 4-Burner Gas Hob – Black Stainless Steel (NC 590B)
delete from product_images where product_id = (select id from products where sku = 'NC-590B');
insert into product_images (product_id, url, alt, sort_order) select id, '/products/photos/nc-590b.webp', 'Newcastle 4-Burner Gas Hob – Black Stainless Steel (NC 590B)', 0 from products where sku = 'NC-590B';
update products set highlights = array['4-burner built-in gas hob','Black shine painted panel','Heavy-duty cast iron pan supports','Chinese Sabaf burners','Burner power: 3.3 + 1.75 + 1.75 + 1.0 kW','1.5V battery automatic ignition','Black metal knobs']::text[], specs = '{"Burners":"4","Configuration":"All gas","Top":"Stainless steel (black)","Lid":"No lid","Type":"Gas hob","Model":"NC 590B","Power":"3.3 + 1.75 + 1.75 + 1.0 kW","Pan supports":"Heavy-duty cast iron","Ignition":"1.5V battery, automatic"}'::jsonb where sku = 'NC-590B';
-- Newcastle 4-Burner Gas Hob – Glass Top (New Edition) (NC 590G)
delete from product_images where product_id = (select id from products where sku = 'NC-590G-NEW');
insert into product_images (product_id, url, alt, sort_order) select id, '/products/photos/nc-590g.webp', 'Newcastle 4-Burner Gas Hob – Glass Top (New Edition) (NC 590G)', 0 from products where sku = 'NC-590G-NEW';
update products set highlights = array['4-burner built-in gas hob','Black tempered glass panel','Heavy-duty cast iron pan supports','Chinese Sabaf burners','Burner power: 3.3 + 1.75 + 1.75 + 1.0 kW','1.5V battery automatic ignition','Black metal knobs']::text[], specs = '{"Burners":"4","Configuration":"All gas","Top":"Tempered glass","Lid":"No lid","Type":"Gas hob","Edition":"New edition","Model":"NC 590G","Power":"3.3 + 1.75 + 1.75 + 1.0 kW","Pan supports":"Heavy-duty cast iron","Ignition":"1.5V battery, automatic"}'::jsonb where sku = 'NC-590G-NEW';
-- Newcastle 4-Burner Gas Hob – Glass Top (Previous Edition) (NC 590G)
delete from product_images where product_id = (select id from products where sku = 'NC-590G-PREV');
insert into product_images (product_id, url, alt, sort_order) select id, '/products/photos/nc-590g.webp', 'Newcastle 4-Burner Gas Hob – Glass Top (Previous Edition) (NC 590G)', 0 from products where sku = 'NC-590G-PREV';
update products set highlights = array['4-burner built-in gas hob','Black tempered glass panel','Heavy-duty cast iron pan supports','Chinese Sabaf burners','Burner power: 3.3 + 1.75 + 1.75 + 1.0 kW','1.5V battery automatic ignition','Black metal knobs']::text[], specs = '{"Burners":"4","Configuration":"All gas","Top":"Tempered glass","Lid":"No lid","Type":"Gas hob","Edition":"Previous edition","Model":"NC 590G","Power":"3.3 + 1.75 + 1.75 + 1.0 kW","Pan supports":"Heavy-duty cast iron","Ignition":"1.5V battery, automatic"}'::jsonb where sku = 'NC-590G-PREV';
-- Newcastle 4-Burner Gas Hob – Glass Top (NC 591G)
delete from product_images where product_id = (select id from products where sku = 'NC-591G');
insert into product_images (product_id, url, alt, sort_order) select id, '/products/photos/nc-591g.webp', 'Newcastle 4-Burner Gas Hob – Glass Top (NC 591G)', 0 from products where sku = 'NC-591G';
update products set highlights = array['4-burner built-in gas hob','Black tempered glass panel','Heavy-duty cast iron pan supports','Chinese Sabaf burners','Burner power: 3.3 + 1.75 + 1.75 + 1.0 kW','Automatic battery ignition','Black metal knobs']::text[], specs = '{"Burners":"Chinese Sabaf","Configuration":"All gas","Top":"Tempered glass","Lid":"No lid","Type":"Gas hob","Model":"NC 591G","Power":"3.3 + 1.75 + 1.75 + 1.0 kW","Pan supports":"Heavy-duty cast iron"}'::jsonb where sku = 'NC-591G';
-- Newcastle 4-Burner Gas Hob (3 gas + 1 electric) – Glass Top (NC 592GE)
delete from product_images where product_id = (select id from products where sku = 'NC-592GE');
insert into product_images (product_id, url, alt, sort_order) select id, '/products/photos/nc-592ge.webp', 'Newcastle 4-Burner Gas Hob (3 gas + 1 electric) – Glass Top (NC 592GE)', 0 from products where sku = 'NC-592GE';
update products set highlights = array['3 gas burners plus 1 infrared hot plate','Black tempered glass','Cast iron pan supports','Cook with gas or electricity on one hob','Gas burners: 3.3 + 1.75 + 1.0 kW; infrared cooker: 1.2kW','220V AC automatic ignition with BS plug']::text[], specs = '{"Burners":"4","Configuration":"3 gas + 1 electric","Top":"Tempered glass","Lid":"No lid","Type":"Gas hob","Model":"NC 592GE","Gas burners":"3.3 + 1.75 + 1.0 kW","Hot plate":"1.2kW infrared","Ignition":"220V AC automatic, BS plug"}'::jsonb where sku = 'NC-592GE';
-- Newcastle 3-Burner Gas Hob – Flip-up Glass (New Edition) (NC 7506)
delete from product_images where product_id = (select id from products where sku = 'NC-7506-NEW');
insert into product_images (product_id, url, alt, sort_order) select id, '/products/photos/nc-7506-new.webp', 'Newcastle 3-Burner Gas Hob – Flip-up Glass (New Edition) (NC 7506)', 0 from products where sku = 'NC-7506-NEW';
update products set highlights = array['3-burner built-in gas hob','8mm black tempered glass','Automatic gas cut-off safety device','Flip-top burners that are easy to clean','5.2kW high-power, 10-cavity main burner','One hob with two flame strengths (5.2kW and 1.5kW)']::text[], specs = '{"Burners":"3","Configuration":"All gas","Top":"Tempered glass","Lid":"Flip-up glass lid","Type":"Gas hob","Edition":"New edition","Model":"NC 7506","Glass":"8mm black tempered glass","Safety device":"Automatic gas cut-off","Main burner":"5.2kW, 10-cavity"}'::jsonb where sku = 'NC-7506-NEW';
-- Newcastle 3-Burner Gas Hob – Flip-up Glass (Previous Edition) (NC 7506)
delete from product_images where product_id = (select id from products where sku = 'NC-7506-PREV');
insert into product_images (product_id, url, alt, sort_order) select id, '/products/photos/nc-7506-prev.webp', 'Newcastle 3-Burner Gas Hob – Flip-up Glass (Previous Edition) (NC 7506)', 0 from products where sku = 'NC-7506-PREV';
update products set highlights = array['3-burner built-in gas hob','8mm black tempered glass','Automatic gas cut-off safety device','Flip-top burners that are easy to clean','5.2kW high-power, 10-cavity main burner','One hob with two flame strengths']::text[], specs = '{"Burners":"3","Configuration":"All gas","Top":"Tempered glass","Lid":"Flip-up glass lid","Type":"Gas hob","Edition":"Previous edition","Model":"NC 7506","Glass":"8mm black tempered glass","Safety device":"Automatic gas cut-off","Main burner":"5.2kW, 10-cavity"}'::jsonb where sku = 'NC-7506-PREV';
-- Newcastle 3-Burner Gas Hob – Glass Top (NC 760G)
delete from product_images where product_id = (select id from products where sku = 'NC-760G');
insert into product_images (product_id, url, alt, sort_order) select id, '/products/photos/nc-760g.webp', 'Newcastle 3-Burner Gas Hob – Glass Top (NC 760G)', 0 from products where sku = 'NC-760G';
update products set highlights = array['3-burner built-in gas hob','Black tempered glass','Enamel pan supports','Easy to use and heats up fast','1.5V DC battery ignition','Classic, energy-saving design for stir-frying']::text[], specs = '{"Burners":"3","Configuration":"All gas","Top":"Tempered glass","Lid":"No lid","Type":"Gas hob","Model":"NC 760G","Pan supports":"Enamel","Ignition":"1.5V DC battery"}'::jsonb where sku = 'NC-760G';
-- Newcastle 5-Burner Gas Hob (4 gas + 1 electric) – Glass Top (NC 863)
delete from product_images where product_id = (select id from products where sku = 'NC-863');
insert into product_images (product_id, url, alt, sort_order) select id, '/products/photos/nc-863.webp', 'Newcastle 5-Burner Gas Hob (4 gas + 1 electric) – Glass Top (NC 863)', 0 from products where sku = 'NC-863';
update products set highlights = array['4 gas burners plus 1 ceramic hot plate','Thick black tempered glass panel','Cook with gas or electricity on one hob','Heavy-duty cast iron pan supports','Chinese Sabaf burners','Gas burners: 2.75 + 1.75 + 1.75 + 1.0 kW; ceramic cooker: 1.2kW','Automatic ignition with BS plug','Black metal knobs']::text[], specs = '{"Burners":"5","Configuration":"4 gas + 1 electric","Top":"Tempered glass","Lid":"No lid","Type":"Gas hob","Model":"NC 863","Gas burners":"2.75 + 1.75 + 1.75 + 1.0 kW","Hot plate":"1.2kW ceramic","Ignition":"Automatic, BS plug"}'::jsonb where sku = 'NC-863';
-- Newcastle 5-Burner Gas Hob (4 gas + 1 electric) – Flip-up Glass with Timer (NC 9001G)
delete from product_images where product_id = (select id from products where sku = 'NC-9001G');
insert into product_images (product_id, url, alt, sort_order) select id, '/products/photos/nc-9001g.webp', 'Newcastle 5-Burner Gas Hob (4 gas + 1 electric) – Flip-up Glass with Timer (NC 9001G)', 0 from products where sku = 'NC-9001G';
update products set highlights = array['4 gas burners plus 1 electric hot plate','8mm black tempered glass','Automatic gas cut-off safety device','Flip-top burners that are easy to clean','5.2kW high-power, 10-cavity main burner','Electric hot plate with touch control, timer and child lock']::text[], specs = '{"Burners":"5","Configuration":"4 gas + 1 electric","Top":"Tempered glass","Lid":"Flip-up glass lid","Type":"Gas hob","Timer":"Yes","Model":"NC 9001G","Glass":"8mm black tempered glass","Safety device":"Automatic gas cut-off","Hot plate":"Touch control, timer, child lock"}'::jsonb where sku = 'NC-9001G';
-- Newcastle 5-Burner Gas Hob – Black Stainless Steel (NC 963SB)
delete from product_images where product_id = (select id from products where sku = 'NC-963SB');
insert into product_images (product_id, url, alt, sort_order) select id, '/products/photos/nc-963sb.webp', 'Newcastle 5-Burner Gas Hob – Black Stainless Steel (NC 963SB)', 0 from products where sku = 'NC-963SB';
update products set highlights = array['5-burner built-in gas hob','Black stainless steel panel','Heat-resistant aluminium strip','Heavy-duty cast iron pan supports','Chinese Sabaf burners','Burner power: 3.3 + 2.75 + 1.75 + 1.75 + 1.0 kW','Automatic battery ignition','Black metal knobs']::text[], specs = '{"Burners":"5","Configuration":"All gas","Top":"Stainless steel (black)","Lid":"No lid","Type":"Gas hob","Model":"NC 963SB","Power":"3.3 + 2.75 + 1.75 + 1.75 + 1.0 kW","Pan supports":"Heavy-duty cast iron"}'::jsonb where sku = 'NC-963SB';
-- Newcastle 21L Countertop Microwave (NC 20MX89)
delete from product_images where product_id = (select id from products where sku = 'NC-20MX89');
insert into product_images (product_id, url, alt, sort_order) select id, '/products/photos/nc-20mx89.webp', 'Newcastle 21L Countertop Microwave (NC 20MX89)', 0 from products where sku = 'NC-20MX89';
update products set highlights = array['700W countertop microwave','6 microwave power levels','30-minute mechanical timer','245mm glass turntable','Defrost setting and cooking-end signal','Black housing, grey cavity, glass door with chrome knobs','BS plug']::text[], specs = '{"Capacity":"21 litres","Type":"Countertop (surface)","Model":"NC 20MX89","Power":"700W, 230V ~ 50Hz","Timer":"30 minutes, mechanical","Turntable":"245mm glass","Power levels":"6"}'::jsonb where sku = 'NC-20MX89';
-- Newcastle 21L Built-in Microwave (NC 2020)
delete from product_images where product_id = (select id from products where sku = 'NC-2020');
insert into product_images (product_id, url, alt, sort_order) select id, '/products/photos/nc-2020.webp', 'Newcastle 21L Built-in Microwave (NC 2020)', 0 from products where sku = 'NC-2020';
update products set highlights = array['21L mechanical solo built-in microwave','Fits in a cabinet with its outer frame','35-minute manual timer','Chrome mechanical control knobs','Defrost and reheat functions']::text[], specs = '{"Capacity":"21L","Type":"Built-in (cabinet)","Model":"NC 2020","Timer":"35 minutes, manual"}'::jsonb where sku = 'NC-2020';
-- Newcastle Built-in Electric Oven (NC 6017)
delete from product_images where product_id = (select id from products where sku = 'NC-6017');
insert into product_images (product_id, url, alt, sort_order) select id, '/products/photos/nc-6017.webp', 'Newcastle Built-in Electric Oven (NC 6017)', 0 from products where sku = 'NC-6017';
update products set highlights = array['70L built-in electric oven','Automatic cooking programmes for bread, cakes and meat','Simple one-knob menu setting','Wireless temperature probe']::text[], specs = '{"Type":"Built-in (cabinet) oven","Fuel":"Electric","Model":"NC 6017","Capacity":"70L"}'::jsonb where sku = 'NC-6017';
-- Newcastle Built-in Electric Oven (Soft Touch) (NC 6020)
delete from product_images where product_id = (select id from products where sku = 'NC-6020');
insert into product_images (product_id, url, alt, sort_order) select id, '/products/photos/nc-6020.webp', 'Newcastle Built-in Electric Oven (Soft Touch) (NC 6020)', 0 from products where sku = 'NC-6020';
update products set highlights = array['70L built-in electric oven','Touch control system','Top and bottom heating in different combinations','Rotisserie for chicken, kebabs and small to medium roasts','Rear convection fan for even baking']::text[], specs = '{"Type":"Built-in (cabinet) oven","Fuel":"Electric","Controls":"Touch","Model":"NC 6020","Capacity":"70L"}'::jsonb where sku = 'NC-6020';
-- Newcastle Built-in Electric & Gas Oven (NC B060GE)
delete from product_images where product_id = (select id from products where sku = 'NC-B060GE');
insert into product_images (product_id, url, alt, sort_order) select id, '/products/photos/nc-b060ge.webp', 'Newcastle Built-in Electric & Gas Oven (NC B060GE)', 0 from products where sku = 'NC-B060GE';
insert into product_images (product_id, url, alt, sort_order) select id, '/products/photos/nc-b060ge-2.webp', 'Newcastle Built-in Electric & Gas Oven (NC B060GE)', 1 from products where sku = 'NC-B060GE';
update products set highlights = array['75L built-in oven','Automatic cooking programmes for bread, cakes and meat','Simple one-knob menu setting','Wireless temperature probe']::text[], specs = '{"Type":"Built-in (cabinet) oven","Fuel":"Electric & gas","Model":"NC B060GE","Capacity":"75L"}'::jsonb where sku = 'NC-B060GE';
-- Newcastle Blender (NC 1589)
delete from product_images where product_id = (select id from products where sku = 'NC-1589');
insert into product_images (product_id, url, alt, sort_order) select id, '/products/photos/nc-1589.webp', 'Newcastle Blender (NC 1589)', 0 from products where sku = 'NC-1589';
update products set highlights = array['Two-in-one with 2 cups','Fast start','Strong power','6 blades','Easy to clean']::text[], specs = '{"Type":"Blender","Model":"NC 1589"}'::jsonb where sku = 'NC-1589';
-- Newcastle Air Fryer (NC G31)
update products set highlights = array['Extra-large 8.5L capacity','2400W','LCD touch control','Fry with little or no oil for crispy food with less fat']::text[], specs = '{"Type":"Air Fryer","Model":"NC G31","Capacity":"8.5L","Power":"2400W","Controls":"LCD touch"}'::jsonb where sku = 'NC-G31';
-- Newcastle Home Theatre Multimedia Speaker (NC 1515)
delete from product_images where product_id = (select id from products where sku = 'NC-1515');
insert into product_images (product_id, url, alt, sort_order) select id, '/products/photos/nc-1515.webp', 'Newcastle Home Theatre Multimedia Speaker (NC 1515)', 0 from products where sku = 'NC-1515';
update products set highlights = array['Pair of tower multimedia speakers with wireless microphone','75W output (PMPO 50000W)','Bluetooth, USB, card reader, FM radio','Select MP3 tracks with number keys','LED lights','Full-function remote control']::text[], specs = '{"Type":"Home Theatre Multimedia Speaker","Model":"NC 1515","Output":"75W","Inputs":"Bluetooth, USB, SD card","Voltage":"AC 220–240V 50Hz"}'::jsonb where sku = 'NC-1515';
-- Newcastle Home Theatre Multimedia Speaker (NC 1818)
delete from product_images where product_id = (select id from products where sku = 'NC-1818');
insert into product_images (product_id, url, alt, sort_order) select id, '/products/photos/nc-1818.webp', 'Newcastle Home Theatre Multimedia Speaker (NC 1818)', 0 from products where sku = 'NC-1818';
update products set highlights = array['Pair of tower multimedia speakers with wireless microphone','180W output (PMPO 90000W)','Bluetooth, USB, card reader, FM radio','Select MP3 tracks with number keys','LED lights','Full-function remote control']::text[], specs = '{"Type":"Home Theatre Multimedia Speaker","Model":"NC 1818","Output":"180W","Inputs":"Bluetooth, USB, SD card","Voltage":"AC 220–240V 50Hz"}'::jsonb where sku = 'NC-1818';
-- Newcastle Soundbar (NC 2036)
delete from product_images where product_id = (select id from products where sku = 'NC-2036');
insert into product_images (product_id, url, alt, sort_order) select id, '/products/photos/nc-2036.webp', 'Newcastle Soundbar (NC 2036)', 0 from products where sku = 'NC-2036';
update products set highlights = array['Soundbar with subwoofer','Bluetooth, USB, FM radio','HDMI (ARC) and optical inputs','Remote control','Wired soundbar','Full black']::text[], specs = '{"Type":"Soundbar","Model":"NC 2036","Inputs":"Bluetooth, USB, HDMI (ARC), optical","Voltage":"220–240V ~ 50Hz","Colour":"Full black"}'::jsonb where sku = 'NC-2036';
-- Newcastle Soundbar (NC 2038)
delete from product_images where product_id = (select id from products where sku = 'NC-2038');
insert into product_images (product_id, url, alt, sort_order) select id, '/products/photos/nc-2038.webp', 'Newcastle Soundbar (NC 2038)', 0 from products where sku = 'NC-2038';
update products set highlights = array['Wireless soundbar with subwoofer','65W RMS','Bluetooth, USB, FM radio','HDMI (ARC) and optical inputs','Remote control','Full black']::text[], specs = '{"Type":"Soundbar","Model":"NC 2038","Output":"65W RMS","Inputs":"Bluetooth, USB, HDMI (ARC), optical","Voltage":"220–240V ~ 50Hz"}'::jsonb where sku = 'NC-2038';
-- Newcastle Soundbar (NC 2041)
delete from product_images where product_id = (select id from products where sku = 'NC-2041');
insert into product_images (product_id, url, alt, sort_order) select id, '/products/photos/nc-2041.webp', 'Newcastle Soundbar (NC 2041)', 0 from products where sku = 'NC-2041';
update products set highlights = array['Wireless soundbar with subwoofer','350W','Bluetooth, USB, FM radio','HDMI (ARC) and optical inputs','Remote control','Black and grey']::text[], specs = '{"Type":"Soundbar","Model":"NC 2041","Output":"350W","Inputs":"Bluetooth, USB, HDMI (ARC), optical","Voltage":"220–240V ~ 50Hz"}'::jsonb where sku = 'NC-2041';
-- Newcastle Soundbar (NC 2042)
delete from product_images where product_id = (select id from products where sku = 'NC-2042');
insert into product_images (product_id, url, alt, sort_order) select id, '/products/photos/nc-2042.webp', 'Newcastle Soundbar (NC 2042)', 0 from products where sku = 'NC-2042';
update products set highlights = array['Wireless soundbar system with subwoofer','350W output','Bluetooth, USB, FM radio','HDMI (ARC), AUX and optical inputs','LED lights','Remote control']::text[], specs = '{"Type":"Soundbar","Model":"NC 2042","Output":"350W","Inputs":"Bluetooth, USB, HDMI (ARC), AUX, optical","Voltage":"AC 220–240V ~ 50/60Hz"}'::jsonb where sku = 'NC-2042';
-- Newcastle Soundbar (NC 2051)
delete from product_images where product_id = (select id from products where sku = 'NC-2051');
insert into product_images (product_id, url, alt, sort_order) select id, '/products/photos/nc-2051.webp', 'Newcastle Soundbar (NC 2051)', 0 from products where sku = 'NC-2051';
update products set highlights = array['Wireless soundbar system with subwoofer and 2 satellite speakers','650W output','Bluetooth, USB, FM radio','HDMI (ARC) and optical inputs','Remote control']::text[], specs = '{"Type":"Soundbar","Model":"NC 2051","Output":"650W","Inputs":"Bluetooth, USB, HDMI (ARC), optical","Voltage":"220–240V ~ 50Hz"}'::jsonb where sku = 'NC-2051';
-- Newcastle Soundbar (NC 2053)
delete from product_images where product_id = (select id from products where sku = 'NC-2053');
insert into product_images (product_id, url, alt, sort_order) select id, '/products/photos/nc-2053.webp', 'Newcastle Soundbar (NC 2053)', 0 from products where sku = 'NC-2053';
update products set highlights = array['Soundbar system with subwoofer and RGB lights','500W output','Bluetooth, USB, FM radio','HDMI (ARC) and optical inputs','Remote control','Wired soundbar']::text[], specs = '{"Type":"Soundbar","Model":"NC 2053","Output":"500W","Inputs":"Bluetooth, USB, HDMI (ARC), optical","Voltage":"220–240V ~ 50Hz"}'::jsonb where sku = 'NC-2053';
-- Newcastle Soundbar (NC 2057)
delete from product_images where product_id = (select id from products where sku = 'NC-2057');
insert into product_images (product_id, url, alt, sort_order) select id, '/products/photos/nc-2057.webp', 'Newcastle Soundbar (NC 2057)', 0 from products where sku = 'NC-2057';
update products set highlights = array['Soundbar system with subwoofer','500W output','Bluetooth, USB, FM radio','HDMI (ARC) and optical inputs','Remote control','Wired soundbar']::text[], specs = '{"Type":"Soundbar","Model":"NC 2057","Output":"500W","Inputs":"Bluetooth, USB, HDMI (ARC), optical","Voltage":"220–240V ~ 50Hz"}'::jsonb where sku = 'NC-2057';
-- Newcastle Boom Box MP Player (NC 112)
delete from product_images where product_id = (select id from products where sku = 'NC-112');
insert into product_images (product_id, url, alt, sort_order) select id, '/products/photos/nc-112.webp', 'Newcastle Boom Box MP Player (NC 112)', 0 from products where sku = 'NC-112';
update products set highlights = array['Boom Box MP Player']::text[], specs = '{"Type":"Boom Box MP Player","Model":"NC 112"}'::jsonb where sku = 'NC-112';
commit;
