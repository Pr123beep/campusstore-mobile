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
| `assignment-3` | Stack + Tabs + dynamic category detail screen | | ⏳ |
| `assignment-4` | Typed products + category filtering + product card | | ⏳ |
| `assignment-5` | FlatList catalog + empty/invalid states + polish | | ⏳ |

## Latest change (A2)
- Search is now a controlled input, with a ✕ clear button and a "Searching for: …" preview.
- Categories come from `src/data/categories.ts` and render through a reusable `CategoryCard` in a wrapping 3-column grid.
- Tapping a card shows an alert with that category's name.

Full details are in [docs/a2.md](docs/a2.md).

## Folder tree
```text
src/
  app/
    _layout.tsx        # root layout (native tabs: Home / Explore)
    index.tsx          # CampusStore Home
    explore.tsx        # Explore tab (Expo starter, kept for A3)
  components/
    CategoryCard.tsx   # reusable category tile (A2)
  data/
    categories.ts      # Category type + campus categories (A2)
  utils/
    show-alert.ts      # Alert.alert on iOS/Android (A2)
    show-alert.web.ts  # browser dialog on web
  constants/
    theme.ts           # Brand palette
docs/                  # per-milestone notes + screenshots
```
