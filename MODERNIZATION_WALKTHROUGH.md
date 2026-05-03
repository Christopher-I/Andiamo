# Modernization Walkthrough — `modernize/taste-skill`

A short, end-to-end explanation of *why* the changes on this branch look the way they do, written for someone who didn't sit through the design conversation. Read this once, then dip into the source or the longer docs (`MODERNIZATION_LOG.md`, `INFORMATION_ARCHITECTURE_PROPOSAL.md`, `DESIGN_TOKENS_PLAN.md`) when you need depth.

If you want to apply (or skip) these changes selectively on your own branch, this is your map.

---

## 1. The design system layer — *why we built one before touching screens*

**What's there:** `src/theme/` (tokens) and `src/components/primitives/` (variant-driven components).

**Why:** before this branch, the app had **no shared visual vocabulary**. Every screen reached into `src/Common/Common.js` to grab `COLORS.BLUE`, then peppered `StyleSheet.create` with raw hex values, ad-hoc font sizes, and inconsistent spacing. Two screens could ostensibly use "the brand color" and end up with different shades of blue. Modernizing screens one-at-a-time would have just multiplied this inconsistency in nicer-looking shapes.

The fix is two layers between every screen and the raw style values:

1. **Tokens (`src/theme/tokens.js`)** — primitives like `SPACING.lg`, `RADIUS.md`, `FONT_SIZE.lg`, plus a **semantic** layer: `SEMANTIC_COLORS.bg`, `SEMANTIC_COLORS.surface`, `SEMANTIC_COLORS.accent`, `SEMANTIC_COLORS.danger`, etc. Screens import from `'../theme'` and never touch raw hex.

2. **Primitives (`src/components/primitives/`)** — a `<Button>` with variants `primary | secondary | ghost | danger | link`, a `<Text>` with variants `display | h1 | h2 | h3 | body | bodyLarge | label | caption | link`, a `<Card>`, a `<Screen>` wrapper that handles `SafeAreaView` + `KeyboardAvoidingView`, plus `<Skeleton>`, `<EmptyState>`, `<ErrorState>` for list screens. Every primitive enforces token use and accessibility props.

**Backward compat:** `src/components/A_Button.js` and `src/components/InputField.js` are now thin adapters that delegate to the primitives while preserving their old prop APIs and Redux `connect()` HOCs. The 60+ existing call sites for those legacy components keep working unchanged.

**The contract for new code:** import only from `'../theme'` and `'src/components/primitives'`. No raw hex, no inline font sizes, no one-off `Pressable` button styles. Anything missing from the tokens gets *added* to the tokens, not hardcoded inline.

**Reference:** `DESIGN_TOKENS_PLAN.md` is the original team plan and the source of truth for the token strategy.

---

## 2. The screen migration recipe

Every screen migrated on this branch follows the same five-step recipe. If you want to migrate a screen I didn't touch, this is the pattern.

### Step 1 — wrap in `<Screen>`
Replace the outer `View` + `SafeAreaView` + `KeyboardAvoidingView` boilerplate with the `<Screen>` primitive. Pass `padded={false}` if the screen owns its own padding, and `keyboardAvoiding={false}` if it doesn't have inputs.

### Step 2 — replace `Text` with the variant `<Text>`
The native `<Text>` works, but variants do two things: enforce typographic consistency (size, weight, letter-spacing, color) and allow theming later. Map old usage like this:
- screen titles → `<Text variant="display">` or `variant="h1"`
- subtitles → `variant="bodyMuted"` (a body-text grey)
- meta labels → `variant="caption"` or `variant="label"`

### Step 3 — replace ad-hoc cards with `<Card>`
`<Card variant="elevated">` gives you the diffusion shadow used on Library and Explore. `<Card variant="default">` is the flatter version used inside settings sections. Both apply correct radius, padding, and surface color.

### Step 4 — add the three list-state primitives
**Required on every list screen:** `<Skeleton>` while loading, `<EmptyState>` when there's no data, `<ErrorState>` when something failed. Spinners are out — skeletons are the new pattern. Look at `src/Screens/LibraryScreen.js` for a reference implementation of all three.

