# CampusStore 🎒

A mobile campus-essentials browsing app for students: stationery, snacks, study gear, bottles and room essentials.
Built with **Expo + React Native + TypeScript + Expo Router** on **Supabase** (Postgres + Auth).
- **Guests** browse the live catalogue and fill a basket.
- **Students** create an account or sign in, see their profile, stay signed in across restarts, and sign out to an empty basket.
- There's no checkout, order or payment, by design.

**Final demo (A20, 68 s)**: [▶️ a20-demo.mp4](https://github.com/Pr123beep/campusstore-mobile/releases/download/assignment-20/a20-demo.mp4) · [A20 notes and test results](docs/a20.md)

## Architecture
```text
Expo app (React Native + Expo Router)               Supabase project
┌──────────────────────────────────────┐  HTTPS   ┌───────────────────────────────────┐
│ Home, Category (catalogue reads)     ├─────────►│ Data API (PostgREST)              │
│   GET category · GET products        │          │   apikey = publishable key        │
│ Account form  signup.tsx             │          │   role = anon / authenticated     │
│   signUp · signInWithPassword        ├─────────►│ Auth                              │
│ Profile  profile.tsx                 │          │   auth.users · sessions           │
│   getSession → getUser · signOut     │◄─────────┤ PostgreSQL + RLS                  │
│ utils/supabase.ts (one createClient) │   JSON   │   public.category (SELECT only)   │
│ CartProvider (basket, memory only)   │          │   public.products (SELECT only)   │
└──────────────────────────────────────┘          └───────────────────────────────────┘
```
- **One client**: [`utils/supabase.ts`](utils/supabase.ts) creates the Supabase client once from two `EXPO_PUBLIC_*` values. If they are missing or invalid, it exports `null` plus a readable message instead of crashing. On iOS/Android the SDK keeps its session in AsyncStorage.
- **Each screen fetches its own data** in a `useEffect`, with cleanup so late responses are ignored. Database rows are normalised at the edge (string IDs, number prices) into the types in `src/types/`.
- **The server does the filtering**: the category screen asks only for its own products (`eq('category_id', id)`).
- There is no local catalogue data. Every category and product comes from Supabase.

## Setup
You need **Node.js 22.18 or newer** (the unit tests import TypeScript directly; developed on Node 24) and **your own** Supabase project, or the local stack in option B. No credentials of mine are needed or included.

1. **Install**
   ```bash
   npm install
   ```
2. **Create the database.** In your project's *SQL Editor*, run the files in [`database/`](database) in this order:
   - `schema.sql`: tables, keys, constraints, RLS
   - `seed.sql`: 5 categories and 22 products; safe to re-run
   - `permissions.sql`: read-only grants and SELECT policies (it ends with three verification queries)

   *Optional*: the last lines of `seed.sql` describe one more product (Coloured A4 Sheets) that I added by hand in A7 with the Table Editor. Add it if you want the same 23 products as the demo.
3. **Auth settings** (*Authentication → Sign In / Providers → Email*): keep the Email provider on. For classroom testing you may turn **Confirm email** off, so a signup returns a session at once. Do this only in a development project, never in production. With it on, the app shows "Check your email" and does not sign the user in.
4. **Add your public values**
   ```bash
   cp .env.example .env
   ```
   Fill in the two placeholders from *Project Settings → API keys* (or the **Connect** dialog):
   ```bash
   EXPO_PUBLIC_SUPABASE_URL=     # https://<your-project-ref>.supabase.co
   EXPO_PUBLIC_SUPABASE_KEY=     # your PUBLISHABLE key (sb_publishable_…), never the secret key
   ```
5. **Start**
   ```bash
   npx expo start
   ```
   Scan the QR code with **Expo Go** on a phone, or press `i` (iOS simulator), `a` (Android emulator) or `w` (web). After editing `.env`, restart Expo.

**Checks**
```bash
npx tsc --noEmit
```
```bash
npx expo lint
```
```bash
npm run test:cart
```

**Without a `.env`** the app still opens. Home, the category screen, the profile and the account form each say "Supabase is not configured…" instead of crashing.

**A20 check of these steps**: on an empty database and a fresh clone, following only steps 1–5 gave the live catalogue ([log](docs/evidence/a20-fresh-setup.txt), [screenshot](docs/a20-fresh-setup-home.png)).

### Option B: a local Supabase stack (what the automated tests use)
[`supabase/config.jsonc`](supabase/config.jsonc) describes a local stack with email confirmation **off**, so tests can create throwaway accounts without touching a real project. It needs Docker.
```bash
npx supabase start -x realtime,storage-api,imgproxy,edge-runtime,logflare,vector,supavisor
```
- **Database**: run the same three SQL files against it, either in Studio (http://127.0.0.1:54323 → SQL Editor) or with `psql` on port 54322.
- **App config**: put the printed API URL (`http://127.0.0.1:54321`) and its publishable key in `.env.local`. Expo loads it ahead of `.env`, and it is git-ignored too.
- **Phones**: a phone can't reach `127.0.0.1` on your computer, so use option A (`https://…supabase.co`) when running in Expo Go on a phone. Delete or rename `.env.local` first, because it wins over `.env`.
- **Stop**: `npx supabase stop`.

## Security model
- **Only the publishable key ships in the app.** It identifies the project but grants nothing by itself; the database decides what the `anon` role may do.
- **The database password and secret/service-role key never appear in the app or this repo.** They bypass RLS, and anything bundled into an app can be extracted.
- **Three layers protect the data** (details in [docs/a8.md](docs/a8.md)):
  1. **Table exposure**: only `category` and `products` are reachable through the Data API (auto-expose is off).
  2. **Grants**: `anon` and `authenticated` have `SELECT` only, with no INSERT, UPDATE or DELETE.
  3. **RLS policies**: everyone can read categories, but only products with `is_available = true`.
- **Writes fail for everyone.** A guest `PATCH` or `POST` is rejected with `401 / 42501`, and the row stays unchanged (A8, tested with curl and Postman).
  - A20 re-checked the privileges for **both** client roles: `anon` and `authenticated` both read, and neither has INSERT, UPDATE or DELETE ([output](docs/evidence/a20-policy-checks.txt)).
- **Signing in grants no extra data access.** The `authenticated` role has the same SELECT-only rights. Route guards in the app are UX, not security.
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
| `assignment-20` | Integrated milestone: full flow, test matrix, fixes | [docs/a20.md](docs/a20.md) | ✅ Done |

## Latest change (A20)
- **The integrated flow works end to end**: guest catalogue → basket → create account → profile → back to the catalogue (same basket) → sign out (empty basket). It is shown in the [final demo](https://github.com/Pr123beep/campusstore-mobile/releases/download/assignment-20/a20-demo.mp4).
- **Full test matrix with observed results**: missing config, offline catalogue and auth, invalid category, invalid credentials, no-session signup, session restart and two-user isolation ([docs/a20.md](docs/a20.md#4-test-matrix)).
- **Fresh setup verified** from this README on an empty database and a fresh clone. This found that the seed creates 22 products, not 23; Setup now says so.
- **Fixed**:
  - a failed catalogue request showed the raw "TypeError: Failed to fetch"; it now shows a plain message;
  - the form's mode-switch link was a 17 px tap target; it is now 44 px;
  - Explore's images had no accessible names.
- Previous milestone: [A19, session persistence and logout](docs/a19.md).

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
- **Accounts are not in these tables.** Supabase Auth keeps users in `auth.users` (email, `raw_user_meta_data.full_name`, created date) and sessions in `auth.sessions`.
  - Neither client role can read the `auth` schema; the app gets the current user only through `getUser()`.
  - No password is ever stored in a `public` table.

## Navigation and state
```text
<CartProvider>   basket: CartItem[] in memory (shared by every screen; cleared on SIGNED_OUT)
 ├─ <SessionLifecycle/>   native: token refresh follows AppState · all: SIGNED_OUT → clearCart()
 └─ Root Stack (src/app/_layout.tsx)
     ├─ (tabs)
     │   ├─ Home  /            live categories · search · 👤 Account → /profile · cart bar → /cart
     │   └─ Explore /explore
     ├─ /category/[id]         live products · ADD / − n + (shared basket) · cart bar → /cart
     │     loading · request failed + Try again · not found + Back to Home · empty
     ├─ /cart                  rows, line totals, Cart Total, Clear cart · empty → Start Shopping
     ├─ /signup                Create account ↔ Sign in (one screen, two modes)
     │     session → replace('/profile') · no session → "Check your email" · error → stays
     └─ /profile               protected: checking → profile card · no session → replace('/signup')
           offline → Retry · ended session → Sign in again · no .env → unavailable
           Continue shopping → dismissTo('/') · Sign out → replace('/signup')
```

| State | Owner | Lives in | Survives restart? | On sign-out |
| --- | --- | --- | --- | --- |
| Catalogue (categories, products) | each screen (`useEffect` fetch) | component state | refetched | unchanged (public) |
| Basket | `CartProvider` | memory | no | **cleared** |
| Session (access + refresh token) | Supabase SDK | AsyncStorage (native) / localStorage (web) | **yes** | removed |
| Profile shown on screen | `profile.tsx` | component state, from `getUser()` | re-fetched | dropped |
| Form values / errors | `signup.tsx` | component state | no | passwords cleared after auth |

## Auth flow
```text
Guest ──► Home (catalogue open to everyone, role = anon)
  │ 👤 Account
  ▼
/profile ── getSession() ──┬─ no session ──► replace('/signup')
                           └─ session ─────► getUser()  (asks the Auth server)
                                               ├─ ok ──────► profile card (role = authenticated)
                                               ├─ offline ─► "can’t be reached" + Retry
                                               └─ invalid ─► local sign-out, "Your session has ended"

/signup ── valid form ──► Create account: signUp({ email, password, options: { data: { full_name } } })
                          Sign in:        signInWithPassword({ email, password })
             ├─ session ────────────► clear passwords, replace('/profile')
             ├─ user but no session ─► "Check your email" (not signed in, nothing stored)
             └─ error ──────────────► short message, stay on the form

Profile ── Sign out ──► signOut({ scope: 'local' }) ──► session gone?
                                                          ├─ yes ─► clearCart(), replace('/signup')
                                                          └─ no ──► "Couldn’t sign out…", stay
```
- **Validation is not authentication.** The form only decides whether to send a request. Only the Auth server's session signs a user in.
- **The route guard is UX.** It decides which screen to show. What a user may read or write is decided by Postgres grants and RLS (both roles: SELECT only).
- **`user_metadata.full_name` is for display only.** A user can change it, so it is never used for authorization.
- **Passwords are never stored by the app** and never sent anywhere except Supabase Auth. Accounts live in Supabase's `auth.users`, not in `public` tables.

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
database/              # run these in your own project (see Setup)
  schema.sql  schema-tests.sql  seed.sql  queries.sql  permissions.sql
  postman/campusstore-data-api.postman_collection.json
supabase/
  config.jsonc         # optional local stack (npx supabase start); email confirmation off for tests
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
    load-error.ts      # failed catalogue request → plain "offline" / "server" sentence
    confirm-action.ts  # Alert.alert confirmation (confirm-action.web.ts: window.confirm)
  constants/
    theme.ts           # Brand palette
tests/
  cart-operations.test.mjs  # npm run test:cart (plain Node, no extra packages)
  format.test.mjs           # ₹ formatting incl. Indian digit grouping
  auth-validation.test.mjs  # account form boundary cases
  auth-result.test.mjs      # only a real session counts; error messages
  profile.test.mjs          # profile fallbacks, initials, error classification
  load-error.test.mjs       # offline vs server messages; raw errors never shown
docs/                  # per-milestone notes, screenshots, database evidence
.env.example           # empty placeholders; copy to .env
```

## Test scenarios
### Final test matrix (A20)
These are observed results from the automated A20 run on web at phone size, against the local Supabase stack. Details, screenshots and the results JSON are in [docs/a20.md](docs/a20.md#4-test-matrix).

| Case | What happened | Result |
| --- | --- | --- |
| Fresh setup from this README (empty database, fresh clone) | Live catalogue: 5 categories; Stationery 6 products = database | ✅ |
| Guest → basket → create account → profile → catalogue → sign out | Basket "3 items, ₹189.00" kept across sign-up; ₹738.00 after one more item; empty after sign-out | ✅ |
| Catalogue reads, `anon` and `authenticated` | Both read 5 categories / 23 products; neither has INSERT, UPDATE or DELETE; `auth.users` unreadable | ✅ |
| Missing configuration (no `.env`) | Setup message on Home, category, profile and form; no crash | ✅ |
| Offline catalogue | "You seem to be offline…", no stale data; Retry works online | ✅ |
| Offline auth (sign-in, profile) | Network message, no navigation, no account details; Retry works online | ✅ |
| Invalid category (`999`, `abc`, `-1`) | "Category not found" + Back to Home | ✅ |
| Invalid credentials (wrong password, unknown email) | Same "Email or password is incorrect."; no session | ✅ |
| No-session signup (email confirmation on) | "Check your email"; nothing stored; `/profile` → `/signup` | ✅ |
| Session restart (reload, reopen) | Still signed in; one password sign-in in total | ✅ |
| Two users, one device | B sees only B and an empty basket; A never rendered after sign-out | ✅ |
| Console / page errors | No password or token logged; no page errors | ✅ |

### Regression scenarios (A1–A19)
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
| Offline | "Couldn’t load …" + "You seem to be offline…" + Try again, which works once back online | ✅ |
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
- **Not yet run on a phone or emulator.** Every A16–A20 result was observed in the web build at phone size. This Mac has no iOS Simulator runtime or Android emulator installed. The native-only paths (AsyncStorage session, AppState token refresh, iOS keyboard avoidance) follow the Expo/Supabase guides but are untested on a device.
- **`npx expo-doctor` reports 7 packages one patch behind SDK 58's latest** (e.g. `expo-router` 58.0.34 → 58.1.1, `react-native` 0.88.1 → 0.88.2). `npx expo install --fix` would align them. I left them unchanged so as not to change native versions in the final milestone.
- **Accounts are classroom-grade.** There's no password reset, OTP or email change. Email confirmation may be off in a **development** project only. Sessions are not hardened for production.
- **Out of scope by design**: checkout, order creation and real payments.
- **Product and category photos are external Unsplash URLs.** On a slow connection they appear a moment after the card. If the host fails, the card keeps its layout with an empty image area.
- **Offline errors take about 7 s to appear**, because supabase-js retries a failed GET 3 times.
- **Changes in Supabase show up the next time a screen opens**; there is no realtime subscription.
- **The cart lives in memory**, so a cold restart or full reload empties it. The *session* does persist (A19): persisting the session and persisting the basket are separate decisions.
- **AsyncStorage is unencrypted.** The classroom session setup is not a complete production security solution. Production would add encrypted refresh-token storage and stricter session lifetimes.

## Screenshots
| Guest basket | New account's profile | Basket kept after sign-up | Signed out | Second user | Confirmation on |
| --- | --- | --- | --- | --- | --- |
| <img src="docs/a20-guest-basket.png" width="130" alt="Cart with three items, total ₹189.00" /> | <img src="docs/a20-profile-new-account.png" width="130" alt="Profile of a newly created account" /> | <img src="docs/a20-basket-after-sign-in.png" width="130" alt="Home with the basket bar after sign-up" /> | <img src="docs/a20-signed-out-empty-cart.png" width="130" alt="Your cart is empty after sign-out" /> | <img src="docs/a20-second-user.png" width="130" alt="Second account's profile on the same device" /> | <img src="docs/a20-no-session-signup.png" width="130" alt="Check your email, no session" /> |

| Live Home | Live category (odd count) | Empty category | Not found | Request failure |
| --- | --- | --- | --- | --- |
| <img src="docs/a9-live-categories.png" width="150" alt="Home with live categories" /> | <img src="docs/a10-live-products-odd.png" width="150" alt="Bottles & Flasks with 3 live products" /> | <img src="docs/a10-empty-category.png" width="150" alt="No products here yet" /> | <img src="docs/a10-not-found.png" width="150" alt="Category not found" /> | <img src="docs/a10-request-error.png" width="150" alt="Couldn’t load this category" /> |
