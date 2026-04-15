# Modernization Log — `modernize/taste-skill`

Running log of every change made on this branch. Newest first. Each entry captures the what, the why, and anything that should be verified on device.

Pair with `CLAUDE.md` (ground-truth context) and `DESIGN_TOKENS_PLAN.md` (the earlier team plan this work extends).

---

## 2026-04-16 — IA refactor: Option B (guide-centric 5-tab structure)

Biggest structural change in the branch. Implements `OPTION_B_EXECUTION_PLAN.md` after user approval. Zero pages are lost — every currently-reachable destination has a new home documented in the screen coverage matrix in that plan.

### Files touched
- `src/Navigation/TripSegmentedControl.tsx` (new)
- `src/Navigation/tabs.tsx` (rewrite)
- `src/Screens/LibraryScreen.js` (new)
- `src/Screens/YouScreen.js` (new)
- `src/Screens/MainScreen.js` (top-bar strip → single overflow)
- `src/Screens/PlacesScreen.js` (TripSegmentedControl header)
- `src/Screens/Map.js` (TripSegmentedControl header)
- `src/Screens/Schedule.js` (TripSegmentedControl header)
- `OPTION_B_EXECUTION_PLAN.md` (new)
- `INFORMATION_ARCHITECTURE_PROPOSAL.md` (already committed)

### What the tab bar now looks like
**5 visible slots**: Home, Explore, Trip, Library, You.

**Hidden-but-still-registered routes**: Places, Map, Schedule, Tickets. They have `tabBarButton: () => null` so they don't render a button, but they're still in the navigator tree — which means **every existing `navigation.navigate("BottomTabs", { screen: "Places" | "Map" | "Schedule" | "Tickets" })` call site keeps working with zero edits**. A grep found 118 such calls across 22 files; none of them needed to be touched.

### Custom tab bar logic
The tab bar is now a custom component (`CustomTabBar` in `tabs.tsx`), not React Navigation's default. Each of the 5 visible slots owns a list of one-or-more route names:

- Home → `["MainScreen"]`
- Explore → `["GuideDownload"]`
- Trip → `["Places", "Map", "Schedule"]`
- Library → `["Library"]`
- You → `["You"]`

A slot is considered "active" when the currently focused React Navigation route is in its list. This is how the **Trip** slot highlights no matter which of the three segments (Places, Map, Schedule) the user is currently on. Tapping a slot calls `navigation.navigate(slot.routeNames[0])`, so tapping Trip opens Places by default — unless the user is already on Map or Schedule, in which case tapping Trip does nothing (stays put), which matches native iOS tab-bar behavior.

### TripSegmentedControl
`src/Navigation/TripSegmentedControl.tsx` is a 120-line iOS-style segmented control rendered at the top of the three guide-view screens. It has three pills (Places / Map / Schedule) and calls `navigation.navigate` on tap. The currently-active pill fills with the surface color and gets a subtle inner shadow; inactive pills sit on `surfaceSunken`. Press feedback comes for free from `Pressable`.

The three screens (`PlacesScreen.js`, `Map.js`, `Schedule.js`) each render `<TripSegmentedControl current="places" | "map" | "schedule" navigation={this.props.navigation} />` as the first child inside their existing `<Screen>` wrapper, above the existing toolbar. Because `navigation.navigate` keeps each screen mounted in React Navigation's tab state, Redux state survives segment switches — the user can set up a filter on Places, jump to Map, jump to Schedule, come back to Places, and the filter is still there.

### LibraryScreen
`src/Screens/LibraryScreen.js` is a new elevated-card list of the user's downloaded / created guides. It reads the same `GuidesToDisplay` Redux state that the old pushed `Guides` stack screen used, so it's a drop-in destination for the "Library" tab without touching data. Each card shows the guide name, description, language pill, an Open button (primary accent), and a destructive delete button. Tapping a card (or the Open button) calls the same `selectGuide` flow as the old `Guides.js` — decode the JSON, dispatch `downloadGuideFb`, then `navigation.navigate("MainScreen")` to jump the user back to the Home tab with the newly-loaded guide. Empty state has a CTA that jumps to Explore. The old `Guides.js` stack screen is **still registered** in `Navigation.tsx` for backward compatibility.

### YouScreen
`src/Screens/YouScreen.js` is a new sectioned-list Profile / Settings / About hub. Four sections:
- **Profile card** at the top — avatar circle, guest/signed-in state, Sign in or Edit button.
- **Guide** section — Edit mode toggle (a real `Switch` that flips `user_info.edit_mode` in Redux), Guide style (opens the existing `MultiSelectDialog` with Photo Mosaic / User Content options).
- **Partners** section — Partner offers (opens the existing `Tickets` route, which is still registered as a hidden tab).
- **Help & preferences** section — Settings, Help, About (all existing stack screens).
- **Account** section — Sign out when logged in; Sign in otherwise.

