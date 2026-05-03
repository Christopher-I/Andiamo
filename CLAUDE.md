# CLAUDE.md — Andiamo ground-truth context

Load-bearing facts for anyone (human or agent) touching this repo. Update as the code changes.

## What Andiamo is
Expo / React Native travel-guide and trip-planning app. Users browse and build guides (Guides → Chapters → Sections → Places), schedule multi-day itineraries, view places on a map, and generate trips with an OpenAI-backed wizard. Expo SDK 54, React 19, RN 0.81.

Bundle id: `com.andiamoplaces.andiamotravelapp`. Entry: `App.tsx` → `src/Navigation/Navigation.tsx`.

## The persistence layer is Firebase + PHP API proxies
**Firebase is live and load-bearing.** It powers user authentication, Firestore data storage, and Firebase Storage for files. The init is **inlined at lines 69-124 of `src/dataBase/liquidGuides.js`** rather than in a dedicated config file — `src/dataBase/firebaseConfig.js` is empty and `src/dataBase/LocalStorage.js` is fully commented out, but the inline init in `liquidGuides.js` is what's actually running. 27 files import from `liquidGuides.js`.

Active Firebase surface in `liquidGuides.js`:
- `firebase/auth` — sign in/up, anonymous auth, password reset, sign out, `onAuthStateChanged` listener.
- `firebase/firestore` — full CRUD (`setDoc`, `getDoc`, `getDocs`, `updateDoc`, `deleteDoc`, `addDoc`), batch writes, transactions.
- `firebase/storage` — file uploads/downloads.
- Both modular API (`firebase/app`, `firebase/auth`, `firebase/firestore`) and compat API (`firebase/compat/*`) are imported and initialized.

Alongside Firebase, a small **PHP proxy layer** on `https://andiamotravelapp.com/api/` wraps third-party APIs that don't work directly from the mobile app:
- `travel_questions.php` — OpenAI GPT-4 proxy (uses `getenv('OPENAI_API_KEY')`).
- `google_text_search.php` / `google_category_search.php` — Google Places. **API key was hardcoded until `modernize/taste-skill` rotated it to `getenv('GOOGLE_PLACES_API_KEY')`** — the server env must now define it.
- `wikipedia_*.php`, `wikidata_*.php`, `wikimedia_get_images.php` — public-API proxies, no keys.

The PHP endpoints are *not* the persistence layer; they're API proxies. User data, auth, and storage all live in Firebase.

## Architecture the code actually follows
- **Class components everywhere.** No hooks migration is in progress. Do not mix paradigms mid-file.
- **Redux with `connect()` HOCs.** Single `theGuideReducer` in `src/Store/Reducers/` holds `Guide`, `PlacesToDisplay`, `MapToDisplay`, `ScheduleToDisplay`, `CategoriesToDisplay`, `SortBy`, `SearchText`, `CurrentLocation`, `activityIndicator`, `user_info`, and more. **One god-reducer is intentional for now** — do not split without a dedicated plan.
- **Redux Persist is installed but commented out in `Store.js`.** State lives only in memory.
- **Data models are plain JS classes with mutation**: `Guide`, `GuideAttributes`, `Place`, `Chapter`, `Section`, `Appointment`, `Schedule`. Not TS, not immutable. Forms unpack a class instance into component state and write back on save — that's the pattern.
- **Navigation**: root `Stack.Navigator` (`Navigation.tsx:70-486`, ~62 screens) wraps a `BottomTabs` navigator (`tabs.tsx:17-131`, 6 tabs: MainScreen, GuideDownload, Places, Map, Schedule, Tickets). "Dialogs" under `src/Dialogs/` are pushed screens, not modal presentations — none set `presentation: 'modal'`.

## Load-bearing features — treat with care
These are the app's differentiators and the biggest regression surface. No automated tests exist, so every change needs device verification.

- `src/Dialogs/TripAI.js` (~2326 lines) — multi-step OpenAI wizard that generates guides end-to-end.
- `src/Dialogs/ImageDialog.js` (~3292 lines) — image management, heaviest file in the repo.
- `src/Dialogs/KMLInput.js` (~2525 lines) + `Guide.createKML()` — KML/KMZ import/export via `@tmcw/togeojson`.
- `src/Dialogs/HTMLEditor.js` / `HTMLLinksDialog.js` — rich-content editor with drag-drop (`react-native-drax`).
- `src/Dialogs/AiSearch.js` (~1494 lines) — AI-assisted place search.
- `src/Dialogs/GuideDownload.js` (~1384 lines) — guide download/import UX.
- `src/Dialogs/PlaceEdit.js` (~1256 lines) and `GuideEdit.js` (~1191 lines) — primary edit forms. Share a form pattern but edit different entities; don't try to merge them.
- `src/Dialogs/EventEdit.js` (~1087 lines) — schedule appointment editor.
- `src/Screens/Map.js` — multi-waypoint routing via `react-native-maps`; state machine for `FromLocation`, `ToLocation`, `WaypointLocations`.
- EXIF-driven place creation: `exif-parser` reads GPS from imported photos in `ImageDialog.js` / `MediaPicker.js` — critical flow.

