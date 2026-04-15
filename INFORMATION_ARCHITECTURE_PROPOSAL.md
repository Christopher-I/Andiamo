# Information Architecture Proposal — Andiamo

Research-driven proposal for restructuring Andiamo's menu and navigation so the app feels coherent instead of sprawling. **No code changes should be made based on this doc until you pick a direction.**

---

## The problem today

### The surface count
- **1 bottom-tab navigator** with **6 tabs**: Home, Guides, Places, Map, Schedule, Tickets.
- **1 top app-bar** on `MainScreen` with **5 icon buttons**: User, Guide, Edit, Style, Info.
- **~14 per-screen header buttons** across the bottom-tab screens: Back, Search, Filter, Sort, Add, Menu, Edit — each screen reinvents them.
- **~60 pushed dialog screens** under `src/Dialogs/` — many of which are reached from overflow menus that bury what they actually do.
- **1 custom `ModalMenu` component** that overlays each screen with a long scroll list (the "Edit Menu" we already modernized — "Add to Groups", "Remove from Groups", "Set to Groups", "Add to Categories", ...).

Total surface area a new user has to build a mental model of: **~90 distinct UI destinations**, and the relationships between them are not visible.

### Concrete confusion we can point at
1. **Top nav vs bottom nav on Home overlap.** The top icons on `MainScreen` (User, Guide, Edit, Style, Info) feel like they're the same kind of thing as the bottom tabs (Home, Guides, Places, Map, Schedule, Tickets), so users can't tell which one "owns" the current task. Are User/Guide/Edit/Style/Info "for the home screen" or "for the whole app"? They're the latter, but the visual treatment doesn't say so.
2. **Places, Map, and Schedule are three views of the same data.** They all operate on the currently-loaded guide. In most comparable apps they'd be a segmented control inside a single "Trip" tab, not three global tabs.
3. **Guides tab and the "GUIDE" top-bar icon both exist, and mean different things.** The Guides tab (actually `GuideDownload.js`) is a *browse/download* surface — it lists *available* guides you can pull in. The "GUIDE" top-bar icon opens a *contextual menu* about the *currently-loaded* guide. Same word, two unrelated things.
4. **Tickets is monetization, not a top-level destination.** It's a sponsor affiliate page that sits as a peer to Home, Map, and Schedule. No comparable travel app makes affiliate links a bottom tab.
5. **"Edit Mode" is a global toggle hidden in the top-right icon.** In the current code, `user_info.edit_mode != "Off"` gates a bunch of UI: the Edit icon on MainScreen, the Edit icon on the Places toolbar, the drag grips on Schedule day headers. It's effectively a mode switch that reshapes the whole app, but there's no persistent indication of which mode you're in. Users flip it by accident and the UI suddenly grows buttons.
6. **ModalMenu is the "more" bucket for everything the screen couldn't fit.** When a screen has a menu that opens with 12 rows like "Add to Groups / Remove from Groups / Set to Groups / Add to Categories / Remove from Categories / Set to Categories / Mark Places Favorites / Mark Places Visited / Mark Places as 'Must See' / Show/Hide Places / Create Events From Places / Set Place Link / Delete Places", that's a symptom of three things at once: (a) too many operations exposed as peers, (b) no grouping of related ones, (c) no progressive disclosure of advanced/rare actions.

---

## How comparable apps solve this

Short scan of how the category handles bottom-tab structure today. Not exhaustive, but these are the references worth studying.

### Google Maps (iOS)
**5 tabs**: Explore, Go, Saved, Contribute, Updates.
- Map itself is always behind; "Explore" isn't a separate view, it's the map with a search sheet.
- "Go" is navigation context; "Saved" is lists and places; "Contribute" is UGC; "Updates" is notifications.
- No "edit mode" — edit affordances appear contextually on the object you're looking at (a place → three dots → Edit).
- Overflow menus are 3-dot buttons attached to the specific card, not a global "Menu" tab.

### Wanderlog (the closest direct competitor)
**5 tabs**: Home, Trips, Map, Saved, Profile.
- "Home" is a feed of inspiration / recent activity / next trip.
- "Trips" is the library of the user's guides.
- **Tapping a trip pushes a dedicated Trip view with its own internal sub-nav**: Itinerary, Map, Places, Expenses, Documents. That sub-nav is a top segmented control, not tabs.
- "Saved" is bookmarks across trips. "Profile" has settings, friends, help.
- Ticket affiliate and "upgrade to Pro" live inside Profile.

### TripIt
**5 tabs**: Trips, Locator, Pro, Alerts, More.
- Trips is the hub. Tapping a trip opens the detailed itinerary.
- "More" is the overflow bucket for Settings, Help, Feedback, Account — explicitly labeled as an overflow.
- Very little top-bar chrome. The header is just trip title + share + search.

### Polarsteps
**4 tabs**: Feed, World, Trip, Profile.
- The active trip *is* a tab. When you're tracking a trip you stay in "Trip"; when you're not, "Trip" is dimmed or becomes a "Start a trip" CTA.
- "Feed" is social discovery; "World" is the global map of all your travels.

