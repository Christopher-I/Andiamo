# Option B Execution Plan — Guide-Centric IA

Concrete, phased plan to implement the 5-tab Guide-centric navigation from `INFORMATION_ARCHITECTURE_PROPOSAL.md` without losing a single screen.

**Hard constraint**: every currently-reachable screen in the app must still be reachable in the new IA. No destination is dropped. Anything that moves is replaced with an equivalent entry point.

---

## Decisions locked in

| Open question | Decision |
|---|---|
| A / B / C | **B** — 5 tabs, guide-centric, nested Trip sub-nav |
| Tickets placement | Moved into **You** (affiliate content, not a primary destination) |
| Edit Mode global toggle | **Kept** as a toggle inside `You → Preferences`, **removed** from the MainScreen top-bar icons. This preserves existing behavior without surfacing it as a mode switch. |
| Trip sub-nav style | **iOS segmented control** — native feel on the dominant platform |
| Mockups first | Skip — execute directly |

---

## Target structure

### Bottom tab bar (5 visible slots)

| Slot | Label | Icon | What's there |
|---|---|---|---|
| 1 | **Home** | home | `MainScreen` — the Florence hero / current guide landing |
| 2 | **Explore** | compass | `GuideDownload` (renamed to "Explore") — browse & download online guides |
| 3 | **Trip** | briefcase | Segmented control → Places / Map / Schedule. This is the "do something with the current guide" hub. |
| 4 | **Library** | library | `Guides` — your local downloaded / created guides |
| 5 | **You** | person | `YouScreen` (new) — profile, tickets, settings, help, about, preferences |

### Hidden-but-still-registered routes

These routes are kept in the bottom-tab navigator with `tabBarButton: () => null` so **every existing `navigation.navigate('BottomTabs', { screen: X })` call continues to work without a single edit to any call site**. They just don't show up as a visible button in the bar anymore.

- **Places** (`PlacesScreen`) — reached via the Trip tab / segmented control
- **Map** (`Map`) — reached via the Trip tab / segmented control
- **Schedule** (`Schedule`) — reached via the Trip tab / segmented control
- **Tickets** (`Tickets`) — reached from `You → Partner offers`
- **MainScreen** (old name kept as alias for `Home`) — the raw route name `MainScreen` is what existing code navigates to; Home is just a cosmetic label
- **GuideDownload** — same, raw route name kept, label changes to "Explore"

### Nothing moves off the navigator

The root `createNativeStackNavigator` in `Navigation.tsx` with its ~62 pushed screens (all the Dialogs, Categories, Groups, GuideEdit, TripAI, etc.) **is untouched**. This refactor only reshapes the bottom-tab layer. Every stack-pushed dialog reached via `navigation.navigate('GuideEdit' | 'PlaceEdit' | 'IconsDialog' | 'Categories' | ...)` continues to work identically.

---

## The 118-call-site backward compatibility trick

A grep of the codebase found **118 `navigation.navigate('BottomTabs', { screen: X })` calls across 22 files**. Touching all of them would be slow and risky.

**Strategy**: don't rename the route. The visual label and icon change from "HOME" to "Home", but the React Navigation **route name** stays `MainScreen`. Same for the rest. `GuideDownload` stays `GuideDownload` in code even though the visible label becomes "Explore". `Places` / `Map` / `Schedule` / `Tickets` stay as-is.

Result: **zero call sites need to be edited**. Every existing `navigation.navigate('BottomTabs', { screen: 'Places' })` resolves to the same route as before; the only difference is that route no longer has a button in the bar, and tapping Trip opens Places instead.

---

## Phased execution

