# Dependency Audit — `package.json`

Snapshot of every runtime dependency in `package.json`, classified as **Keep**, **Replace**, or **Remove**, with file-level usage evidence and a risk rating.

Goal: a single artifact to drive removals from. Tackle the **Remove** tier first (free wins, no code changes), then the **Replace** tier (in priority order), then re-evaluate the **Keep** tier when there's time.

Last updated: 2026-05-02 from `modernize/taste-skill`.

---

## Tier 1 — Remove (zero-code-impact wins)

These three packages can be deleted from `package.json` without touching a single line of source.

> **Audit correction (2026-05-03):** an earlier version of this audit also recommended removing `firebase`. That was wrong — the project owner confirmed Firebase is live for auth + Firestore + Storage, and on closer reading the init is inlined at lines 69-124 of `src/dataBase/liquidGuides.js` rather than in a dedicated config file. **Keep `firebase`** — see Tier 3.

### `react-native-vector-icons` — **REMOVE**
- **Used in:** 0 files. Verified by `grep -rln "react-native-vector-icons" src/`.
- **Why:** the project standardized on `@expo/vector-icons` (which itself wraps `react-native-vector-icons` and exposes `Ionicons`, `FontAwesome`, `MaterialIcons`, etc.). Direct imports of `react-native-vector-icons` don't exist anywhere.
- **Risk:** None.
- **Action:** Delete from `package.json`.

### `react-native-color-picker` — **REMOVE**
- **Used in:** 0 files. The project uses `reanimated-color-picker` instead.
- **Why:** Two color-picker libraries shipped at the same time; only one is actually called.
- **Risk:** None.
- **Action:** Delete from `package.json`.

### `redux-persist` — **REMOVE**
- **Used in:** 1 file (`src/Store/Store.js`), but the import is **commented out**. No active rehydration is happening.
- **Why:** Per `CLAUDE.md`: "Redux Persist is installed but commented out in Store.js. State lives only in memory."
- **Risk:** None as-is. If persistence is ever reactivated, redux-persist (or AsyncStorage directly) would be re-added then.
- **Action:** Delete from `package.json`.

**Combined effect:** three-line PR, zero source changes, modest node_modules reduction.

---

## Tier 2 — Replace (do these in priority order)

These packages are in active use but unmaintained, deprecated, or replaceable with primitives we already have.

### Priority 1: `xmldom@0.6.0` — **REPLACE with `@xmldom/xmldom`**
- **Used in:** 6 files
  - `src/Dialogs/KMLInput.js`
  - `src/Dialogs/KMLInputNoPromise.js`
  - `src/Dialogs/KMLInputNoGPX.js`
  - `src/Dialogs/KMLInput copy.js` *(stale duplicate, can also be deleted)*
  - `src/Dialogs/GuideExport.js`
  - `src/Dialogs/GuideImportExport.js`
