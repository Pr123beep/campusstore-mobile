# CampusStore 🎒

A mobile campus-essentials browsing app for students: stationery, snacks, study gear, bottles and room essentials.
Built with **Expo + React Native + TypeScript + Expo Router**. It's a browsing interface only, with no checkout.

## Architecture
```text
Expo app (React Native + Expo Router)            Supabase project
┌─────────────────────────────────────┐          ┌─────────────────────────────────┐
│ Home  (tabs)/index.tsx              │  HTTPS   │ Data API (PostgREST)            │
│   GET category?select=id,name,image ├─────────►│   apikey = publishable key      │
│ Category  category/[id].tsx         │          │   role  = anon (read-only)      │
│   GET category?id=eq.<id>  ┐ Promise│          │ PostgreSQL + RLS                │
│   GET products?category_id ┘  .all  │◄─────────┤   public.category               │
│ utils/supabase.ts (one createClient)│   JSON   │   public.products               │
└─────────────────────────────────────┘          └─────────────────────────────────┘
```
- **One client**: [`utils/supabase.ts`](utils/supabase.ts) creates the Supabase client once from two `EXPO_PUBLIC_*` values. If they are missing or invalid, it exports `null` plus a readable message instead of crashing.
- **Each screen fetches its own data** in a `useEffect`. Database rows are normalised at the edge (string IDs, number prices) into the types in `src/types/`.
- **The server does the filtering**: the category screen asks only for its own products (`eq('category_id', id)`).
- There is no local catalogue data. Every category and product comes from Supabase.

## Setup
1. **Install**
   ```bash
   npm install
   ```
2. **Create the database** in your own Supabase project. In the SQL Editor, run the files in [`database/`](database) in this order:
   - `schema.sql`: tables, keys, constraints, RLS
   - `seed.sql`: 5 categories and 23 products; safe to re-run
   - `permissions.sql`: read-only grants and SELECT policies
3. **Add your environment values**
   ```bash
   cp .env.example .env
   ```
   Fill in the two placeholders from *Supabase → Connect / Project Settings → API keys*:
   ```bash
   EXPO_PUBLIC_SUPABASE_URL=     # https://<your-project-ref>.supabase.co
   EXPO_PUBLIC_SUPABASE_KEY=     # your PUBLISHABLE key (sb_publishable_…)
   ```
4. **Start**
   ```bash
   npx expo start
   ```
   Scan the QR code with **Expo Go**, or press `i` (iOS simulator), `a` (Android emulator) or `w` (web). After editing `.env`, restart Expo.

Without a `.env`, the app still opens and shows a "Supabase is not configured" message.

## Security model
- **Only the publishable key ships in the app.** It identifies the project but grants nothing by itself; the database decides what the `anon` role may do.
- **The database password and secret/service-role key never appear in the app or this repo.** They bypass RLS, and anything bundled into an app can be extracted.
- **Three layers protect the data** (details in [docs/a8.md](docs/a8.md)):
  1. **Table exposure**: only `category` and `products` are reachable through the Data API (auto-expose is off).
  2. **Grants**: `anon` and `authenticated` have `SELECT` only, with no INSERT, UPDATE or DELETE.
  3. **RLS policies**: everyone can read categories, but only products with `is_available = true`.
- A guest `PATCH` or `POST` is rejected with `401 / 42501`, and the row stays unchanged (tested with curl and Postman).
- `.env` and `.env.*` are git-ignored; only `.env.example` (with empty values) is committed.

## Milestones

Each milestone has its own notes page with what changed, the concepts used, test results, screenshots and a demo.

| Tag | Milestone | Notes | Status |
| --- | --- | --- | --- |
| `assignment-1` | Static home shell | [docs/a1.md](docs/a1.md) | ✅ Done |
| `assignment-2` | Controlled search + reusable category grid | [docs/a2.md](docs/a2.md) | ✅ Done |
| `assignment-3` | Stack + Tabs + dynamic category detail screen | [docs/a3.md](docs/a3.md) | ✅ Done |
| `assignment-4` | Typed products + category filtering + product card | [docs/a4.md](docs/a4.md) | ✅ Done |
| `assignment-5` | FlatList catalog + empty/invalid states + polish | [docs/a5.md](docs/a5.md) | ✅ Done |
| `assignment-6` | Supabase project + relational schema | [docs/a6.md](docs/a6.md) | ✅ Done |
| `assignment-7` | Seed campus catalogue + SQL exercises | [docs/a7.md](docs/a7.md) | ✅ Done |
| `assignment-8` | Secure Data API + Postman verification | [docs/a8.md](docs/a8.md) | ✅ Done |
| `assignment-9` | Expo SDK integration + live Home categories | [docs/a9.md](docs/a9.md) | ✅ Done |
| `assignment-10` | Live category products + two-column grid | [docs/a10.md](docs/a10.md) | ✅ Done |

## Latest change (A10)
- The category screen loads its details and products **live from Supabase**:
  - `maybeSingle()` for the category, `eq('category_id', id)` for the products;
  - both sent together with `Promise.all`;
  - refetched whenever the route ID changes, with stale results ignored.
- The local catalogue files are deleted. `Product` now lives in `src/types/product.ts` and uses `category_id`.
- Loading, request failure (with Try again), category not found and the empty category are four separate states.
- The odd-count filler cell and the ADD placeholder alert are unchanged.