### TripAdvisor
**5 tabs**: Explore, Search, Trips, Profile, Notifications.
- Explore is the discovery feed; Search is dedicated because the app is search-first; Trips is the planning surface; Profile is account.

### Airbnb
**4 tabs**: Explore, Wishlists, Trips, Profile.
- Radical simplification: their whole app is built on 4 destinations because every other task is contextual to one of them.
- No "Menu" tab, no "More" tab. Anything rare is reached from Profile → Settings or a contextual sheet inside a listing.

### Common patterns across all of them
1. **5 bottom tabs is the hard cap.** Apple's HIG and Material Design both recommend 3–5, never more.
2. **Tabs are "places in the app" — not "things you can do".** Verbs don't belong in tabs; nouns do. Home, Trips, Map are nouns. "Tickets" is a noun only because Andiamo is treating it as a storefront, which is debatable.
3. **The "more" / ellipsis tab** is the sanctioned way to handle overflow when you genuinely have more than 5 destinations. It's explicitly labeled "More" and owns rarely-used destinations.
4. **Search lives in a screen, not a tab.** Only search-first apps (TripAdvisor, Yelp) make search a tab.
5. **Contextual actions belong on the object.** Editing a place, adding to a trip, sharing — those are 3-dot menus on the place card, not top-level tabs.
6. **Edit mode doesn't exist as a concept.** Modern apps don't have "edit mode" — they show inline edit affordances on objects the user owns, always, and hide them on objects they don't. If a user owns a guide, they see the pencil; if they don't, they don't. No global toggle.
7. **Affiliate/monetization lives behind Profile → Upgrade or in contextual placements** (e.g., a "Book this on Booking.com" pill inside a place card). It is never a bottom tab.
8. **Internal trip navigation is a sub-nav**, not part of the main tab bar. A top segmented control (iOS pattern) or pills (Wanderlog pattern) or a page view (Airbnb pattern).

---

## Three proposals for Andiamo

All three reduce the tab count, collapse redundant surfaces, and push rare actions into contextual menus or a profile section. Ranked from **minimal change** to **maximum change**.

### Option A — "Soft refactor" (5 tabs, keep the shape)
Minimum disruption. Keeps the same overall grouping but fixes the obvious duplication and removes Tickets from the main nav.

**Bottom tabs**:
1. **Home** — the MainScreen / Florence hero / current-guide summary.
2. **Guides** — the browse + download surface (was `GuideDownload`).
3. **Places** — list of places in the current guide.
4. **Map** — map of the current guide.
5. **Trip** *(new label)* — merges `Schedule` with Tickets + the Edit menu + Guide info. This is the "do something with the current guide" tab.

**Removed from bottom tabs**: Schedule (merged into Trip), Tickets (moved to Profile-equivalent inside Trip).

**Top app-bar on Home** (currently User/Guide/Edit/Style/Info) collapses to:
- A title + a single overflow `…` menu that opens a modernized `ModalMenu` containing User Account, Guide Info, Style, Info/About, Help.
- The "Edit" icon becomes contextual: only appears when viewing a guide the user can modify, and only in the header of the object being edited (a place card, a schedule item), never as a global app-wide mode.

**Pros**: smallest code change. Keeps users' muscle memory for Home/Guides/Places/Map. Fixes the 6-tabs-is-too-many problem.
**Cons**: still has the "Places/Map/Schedule are three views of the same thing" problem. Doesn't solve the ModalMenu-is-an-overflow-bucket problem.
**Estimated effort**: ~2 days.

---

### Option B — "Guide-centric" (5 tabs, nested sub-nav)
Recommended. Matches how Wanderlog and Polarsteps think about this category, and aligns the IA with how the data model already works (one active guide, Places/Map/Schedule are views of it).

**Bottom tabs**:
1. **Home** — guide-agnostic landing, shows the current guide prominently + discover / featured / recently downloaded.
2. **Explore** — browse & download guides (was `GuideDownload`). Renamed because "Guides" was ambiguous with the top-bar "GUIDE" icon.
3. **Trip** — **the heart of the app**. Opens the current guide in a sub-nav with three top segments: **Places / Map / Schedule**. This is where you do everything with the guide you're currently using.
4. **Library** — your downloaded / created guides, organized. Tap a row → makes that guide current and pushes you to the Trip tab on the segment you were last on.
5. **You** — profile, tickets/sponsor, account, edit-mode toggle (if we keep one), settings, help, about. Replaces the entire MainScreen top-bar strip.

**Internal Trip sub-nav** (a segmented control at the top of the Trip tab, native iOS pattern):
- `Places` | `Map` | `Schedule`
- Remembers last-selected segment per guide.
- The Trip screen's header has one `…` overflow menu with the contextual actions that the current `ModalMenu` holds ("Edit menu", "Filter", "Sort", "Add event", etc., but **grouped** — see the menu cleanup section below).

**Top app-bar on Home and everywhere else**:
- Gone. Completely. Header chrome is the React Navigation default header with a title on the left and at most one action on the right, per Apple HIG.
- All the current top-bar icons (User / Guide / Edit / Style / Info) move to **You** or into a single `…` overflow on the relevant screen.

