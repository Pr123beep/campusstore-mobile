# CampusStore 🎒

A mobile campus-essentials browsing app for students: stationery, snacks, study gear, bottles and room essentials.
Built with **Expo + React Native + TypeScript + Expo Router**. It's a browsing interface only, with no checkout.

## Run it

```bash
npm install
npx expo start
```

Then scan the QR code with **Expo Go** (Android/iOS), or press `i` for the iOS simulator, `a` for the Android emulator, `w` for web.

## Milestones

Each milestone has its own notes page with what changed, the concepts used, test results, screenshots and a demo.

| Tag | Milestone | Notes | Status |
| --- | --- | --- | --- |
| `assignment-1` | Static home shell | [docs/a1.md](docs/a1.md) | ✅ Done |
| `assignment-2` | Controlled search + reusable category grid | [docs/a2.md](docs/a2.md) | ✅ Done |
| `assignment-3` | Stack + Tabs + dynamic category detail screen | [docs/a3.md](docs/a3.md) | ✅ Done |
| `assignment-4` | Typed products + category filtering + product card | | ⏳ |
| `assignment-5` | FlatList catalog + empty/invalid states + polish | | ⏳ |

## Latest change (A3)
- A root `Stack` now wraps a `(tabs)` group (Home / Explore).
- Tapping a category pushes the single dynamic route `category/[id]`. It finds the category by ID, shows its name with a "Products are coming next" placeholder, and shows "Category not found" for unknown IDs.

Full details are in [docs/a3.md](docs/a3.md).

## Navigation flow
```text
Root Stack (src/app/_layout.tsx)
├── (tabs) ── Home (index.tsx) ── tap category → /category/[id]
│          └─ Explore (explore.tsx)
└── category/[id].tsx  (header Back → Home)
```

## Folder tree
```text
src/
  app/
    _layout.tsx        # root Stack (A3)
    (tabs)/
      _layout.tsx      # tab navigator: Home / Explore (A3)
      index.tsx        # CampusStore Home
      explore.tsx      # Explore tab
    category/
      [id].tsx         # one dynamic category screen (A3)
  components/
    CategoryCard.tsx   # reusable category tile (A2)
  data/
    categories.ts      # Category type + campus categories (A2)
  utils/
    show-alert.ts      # Alert.alert on iOS/Android
    show-alert.web.ts  # browser dialog on web
  constants/
    theme.ts           # Brand palette
docs/                  # per-milestone notes + screenshots
```
