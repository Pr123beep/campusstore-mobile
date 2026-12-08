# CampusStore 🎒

A mobile campus-essentials browsing app for students: stationery, snacks, study gear, bottles and room essentials.
Built with **Expo + React Native + TypeScript + Expo Router**. Students can browse and build an in-memory cart; there's no checkout or payment.

## Run it

```bash
npm install
npx expo start
```

Then scan the QR code with **Expo Go** (Android/iOS), or press `i` for the iOS simulator, `a` for the Android emulator, `w` for web.

## Milestones

| Tag | Milestone | Status |
| --- | --- | --- |
| `assignment-1` | Static home shell | ✅ Done |
| `assignment-2` | Controlled search + reusable category grid | ⏳ |
| `assignment-3` | Stack + Tabs + dynamic category detail screen | ⏳ |
| `assignment-4` | Typed products + category filtering + product card | ⏳ |
| `assignment-5` | FlatList catalog + empty/invalid states + polish | ⏳ |
| — | In-class feature 01: cart context, floating cart bar, My Cart screen | ✅ Done |

---

## Assignment 1: Foundation (CampusStore Home)

### What changed
- Replaced the Expo starter home screen with the **CampusStore Home** screen (`src/app/index.tsx`).
- **Header** (navy card) with:
  - a horizontal row (`flexDirection: 'row'`): "CS" logo badge, app name **CampusStore**, and tagline *"Ready for your next class"*
  - campus location row: 📍 *North Campus · Hostel Block C*
  - a wrapping row of info pills ("Open 8 AM – 11 PM", "Student prices")
- **Search bar**: a `TextInput` with the placeholder *"Search notebooks, snacks, bottles…"* (uncontrolled for now; state comes in A2).
- **Shop by Category** section with title and introductory text (category cards come in A2).
- An "Exam week tip" card at the bottom so the page has enough content to scroll.
- App display name set to **CampusStore**, light appearance (`app.json`).
- Web tab bar (`src/components/app-tabs.web.tsx`): moved to the bottom like the phone tab bar, renamed to CampusStore, removed the starter "Docs" link.

### Concepts used (Class 1)
| Concept | Where |
| --- | --- |
| `SafeAreaView` | Wraps the screen (`edges={['top','left','right']}`) so nothing goes under the notch/status bar |
| `ScrollView` | Whole page scrolls, so it stays usable on small phones and when the keyboard is open |
| `View` / `Text` | All text is inside `<Text>`; no raw strings inside `<View>` |
| `TextInput` | Search bar with placeholder, `returnKeyType="search"`, accessibility label |
| Flexbox | `flexDirection: 'row'` for brand, location, pill and search rows; `flex: 1` so text wraps; `flexWrap` on pills; `gap` for spacing |
| `StyleSheet.create` | All styles are in one `styles` object: padding, alignment, background colours, font sizes, contrast |

### Folder tree (A1)
```text
src/
  app/
    _layout.tsx      # root layout (native tabs: Home / Explore)
    index.tsx        # CampusStore Home  ← A1 work
    explore.tsx      # Explore tab (Expo starter, kept for A3)
  components/        # starter components (tabs, themed text/view)
  constants/
    theme.ts
docs/
  a1-home.png
  a1-small-phone-scrolled.png
  a1-demo.mp4
```

### Test checklist
- [x] App opens without a crash; header, search and category section are visible.
- [x] On a small phone (320 × 568) the text wraps and stays readable; the page scrolls.
- [x] Tapping the search bar focuses it; typing works.
- [x] No raw text inside `View`; all styles come from `StyleSheet.create`.

### Screenshots
| Home (390 × 844) | Small phone, scrolled, search typed (320 × 568) |
| --- | --- |
| <img src="docs/a1-home.png" width="280" alt="CampusStore home screen" /> | <img src="docs/a1-small-phone-scrolled.png" width="280" alt="CampusStore home on a small phone, scrolled down with text in the search bar" /> |

