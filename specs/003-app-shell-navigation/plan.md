# R1 — App Shell and Navigation Plan

## Architecture decisions

1. Keep the existing single-document web application and ES module approach.
2. Add a small dependency-free navigation controller in `public/navigation.js`.
3. Use an allowlisted route set: Home, Listen, Discover, Library, Room and Settings.
4. Keep the active room player and connection lifecycle outside destination panels so navigation never tears them down.
5. Preserve query parameters `room` and `share`; use a route hash only for active-room destination state. Never serialize session credentials into the URL.
6. Let the web layer own route transitions and let Android delegate system Back to the web layer through a narrowly scoped bridge.
7. Keep dialogs and nested library views as secondary navigation state, not top-level routes.

## Implementation sequence

### R1-A — Navigation controller
- Add route constants, validation and fallback behavior.
- Add history/hash synchronization with a guard against duplicate popstate/hashchange handling.
- Add a route-change event and a single panel activation function.
- Unit-test unknown routes, room/no-room defaults and browser history restoration.

### R1-B — Shell markup
- Add semantic navigation landmarks and labelled controls.
- Create destination containers and move existing panels into their owning destination.
- Keep the player DOM persistent and avoid duplicate IDs.
- Add destination headings and route announcement region.

### R1-C — Responsive presentation
- Add desktop rail/sidebar and mobile bottom navigation.
- Add compact persistent player behavior outside Listen.
- Add safe-area spacing, 320px overflow checks and reduced-motion handling.

### R1-D — Lifecycle integration
- Route to Listen after successful room entry.
- Route to Home after leave/expired session.
- Preserve invite and shared-song query behavior.
- Ensure route changes do not call room entry, SSE connection, provider initialization or module initializers.

### R1-E — Android Back integration
- Inspect the existing Activity Back implementation before modifying it.
- Add a scoped bridge or a safe WebView history contract.
- Dialog and nested-state priority must be handled before returning to Listen.
- Confirm the user before leaving an active room.

## Files expected to change

- Add: `public/navigation.js`
- Update: `public/index.html`, `public/styles.css`, `public/app.js`
- Potentially update: `android/app/src/main/java/dev/katsuraz/shatsu/MainActivity.java` after verifying its existing Back behavior.
- Add tests: `tests/navigation.test.js` and DOM-level tests only if a suitable existing test harness is available.
- Update: `package.json` only if the existing check script needs to include the new module.
- Update: `PROJECT_STATE.md` and this feature's task list.

## Guardrails

- No new dependencies.
- No new backend routes or schema changes.
- No playback/provider lifecycle changes.
- No app build or manual test request during this phase.
- Do not mark Android Back or visual QA complete without evidence.
