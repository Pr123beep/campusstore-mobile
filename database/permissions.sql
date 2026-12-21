-- CampusStore — Assignment 8: read-only public catalogue.
-- Three separate layers decide what a client can do:
--   1. Table exposure: the Data API serves the public schema; only these two tables get client grants.
--   2. Operation privileges (GRANT): anon and authenticated may SELECT only, with no INSERT/UPDATE/DELETE.
--   3. Row policies (RLS): which rows a SELECT may return.

-- 2. Privileges: start from nothing, then allow reads only.
revoke all on table public.category, public.products from anon, authenticated;
grant select on table public.category, public.products to anon, authenticated;

-- 3. Row policies. Inspect first (see the verification queries below) so they are not duplicated.
drop policy if exists "Catalogue categories are public" on public.category;
create policy "Catalogue categories are public"
  on public.category for select
  to anon, authenticated
  using (true);

drop policy if exists "Available products are public" on public.products;
create policy "Available products are public"
  on public.products for select
  to anon, authenticated
  using (is_available);            -- products with is_available = false disappear from public reads

-- ---------- Verification ----------
-- RLS is still enabled on both tables
select relname, relrowsecurity from pg_class
where relnamespace = 'public'::regnamespace and relname in ('category', 'products');

-- Client roles hold SELECT only
select grantee, table_name, string_agg(privilege_type, ', ' order by privilege_type) as privileges
from information_schema.role_table_grants
where table_schema = 'public' and table_name in ('category', 'products')
  and grantee in ('anon', 'authenticated')
group by grantee, table_name order by table_name, grantee;

-- Policies in place
select tablename, policyname, cmd, roles, qual from pg_policies
where schemaname = 'public' order by tablename;