### Step 5 — kill any raw hex
`grep -n "#[0-9a-fA-F]" YourScreen.js` and replace each one with the right `SEMANTIC_COLORS.*`. If the value doesn't fit cleanly into the existing semantic colors, *extend the tokens* — don't hardcode.

### Concrete reference screens
Three migrated screens of varying complexity:
- **Simple list:** `src/Screens/LibraryScreen.js` (~280 lines) — clean recipe of all five steps.
- **Sectioned settings list:** `src/Screens/YouScreen.js` (~400 lines) — divider rows inside a Card, no more cards-within-cards.
- **Toolbar + content:** `src/Screens/PlacesScreen.js` — the full "tab destination with filters and a list" pattern.

---

## 3. The IA refactor in 5 minutes

The app went from **6 bottom tabs (Home / Explore / Places / Map / Schedule / Tickets)** to **5 tabs (Home / Explore / Trip / Library / You)** plus a guide-centric sub-nav inside Trip.

### Why
- Six tabs is too many for a phone — labels truncate, icons get crammed.
- "Tickets" doesn't deserve a top-level slot; it's a partner integration that lives more naturally in the You hub.
- "Library" was buried under the legacy `Guides` stack screen, accessible only via overflow menus.
- Places / Map / Schedule are three views of *the same data* — they belong nested under one tab, not split across three.

### What changed
- **Trip slot** owns Places, Map, and Schedule. The user moves between the three via the `TripSegmentedControl` pill at the top of each.
- **Library slot** is a new top-level tab: a clean elevated-card list of the user's downloaded/created guides.
- **You slot** consolidates everything personal: profile, sign-in, edit-mode toggle, guide style, partner offers (Tickets), Settings, Help, About, sign out.
- **MainScreen's old top-bar strip** (USER / GUIDE / EDIT / Star / INFO) is gone — replaced by a single guide-name header with a `…` overflow that opens a consolidated `ModalMenu`.

### Why no pages were lost
The Option B execution plan included a "screen coverage matrix" that mapped every previously-reachable destination to its new home. Nothing dropped. The matrix is in `OPTION_B_EXECUTION_PLAN.md`.

### Trade-off you should know about
Account / Info destinations now have **two entry points**: the Home overflow menu and the You tab. This is intentional for the transition. Once users settle into the new IA, the overflow menu can slim down. Don't try to deduplicate yet — the redundancy is the soft landing.

**References:** `INFORMATION_ARCHITECTURE_PROPOSAL.md` (the research), `OPTION_B_EXECUTION_PLAN.md` (the rollout plan).

---

## 4. The hidden-but-registered route trick

`src/Navigation/tabs.tsx` registers nine routes inside the bottom tabs:

- Visible: `MainScreen`, `GuideDownload`, `Library`, `You` (4 of 5 visible slots — Trip is virtual)
- Hidden: `Places`, `Map`, `Schedule`, `Tickets` (4 hidden routes)

The hidden routes use `tabBarButton: () => null` so they don't render a button in the tab bar, but they're still in the navigator tree. **This is the most important thing to preserve.**

### Why it matters
A grep across the codebase found **118 call sites** of the form:

```js
navigation.navigate("BottomTabs", { screen: "Places" });
navigation.navigate("BottomTabs", { screen: "Map" });
navigation.navigate("BottomTabs", { screen: "Schedule" });
navigation.navigate("BottomTabs", { screen: "Tickets" });
```

…across 22 files, including the load-bearing dialogs (`HTMLReader`, `BottomNavigation`, `ImageDialog`, `KMLInput`, `TripAI`, etc.). Every one of those calls would have broken if the routes had been deleted. Keeping them registered with no visible button is the cheapest possible backward-compat — no call sites to edit, no risk of missing one.

### When it's safe to remove the hidden routes
Only after every call site has been verified migrated to use the new IA's entry points. That's a separate audit — don't undertake it lightly. **For now, treat the hidden routes as load-bearing.**

---

