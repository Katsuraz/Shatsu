# Shatsu App-Wide Product Roadmap

**Feature branch:** feature/spec-kit-adoption  
**Status:** Product planning baseline; individual workstreams require feature-level specifications before implementation.  
**Scope:** The complete Shatsu listen-together app, web client, backend, and Android companion.

## Problem statement

Shatsu already has room-based listening, provider integrations, queue/chat, a web client, and an Android companion, but the next development phase needs a coordinated product roadmap rather than treating one isolated feature as the entire project. The app needs a consistent experience across discovery, personal music organization, shared listening, lyrics, history, and mobile use.

## Product outcomes

- A coherent, responsive app shell makes the major Shatsu destinations easy to navigate.
- Listeners can organize music through likes, playlists, queue tools, and portable library data.
- Music Together rooms remain reliable across playback changes, reconnects, and multiple listeners.
- Karaoke/lyrics and Audio Studio capabilities are defined against real provider capabilities and licensing constraints.
- Listening history and statistics are based on observed playback, with transparent privacy and retention controls.
- Web and Android experiences are polished and tested together before a consolidated release candidate.

## Workstreams

### P1 — Experience and navigation
Unify the app shell and navigation for Home, Discover, Library, Rooms, and settings. Establish reusable responsive layout, state, transition, loading, empty, and error patterns. Existing room and provider workflows must remain usable during migration.

### P1 — Music Together
Preserve host-authoritative room timeline and each listener's own authorized provider player. Improve shared queue, chat, host controls, reconnect, room lifecycle, participant feedback, and failure recovery. No provider audio may be captured, proxied, or re-streamed.

### P1 — Personal library
Plan likes, playlists, queue management, and library import/export. Define canonical track identity, provider-specific IDs, deduplication, data ownership, and portability before selecting persistence schemas.

### P1 — Intelligent Karaoke
Define lyric sources, rights/attribution, timing quality, display modes, track matching, and fallback when lyrics or timestamps are unavailable. Do not claim synchronized lyrics without timing evidence or use unauthorized lyric sources.

### P1 — Audio Studio
Define the intended listening/creation workflow separately from Sound Studio's local UI cues. Specify which operations can be supported for each provider and platform. Do not promise cross-provider EQ/DSP or processing of provider-owned audio unless an official API explicitly supports it.

### P1 — Music Timeline
Define recently played history and listening statistics from confirmed playback events. Specify local/server storage, retention, deletion, cross-device behavior, and privacy defaults before implementation.

### P2 — Release polish
Complete accessibility, mobile/desktop responsive behavior, performance, provider-policy, security, error-state, and documentation reviews. Produce one consolidated test build only after planned features are integrated.

## Acceptance criteria for roadmap readiness

1. Existing app modules, routes, API endpoints, room state transitions, provider boundaries, Android capabilities, tests, and CI are inventoried.
2. Each workstream has a dedicated feature spec with user stories, acceptance scenarios, dependencies, data/privacy decisions, and verification.
3. The shared app shell/navigation architecture is agreed before feature-specific screen proliferation.
4. No feature spec assumes capabilities that YouTube, Spotify, or Audius do not provide.
5. Personal history/library data has explicit ownership, retention, deletion, and portability behavior.
6. The integrated release plan includes automated checks and desktop/Android QA.
7. The team follows the user's grouped workflow: plan and integrate first, then one consolidated test build.

## Constraints and non-goals

- Preserve provider-owned playback; no audio capture, proxying, extraction, or re-streaming.
- Do not treat local Sound Studio UI cues as the Audio Studio product.
- Do not invent provider capabilities, lyric rights, playback history, or room state.
- Do not add telemetry, analytics, paid services, new runtime dependencies, or external data transfers without explicit approval.
- Do not deploy, publish, merge, alter secrets, or trigger external release actions without explicit authorization.
- Do not create premature builds or ask for repeated manual testing.

## Required discovery before implementation

- Current navigation and screen inventory.
- Existing likes, playlist, queue, history, and discovery implementations (if any).
- Room/server persistence and authorization model.
- Provider API capability and policy matrix.
- Lyrics data source and licensing options.
- Audio Studio user workflow and provider/platform support.
- Android WebView/native capability boundaries.
- Existing tests, CI workflows, and known runtime gaps.

## Initial sequencing

R0 Product audit → R1 App shell/navigation → R2 Personal library → R3 Music Together reliability → R4 Intelligent Karaoke and Audio Studio → R5 Music Timeline → R6 integrated polish and consolidated QA.

The sequence is provisional and may be adjusted after the repository audit. No implementation status is implied by this roadmap.
