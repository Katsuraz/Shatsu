# Shatsu R0 Repository Audit

**Branch:** `feature/spec-kit-adoption`  
**Audit basis:** source and test inspection at the current branch head on 2026-12-21.  
**Status:** Source inventory and first security correction completed; runtime and device validation remain outstanding.

## 1. Current architecture

```mermaid
flowchart TD
  Browser[Browser / Android WebView] --> UI[Single-page public/index.html]
  UI --> App[public/app.js]
  App --> Discovery[discover.js + Audius / Spotify controllers]
  App --> Library[local browser MusicLibrary]
  App --> SSE[Room EventSource]
  App --> API[Node HTTP server]
  Android[Native Android MainActivity] --> UI
  Service[Android Audius foreground service] --> API
  API --> Rooms[In-memory RoomStore]
  API --> Catalog[YouTube / Audius search adapters]
  Service --> Audius[Official Audius stream endpoint]
  Spotify[Each listener's Spotify app/device] <-- Spotify Web API --> SpotifyJS[public/spotify.js]
  YouTube[Official YouTube IFrame player] <-- YouTube embed --> App
```

- **Frontend:** vanilla JavaScript ES modules, a single HTML document with lobby and room states, one shared stylesheet, and modular discovery, library, provider and sound modules. There is no router or multi-page app shell.
- **Backend:** Node.js built-in HTTP server. No framework or database dependency. Static files and JSON APIs share the same origin.
- **Room state:** `RoomStore` holds rooms in process memory. It includes host authority, participants, playback timeline/revision, queue, previous-track history, settings and chat. Rooms expire after 12 hours without activity.
- **Realtime:** Server-Sent Events for room snapshots; browser presence heartbeat every 15 seconds; browser timeline correction every 2 seconds. Android background playback polls the room every 4 seconds.
- **Providers:** official YouTube IFrame embed, Audius catalog/stream endpoints, and browser-side Spotify Web API + PKCE. Each listener operates their own provider player; Shatsu does not relay provider audio.
- **Android:** native Java launcher hosting the same web UI in WebView, with external Brave handoff and an opt-in native Audius foreground media service.
- **Tests/CI:** Node built-in test runner; CI runs syntax checks and `node --test tests/*.test.js`. Android workflow builds a debug APK on main-branch Android changes and pull requests.

## 2. Existing feature inventory

| Area | Existing implementation | Current boundary / gap |
|---|---|---|
| Rooms | Create/join/resume, invite code, participant presence, chat | In-memory only; no durable room recovery or multi-instance coordination |
| Playback sync | Host-authoritative timeline, revision checks, seek/play/pause/next/previous, drift correction | Approximate sync; provider/device behavior differs; no cross-provider recording match |
| Queue | Add, batch add, host reorder/remove/play, Auto Play/Next, Shuffle, Repeat | No durable queue; ownership and moderation policy beyond host authority need definition |
| Discovery | Audius and YouTube search, Spotify search after browser auth, recent items | Provider catalog coverage and policy limits differ |
| Personal library | Liked Songs, playlists, JSON import/export | Device-local localStorage only; no account/cloud sync or cross-device merge |
| History | Local recent-track list | Not a verified listening timeline: recent items can be recorded after queueing/selection, not only confirmed playback |
| Audio Studio | No distinct product feature found in current source inventory | Must be specified separately from Sound Studio |
| Intelligent Karaoke | No lyrics/timing feature found in current source inventory | Lyrics source, rights, timing and provider compatibility undefined |
| Sound Studio | Local UI cue mixer/presets/diagnostics; asset pipeline under implementation | Separate from music Audio Studio; asset work still lacks executed CI/runtime evidence |
| Android | WebView, auto server discovery, share sheet, Brave handoff, update check, Audius background service | Shares the web UI; Spotify OAuth intentionally handed to full browser; device QA outstanding |
| Accessibility | Semantic forms, labels, some dialog/tab keyboard work | Whole-app keyboard, screen reader and contrast audit outstanding |