- **Why:** `xmldom` (the original package) is **deprecated**. `@xmldom/xmldom` is the maintained fork with the same API surface.
- **Risk:** **Medium.** `KMLInput.js` is a load-bearing flow per `CLAUDE.md` (the don't-do list explicitly calls it out). API is supposed to be drop-in identical, but KML import has no automated tests — verify on-device with a real KML file after the swap.
- **Action:** `npm uninstall xmldom && npm install @xmldom/xmldom`, then update the 4 active imports (not the duplicate/stale files). Verify KML import end-to-end on a simulator.

### Priority 2: `react-native-material-menu` — **REPLACE with existing `ModalMenu`**
- **Used in:** 3 files
  - `src/components/HTMLReader.js`
  - `src/Dialogs/MapDialog.js`
  - `src/Dialogs/Youtube.js`
- **Why:** Last update was years ago. The project already has `src/components/ModalMenu.js` (rebuilt as a bottom-sheet during modernization) which can serve the same purpose with the new design language.
- **Risk:** **Low.** Three call sites; each is a discrete menu invocation. The `ModalMenu` already handles section headers and dividers.
- **Action:** Replace the three call sites with `ModalMenu`. Delete the package.

### Priority 3: `react-native-simple-radio-button` — **REPLACE with custom radio**
- **Used in:** 2 files
  - `src/Dialogs/HTMLLinksDialog.js`
  - `src/Dialogs/GuideTranslate.js`
- **Why:** Unmaintained (last release 2018), incompatible styling with the new design system.
- **Risk:** **Low.** Two call sites, simple semantics — a `<Pressable>` row with a colored dot is ~30 lines of code.
- **Action:** Build a small `<Radio>` primitive in `src/components/primitives/` (or use plain `Pressable`s in the two dialogs) and remove the dependency.

### Priority 4: `react-native-switch-selector` — **REPLACE with `TripSegmentedControl` pattern**
- **Used in:** 2 files
  - `src/Screens/Login.js`
  - `src/Dialogs/HTMLLinksDialog.js`
- **Why:** Stylistically inconsistent with the new `TripSegmentedControl` already shipped in `src/Navigation/TripSegmentedControl.tsx`. Better to have one segmented-control pattern in the codebase, not two.
- **Risk:** **Low.** Two call sites, similar semantics.
- **Action:** Generalize `TripSegmentedControl` into `src/components/primitives/SegmentedControl.tsx` and migrate both call sites.

### Priority 5: `native-base@3.4.28` — **PLAN MIGRATION (do not touch yet)**
- **Used in:** **42 files** including `Schedule copy.js`, `Map Old.js`, and `MainScreen copy.js` (stale archives), but also live files: `WelcomeScreen.js`, `Login.js`, `MainScreen.js` (likely just the `copy.js` though — verify), `HTMLReader.js`, `BottomNavigation.js`, all the heavy dialogs.
- **Why:** NativeBase v3 has been **abandoned** by its maintainers. The project plan (per `DESIGN_TOKENS_PLAN.md`) is to migrate off it onto the in-house primitives in `src/components/primitives/`.
- **Risk:** **High.** This is the largest and most embedded dependency. Migrating it touches many of the load-bearing mega-dialogs (`HTMLEditor`, `KMLInput`, `ImageDialog`, `TripAI`) which are explicitly on the don't-touch list in `CLAUDE.md`.
- **Action:** **Don't remove in this audit pass.** This is its own multi-week project — use the dependency audit to scope it but tackle as a dedicated track. Suggested order: cosmetic-only screens first (`WelcomeScreen`, `Login`, `Settings`), then leaf utility components, then progressively work into the bigger dialogs. Each migration is one PR.

---

## Tier 3 — Keep (no action needed)

Packages that are actively used, actively maintained, and replacement risk outweighs benefit.

| Package | Used in | Why keep |
|---|---|---|
| `@expo/vector-icons` | ubiquitous | Standard Expo icon library; no reason to swap. |
| `@react-native-async-storage/async-storage` | low | Standard local storage. |
| `@react-native-community/slider` | sliders | Stable. |
| `@react-navigation/*` (4 packages) | navigation | Active, current major version. |
| `@tmcw/togeojson` | KML conversion | Load-bearing for KML import. |
| `base62`, `lodash`, `geolib`, `luxon`, `ngeohash`, `prop-types`, `salesman.js` | utilities | Small, stable, single-purpose. |
| `exif-parser` | EXIF GPS | Load-bearing per `CLAUDE.md`. |
| `expo-*` packages | Expo SDK | Core framework — track Expo SDK upgrades together, not piecemeal. |
| `fast-xml-parser` | XML | Modern, maintained. |
| `firebase` | `liquidGuides.js` (init lines 69-124) + 27 importers | **Load-bearing.** Powers auth (`signInWithEmailAndPassword`, `createUserWithEmailAndPassword`, `onAuthStateChanged`, `sendPasswordResetEmail`, anonymous auth), Firestore (CRUD + transactions + batch writes), and Firebase Storage. Both modular and compat APIs initialized inline in `liquidGuides.js` rather than a dedicated config file. |
| `react`, `react-dom`, `react-native` | core | — |
| `react-native-calendars` | schedule UI | Active. |
| `react-native-csv` | KML/import flow | Load-bearing. |
| `react-native-draggable-flatlist`, `react-native-drax` | drag-drop in HTMLEditor + Schedule | Load-bearing. |
| `react-native-gesture-handler`, `react-native-reanimated`, `react-native-screens`, `react-native-safe-area-context`, `react-native-svg`, `react-native-worklets` | RN ecosystem essentials | — |
| `react-native-maps` | Map screen | Load-bearing — no real alternative on RN. |
| `react-native-modal` | modal dialogs | Active, 4 call sites. |
| `react-native-pell-rich-editor` | HTMLEditor | Load-bearing per `CLAUDE.md`. |
| `react-native-popup-menu` | popup menus, 7 call sites | Active. |
| `react-native-prompt-crossplatform` | 20 call sites | Heavily used; replacement is a big project on its own. |
| `react-native-ratings` | 1 call site | Active, small. |
| `react-native-web` | web target (currently broken for maps but installed) | Keep — removing breaks future web ambitions. |
| `react-native-webview` | HTMLReader / HTMLViewer | Load-bearing. |
| `react-redux@7`, `redux@4`, `redux-thunk@2` | state | Major versions behind — migration is a separate project. **Do not bump in passing.** |
| `reanimated-color-picker` | color picker | Already the active picker. |
| `typescript` | TS files (`App.tsx`, `Navigation.tsx`, `tabs.tsx`, `TripSegmentedControl.tsx`) | Keep. |

---

## Suggested execution order

1. **Tier 1 removals** — single PR, four-line change to `package.json`. ~10 min.
2. **`xmldom` → `@xmldom/xmldom`** — small drop-in PR, then end-to-end KML import test on device.
3. **`react-native-simple-radio-button`** — small replacement PR.
4. **`react-native-material-menu`** — three call-site replacements with `ModalMenu`.
5. **`react-native-switch-selector`** — generalize `TripSegmentedControl` into a primitive, migrate two call sites.
6. **NativeBase migration** — schedule as a dedicated track. Don't kick off until the modernized branch is merged.

---

## Cross-references

- `CLAUDE.md` — the don't-touch list (`ImageDialog`, `KMLInput`, `TripAI`, `HTMLEditor`) and the rationale for treating Firebase / redux-persist as dormant.
- `DESIGN_TOKENS_PLAN.md` — primitives strategy that informs the NativeBase migration.
- `MODERNIZATION_LOG.md` — running log of changes already made.
- `package.json` — the dependency list itself.