### Phase 1 — Additive scaffolding (no existing file modified)
1. `src/Navigation/TripSegmentedControl.tsx` — a small pill-style 3-segment control. Accepts `current: 'places' | 'map' | 'schedule'` and a `navigation` prop. Calls `navigation.navigate` on tap. Uses semantic tokens and Reanimated press feedback (via the primitive `<Button>` ethos — simpler local impl since this needs to live in a header).
2. `src/Screens/LibraryScreen.js` — new screen for the Library tab. Reuses `Guides.js`'s Redux-connected logic but with the modernized card pattern. Since `Guides.js` is 401 lines, I'll write a fresh, smaller `LibraryScreen.js` that reads `GuidesToDisplay` and renders elevated cards. The existing `Guides.js` stays as a pushed stack screen so any navigation that expects it keeps working.
3. `src/Screens/YouScreen.js` — new screen for the You tab. A sectioned list of links: Profile, Partner offers (→ Tickets), Settings, Edit mode toggle, Help, About, Sign out. Each row is a `<Pressable>` that `navigation.navigate`s to the existing pushed stack screens (`Settings`, `About`, `Help`, `UserDetails`) or the hidden-but-registered `Tickets` tab.

**Parse-check after Phase 1. Commit.**

### Phase 2 — Tab bar refactor
4. Rewrite `src/Navigation/tabs.tsx`:
   - Custom tab bar component that renders 5 visible slots (Home, Explore, Trip, Library, You).
   - Each slot owns a list of one-or-more route names — `Trip` owns `['Places', 'Map', 'Schedule']`.
   - Active state: a slot is active when the current focused route is in its list. This means the Trip slot highlights when you're on Places, Map, OR Schedule — even though the underlying React Navigation state has one of those three as the focused route.
   - Tap handler: `navigation.navigate(slot.routes[0])` — Trip defaults to Places.
   - Tab bar styling: same as the current modernized bar (accent tint, Ionicons outline/filled, zinc border, diffusion top-shadow, 84/68 heights).
5. Register 8 routes in the navigator:
   - Visible: `MainScreen` (labeled Home), `GuideDownload` (labeled Explore), `Library`, `You`
   - Hidden (`tabBarButton: () => null`): `Places`, `Map`, `Schedule`, `Tickets`
   - The Trip slot is **not** a real route — it's just a button in the custom tab bar that jumps to `Places`. This means `navigation.navigate('Trip')` wouldn't work, but grep shows no call site uses that name.
6. Import `LibraryScreen` and `YouScreen`.

**Parse-check after Phase 2. Do not commit yet — Phase 3 is required for the Trip sub-nav to work.**

### Phase 3 — Trip sub-nav wiring
7. Add `<TripSegmentedControl>` to the top of `PlacesScreen.js`, `Map.js`, and `Schedule.js`. Inserted inside the existing `<Screen>` wrapper, above the existing toolbar. Three small edits, one per file.
8. Each integration point: one JSX node passed `current` matching the screen.

**Parse-check after Phase 3. Commit.**

### Phase 4 — Kill the MainScreen top-bar strip
9. Remove the USER / GUIDE / EDIT / Star / INFO icon strip from `MainScreen.js` — those actions now live inside `You`.
10. Replace it with a single lightweight header row — just the guide name + a `…` overflow button that opens a `ModalMenu` containing the same actions (Guide Menu, Edit Menu, Info Menu, Layout Picker) scoped to the current guide. This preserves every action without removing any.

**This is the one phase that removes UI, so it's the riskiest.** I'll keep the underlying handler methods (`createUserMenu`, `createGuideMenu`, `createEditMenu`, `showStarMenu`, `createInfoMenu`) so `You` and the overflow `…` can call them. Nothing gets deleted from the class, only the render layout changes.

**Parse-check after Phase 4. Commit.**

### Phase 5 — Log and push
11. Update `MODERNIZATION_LOG.md` with a new entry describing the IA refactor.
12. `git push origin modernize/taste-skill`

---

## Screen coverage matrix — "no page gets lost"

Every currently-reachable destination, with its new home in Option B:

| Current location | Reachable via |
|---|---|
| Home (MainScreen) | Bottom tab **Home** (route name unchanged) |
| Guides (GuideDownload) — browse online | Bottom tab **Explore** (route name unchanged) |
| Places | Bottom tab **Trip → Places segment** (route still `Places`, also reachable directly via `navigation.navigate('Places')`) |
| Map | Bottom tab **Trip → Map segment** (route still `Map`) |
| Schedule | Bottom tab **Trip → Schedule segment** (route still `Schedule`) |
| Tickets | `You → Partner offers` (route still `Tickets`, still in nav tree) |
| User menu (top-bar "USER") | `You → Profile` |
| Guide menu (top-bar "GUIDE") | MainScreen `…` overflow → Guide Menu |
| Edit menu (top-bar "EDIT") | MainScreen `…` overflow → Edit Menu |
| Style / Layout picker (top-bar "Star") | MainScreen `…` overflow → Style |
| Info menu (top-bar "INFO") | MainScreen `…` overflow → Info Menu, plus `You → About` |
| Settings (stack screen) | `You → Settings` |
| About (stack screen) | `You → About` |
| Help (stack screen) | `You → Help` |
| UserDetails (stack screen) | `You → Profile → Edit details` |
| Categories (stack screen) | Reached from `GuideEdit` / contextual menus — unchanged |
| Groups (stack screen) | Reached from `GuideEdit` / contextual menus — unchanged |
| GuideEdit / PlaceEdit / EventEdit | Contextual, unchanged |
| TripAI / AiSearch / KMLInput / HTMLEditor | Reached from Guide / Edit menus — unchanged |
| Local guides (`Guides.js`) | New **Library** tab renders this data; `Guides.js` remains registered as a stack screen so any existing `navigation.navigate('Guides')` still works |
| Login / Register / ResetPassword | Reached from `You → Sign in` when logged out |
| IconsDialog / MultiSelect / MenuList / etc. | Contextual, unchanged |
| BirdsEyeView / StreetView / HTMLViewer / PlaceDetails | Contextual, unchanged |

**Nothing is dropped. Zero destinations lost.**

---

## Risk assessment

| Risk | Likelihood | Mitigation |
|---|---|---|
| `navigation.navigate('BottomTabs', { screen: 'X' })` breaks because X is renamed | Low — we deliberately keep all route names | No call site edits needed |
| Custom tab bar renders incorrectly on iOS vs Android | Medium | Explicit platform heights already set in the current modernized bar; reuse that style |
| Trip slot doesn't highlight when on Places/Map/Schedule | Medium | Custom tabBar reads `state.routes[state.index].name` and checks membership in the slot's route list |
| Removing the MainScreen top-bar strip breaks user muscle memory | Medium | The actions are preserved 1:1 behind a `…` overflow menu, so all that changes is the visual. |
| Redux state churn when segment-switching inside Trip | Low | Places/Map/Schedule are already separate Redux-connected screens; `navigation.navigate` between them is the same pattern the app already uses |
| A dialog that expects to be dismissed by tapping the tab bar breaks | Low | Bottom tabs behave the same; only the visible slot count changes |
| You tab's "Edit mode" toggle causes confusion if user turns it off and actions disappear | Medium | Keep the current `user_info.edit_mode` behavior untouched; the toggle just surfaces the existing state explicitly in You. Default behavior unchanged. |
| Library tab duplicates Explore if users expect to find downloaded guides in Explore | Low | A prominent "See all guides" link in Explore → Library would bridge this if it shows up in testing |

---

## Out of scope for this refactor

- Rewriting `Guides.js` into the Library tab content (it'll work as-is for v1; a full migration can happen as a separate task).
- Consolidating all 60 pushed dialogs into fewer surfaces (separate project).
- Grouping the `ModalMenu` overflow contents into sections — valuable but independent. I'll do it in a follow-up commit if time permits.
- Adding a segmented control *inside* the Trip tab's overview so the user can pre-select which segment opens (unnecessary — defaulting to Places is fine).
- Cleaning up the `MoveEvents copy.js` / `BucketList copy.js` / `EventEdit copy.js` / `Map Old.js` / `PlacesScreen Old.js` / `Schedule copy.js` / `MainScreen copy.js` / `ScheduleFlatlist.js` / `WelcomeScreen.js` dead files — they're not registered in the nav tree so they don't affect runtime, but they're confusing the grep results. Flagging for a separate cleanup task.