**Pros**: matches genre conventions. Solves the "three views of the same data" problem. Matches the existing data model (the `Guide` object really is the center of everything). Removes the top-bar entirely, killing the duplication with the bottom tabs.
**Cons**: bigger refactor. Requires a second nested navigator for Trip. A few muscle-memory changes for existing users.
**Estimated effort**: ~1 week.

---

### Option C — "Radical simplification" (4 tabs)
Maximum cleanup. Drops to four tabs and makes Explore secondary.

**Bottom tabs**:
1. **Trip** — the current guide with the Places/Map/Schedule segmented control. This IS the main surface — users open the app to this tab, not to Home.
2. **Library** — all guides you have (downloaded, created, shared with you) + a prominent "Browse online guides" CTA at the top.
3. **Search** — a dedicated search-first tab across all your guides and online guides.
4. **You** — profile, settings, tickets, help, about.

**No Home tab.** The old MainScreen's home content (Florence hero, Introduction, Neighborhoods) becomes the **default view of the Trip tab when you've selected a guide** — i.e., it's just the "document" view, which is already how it works under the hood (`HTMLReader` rendering the guide's document HTML).

**Pros**: most modern, most aligned with how best-in-class travel apps work. Forces clarity. Matches Airbnb's 4-tab simplification.
**Cons**: biggest change. Kills the MainScreen/Home surface as a separate concept. Users who've been using the app for years may be confused at first. The "Explore" / browse function is buried one tap deeper inside Library.
**Estimated effort**: ~2 weeks.

---

## Cleaning up the ModalMenu overflow problem

Regardless of which option you pick, the `ModalMenu` (the "Edit Menu" sheet with 12+ rows) needs grouping, not just a longer list. Current Edit Menu example:

> Add to Groups / Remove from Groups / Set to Groups / Add to Categories / Remove from Categories / Set to Categories / Mark Places Favorites / Mark Places Visited / Mark Places as 'Must See' / Show/Hide Places / Create Events From Places / Set Place Link / Delete Places

That's 13 peer actions with no structure. Proposed grouping:

### Organize
- Groups → opens a sub-sheet: Add / Remove / Set
- Categories → opens a sub-sheet: Add / Remove / Set
- Show / Hide

### Mark
- Mark as Favorite
- Mark as Visited
- Mark as Must See

### Schedule
- Create events from places

### Advanced
- Set place link
- Delete places

Three or four **labeled sections** with dividers. One destructive action at the bottom. Sub-sheets for the Groups/Categories trio rather than showing them as three peer rows each.

Same treatment for the other big menus (Guide Menu, Map Menu, Info Menu) — group by verb family, put destructive actions at the bottom, use sub-sheets for the 3-action families.

---

## What I recommend

**Option B** ("Guide-centric", 5 tabs, nested Trip sub-nav).

Rationale:
1. It matches how the data model actually works — `Guide` is the center, `Places`/`Map`/`Schedule` are projections of it. The nav should reflect the data.
2. It lines up with genre conventions (Wanderlog, Polarsteps) so users coming from those apps will feel at home.
3. It kills the MainScreen top-bar entirely without losing functionality. Every icon up there moves to a cleaner home.
4. It's a concrete week of work, not two weeks. Low enough scope to fit in one phase of the modernization branch.
5. It leaves the existing `Guide` object, `theGuideReducer`, and the whole PHP backend untouched. It's purely a navigation and header re-shape.

**Open questions for you to decide** before I touch any code:
1. Do you want to go with A, B, or C? Or a hybrid?
2. Is Tickets (affiliate sponsor content) something you want as a prominent surface, or can it move into Profile/You?
3. Is the "Edit Mode" global toggle something you want to keep, or are you OK with inline always-visible edit affordances on objects the user owns?
4. For Option B: should the Trip sub-nav use a top segmented control (more iOS-native) or pills (more modern-feeling)?
5. Do you want me to draft mockups (as wireframes described in text) of the three options before committing to one?

---

## Implementation notes (whenever we pick a direction)

All three options share these guardrails:

- **Use the existing React Navigation v7 setup.** Bottom Tab Navigator → Stack Navigator → nested Top Tab Navigator for the Trip sub-nav (Option B/C).
- **Reuse the existing screen files.** `PlacesScreen.js`, `Map.js`, `Schedule.js` stay where they are; only how they're *mounted* into the nav tree changes.
- **Headers get consolidated** at the navigator level via `screenOptions`, so individual screens stop reinventing them. One header component, used everywhere.
- **The `Edit` global toggle** either goes away (preferred) or becomes a single switch inside You → Preferences, not a top-bar icon.
- **Ticket affiliate content** moves inside You → "Partner offers" or similar. The existing `Common.purchaseTicketsHTML` pipeline still works; it's just reached from a different place.
- **`ModalMenu` gets a group-by-section variant** — accepting a `sections: [{ title, items: [...] }]` prop in addition to the current flat `menuList`. Existing call sites keep working with the flat shape; new call sites opt into sections.

No part of the data model, Redux store, PHP backend, or `Guide` class needs to change for any of the three options.
