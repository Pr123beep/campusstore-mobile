-- CampusStore — Assignment 7: everyday catalogue queries.
-- Run each block on its own in the SQL Editor; results are recorded in docs/a7-query-results.md.

-- Q1. All categories
select id, name, image, created_at from public.category order by id;

-- Q2. All products
select id, name, quantity, price, category_id from public.products order by id;

-- Q3. Products in one selected category (resolved by name, not by assuming an id)
select p.id, p.name, p.quantity, p.price
from public.products p
where p.category_id = (select id from public.category where name = 'Stationery')
order by p.name;

-- Q4. Case-insensitive partial name search
select id, name, price from public.products where name ilike '%bottle%' order by name;

-- Q5. Products under ₹100, cheapest first
select id, name, price from public.products where price < 100 order by price asc, name;

-- Q6. All products sorted by ascending price
select id, name, price from public.products order by price asc, name;

-- Q7. Products joined to their category names
select p.id, p.name as product, c.name as category, p.price
from public.products p
join public.category c on c.id = p.category_id
order by c.name, p.name;

-- Q8. Product count per category, including categories with no products (LEFT JOIN + COUNT(p.id))
select c.id, c.name, count(p.id) as product_count
from public.category c
left join public.products p on p.category_id = c.id
group by c.id, c.name
order by c.id;

-- Q9. Targeted update: change ONE product's image, identified by its exact name and category
update public.products
set image = 'https://images.unsplash.com/photo-1523362628745-0c100150b504?w=400&h=400&fit=crop&q=80'
where name = 'Steel Water Bottle'
  and category_id = (select id from public.category where name = 'Bottles & Flasks')
returning id, name, image;

-- Q10. Verify only that row changed
select id, name, image from public.products where name = 'Steel Water Bottle';
