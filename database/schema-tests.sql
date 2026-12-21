-- CampusStore — Assignment 6: controlled constraint tests.
-- Each statement is expected to FAIL; together they show the constraints work.
-- (Run them one at a time; a failed statement changes nothing.)

-- 1. A required field cannot be null  -> violates not-null constraint
insert into public.category (name, image) values (null, 'https://example.com/x.png');

-- 2. Category names are unique  -> violates unique constraint "category_name_key"
--    (run after seeding, when 'Stationery' exists)
insert into public.category (name, image) values ('Stationery', 'https://example.com/x.png');

-- 3. Negative price is rejected  -> violates check constraint "products_price_check"
insert into public.products (name, image, quantity, price, category_id)
values ('Broken Pen', 'https://example.com/pen.png', '1 pen', -5,
        (select id from public.category order by id limit 1));

-- 4. Invalid category reference is rejected  -> violates foreign key constraint "products_category_id_fkey"
insert into public.products (name, image, quantity, price, category_id)
values ('Ghost Item', 'https://example.com/ghost.png', '1 unit', 10, 999999);

-- 5. A category that still has products cannot be deleted  -> violates foreign key constraint
--    "products_category_id_fkey" (on delete restrict). Wrapped in a transaction that is rolled
--    back, so even if the constraint were missing no real data would be lost.
begin;
delete from public.category where name = 'Stationery';
rollback;