Every link target is a route that actually exists. I hit one regression during verification: initial draft linked to `Register`, `ResetPassword`, and `MultiSelect` routes that don't exist in `Navigation.tsx`. Those links are removed — the correct routes are `Login` and `MultiSelectDialog`.

### MainScreen top-bar kill
The old top-bar on Home (USER / GUIDE / EDIT / Star / INFO) is gone. Replaced with a single header row showing:
- An uppercase micro-caps "CURRENT GUIDE" eyebrow
- The guide name in h2
- A single `…` overflow button on the right

The overflow button opens a consolidated `ModalMenu` titled "Guide actions" with five rows: Guide menu, Edit guide (conditional on edit mode), Guide style, Info, Account. Each row calls through to the existing `createGuideMenu` / `createEditMenu` / `showStarMenu` / `createInfoMenu` / `createUserMenu` methods, which are preserved **byte-for-byte**. No business logic, handler, or action list is dropped — only the top-bar's visual presentation changes.

Note: the Account / Info destinations now have two entry points (Home overflow + You tab), which is intentional for the transition. After users settle into the new IA, the overflow menu can slim down further.

### Decisions taken per `OPTION_B_EXECUTION_PLAN.md`
| Question | Decision |
|---|---|
| A/B/C | **B** — 5 tabs, nested Trip sub-nav |
| Tickets | Moved to You → Partner offers (still reachable via `navigation.navigate("Tickets")`) |
| Edit Mode toggle | Kept as a `Switch` inside You → Guide section, removed from MainScreen top bar |
| Trip sub-nav style | iOS segmented control |
| Mockups | Skipped — executed directly |

### What wasn't touched
- `Navigation.tsx` root stack — all ~62 pushed screens (Dialogs, Categories, Groups, GuideEdit, TripAI, HTMLViewer, etc.) are untouched. Every `navigation.navigate("GuideEdit" | "PlaceEdit" | "Categories" | ...)` call continues to work.
- All Redux wiring.
- PHP backend.
- The `Guide` / `Place` / `Schedule` / `Appointment` data models.
- The TripAI / ImageDialog / KMLInput / HTMLEditor mega-dialogs.

---

## 2026-04-16 — Round-three sweep: HTMLReader CSS, Groups, global back-button, MultiSelect, GuideEdit, TripAI