Full details are in [docs/a10.md](docs/a10.md).

## Database (Supabase)
```text
category (1) ──────────< products (many)
   id  ◄──────────────────  category_id   NOT NULL · FK · ON DELETE RESTRICT
```
- **One category has many products; every product belongs to exactly one category.**
  - `products.category_id` is a required foreign key to `category.id`.
  - A product can't point to a missing category.
  - A category that still has products can't be deleted.
- Columns and constraints:
  - `id` is a generated identity.
  - `category.name` is unique.
  - `price` is `numeric(10,2) check (price >= 0)`.
  - `quantity` is the pack-size text.
  - `is_available` defaults to `true`.
- SQL lives in [`database/`](database): `schema.sql`, `schema-tests.sql`, `seed.sql`, `queries.sql` and `permissions.sql`. The Postman collection is in `database/postman/`.

## Navigation flow
```text
Root Stack (src/app/_layout.tsx)
├── (tabs)
│   ├── Home (index.tsx) ── live categories · search preview ── tap → /category/[id]
│   └── Explore (explore.tsx)
└── category/[id].tsx  (live: category + products from Supabase)
      ├── loading → "Loading products…"
      ├── request failed → "Couldn’t load this category" + Try again
      ├── not found / bad ID → "Category not found" + Back to Home
      ├── found, no products → ListEmptyComponent ("No products here yet")
      └── found + products → FlatList grid (header: name + count), ADD → alert
```

## TypeScript models
```ts
// src/types/category.ts
export type Category = { id: string; name: string; image: string };

// src/types/product.ts — category_id → Category.id (one category, many products)
export type Product = {
  id: string;
  name: string;
  image: string;
  category_id: string;
  quantity: string; // pack size, e.g. "750 ml · with clip"
  price: number;    // rupees; ₹ is added in the UI
};
```
Database IDs arrive as numbers and are converted to strings, because route parameters are strings. Prices are converted with `Number(...)`.

## Folder tree
```text
database/
  schema.sql  schema-tests.sql  seed.sql  queries.sql  permissions.sql
  postman/campusstore-data-api.postman_collection.json
utils/
  supabase.ts          # the one Supabase client (reads EXPO_PUBLIC_* values)
src/
  app/
    _layout.tsx        # root Stack
    (tabs)/
      _layout.tsx      # tab navigator: Home / Explore
      index.tsx        # Home: header, controlled search, live category grid
      explore.tsx      # Explore tab
    category/
      [id].tsx         # live category screen: FlatList + loading/error/not-found/empty
  components/
    CategoryCard.tsx   # reusable category tile
    ProductCard.tsx    # reusable product tile with onAdd
  types/
    category.ts        # Category
    product.ts         # Product
  utils/
    show-alert.ts      # Alert.alert on iOS/Android
    show-alert.web.ts  # browser dialog on web
  constants/
    theme.ts           # Brand palette
docs/                  # per-milestone notes, screenshots, database evidence
.env.example           # empty placeholders; copy to .env
```

## Test scenarios
| Scenario | Expected | Result |
| --- | --- | --- |
| Open the app | Home with header, search and the categories from Supabase | ✅ |
| Type "  desk lamp " | "Searching for: “desk lamp”" + ✕ clear button; data not filtered | ✅ |
| Tap each of the 5 categories | `/category/<id>` shows only that category's products from Supabase (7 / 5 / 4 / 3 / 4) | ✅ |
| Odd product count (Bottles & Flasks: 3) | Last card stays half width; header says 3 | ✅ |
| ADD on any product | Alert naming that product and its database price; no cart | ✅ |
| Header Back / tabs | Back returns Home; Explore ↔ Home | ✅ |
| `/category/999` or `/category/abc` | "Category not found" + Back to Home | ✅ |
| Slow network | "Loading categories…" / "Loading products…" | ✅ |
| Offline | "Couldn’t load …" + Try again, which works once back online | ✅ |
| New empty category added in Supabase | Shows on Home; opens to "No products here yet" | ✅ |
| Product inserted / price changed in Supabase | Visible after reopening the category, without a source edit | ✅ |
| No `.env` | "Supabase is not configured" message; no crash | ✅ |
| Guest tries to write through the API | `401 / 42501`, data unchanged | ✅ |
| 320 × 568 phone | Readable, two columns, scrolls | ✅ |

## Known limitations
- **Product and category photos are external Unsplash URLs.** On a slow connection they appear a moment after the card. If the host fails, the card keeps its layout with an empty image area.
- **Offline errors take about 7 s to appear**, because supabase-js retries a failed GET 3 times.
- **Changes in Supabase show up the next time a screen opens**; there is no realtime subscription.

## Screenshots
| Live Home | Live category (odd count) | Empty category | Not found | Request failure |
| --- | --- | --- | --- | --- |
| <img src="docs/a9-live-categories.png" width="150" alt="Home with live categories" /> | <img src="docs/a10-live-products-odd.png" width="150" alt="Bottles & Flasks with 3 live products" /> | <img src="docs/a10-empty-category.png" width="150" alt="No products here yet" /> | <img src="docs/a10-not-found.png" width="150" alt="Category not found" /> | <img src="docs/a10-request-error.png" width="150" alt="Couldn’t load this category" /> |