## Design system status
Being incrementally modernized on branch `modernize/taste-skill`. See `DESIGN_TOKENS_PLAN.md` for the original team plan — still authoritative for Phase 1–5.

- `src/theme/tokens.js` — primitive tokens (SPACING, FONT_SIZE, RADIUS, SHADOW, SIZE, OPACITY, BORDER_WIDTH) and **semantic** tokens (SEMANTIC_COLORS with bg/surface/accent/border/etc., DIFFUSION_SHADOW).
- `src/theme/typography.js` — variant library (h1–h3, body, label, caption, link, display).
- `src/theme/index.js` — central re-export. Always import from `'../theme'`, never from the individual files.
- `src/CommonMobile/GlobalStyles.js` — already uses tokens, but carries legacy style names. Safe to consume.
- `src/Common/Common.js:850` — original `COLORS` object. **Do not edit directly** — it's re-exported by `theme/tokens.js` for backward compatibility. New colors belong in `SEMANTIC_COLORS`.

**Token discipline:** New code must import from `'../theme'`. Do not introduce raw hex in `StyleSheet.create` or inline style props. If you need a value that doesn't exist, extend the tokens rather than hardcoding.

## UI primitives (Phase 1, new this branch)
`src/components/primitives/` — variant-driven components that enforce tokens and accessibility:
- `<Button>` — variants `primary | secondary | ghost | danger | link`, sizes `sm | md | lg`, Reanimated press-scale feedback, mandatory `accessibilityLabel`.
- `<Text>` — variants matching `TYPOGRAPHY` (`display | h1 | h2 | h3 | body | bodyLarge | label | caption | link`).
- `<Input>` — label-above pattern, inline error text, focus ring.
- `<Card>` — diffusion shadow, large radius.
- `<Screen>` — enforces `SafeAreaView` edges + `KeyboardAvoidingView` + status bar.
- `<Skeleton>`, `<EmptyState>`, `<ErrorState>` — required on every list screen going forward.

Legacy `src/components/A_Button.js` and `src/components/InputField.js` are thin adapters that delegate to the new primitives while keeping their existing prop APIs so the 60+ existing call sites don't break. New code should import primitives directly.

## Taste — the high-level aesthetic bar
Inspired by the `taste-skill` principles: single desaturated accent, zinc neutrals, no pure black, label-above forms, skeleton loaders (not spinners), mandatory empty/error/loading states, spring-physics motion (`react-native-reanimated` v3), anti-card overuse, left-aligned heroes, no emojis. See the team plan conversation for the full rule set.

**Dial settings for this project**: `DESIGN_VARIANCE 4`, `MOTION_INTENSITY 5`, `VISUAL_DENSITY 5`. Travel content needs clarity — chaos is user-hostile on a map-heavy app.

## What this repo does NOT have
- No automated tests. No Jest config, no RTL, no Detox. Every change is manually verified on device.
- No CI (`.github/workflows/` does not exist).
- No `README.md` at repo root.
- No TypeScript coverage to speak of — `App.tsx` and `tsconfig.json` exist but `src/` is almost entirely `.js`.
- No dark mode. Semantic tokens are shaped to allow one later; don't assume it works today.
- No linting that catches raw hex in styles — planned.

## Don't-do list
- Don't assume Firebase works. It's a dormant dep.
- Don't convert class components to hooks opportunistically. Separate track.
- Don't split the god-reducer opportunistically. Separate track.
- Don't merge `GuideEdit` and `PlaceEdit` — they look similar, they aren't.
- Don't touch `ImageDialog.js`, `KMLInput.js`, `TripAI.js`, `HTMLEditor.js` for cosmetic work without an explicit plan — they're the biggest regression risk and there are no tests.
- Don't add raw hex to `StyleSheet` or inline styles — use tokens.
- Don't use emojis in UI copy, code, or comments.
- Don't bundle-add new icon libraries. App already has `@expo/vector-icons` (FontAwesome/Ionicons/MaterialCommunityIcons available); consolidation to Phosphor is planned but not done.

## If you're starting a new modernization task
1. Read `DESIGN_TOKENS_PLAN.md`.
2. Read this file.
3. Check the current branch (`modernize/taste-skill` is the long-running modernization branch).
4. Import only from `'../theme'` and `'src/components/primitives'`.
5. Verify on both iOS and Android — no tests means eyes-on-device is the only safety net.
