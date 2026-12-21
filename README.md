# CampusStore 🎒

A mobile campus-essentials browsing app for students: stationery, snacks, study gear, bottles and room essentials.
Built with **Expo + React Native + TypeScript + Expo Router**. It's a browsing interface only, with no checkout.

## Run it

```bash
npm install
cp .env.example .env   # then fill in YOUR Supabase project URL + publishable key
npx expo start
```

The app needs a Supabase project with the tables and data from [`database/`](database). Run `schema.sql`, `seed.sql` and `permissions.sql` in the SQL Editor. Without a `.env`, Home shows a "Supabase is not configured" message instead of crashing.

Then scan the QR code with **Expo Go** (Android/iOS), or press `i` for the iOS simulator, `a` for the Android emulator, `w` for web.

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
| `assignment-10` | Live category products + two-column grid | | ⏳ |

## Latest change (A9)
- Home now loads categories **live from Supabase**, using `@supabase/supabase-js`, a root `utils/supabase.ts` client and `EXPO_PUBLIC_*` env vars.
- It has distinct loading, error (with Try again), empty and missing-config states, normalises database IDs to strings, and guards against stale responses.
- The category screen still uses local data until A10.

Full details are in [docs/a9.md](docs/a9.md).

## Database (Supabase)
```text
category (1) ──────────< products (many)
   id  ◄──────────────────  category_id   NOT NULL · FK · ON DELETE RESTRICT
```
- `price` is `numeric(10,2) check (price >= 0)`; `quantity` is the pack-size text.
- RLS is on for both tables.
- Guests (publishable key) can **read** categories and available products, and can't write anything. See [docs/a8.md](docs/a8.md).
- SQL lives in [`database/`](database): `schema.sql`, `schema-tests.sql`, `seed.sql`, `queries.sql` and `permissions.sql`. The Postman collection is in `database/postman/`.

## Navigation flow
```text
Root Stack (src/app/_layout.tsx)
├── (tabs)
│   ├── Home (index.tsx) ── search preview · category grid ── tap → /category/[id]
│   └── Explore (explore.tsx)
└── category/[id].tsx
      ├── found + products → FlatList grid (header: name + count), ADD → alert
      ├── found, no products → ListEmptyComponent ("No products here yet")
      └── not found → "Category not found" + Back to Home
```

## TypeScript models
```ts
// src/data/categories.ts
export type Category = { id: string; name: string; image: string };

// src/data/products.ts — categoryId → Category.id (one category, many products)
export type Product = {
  id: string;
  categoryId: string;
  name: string;
  price: number;    // rupees; ₹ is added in the UI
  quantity: string; // pack size, e.g. "750 ml · with clip"
  image: string;
};
```

## Folder tree
```text
src/
  app/
    _layout.tsx        # root Stack
    (tabs)/
      _layout.tsx      # tab navigator: Home / Explore
      index.tsx        # Home: header, controlled search, category grid
      explore.tsx      # Explore tab
    category/
      [id].tsx         # dynamic category screen: FlatList, empty + not-found states
  components/
    CategoryCard.tsx   # reusable category tile
    ProductCard.tsx    # reusable product tile with onAdd
  data/
    categories.ts      # Category type + 5 campus categories
    products.ts        # Product type + 23 campus products
  utils/
    show-alert.ts      # Alert.alert on iOS/Android
    show-alert.web.ts  # browser dialog on web
  constants/
    theme.ts           # Brand palette
docs/                  # per-milestone notes, screenshots
```

## Test scenarios (A1–A5)
| Scenario | Expected | Result |
| --- | --- | --- |
| Open the app | Home with header, search, category grid | ✅ |
| Type "  desk lamp " | "Searching for: “desk lamp”" + ✕ clear button; data not filtered | ✅ |
| Tap ✕ | Input empty, preview and ✕ gone | ✅ |
| Tap each of the 5 categories | `/category/<id>` with its own title and only its products | ✅ |
| Odd product count (Bottles & Flasks: 3) | Last card stays half width; header says 3 | ✅ |
| ADD on any product | Alert naming that product and price; no cart | ✅ |
| Valid category with no products (temporary test record) | "No products here yet" | ✅ |
| `/category/999` | "Category not found" + Back to Home | ✅ |
| Header Back / tabs | Back returns Home; Explore ↔ Home | ✅ |
| 320 × 568 phone | Readable, two columns, scrolls | ✅ |

## Screenshots
| Home | Category grid | Empty category | Invalid ID |
| --- | --- | --- | --- |
| <img src="docs/a2-search-and-grid.png" width="190" alt="Home" /> | <img src="docs/a5-flatlist-odd-count.png" width="190" alt="Category grid" /> | <img src="docs/a5-empty-category.png" width="190" alt="Empty category" /> | <img src="docs/a5-invalid-category.png" width="190" alt="Invalid category" /> |