On-device verification showed the homepage still looked dated (because it's HTML not React Native), several stack screens still had outdated menu-style lists, every screen still showed "BottomTabs" as a back-button label, and the edit/wizard dialogs were untouched. This round fixes all of that.

### HTMLReader — one-file modernization of every HTML surface
**Files:** `src/components/HTMLReader.js`

**Change:** This is the biggest-leverage change in the branch. HTMLReader is the WebView-based component that renders every HTML surface in the app: the Florence home hero, place detail "More information" / "Show Place Info" screens, the Tickets sponsor content, Help, About, section content, and anything else backed by `<HTMLReader>`. The old style block baked in a 55px body margin, `arial, georgia, times new roman` font, `#1913AB` link color, and `purple:hover` from a different era.

Replaced the entire style block with a modern stylesheet that mirrors `SEMANTIC_COLORS` from `src/theme/tokens.js`. Every HTML surface now inherits:
- System font stack (`-apple-system`, `BlinkMacSystemFont`, `SF Pro Text`)
- Zinc-950 body text on Zinc-50 background
- Tight-tracked headings; H3 is reinterpreted as an uppercase micro-label to match the native screens' section header pattern
- Electric Blue (`#2F6FE5`) accent links without the old underline noise
- Large radius on images with `object-fit: cover`
- Blockquotes styled as accent-subtle info blocks
- Rounded iframes/embeds with a border
- Responsive tables and table images that stretch to viewport width
- Preserved `<!--background-color:-->` and `<!--background-image:-->` custom overrides so guide-authored backgrounds still win
- `ContentFontZoom` still flows through via the `:root` `font-size`

### Groups screen
**Files:** `src/Screens/Groups.js` (285 → ~300 lines)

**Change:** Twin of Categories. Screenshot showed the same outdated pattern: rounded white boxes, 30px icons, no empty state. Full port: `<Screen>` wrapper, primitive `Text`, `Skeleton` loading, `EmptyState` with CTA, `Pressable` rows with semantic colors, divider-separated anti-card list, icon wells on `surfaceSunken`, 44×44 action hit targets, accessibility labels everywhere. Business logic — `Guide.addGroup`/`deleteGroup`/`modifyGroup`, `IconsDialog` callback — fully preserved.

### Global back-button and tint sweep
**Files:** 35 files across `src/Screens/`, `src/Dialogs/`, `src/Navigation/Navigation.tsx`

**Change:** `headerBackTitleVisible: false` was deprecated in React Navigation v7 and was the root cause of the "BottomTabs" back-label bug across every stack screen. Swept every occurrence (33 had `false`, 2 had `true`) to the v7-supported `headerBackTitle: ""` + `headerBackButtonDisplayMode: "minimal"` pair. At the same time, replaced every `headerTintColor: COLORS.BLUE` with the Electric Blue accent as a literal (`"#2F6FE5"`) so the back chevron matches the new palette. Inlined as a literal rather than importing `SEMANTIC_COLORS` into 35 files, since that would have been a much larger touch.

### MultiSelect / MultiSelectDialog
**Files:** `src/Dialogs/MultiSelect.js`

**Change:** The "Select" screen with Photo Mosaic / User Content radio rows. Old render used `GlobalStyles.roundedView` cards per row, a raw bordered `TextInput`, and 30-40px Material checkboxes. Replaced with a pill-shaped inline-icon search field, a filter-count chip that fills with accent when `FilterChecked` is active, and divider-separated `Pressable` rows with 24px check icons and an `accentSubtle` background when an item is selected. `EmptyState` for filtered-to-zero. Kept `selectedItem`, `onFilterChecked`, `onChangeText`, `cancelTextSearch`, and the underlying selection list transformation.

### GuideEdit outer shell
**Files:** `src/Dialogs/GuideEdit.js` (1191 lines)

**Change:** The "Edit Guide Info" form. Surgical rewrite of just the outer edit-mode render (VIEW mode unchanged). Swapped `SafeAreaView + KeyboardAvoidingView + GlobalStyles.container` for the `<Screen>` primitive which owns both. Replaced `GlobalStyles.roundedView` section boxes with `<Card>` primitives with uppercase micro-caps section labels ("COVER IMAGE", "GUIDE BASE LOCATION"). Replaced the raw multi-line Description `<TextInput>` with the `<Input>` primitive (label above, focus ring, correct keyboard avoidance). Aliased `native-base` style `Text` as `RNText` and imported the primitive `Text` so existing `<Text style={GlobalStyles.text_label_blue}>` usages cascade through the primitive. Kept every `<A_Button>`, `<A_ButtonList>`, `<ImageRounded>`, `<InputField>` call (they already route through the primitive adapters), every handler (`handleChangeName`, `handleChangeDescription`, `changeImage`, `showMapDialog`, `selectPlace`, `selectLanguage`, `selectCountries`, `selectCities`, `selectAccess`, `findUsers`), and the entire VIEW-mode branch.

### TripAI wizard chrome
**Files:** `src/Dialogs/TripAI.js` (2326 lines, flagged as high-risk in CLAUDE.md)

**Change:** Most conservative touch possible. Swapped `SafeAreaView edges={["bottom"]} + View style={GlobalStyles.container}` for the `<Screen>` primitive with explicit `SEMANTIC_COLORS.bg` so the wizard inherits the same background color as every other modern screen. Did not touch the wizard step logic, any button, any checkbox, any date picker, any OpenAI call, or any state machine. The full 400+ line wizard render tree (steps 1, 2, 3, prompts, schedule picker, country selector, etc.) is byte-for-byte unchanged below the Screen wrapper. This just makes the background match the rest of the app; a full chrome pass would need its own dedicated plan.

### What's NOT in this round
- `ImageDialog.js` (3292 lines) and `ImagePickerMulti.js` — the source of the "Folder: (0)" screen. Flagged as don't-touch-without-a-plan in `CLAUDE.md`. Needs a dedicated pass.
- `KMLInput.js`, `HTMLEditor.js`, `HTMLLinksDialog.js`, `AiSearch.js`, `EventEdit.js` — the other mega-dialogs.
- `PlaceEdit.js` — structurally similar to `GuideEdit.js`; can get the same surgical treatment next round.
- `A_ButtonList.js` — still using its own rendering; its rows show up as "Language", "Countries", "Cities", "All Users can...", etc. inside `GuideEdit` and others.

---

## 2026-04-16 — Round-two polish: ModalMenu, Schedule rows, Place details HTML, Tickets HTML

On-device verification of the first visible-screen pass surfaced four things the earlier sweep didn't touch. All of them fixed in one batch.

### ModalMenu bottom sheet
**Files:** `src/components/ModalMenu.js`

**Change:** This is the shared modal used for every edit/filter/sort/user menu on every bottom-tab screen, so the single-file payoff is enormous. The old modal was a centered white card with `swipeDirection="left"` and a plain `TouchableOpacity` list — labels were `#000` body text on `#fff`, no dividers, no tap feedback, no accessibility labels, and the header title was a blue `placeNameText` that didn't match any of the new toolbars.

**New shape:** bottom sheet that slides up from the bottom (`justifyContent: flex-end`, `swipeDirection="down"`, `onSwipeComplete`), white surface with a 28px top radius and a `DIFFUSION_SHADOW`, grabber bar centered at the top, an uppercase muted micro-label section title ("EDIT MENU", "PLACE OPTIONS", ...), and menu items rendered as `Pressable` rows with thin zinc dividers. Icon lives in a fixed 28px gutter so the labels line up. Pressing a row tints the background with `surfaceSunken` + corner radius for tactile feedback. Every row gets `accessibilityRole="button"` + `accessibilityLabel`. `useNativeDriverForBackdrop` + `propagateSwipe` for smoother dismissal.

**Preserved:** the entire `handleMenu` / `toggleModal` / `menuList` prop shape (so every call site across GuideDownload, Places, Map, Schedule, MainScreen keeps working without a single edit), every business method on the class, the Redux wiring, and the `{ label, icon, method, visible }` menu item contract.

### Schedule appointment row cards
**Files:** `src/Screens/Schedule.js`

**Change:** The outer Schedule shell was modernized in the earlier pass, but `renderItem` — a separate class method that builds each appointment row inside a `DraxView` — was left untouched. Those rows were the "10:00 - 13:00 [edit] [menu] / Uffizi" blocks from the screenshot. Replaced with a `surface`-backed card with `border` + `RADIUS.md`, a compact time row (time → spacer → edit icon → ellipsis icon → drag grip), and the subject rendered as muted body text underneath. Edit and menu become 32×32 pressable icon buttons with `onSurfaceMuted`-colored glyphs. Drag grip uses `onSurfaceFaint`. Drax wiring — `payload`, `longPressDelay`, `onDragStart → handleDragStart`, `onReceiveDragDrop → handleDrop`, `DraxSnapbackTargetPreset.None` — is preserved exactly, so schedule item reordering still works.

### Place Attributes HTML
**Files:** `src/Models/Place.js`, `src/Dialogs/HTMLViewer.js`

**Change:** The "Place Attributes" screen (title "Bargello" in the screenshot) is `HTMLViewer` rendering `Place.createPlaceDetailsHTML()`. The old template strung together chunks with inline `<span style="color: rgb(50, 141, 245);">` labels and no layout structure, producing a plain wall of blue labels over black values.

`createPlaceDetailsHTML` is rewritten as a single HTML document with a `<style>` block that mirrors the native app's SEMANTIC_COLORS palette as CSS custom properties. The template is now structured:
- Large H1 title with tight tracking and zinc-950 color.
- Clipped media container for the place photo with `RADIUS_LG.card` equivalent.
- Clipped media container for the static Google map (tinted with the accent color instead of the old red).
- Optional description paragraph.
- Link chip row — every `Hlink` becomes an accent-filled button-shaped `<a>`.
- Two "Details" + "Flags" meta card blocks with label-above-value rows, label in uppercase micro-caps `onSurfaceMuted`, value right-aligned `onSurface`. Null/empty values render as a muted em dash.
- Scheduled dates block.
- `escapeHtml` helper applied to every interpolated user value so place names with `&`, `<`, `>` don't break the DOM.

`HTMLViewer` also gets the v7-compatible `headerBackButtonDisplayMode: "minimal"` + `headerBackTitle: ""` fix for the "BottomTabs" back label bug, `SafeAreaView + GlobalStyles.container` → `<Screen>`, and the edit `TouchableOpacity` header button becomes a `Pressable` with real accessibility props and the `accent` semantic color.

**Known deferred:** the Google Static Maps API key is still hardcoded inline in `createPlaceDetailsHTML` (same original key as the PHP endpoints). Rotating it requires a build-time injection mechanism since the method runs client-side. Flagged in the code with a comment. Same rotation task applies to `app.json`'s `ios.config.googleMapsApiKey` and `android.config.googleMaps.apiKey`.

### Tickets HTML typography override
**Files:** `src/Common/Common.js`

**Change:** The Tickets tab content is not generated in code — it comes from `AppSettings.tickets` (server-side HTML delivered by the PHP backend). `Common.purchaseTicketsHTML` was just doing a marker replacement and returning the raw HTML. That's why the tab still looked like 2018 — the server's template has mixed fonts, small text, misaligned images, and low-contrast descriptions.

Rather than touching the server template, the function now prepends a scoped `<style>` override block that sets the system font stack, zinc text color, `RADIUS_LG` corners on images, accent-color links, and consistent paragraph spacing on whatever HTML the server sends. The selectors target plain body tags (`html`, `body`, `h1-h3`, `p`, `a`, `img`, `iframe`, `table`, `hr`) with `!important` so they survive against the inline styles in the server HTML. Any image wider than the viewport gets a max-width clamp and rounded corners.

**Preserved:** the `marker` / `sid` / `travel_payouts_marker` resolution logic, the unreachable-but-present downstream branch, every argument and return value contract.

---

## 2026-04-16 — MainScreen app-bar modernization

**Files:** `src/Screens/MainScreen.js`

**Change:** The app's home screen. Replaced the `native-base` `Text` import with the primitive, swapped `SafeAreaView + GlobalStyles.container` for `<Screen padded={false}>`, rewrote the top icon strip (USER / GUIDE / EDIT / Star / INFO), swapped the loading `ActivityIndicator` for a Florence-shaped skeleton (hero image + title + two body lines), rewrote `Prompt` primaryColor to the semantic accent.

**Critical note:** The Florence hero image, "Introduction" link, and Neighborhoods grid are NOT React Native views — they're HTML rendered inside `<HTMLReader>` from `this.props.html_to_display`, which comes from `Guide.createGuideHTML()` or similar server-side templates. A React-Native-side redesign of those would need the HTML generator to be updated, which is out of scope for visual-shell work. What we DID modernize: everything above `<HTMLReader>`.

**Visible changes:**
- The top "USER GUIDE EDIT Star INFO" strip becomes five equal-width bordered pill buttons with icon + small uppercase label, backed by the `surface` + `border` tokens. Replaces the borderless gray `#f0f0f0` strip.
- Icon colors use semantic tokens: `danger` when not signed in, `success` when authorized, `onSurfaceMuted` otherwise.
- Star icon uses `accent` when `GuideFormat === "Photo Mosaic"`, `onSurfaceMuted` otherwise.
- Label "Star" becomes "Style" to match its actual purpose (layout picker).
- Loading state becomes a 180-height skeleton hero followed by shorter skeleton rows, matching the HTML content shape so it doesn't feel like a disconnected spinner.

**Preserved:** the `<HTMLReader>` that renders the actual home content, every handler (`createUserMenu`, `createGuideMenu`, `createEditMenu`, `showStarMenu`, `createInfoMenu`, `bookColor`, `GuideIdChanged`, `_OpenGuideUsingId`, `toggleModalMenu`), the `ModalMenu` and `Prompt` components, Redux wiring, `MyStatusBar`, and the existing `styles` StyleSheet (other methods reference it).

---

## 2026-04-16 — Map toolbar modernization

**Files:** `src/Screens/Map.js`

**Change:** Surgical. Replaced the `native-base` `Text` import with the primitive and rewrote only the header bar View block above the `<MapView>`. The entire `MapView` subtree — including every `Marker`, `Polyline`, `Polygon`, `Callout`, `ref` wiring, `onRegionChangeComplete`, `onPanDrag`, `onPoiClick`, `onMapReady`, `onLongPress`, `onDragEnd`, directions waypoints, tracked location, reticle center, `moveOnMarkerPress`, and `tracksViewChanges` logic — is **completely untouched**. `KeyboardAvoidingView`, the outer `SafeAreaView`, and `ModalDialog`/`Prompt` remain where they were.

**Visible changes:**
- Top header becomes a compact pill toolbar: back button, search (pill when active, icon-pill when not), add (accent-filled primary), filter (accent-filled when filtering is on), map menu (ellipsis).
- Same pattern and token set as Places/Schedule/GuideDownload for consistency across the bottom tabs.
- Filter/ModalMenu renders are flattened (no unnecessary wrapper Views).

**Why so conservative:** Map is the app's most native-heavy screen. Any accidental prop change to `<MapView>` or its children risks breaking marker tracking, directions, polyline tapping, or the reticle center. None of that got touched.

---

## 2026-04-16 — Places, Schedule, Tickets visual shells

**Files:** `src/Screens/PlacesScreen.js`, `src/Screens/Schedule.js`, `src/Screens/Tickets.js`

**Change:** Three more bottom-tab screens migrated to the primitive kit. Same surgical pattern as GuideDownload: replace the `native-base` `Text` import with the primitive, rewrite only the render path, leave every handler and Redux wire untouched.

- **PlacesScreen** (~420 lines of render replaced): compact pill toolbar with inline-icon search, icon-pill filter/sort, accent-filled filter pill when active. Elevated place cards with zinc image wells (`cover` resize, clipped), label-over-value metadata rows (categories, groups, rating, distance), badge row for MustSee/Favorite/Visited/Scheduled with semantic colors (accent/danger/success/accent), footer divider with place-type icon and ellipsis menu button. Section headers become an uppercase muted micro-label rather than a clashing blue block. `ActivityIndicator` becomes three skeleton cards. The "No places" case becomes a composed `EmptyState` with an "Open filters" CTA.
- **Schedule** (~255 lines of render replaced): same toolbar treatment, accent-filled add button, schedule name rendered as an `accentSubtle` pill with a calendar glyph, optional swap-horizontal switcher when multiple schedules exist. Day headers simplified to a left-aligned `h-level` title with an ellipsis menu and drag grip. `DraxProvider` / `DraxScrollView` / `DraxView` drag wiring preserved exactly — `handleDragStartDay`, `handleDropDay`, `DraxSnapbackTargetPreset.None`, and the `section.data` `renderItem` loop are all unchanged so schedule day reordering still works. New skeleton-per-day loading state and an `EmptyState` with an "Add event" CTA.
- **Tickets**: just an `HTMLReader` wrapper, swapped `SafeAreaView + GlobalStyles.container` for the `Screen` primitive. No behavior change.

**Preserved across all three:** every Redux prop, every business handler, every existing modal/prompt, every data transformation. The old `styles` StyleSheets are left in place in Places and Schedule because helper methods (icon rendering inside `ModalMenuImage` props) reference them.

---

## 2026-04-16 — GuideDownload screen visual shell (the "GUIDES" bottom tab)

**Files:** `src/Screens/GuideDownload.js`

**Change:** Replaced the entire `render()` method — roughly 400 lines — with a primitive-backed implementation. Split into four helper methods on the class: `_renderHeader`, `_renderLoading`, `_renderEmpty`, `_renderGuideCard`. Added a local `modernStyles` StyleSheet that uses only theme tokens. Also swapped the `native-base` `Text` import for the primitive `Text`.

**Scope preserved (deliberately untouched):** every other method on the class — 1100+ lines of filter, sort, download, access-summary, modal-menu, Redux, and date-formatting logic. Every state field, every handler, every Redux prop. `ModalMenu` and `FlatList` wiring. `this.state.searchText`, `this.onChangeText`, `this.cancelTextSearch`, `this.createFilterMenu`, `this.sortBy`, `this.noFiltering`, `this.getImageURLString`, `this.showReviews`, `this.showCountries`, `this.showCities`, `this.selectGuide`, `this.deleteGuide`, `this.CopyFromGuide`, `this.guideDetails`, and `this.toggleModalMenu` all still exist and are still invoked from the new render.

**Visible changes:**
- Pill-shaped search field with inline search icon + clear button, sitting on a zinc sunken surface (replaces the old bordered rounded box).
- Filter and sort become 40×40 icon pills with a semantic border; filter pill fills with the accent color when filters are active (replaces the yellow/gray toggle).
- Guides render as elevated cards with a diffusion shadow (`DIFFUSION_SHADOW`) and `RADIUS_LG.card` rounding (replaces `GlobalStyles.roundedView` flat boxes).
- Each card is a two-row layout: image + name/metadata on top, a divided stat row (Rating / Reviews / Read) in the middle, action buttons in the bottom row.
- Action buttons become 44×44 chips; the primary confirm button fills with accent, delete uses `dangerSubtle` background with red icon, info/copy stay on the sunken surface.
- Image well uses `cover` resize with rounded corners and an overflow clip, so non-square guide images don't squash.
- `ActivityIndicator` (previously `color={COLORS.BLUE}`) replaced with three elevated skeleton cards mirroring the real card layout.
- Empty state gets a real `<EmptyState>` with a CTA that opens the filter menu (replaces the plain left-aligned paragraph).
- Every interactive element now has `accessibilityRole="button"` and `accessibilityLabel`.

**What this does NOT change:**
- No nav/header changes (the bottom tab bar and parent nav are untouched).
- No behavior changes for filter, sort, or download.
- No changes to the `ModalMenu` rendering — same props, same invocation.
- The old `styles` StyleSheet at the bottom of the file is still there, still used by other methods in the file (none of them are render).

**Verify on device:**
- Open the GUIDES bottom tab. Confirm header, search, filter, sort visible.
- Tap filter; the ModalMenu should still slide up correctly.
- Apply a filter that returns guides; cards should render.
- Tap a guide card's download / checkmark (depends on mode) — should still select/link the guide.
- Tap reviews count on a card; should still open review flow.
- Tap info / copy / delete; business logic unchanged.
- Clear filter; empty state with "Open filters" CTA should appear.
- Loading: while `activityIndicator` is true in Redux, three shimmer cards should render instead of cards.

---

## 2026-04-16 — Categories polish

**Files:** `src/Screens/Categories.js`

**Change:** Fixed the "BottomTabs" back-button label by replacing the deprecated-in-v7 `headerBackTitleVisible: false` with `headerBackTitle: ""` + `headerBackButtonDisplayMode: "minimal"`. Tightened list padding — previously `paddingVertical: SPACING.md` top and bottom; now `paddingTop: SPACING.xs`, `paddingBottom: SPACING.xxl` so the first row doesn't sit in a big empty band and the list has breathing room at the bottom.

---

## 2026-04-16 — Categories screen: first full migration

**Files:** `src/Screens/Categories.js` (285 → 351 lines)

**Change:** First end-to-end screen migration. Replaced `SafeAreaView + GlobalStyles.container` with `<Screen>`. Swapped the `native-base` `Text` import for the primitive. Replaced the latent-crash `ActivityIndicator` (used in render, never imported) with `<Skeleton>` rows that mirror the real row layout. Wired an `<EmptyState>` for the no-categories case with an "Add category" CTA. Converted every `TouchableOpacity` to `Pressable` with `accessibilityRole` + `accessibilityLabel` + `hitSlop`. Added 44×44 action button hit targets. Replaced `COLORS.BLUE` / `COLORS.RED` with `SEMANTIC_COLORS.accent` / `danger`. Replaced per-row `GlobalStyles.roundedView` boxes with flat rows separated by thin zinc dividers (anti-card-overuse). Added a soft zinc "icon well" behind every category icon. Header add button uses `SEMANTIC_COLORS.accent` and a real accessibility label. Destructive delete Alert uses native destructive style.

**Preserved:** every Redux prop, every navigation call, every business method (`deleteCategory`, `addEditCategory`, `chooseItemIcon`, `chooseItemIconCallback`, `IconsDialog` callback flow), the `react-native-prompt-crossplatform` prompt.

**Latent bug fixed:** `ActivityIndicator` was used in the old render at line 186 but never imported — would have thrown the first time loading state fired.

---

## 2026-04-16 — Primitive component kit

**Files:** `src/components/primitives/{Button,Text,Input,Card,Screen,Skeleton,EmptyState,ErrorState,index}.js`, `src/components/A_Button.js`, `src/components/InputField.js`

**Change:** Introduced a token-backed, variant-driven component library for all future UI work.

- `Button` — variants `primary | secondary | ghost | danger | link`, sizes `sm | md | lg`, Reanimated spring press-scale feedback, mandatory `accessibilityLabel` enforced with a dev warning, loading state, leading/trailing icon slots, `fullWidth` prop.
- `Text` — variant-driven wrapper over RN `Text` that pulls from `TEXT` in `theme/typography.js`. `color` prop accepts a semantic key (`accent`, `danger`, `onSurfaceMuted`, ...) or a raw string.
- `Input` — label above, inline error text, focus ring, placeholder from `onSurfaceFaint`, controlled multiline support.
- `Card` — diffusion-shadow + large radius; `default` vs `elevated` variants; padding token props.
- `Screen` — one place that owns `SafeAreaView` + `KeyboardAvoidingView` + `StatusBar`. Props: `padded`, `scroll`, `keyboardAvoiding`, `backgroundColor`, `edges`.
- `Skeleton` / `SkeletonRow` — Reanimated shimmer replacing spinners on lists.
- `EmptyState` — composed empty view with optional icon + title + description + CTA.
- `ErrorState` — inline error with retry button.

**Adapters:** `A_Button.js` and `InputField.js` are now thin adapters delegating to `Button` / `Input` while preserving their legacy prop APIs (`text` / `method` / `color` / `icon_before`, `title` / `handleChange` / `numberOfLines`) and `connect()` HOCs. This means the ~60 existing call sites across `src/Dialogs/*` and `src/Screens/*` keep working without edits, and pressing any `<A_Button>` in the app now fires the new Reanimated spring feedback and uses the new accent color.

---

## 2026-04-16 — Theme: semantic color tokens and taste-driven text variants

**Files:** `src/theme/tokens.js`, `src/theme/typography.js`, `src/theme/index.js`

**Change:** All additive — existing exports (`SPACING`, `FONT_SIZE`, `RADIUS`, `SHADOW`, `COLORS`, `SIZE`, `OPACITY`, `BORDER_WIDTH`, `TYPOGRAPHY`) untouched so the 66 files that import them keep working.

- `SEMANTIC_COLORS` layered over primitive `COLORS`: `bg`, `surface`, `surfaceElevated`, `surfaceSunken`, `onBackground`, `onSurface`, `onSurfaceMuted`, `onSurfaceFaint`, `onAccent`, `border`, `borderStrong`, `borderFocus`, `accent`, `accentPressed`, `accentSubtle`, `danger`, `dangerSubtle`, `success`, `successSubtle`, `warning`, `warningSubtle`, plus a `palette` escape hatch. Built on a zinc ramp (never pure `#000`) with a single desaturated Electric Blue accent (`#2F6FE5`). Dark-mode-ready shape without forcing consumers to change.
- `DIFFUSION_SHADOW` — wide, low-opacity tinted shadow for elevated Bento-style cards.
- `RADIUS_LG.card` (20) and `RADIUS_LG.cardLarge` (28) — larger radii reserved for cards.
- `TEXT` — new variant set that pulls from `SEMANTIC_COLORS` and applies `tracking-tight` (`letterSpacing: -0.3` → `-1.5`) on display and heading variants. Includes `display`, `displayLarge`, `h1`, `h2`, `h3`, `body`, `bodyMuted`, `bodySmall`, `label`, `caption`, `error`, `link`, `button`.
- `DISPLAY_SIZE` — `32 / 40 / 52` for hero titles, kept separate from `FONT_SIZE` so it doesn't ripple through legacy code.

---

## 2026-04-16 — Security: rotate Google Places API key to env var

**Files:** `src/dataBase/api/google_text_search.php`, `src/dataBase/api/google_category_search.php`

**Change:** Both endpoints hardcoded the same Google Places API key inline. Both now read from `getenv('GOOGLE_PLACES_API_KEY')`, matching the pattern `travel_questions.php` already uses for `OPENAI_API_KEY`. Endpoints return a 500 JSON error if the env var is missing.

**Required on the server:** set `GOOGLE_PLACES_API_KEY` in the environment before shipping this branch, or both endpoints will fail.

**Not yet rotated:** the key is still in git history. Rotate it at the Google Cloud console too and replace the old project restriction.

**Separate follow-up:** `app.json` also hardcodes Google Maps SDK keys for iOS (`ios.config.googleMapsApiKey`) and Android (`android.config.googleMaps.apiKey`). Those are native-build concerns and belong in EAS secrets or an `app.config.js` consuming an `.env`. Not in scope for the UI modernization work, but flagged.

---

## 2026-04-16 — Ground-truth context doc

**Files:** `CLAUDE.md`

**Change:** New doc capturing load-bearing facts future agents (human or LLM) need before touching the repo. Prevents the recurring wrong assumptions about the architecture: class components everywhere, PHP REST backend (Firebase installed but dormant), single god-reducer in Redux, plain-JS-class data models with mutation, deep navigation tree via root Stack wrapping BottomTabs, load-bearing mega-dialogs (`TripAI`, `ImageDialog`, `KMLInput`, `HTMLEditor`, `AiSearch`), zero automated tests, zero CI, the in-progress design-token migration, and a don't-do list (don't convert class to hooks opportunistically, don't split the god-reducer, don't merge `GuideEdit`/`PlaceEdit`, don't add raw hex, don't use emojis, don't bundle-add new icon libraries).

---

## Branch summary so far

Three foundational commits + two screen migrations:

1. `68f41da` — CLAUDE.md + security
2. `a1a0ecc` — Theme extensions
3. `80bae68` — Primitive kit + legacy adapters
4. `75bcb3c` — Categories screen migration
5. Categories polish + GuideDownload visual shell (this session, not yet committed)

## Road ahead

**Phase 2 (in progress):** Migrate visible screens one at a time, eyes-on-device between each.
- [x] Categories (proof of concept)
- [x] GuideDownload — visual shell (pending device verification)
- [ ] PlacesScreen
- [ ] Schedule
- [ ] Map
- [ ] MainScreen (bento redesign — last, highest risk)
- [ ] Custom header component + bottom tab restyle
- [ ] Icon consolidation (Phosphor)
- [ ] Font loading (Satoshi / JetBrains Mono) via `expo-font`

**Phase 3+ (not started, needs separate plans):** NativeBase removal, dialog cleanup, motion and haptics pass, full accessibility sweep, architectural track (class → hooks, RTK feature slices, TypeScript creep, Firebase decision, testing scaffold).
