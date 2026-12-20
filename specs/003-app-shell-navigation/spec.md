# R1 — App Shell and Navigation

**Status:** Architecture baseline; implementation not started.
**Branch:** `feature/spec-kit-adoption`
**Scope:** Web app shell and Android WebView navigation behavior. This feature does not replace room state, provider players, or existing dialogs.

## Problem

The current web app has two top-level states: the room-entry lobby and one large room view. Discovery, the player, personal library, participants, queue, chat, Spotify connection and Sound Studio are presented together in a long page. This makes the app difficult to navigate on narrow screens and gives future features no stable destination.

## Product goals

1. Give the app a small, predictable set of destinations without interrupting an active listening session.
2. Keep playback and room connection alive while users move between destinations.
3. Preserve existing invite links, room resume, shared-song links, provider playback and library data.
4. Make the navigation usable with keyboard, screen readers, touch and Android system Back.
5. Avoid adding a router dependency or changing the server API for the first shell iteration.

## Information architecture

### Lobby state
- **Home**: existing create/join room experience and starter guide.
- A room invite deep link opens the lobby in Join state, then resumes/joins the room as it does today.
- No authenticated-only destinations are exposed before a room exists.

### Active room state
Use five primary destinations:

| Destination | Owns / presents | Existing source surface |
|---|---|---|
| Listen | Persistent player, timeline, transport, playback options, current track | `player-card` and player controls |
| Discover | Provider selector, search, pasted links, search results | `discover-panel` |
| Library | Liked Songs, playlists, recent selections, import/export | `library-panel` |
| Room | Participants, invite/share, queue, chat | `room-sidebar` panels |
| Settings | Spotify connection, Sound Studio entry, local preferences and app information | `spotify-panel`, Sound Studio dialog, local controls |

The player remains a persistent room-level surface across destinations. It must not be duplicated or unmounted when a destination changes. Room status and a compact queue/chat/participant summary may be surfaced contextually, but the underlying existing DOM owners remain singular.

### Secondary surfaces
- Sound Studio remains a modal/dialog launched from Settings. Its internal tabs are not app-level destinations.
- Starter Guide remains a modal/dialog from the lobby and may be opened from a help action.
- Playlist detail is a Library sub-view, not a new primary destination.
- Invite/share and provider authorization are actions, not navigation destinations.

## User journeys

### Create or join
1. User opens Shatsu and sees Home.
2. User creates or joins a room.
3. The active room shell appears on Listen.
4. Existing room state, provider initialization, session credentials and presence lifecycle continue unchanged.

### Move between room destinations
1. User selects Discover, Library, Room or Settings.
2. Only the destination content changes; the player and room connection remain active.
3. Selecting a track still uses existing host-authoritative room actions.
4. Returning to Listen reveals the same player and current room timeline.

### Open an invite link
- `/?room=CODE` continues to select Join and resume a stored session where possible.
- A fresh visitor can still submit the room code.
- `?share=...` continues to prefill the discovery link after room entry.
- Navigation state must not overwrite or discard these query parameters.

### Leave a room
- Leave returns to Home, clears active room navigation state and follows the existing session cleanup behavior.
- It must not silently delete local likes, playlists or local preferences.

### Android Back
- Back closes the topmost app-owned dialog first.
- Otherwise, if a non-default room destination or Library sub-view is active, Back returns to Listen (or the parent Library view).
- Otherwise, Back from an active room asks for confirmation before leaving; it must not accidentally destroy the room session.
- Back from Home follows normal Android activity behavior.
- The implementation must use a narrowly scoped WebView-to-native bridge or a verified web history strategy. Do not add a generic JavaScript bridge that can navigate arbitrary URLs.

## Route and state model

- Introduce a small client-side navigation controller with a closed set of route IDs: `home`, `listen`, `discover`, `library`, `room`, `settings`.
- Room membership remains authoritative in the existing `credentials` and `state` lifecycle; navigation state must never create or infer room membership.
- The initial implementation may use an in-memory route plus a stable hash for active-room destinations. Preserve the existing `?room=` and `?share=` query contract. Do not put session tokens or participant credentials in URLs.
- Invalid/unknown route values fall back to Home when no room is active, otherwise Listen.
- Browser Back/Forward must restore valid navigation destinations without duplicating room entry, reconnecting SSE, or re-running provider authorization.
- A route change must not reinitialize discovery, library, Sound Studio, YouTube, Audius or Spotify modules.

