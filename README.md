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

| Tag | Milestone | Status |
| --- | --- | --- |
| `assignment-1` | Static home shell | ✅ Done |
| `assignment-2` | Controlled search + reusable category grid | ⏳ |
| `assignment-3` | Stack + Tabs + dynamic category detail screen | ⏳ |
| `assignment-4` | Typed products + category filtering + product card | ⏳ |
| `assignment-5` | FlatList catalog + empty/invalid states + polish | ⏳ |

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