### Demo (45 s)
[▶️ docs/a1-demo.mp4](docs/a1-demo.mp4): the app opens, search bar typing on a regular phone, then scrolling on a small phone.

---

## In-class feature 01: Cart functionality

Spec: [01-cart-functionality.md](https://github.com/mrinal1224/React-Native-2028/blob/main/in-class-feature-additions/01-cart-functionality.md) (Class 5).

Students can open a category, tap **ADD**, change quantities with **− / +**, watch a green floating cart bar update live, and open a **My Cart** screen with line subtotals and the cart total. The cart lives in memory for the current session: reloading the app empties it, which is expected for this milestone.

A cart needs products, and CampusStore was still at A1, so this feature also adds the catalogue it builds on: a category grid on Home, one dynamic category screen and reusable product cards, backed by a local campus catalogue (`src/data`, 5 categories and 23 products).

### What changed
| File | What it does |
| --- | --- |
| `src/context/CartContext.tsx` | The cart: `cartItems` plus `addToCart`, `decrementQuantity`, `getProductCount`, and the new `totalItems`, `totalAmount`, `removeFromCart`, `clearCart` |
| `src/app/_layout.tsx` | Root `Stack` wrapped in a single `CartProvider`, so the tabs, category and cart screens share one cart |
| `src/app/(tabs)/` | Home and Explore moved into a tab group. Home gains the category grid and a cart button with a live item badge |
| `src/app/category/[id].tsx` | Two-column `FlatList` of a category's products, with the floating cart bar on top |
| `src/app/cart.tsx` | **My Cart**: one row per product, Cart Total, bill summary, Clear cart, and an empty state with **Start Shopping** |
| `src/components/FloatingCartBar.tsx` | Green bar with units ("1 item" / "3 items"), amount to two decimals and **View Cart ›**. Hidden when the cart is empty |
| `src/components/QuantitySelector.tsx` | The ADD ↔ − count + control, shared by product cards and cart rows |
| `src/components/ProductCard.tsx`, `CategoryCard.tsx` | Reusable cards. `ProductCard` takes only `product` (no `onAdd` prop) |
| `src/components/CartItemCard.tsx`, `BillSummary.tsx` | Stretch tasks: a cart row with − / + and Remove, and an illustrative bill |
| `src/types/`, `src/data/` | `Category`, `Product` and `CartItem` types, and the campus catalogue |
| `src/utils/format.ts`, `src/utils/confirm-action.ts` (+ `.web.ts`) | ₹ and item-count formatting. Clear-cart confirmation: a native `Alert` on phones, the browser's `confirm` on web (where `Alert` does nothing) |

### Derived state
`cartItems` is the only piece of cart state. The totals are **derived** from it on every render with `reduce`, instead of being kept in their own `useState`:

```ts
const totalItems = cartItems.reduce((sum, item) => sum + item.count, 0);
const totalAmount = cartItems.reduce((sum, item) => sum + item.product.price * item.count, 0);
```

Because they are recalculated from `cartItems` each time, the totals can never drift out of sync with the items: every add, decrement, remove or clear changes `cartItems`, React re-renders, and both totals are worked out again. `totalItems` counts units, not distinct products (2 notebooks + 1 chips = 3 items).

Updates use functional `setCartItems((prev) => ...)` with `map`, `filter` and spread, so the previous array and its objects are never mutated. A count that drops to 0 is filtered out, so the cart never stores zero or negative counts.

### How the screens share cart data
`CartProvider` wraps the whole navigation `Stack` once, in `src/app/_layout.tsx`. Everything that calls `useCart()` reads and updates that same state: the product cards and floating bar on every category screen, the Home cart badge, and the cart screen.

Nothing passes the cart through route params or fetches it again. `/cart` simply reads the context, and **Back** returns to a screen that is still showing the same in-memory cart. The cart screen's − / + and Remove call the same context functions as the product cards, so both screens always agree.

### Navigation flow
```text
Home (tabs) ── tap a category ──▶ /category/[id] ── View Cart ──▶ /cart
Home (tabs) ── cart button ─────────────────────────────────────▶ /cart
/cart ── Back ──▶ the previous screen, cart unchanged
/cart (empty) ── Start Shopping ──▶ Home, via router.dismissTo('/'): pops back to Home,
                                    or replaces /cart if it was opened directly
```

### Test checklist
Using CampusStore prices: Spiral Notebook ₹85, Salted Potato Chips ₹20.

- [x] Open a category with an empty cart: no floating bar.
- [x] ADD Spiral Notebook: ADD becomes − 1 +, and the bar shows **1 item · ₹85.00**.
- [x] Tap +: **2 items · ₹170.00**.
- [x] ADD Salted Potato Chips in Snacks & Drinks: **3 items · ₹190.00**.
- [x] View Cart: both products, line totals ₹170.00 and ₹20.00, Cart Total 3 items, ₹190.00.
- [x] Back: quantities and totals unchanged.
- [x] − on the last unit of chips: chips leave the cart and show ADD again.
- [x] − on the final unit in the cart: the bar disappears.
- [x] Open `/cart` with an empty cart (Home cart button): "Your cart is empty", and **Start Shopping** returns to Home.
- [x] Scroll Stationery (7 products): the last card scrolls clear of the bar.
- [x] Remove on a cart row removes every unit of that product. Clear cart empties the cart after confirming; Cancel keeps it.
- [x] − / + and Remove on the cart screen show up on the category screen too.
- [x] Reload: the in-memory cart resets (expected).
- [x] `/category/999`: "Category not found".
- [x] `npx tsc --noEmit` and `npx expo lint`: nothing from this feature. One error each remains in Expo starter files this feature doesn't change (`src/components/app-tabs.web.tsx`, `src/hooks/use-color-scheme.web.ts`); both are on `main` too.

### Screenshots
| Floating cart bar (390 × 844) | My Cart |
| --- | --- |
| <img src="docs/cart-floating-bar.png" width="280" alt="Snacks and Drinks category with chips in the cart and a green floating bar showing 3 items, ₹190.00, View Cart" /> | <img src="docs/cart-screen.png" width="280" alt="My Cart screen with Spiral Notebook ×2 and Salted Potato Chips ×1, Cart Total ₹190.00 and a bill summary" /> |

| Home with cart badge | Empty cart |
| --- | --- |
| <img src="docs/cart-home.png" width="280" alt="CampusStore home with five category cards and a cart button showing a badge of 3" /> | <img src="docs/cart-empty.png" width="280" alt="Empty My Cart screen with a Start Shopping button" /> |

### Folder tree (cart feature)
```text
src/
  app/
    _layout.tsx          # root Stack inside one CartProvider
    (tabs)/
      _layout.tsx        # native tabs: Home / Explore
      index.tsx          # Home: header with cart badge, search, category grid
      explore.tsx
    category/
      [id].tsx           # product grid + FloatingCartBar
    cart.tsx             # My Cart
  components/
    BillSummary.tsx
    CartItemCard.tsx
    CategoryCard.tsx
    FloatingCartBar.tsx
    ProductCard.tsx
    QuantitySelector.tsx
  context/
    CartContext.tsx
  data/
    categories.ts
    products.ts
  types/
    cart.ts
    category.ts
    product.ts
  utils/
    confirm-action.ts    # phones: Alert
    confirm-action.web.ts # web: window.confirm
    format.ts
docs/
  cart-floating-bar.png
  cart-screen.png
  cart-home.png
  cart-empty.png
```

### Photo credits
Product and category photos come from [Unsplash](https://unsplash.com) (free licence) and load from Unsplash's image CDN, so they need an internet connection. Without one, each card shows a grey image box and everything else still works.