## DOM ownership and migration map

- `public/app.js`: owns room lifecycle, player, transport, shared room state and high-level route transitions. It should call the navigation controller after successful room entry and after leave.
- New `public/navigation.js`: owns the allowlisted route state, route-to-panel visibility, active navigation semantics, hash synchronization, focus restoration and navigation events. It must not own room credentials or provider state.
- `public/index.html`: adds shell landmarks and navigation controls, then wraps/moves existing panels into destination containers without duplicating IDs.
- `public/styles.css`: owns responsive shell, selected/focus/pressed states, safe-area spacing and reduced-motion behavior.
- `public/discover.js`: retains discovery form/results behavior; no route ownership.
- `public/library-ui.js`: retains library data and sub-view behavior; expose or dispatch a parent-view reset when route changes only if required.
- `public/sound-studio.js`: retains dialog and internal tabs; no route ownership.
- Android `MainActivity.java`: owns native system Back delegation only; WebView remains the app UI.

## Responsive behavior

- Wide layouts: persistent sidebar/rail navigation beside the main destination; player remains visible in the Listen destination and available as a compact persistent strip on other destinations.
- Narrow layouts: bottom navigation with text labels and safe-area inset padding; player becomes a compact persistent bar above navigation where space allows.
- Room panels should not be forced into a narrow two-column grid. Queue, participants and chat are individually reachable in the Room destination.
- Navigation targets meet a 44 CSS-pixel minimum touch target.
- Respect `prefers-reduced-motion`; no route change may depend on animation completion.
- At 320 CSS px wide and landscape mobile heights, content must remain reachable without horizontal page scrolling.

## Accessibility requirements

- Use a labelled `nav` landmark and real buttons or links for destinations.
- Expose current destination with `aria-current="page"` or an equivalent consistent selected-state pattern.
- Keep one visible primary destination panel; hidden panels must be removed from keyboard navigation and accessibility tree.
- On route change, update a polite route-status announcement and move focus to the destination heading only for explicit navigation. Do not steal focus during passive history restoration.
- Preserve keyboard operation, visible focus, dialog focus trapping/return, semantic heading order and sufficient contrast.
- Icon-only controls require accessible names; primary navigation must retain visible text labels.

## Loading, empty and error states

- Navigation itself is local and immediate. Do not show a network loading spinner for a route transition.
- Destination content retains its own existing loading, empty and error states.
- If room connection is lost, keep navigation available and show the reconnect state without replacing the current destination.
- If room credentials are invalid/expired, return to Home with a clear message; never leave the user on an empty active-room shell.

## Non-goals

- No account system, cloud library sync, database, analytics or new runtime dependency.
- No rewrite of room APIs, provider adapters, queue semantics or playback synchronization.
- No change to Sound Studio's local UI-cue scope.
- No new Audio Studio or lyrics implementation in R1.
- No build, deployment, release or merge as part of this architecture document.

## Acceptance scenarios

1. Creating a room opens Listen and preserves the existing host controls.
2. Joining via code or `?room=CODE` opens Listen and does not lose the participant session.
3. Switching through all five room destinations does not close/reopen SSE or reset provider playback.
4. Search results can enqueue/play through existing room actions from Discover.
5. Likes, playlists, import/export and playlist sub-views remain intact in Library.
6. Room destination exposes invite, participants, queue and chat with no duplicate element IDs.
7. Sound Studio and Starter Guide open/close as dialogs and return focus to their trigger.
8. Browser Back/Forward changes valid destinations without re-entering or leaving the room.
9. Android Back closes dialogs, unwinds sub-destination state, then returns to Listen before asking to leave.
10. At 320px width, navigation and core actions remain reachable with no horizontal overflow.
11. Keyboard-only navigation can reach every destination and identify the current destination.
12. Leaving returns to Home while preserving local library and preferences.

## Verification plan

- Add unit tests for route validation, defaulting, history serialization and route transitions.
- Add DOM-level checks for one active panel, selected navigation state and focus behavior.
- Keep existing room/provider/library tests unchanged unless a genuine regression requires updates.
- Validate `npm run check` and `npm test` on the exact branch head after implementation.
- Defer browser/Android runtime verification to the consolidated QA batch, but document any static or automated verification performed before then.
