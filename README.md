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
| `assignment-11` | Shared cart foundation (Context + provider + useCart) | [docs/a11.md](docs/a11.md) | ✅ Done |
| `assignment-12` | ADD becomes a quantity selector | [docs/a12.md](docs/a12.md) | ✅ Done |
| `assignment-13` | Floating cart summary | [docs/a13.md](docs/a13.md) | ✅ Done |
| `assignment-14` | Interactive cart screen | [docs/a14.md](docs/a14.md) | ✅ Done |
| `assignment-15` | Complete and harden the shopping flow | [docs/a15.md](docs/a15.md) | ✅ Done |
| `assignment-16` | Signup / sign-in form with validation | [docs/a16.md](docs/a16.md) | ✅ Done |
| `assignment-17` | Form connected to Supabase Auth | [docs/a17.md](docs/a17.md) | ✅ Done |
| `assignment-18` | Protected profile screen | [docs/a18.md](docs/a18.md) | ✅ Done |
| `assignment-19` | Session persistence and logout | [docs/a19.md](docs/a19.md) | ✅ Done |

## Latest change (A19)
- **Stays signed in after the app is closed.** The SDK keeps its session in AsyncStorage on iOS/Android and localStorage on web, with `persistSession` and `autoRefreshToken` on.
  - On native, token refresh starts and stops with the app's foreground state; the AppState listener is removed on cleanup.
- **Sign out** (`signOut({ scope: 'local' })`):
  - disabled while running;
  - checks that the session is really gone before reporting success;
  - clears the basket and replaces the route with `/signup`.
- **No old profile after sign-out**: Back, deep links and another tab signing out can't bring it back. A second account sees only its own identity.
- **Session ≠ basket**: the session persists across restarts, the basket (memory) does not.
- **Fixed (web)**: screens opened for the first time while offline failed to load their code. Route splitting on web is now off.
- Previous milestone: [A18, protected profile](docs/a18.md).

Full details are in [docs/a19.md](docs/a19.md).

