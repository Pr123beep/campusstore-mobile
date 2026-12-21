-- CampusStore — Assignment 7: seed data (original campus catalogue).
-- Safe to re-run: categories use ON CONFLICT on the unique name, products skip rows that already exist.
-- Category IDs are resolved from category names, never assumed to be 1, 2, 3 ...
-- Photos: Unsplash (free licence) via its image CDN.

insert into public.category (name, image) values
  ('Stationery', 'https://images.unsplash.com/photo-1654931800100-2ecf6eee7c64?w=300&h=300&fit=crop&q=80'),
  ('Snacks & Drinks', 'https://images.unsplash.com/photo-1621939514649-280e2ee25f60?w=300&h=300&fit=crop&q=80'),
  ('Study Gear', 'https://images.unsplash.com/photo-1764096534662-a194a348c4a0?w=300&h=300&fit=crop&q=80'),
  ('Bottles & Flasks', 'https://images.unsplash.com/photo-1625708458528-802ec79b1ed8?w=300&h=300&fit=crop&q=80'),
  ('Room Essentials', 'https://images.unsplash.com/photo-1632119289059-793dd347950f?w=300&h=300&fit=crop&q=80')
on conflict (name) do nothing;

insert into public.products (name, quantity, price, image, category_id)
select v.name, v.quantity, v.price, v.image, c.id
from (values
  ('Spiral Notebook', 'A4 · 172 pages, ruled', 85, 'https://images.unsplash.com/photo-1612367980327-7454a7276aa7?w=400&h=400&fit=crop&q=80', 'Stationery'),
  ('Gel Pens', 'Pack of 10 · assorted colours', 99, 'https://images.unsplash.com/photo-1774878520736-6cacbcce1b7b?w=400&h=400&fit=crop&q=80', 'Stationery'),
  ('Neon Highlighters', 'Set of 5', 120, 'https://images.unsplash.com/photo-1771868035704-4f0235c9083a?w=400&h=400&fit=crop&q=80', 'Stationery'),
  ('Sticky Notes', '3 × 3 in · 100 sheets', 45, 'https://images.unsplash.com/photo-1553044020-8c90843adf96?w=400&h=400&fit=crop&q=80', 'Stationery'),
  ('Geometry Set', 'Ruler, set square & protractor', 150, 'https://images.unsplash.com/photo-1645830887841-2542fa41378e?w=400&h=400&fit=crop&q=80', 'Stationery'),
  ('Colour Pencils', 'Pack of 12', 60, 'https://images.unsplash.com/photo-1785064630085-1f47a25f181e?w=400&h=400&fit=crop&q=80', 'Stationery'),
  ('Salted Potato Chips', '52 g', 20, 'https://images.unsplash.com/photo-1641693148759-843d17ceac24?w=400&h=400&fit=crop&q=80', 'Snacks & Drinks'),
  ('Masala Instant Noodles', 'Pack of 4 · 280 g', 56, 'https://images.unsplash.com/photo-1664337873053-840ea51d271d?w=400&h=400&fit=crop&q=80', 'Snacks & Drinks'),
  ('Dark Chocolate Bar', '100 g', 99, 'https://images.unsplash.com/photo-1623660053975-cf75a8be0908?w=400&h=400&fit=crop&q=80', 'Snacks & Drinks'),
  ('Choco Chip Cookies', '150 g', 40, 'https://images.unsplash.com/photo-1634188023615-7e08901193b6?w=400&h=400&fit=crop&q=80', 'Snacks & Drinks'),
  ('Iced Cold Coffee', '200 ml bottle', 45, 'https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?w=400&h=400&fit=crop&q=80', 'Snacks & Drinks'),
  ('Scientific Calculator', '240 functions · 2-line display', 649, 'https://images.unsplash.com/photo-1574607383077-47ddc2dc51c4?w=400&h=400&fit=crop&q=80', 'Study Gear'),
  ('Wired Earphones', 'In-ear · with mic · 1.2 m', 299, 'https://images.unsplash.com/photo-1742570922875-e5a60e950307?w=400&h=400&fit=crop&q=80', 'Study Gear'),
  ('USB Pen Drive', '64 GB · USB 3.0', 449, 'https://images.unsplash.com/photo-1587145820098-23e484e69816?w=400&h=400&fit=crop&q=80', 'Study Gear'),
  ('Wireless Mouse', '2.4 GHz · AA battery', 549, 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=400&h=400&fit=crop&q=80', 'Study Gear'),
  ('Steel Water Bottle', '1 litre · leak-proof', 399, 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=400&h=400&fit=crop&q=80', 'Bottles & Flasks'),
  ('Insulated Flask', '500 ml · hot or cold for 12 h', 649, 'https://images.unsplash.com/photo-1591345299642-13726d9c80c1?w=400&h=400&fit=crop&q=80', 'Bottles & Flasks'),
  ('Aluminium Sports Bottle', '750 ml · with clip', 249, 'https://images.unsplash.com/photo-1664714628878-9d2aa898b9e3?w=400&h=400&fit=crop&q=80', 'Bottles & Flasks'),
  ('Study Desk Lamp', 'Adjustable · LED bulb included', 799, 'https://images.unsplash.com/photo-1542728928-1413d1894ed1?w=400&h=400&fit=crop&q=80', 'Room Essentials'),
  ('Extension Board', '4 sockets · 2 m cord', 449, 'https://images.unsplash.com/photo-1581558775369-0fe7925f0035?w=400&h=400&fit=crop&q=80', 'Room Essentials'),
  ('Ceramic Coffee Mug', '350 ml', 149, 'https://images.unsplash.com/photo-1616241673111-508b4662c707?w=400&h=400&fit=crop&q=80', 'Room Essentials'),
  ('Laundry Basket', '40 L · with handles', 299, 'https://images.unsplash.com/photo-1582735689369-4fe89db7114c?w=400&h=400&fit=crop&q=80', 'Room Essentials')
) as v(name, quantity, price, image, category_name)
join public.category c on c.name = v.category_name
where not exists (
  select 1 from public.products p where p.name = v.name and p.category_id = c.id
);

-- Inserted manually in the Table Editor (not by this script): Coloured A4 Sheets — Pack of 50 · 5 colours, ₹75, category Stationery.
-- image: https://images.unsplash.com/photo-1562240020-ce31ccb0fa7d?w=400&h=400&fit=crop&q=80