## 3. Security and reliability findings

### R0-SEC-001 — Room SSE snapshots were publicly readable with only a room code

**Severity:** High privacy exposure within an invite-only room model.  
**Evidence:** `GET /api/rooms/:code/events` previously called `store.get(code)` and immediately subscribed without validating a participant token. Every snapshot contains participant names/presence, playback, queue and chat. The browser EventSource also sent no token.

**Correction committed in this branch:** the server validates the participant session token before sending SSE headers; the browser passes its existing session token in the same-origin EventSource URL; room tests now assert anonymous access is 401 and authenticated host/guest access is 200.

**Residual consideration:** EventSource does not support custom Authorization headers. The token is therefore in the query string. Current server code does not log request URLs; deployment/proxy access logs must be configured to avoid storing query strings for this endpoint. A future fetch-stream implementation or short-lived stream credential could avoid long-lived session tokens in URLs.

### R0-REL-002 — Room data is volatile and single-process

RoomStore uses a Map and no database. A process restart loses active rooms, queues, chat and host state. Multiple server instances would each hold different room state. This is documented in README but remains a core deployment constraint.

### R0-REL-003 — No visible request/action rate-limiting layer

The inspected HTTP server has payload-size and domain validation but no per-IP or per-participant rate limiter for room creation/join, chat, actions or catalog search. Add rate limits only after defining deployment proxy/IP trust and abuse policy; do not trust arbitrary forwarded IP headers.

### R0-PRIV-004 — Music history semantics are currently misleading

`rememberRecent()` is called after a successful room selection/queue action, and recent tracks are stored in localStorage. This is useful as recent activity, but it is not evidence that a listener heard a track. Music Timeline must be based on confirmed playback observations and clearly distinguish local from shared history.

### R0-DATA-005 — Personal library is device-local

Liked Songs and playlists are normalized and stored in localStorage, with JSON backup/export. There is no user account or cross-device synchronization contract. Do not imply cloud backup or cross-device availability.

### R0-PLAT-006 — Android and browser runtime behavior remains unverified

Source includes WebView origin checks, a narrow JavaScript bridge, and an Audius foreground service, but the repository audit cannot establish real OEM background behavior, autoplay, reconnection, screen-reader support or two-device sync without runtime QA.

## 4. Product architecture decisions to preserve

1. Keep provider playback listener-local and official. No audio capture, extraction, proxying or re-streaming.
2. Keep the room timeline provider-neutral, host-authoritative and revisioned.
3. Treat local Sound Studio UI cues and the planned Audio Studio as separate products.
4. Treat the current local recent list as recent activity until verified playback semantics are designed.
5. Keep personal library local until account identity, cloud persistence, merge/conflict and deletion rules are specified.
6. Do not add database, auth provider, analytics, paid service or runtime dependency without an explicit design and approval.

## 5. Roadmap dependencies

- **App shell/navigation:** must inventory all existing DOM surfaces and preserve room, provider and Android entry flows.
- **Library and Music Timeline:** must first define canonical track identity, local-vs-cloud ownership, confirmed playback event semantics, privacy, retention, deletion and import/export.
- **Music Together:** must resolve room persistence, multi-instance deployment, rate limiting, host departure/transfer, moderation, reconnect and SSE authorization.
- **Intelligent Karaoke:** requires a lawful lyrics source, attribution, timing-quality policy and fallback.
- **Audio Studio:** requires a concrete user workflow and per-provider capability matrix; it cannot assume access to provider-owned audio.
- **Convergence:** requires exact-head CI, browser testing, Android device testing and multi-listener tests.

## 6. Verification status

- Source inventory: completed for the current repository modules listed above.
- SSE authorization correction: committed with an integration test update.
- Automated test execution for the correction: pending. GitHub Actions returned no push workflow run for commit `60d93523a52be030a99540544c5327ece3f32f7b`; check the current head's Actions status before claiming CI success.
- Desktop/Android/multi-listener QA: not performed.
- Build/release/deployment: not performed.