## Cart (A11–A15)
```ts
type CartItem = { product: Product; count: number }; // one row per product id
const [cartItems, setCartItems] = useState<CartItem[]>([]); // the only cart state
const totalItems  = cartItems.reduce((s, i) => s + i.count, 0);                    // derived
const totalAmount = cartItems.reduce((s, i) => s + i.product.price * i.count, 0);  // derived
```
- **Package quantity ≠ count.** `product.quantity` is the pack size from Supabase ("500 ml"); `count` is how many packs the shopper picked.
- **Actions** live in `CartProvider` and are all functional, immutable updates: `addToCart`, `decrementQuantity` (removes the row at 0), `removeFromCart`, `clearCart`, `syncWithCatalogue` and `getProductCount`. Their contracts are listed in [docs/a15.md](docs/a15.md#how-the-cart-works).
- **One provider** wraps the root Stack, so every screen shares the basket.
- **The cart is in memory only.** A cold restart or full reload empties it, and cart actions never write to Supabase.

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
CartProvider (one shared basket for every screen below)
└── Root Stack (src/app/_layout.tsx)
    ├── (tabs)
    │   ├── Home (index.tsx) ── live categories · search preview ── tap → /category/[id]
    │   └── Explore (explore.tsx)
    ├── cart.tsx  (/cart: rows + Cart Total, or "Your cart is empty" + Start Shopping)
    ├── signup.tsx  (/signup: Create account ↔ Sign in → Supabase Auth; session → replace('/profile'))
    ├── profile.tsx (/profile: getSession → none: replace('/signup') · getUser → profile card
    │                 · offline: Retry · invalid session: Sign in · no .env: unavailable)
    └── category/[id].tsx  (live: category + products from Supabase)
          ├── loading → "Loading products…"
          ├── request failed → "Couldn’t load this category" + Try again
          ├── not found / bad ID → "Category not found" + Back to Home
          ├── found, no products → ListEmptyComponent ("No products here yet")
          └── found + products → FlatList grid (header: name + count), ADD → shared cart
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

// src/types/cart.ts — one row per product id in the shared cart
export type CartItem = {
  product: Product;
  count: number;    // units selected (≥ 1), NOT the package quantity above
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
    cart.tsx           # /cart: cart rows, Clear cart, Cart Total, empty state
    signup.tsx         # /signup: account form → supabase.auth.signUp / signInWithPassword
    profile.tsx        # /profile: protected, server-confirmed profile
  components/
    CategoryCard.tsx   # reusable category tile
    ProductCard.tsx    # reusable product tile (image, name, pack size, price, selector)
    QuantitySelector.tsx # ADD ↔ − count + from the shared cart
    FloatingCartBar.tsx  # derived count + amount, View Cart → /cart
    CartItemCard.tsx   # one cart row: pack size, unit price × count, line total, Remove
    SessionLifecycle.tsx # native token refresh ↔ AppState; empties the basket on SIGNED_OUT
  types/
    category.ts        # Category
    product.ts         # Product
    cart.ts            # CartItem { product, count }
  context/
    CartContext.tsx    # CartProvider + useCart: the one shared basket
    cart-operations.ts # pure, immutable cart operations (unit-tested)
  utils/
    format.ts          # ₹ amounts with two decimals, "1 item" / "3 items"
    auth-validation.ts # account form rules (pure, unit-tested)
    auth-result.ts     # Auth response → signed-in / needs-confirmation / error message
    profile.ts         # profile display (name/initials/date fallbacks) + getUser error kinds
    confirm-action.ts  # Alert.alert confirmation (confirm-action.web.ts: window.confirm)
  constants/
    theme.ts           # Brand palette
tests/
  cart-operations.test.mjs  # npm run test:cart (plain Node, no extra packages)
  format.test.mjs           # ₹ formatting incl. Indian digit grouping
  auth-validation.test.mjs  # account form boundary cases
  auth-result.test.mjs      # only a real session counts; error messages
  profile.test.mjs          # profile fallbacks, initials, error classification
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
| ADD the same product twice | One cart row with count 2; "In cart: 2" on the card | ✅ |
| Two products with the same name, different IDs | Two independent cart rows | ✅ |
| Add, switch categories, come back | Counts unchanged on every screen | ✅ |
| ADD → + → − → − | 1 → 2 → 1 → ADD again (row removed at 0) | ✅ |
| ADD then + five times quickly | 6 | ✅ |
| 2 × ₹50 notebook + 1 × ₹30 pen | Floating bar: 3 items · ₹130.00; −1 notebook → 2 items · ₹80.00 | ✅ |
| Remove every unit | Bar disappears | ✅ |
| View Cart, then Back | `/cart` opens; basket unchanged after Back | ✅ |
| Cart: ₹80 × 2 + ₹25 × 3 | 2 rows, 5 items, ₹235.00; remove the ₹80 row → ₹75.00 | ✅ |
| Clear cart → Cancel / OK | Cancel: no change. OK: empty view, no total, bar hidden | ✅ |
| Back to the catalogue after clearing | Cleared products show ADD again | ✅ |
| Full flow over 3 categories | Cards, both bars and the cart agree at every step | ✅ |
| Double-tap View Cart | One cart screen; one Back returns | ✅ |
| Cart total of ₹1,000+ | Grouped: ₹1,478.00 | ✅ |
| Price changed in Supabase while in the cart | Card, bar and cart all show the new price after reopening | ✅ |
| Reload the app | Cart empty again (in memory only); no database writes | ✅ |
| Header Back / tabs | Back returns Home; Explore ↔ Home | ✅ |
| `/category/999` or `/category/abc` | "Category not found" + Back to Home | ✅ |
| Slow network | "Loading categories…" / "Loading products…" | ✅ |
| Offline | "Couldn’t load …" + Try again, which works once back online | ✅ |
| New empty category added in Supabase | Shows on Home; opens to "No products here yet" | ✅ |
| Product inserted / price changed in Supabase | Visible after reopening the category, without a source edit | ✅ |
| No `.env` | "Supabase is not configured" message; no crash | ✅ |
| Guest tries to write through the API | `401 / 42501`, data unchanged | ✅ |
| 320 × 568 phone | Readable, two columns, scrolls | ✅ |
| Account form: blank / malformed email / 7-char password / mismatch | Blocked with a message under each field; focus on the first | ✅ |
| Account form: switch Create account ↔ Sign in | Passwords and errors cleared; sign-in has no confirmation | ✅ |
| Sign up with a new email | Supabase Auth user with full_name; session → /profile | ✅ |
| Wrong password / unknown email | "Email or password is incorrect."; stays on the form | ✅ |
| Many taps while signing in | One request; button shows "Signing in…" | ✅ |
| Offline sign-in | "Couldn’t reach the account server…"; works again once online | ✅ |
| Signup with email confirmation on | "Check your email"; no session; /profile sends you to sign-in | ✅ |
| Guest taps Account | Sign-in form; nothing private flashes | ✅ |
| Profile for two different accounts | Each shows only its own name/email/date | ✅ |
| Account without a saved name | "CampusStore student" fallback | ✅ |
| Profile while offline | "Couldn’t load your profile" + Retry; works once online | ✅ |
| Tampered / deleted session | "Your session has ended" + Sign in; no private data | ✅ |
| Reload / reopen while signed in | Still signed in; basket empty (memory only) | ✅ |
| Sign out | One local sign-out; basket cleared; Back / deep link can't show the profile | ✅ |
| A signs out, B signs in (same device) | Only B's identity is ever shown | ✅ |
| Sign-out fails / offline sign-out | Error without false success / honest "signed out on this device" | ✅ |

## Known limitations
- **Product and category photos are external Unsplash URLs.** On a slow connection they appear a moment after the card. If the host fails, the card keeps its layout with an empty image area.
- **Offline errors take about 7 s to appear**, because supabase-js retries a failed GET 3 times.
- **Changes in Supabase show up the next time a screen opens**; there is no realtime subscription.
- **The cart lives in memory**, so a cold restart or full reload empties it. The *session* does persist (A19): persisting the session and persisting the basket are separate decisions.
- **AsyncStorage is unencrypted.** The classroom session setup is not a complete production security solution. Production would add encrypted refresh-token storage and stricter session lifetimes.

## Screenshots
| Live Home | Live category (odd count) | Empty category | Not found | Request failure |
| --- | --- | --- | --- | --- |
| <img src="docs/a9-live-categories.png" width="150" alt="Home with live categories" /> | <img src="docs/a10-live-products-odd.png" width="150" alt="Bottles & Flasks with 3 live products" /> | <img src="docs/a10-empty-category.png" width="150" alt="No products here yet" /> | <img src="docs/a10-not-found.png" width="150" alt="Category not found" /> | <img src="docs/a10-request-error.png" width="150" alt="Couldn’t load this category" /> |
