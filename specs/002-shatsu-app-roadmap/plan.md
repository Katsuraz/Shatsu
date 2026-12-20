# R0 Audit and R1 Foundation Plan

## R0 — Repository audit
1. Inventory frontend, backend, provider adapters, Android, persistence, tests and CI.
2. Identify current capability boundaries and gaps without duplicating existing work.
3. Fix critical privacy issues that are small, clearly scoped and testable.
4. Record reliability, data, provider and platform constraints.
5. Confirm exact-head automated verification before marking the audit verified.

## R1 — App shell and navigation
1. Define user journeys and information architecture for Home, Discover, Library, Rooms and Settings.
2. Map current DOM IDs and event handlers to proposed navigation surfaces.
3. Define responsive shell, navigation states, route/deep-link behavior, modal behavior and Android back handling.
4. Establish accessibility and loading/empty/error state requirements.
5. Create a feature-level spec and design/architecture plan before UI implementation.

## R2 — Library and Music Timeline
1. Separate recently selected/queued activity from confirmed playback history.
2. Define track identity and event semantics across YouTube, Audius and Spotify.
3. Decide local-only vs account-backed storage, privacy, retention, deletion, export and cross-device merge.
4. Implement only after those decisions are approved.

## R3 — Music Together
1. Define room persistence and single-/multi-instance deployment requirements.
2. Specify host departure/transfer, reconnect, room expiry, moderation and rate limits.
3. Verify authenticated SSE and session lifecycle.
4. Preserve revision-based host-authoritative playback and provider-local audio.

## R4 — Intelligent Karaoke and Audio Studio
1. Define product workflows separately.
2. Confirm provider API and licensing boundaries.
3. Specify graceful fallbacks and capability disclosure.
4. Only then implement feature modules.

## R5/R6 — Timeline, polish and convergence
Build on confirmed data contracts, then complete security, accessibility, performance, provider-policy, desktop, Android and two-listener QA. Do not create a test build until the agreed feature batch is integrated.
