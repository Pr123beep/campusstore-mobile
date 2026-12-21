-- CampusStore — Assignment 6: relational schema
-- One category has many products (products.category_id -> category.id).
-- Run once in the Supabase SQL Editor. Re-running is safe: "if not exists" skips existing objects.

-- Categories: stationery, snacks, study gear, bottles, room essentials ...
create table if not exists public.category (
  id         bigint generated always as identity primary key,  -- generated numeric id
  name       text not null unique,                              -- no two categories with the same name
  image      text not null,                                     -- image URL
  created_at timestamptz not null default now()
);

-- Products: each product belongs to exactly one category.
create table if not exists public.products (
  id           bigint generated always as identity primary key,
  name         text not null,
  image        text not null,
  quantity     text not null,                                   -- pack size, e.g. "Pack of 10"
  price        numeric(10, 2) not null check (price >= 0),      -- rupees; negative prices rejected
  is_available boolean not null default true,                  -- hidden from public reads when false (A8)
  category_id  bigint not null
               references public.category (id) on delete restrict, -- can't delete a category that still has products
  created_at   timestamptz not null default now()
);

-- Speeds up "products in category X" (the app's main query).
create index if not exists products_category_id_idx on public.products (category_id);

-- Row Level Security on both tables. With RLS on and no policies, the client roles see nothing
-- until A8 adds read-only policies. No write policies are ever created for the catalogue.
alter table public.category enable row level security;
alter table public.products enable row level security;