## 5. What I deliberately did NOT touch, and why

`CLAUDE.md` lists the load-bearing mega-dialogs at the top of the don't-touch list:
- `src/Dialogs/ImageDialog.js` (~3,292 lines)
- `src/Dialogs/KMLInput.js` (~2,525 lines)
- `src/Dialogs/TripAI.js` (~2,326 lines)
- `src/Dialogs/AiSearch.js` (~1,494 lines)
- `src/Dialogs/HTMLEditor.js` / `HTMLLinksDialog.js`

Why these were skipped on this branch:
- **No automated tests.** Jest, RTL, Detox — none of them exist. Every change is verified by hand on a simulator.
- **Large regression surface.** A 3,000-line dialog touches dozens of edge cases. Cosmetic refactors across that surface are nearly guaranteed to break something subtle.
- **Highest user-visible value-per-bug-risk ratio is elsewhere.** Modernizing the bottom-tab screens, the home screen, the Library, and the navigation language was a much better return for the same engineering hours.

**Suggested order if you do tackle them later** (lowest-to-highest risk):
1. **`HTMLEditor.js` / `HTMLLinksDialog.js`** — chunked editor with rich-text controls. Visually outdated but logic is contained to the editor itself.
2. **`AiSearch.js`** — simpler than the other AI dialog. Search → results → add. Fewer state branches.
3. **`TripAI.js`** — the multi-step wizard. State machine is intricate; modernize the UI shell first, leave the step transitions alone.
4. **`KMLInput.js`** — KML/KMZ import. The XML parsing is load-bearing; only modernize the dialog chrome and progress UI.
5. **`ImageDialog.js`** — last. Heaviest file, widest reach, most dependencies.

For each: do *one PR per dialog*, kept narrow (Screen wrapper + Card sections + token sweep + skeleton states). Don't try to refactor business logic in the same PR as the cosmetic changes.

---

## 6. What's still pending after this branch

A short list, not load-bearing for the modernization but worth knowing about:

- **NativeBase removal** — see `DEPENDENCY_AUDIT.md`. 42 files still import from `native-base`. Migrating off it onto the primitives is a multi-week project.
- **Font loading** — Satoshi + JetBrains Mono are referenced in the design plan but not yet wired through `expo-font`.
- **Icon consolidation** — the codebase mixes `Ionicons`, `FontAwesome`, and `MaterialIcons`. Plan was to consolidate to Phosphor; nothing is done on this front.
- **Dark mode** — the `SEMANTIC_COLORS` layer is *shaped* to allow a dark theme later, but no dark theme exists today.
- **Lint rules for tokens** — there's no automated enforcement that new code can't use raw hex. A custom ESLint rule would close the loop.

---

## Quick file map

| Concern | Where to look |
|---|---|
| Design tokens | `src/theme/tokens.js`, `src/theme/typography.js`, `src/theme/index.js` |
| Primitives | `src/components/primitives/` |
| Tab bar (custom) | `src/Navigation/tabs.tsx` |
| Trip sub-nav pill | `src/Navigation/TripSegmentedControl.tsx` |
| New screens | `src/Screens/LibraryScreen.js`, `src/Screens/YouScreen.js` |
| Modernized screens | `src/Screens/MainScreen.js`, `GuideDownload.js`, `PlacesScreen.js`, `Map.js`, `Schedule.js`, `Categories.js`, `Groups.js`, `Tickets.js` |
| HTML rendering | `src/components/HTMLReader.js` (CSS injection block) |
| Modal menu | `src/components/ModalMenu.js` |
| Existing docs | `CLAUDE.md`, `DESIGN_TOKENS_PLAN.md`, `MODERNIZATION_LOG.md`, `INFORMATION_ARCHITECTURE_PROPOSAL.md`, `OPTION_B_EXECUTION_PLAN.md`, `DEPENDENCY_AUDIT.md` |

---

If you only read three files: `CLAUDE.md` for ground truth, this walkthrough for the *why*, and `DEPENDENCY_AUDIT.md` for the next concrete cleanup wins.
