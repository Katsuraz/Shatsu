# R5 — Music Timeline Implementation Plan

## Architecture

- public/music-timeline-core.js: pure normalization, storage migration, retention, track aggregation and export.
- public/playback-observer.js: provider-neutral local playback session tracker. It accepts observations only from the existing local provider players; it does not control playback.
- public/music-timeline-ui.js: local Timeline destination, filters, insight summaries, delete/export/clear actions.
- public/app.js: adapt existing local player observations into the observer. Do not use room state alone as proof of playback.
- Keep Discover recent selections separate and label them as selections rather than plays.

## Provider observation sources

1. YouTube: existing IFrame player getPlayerState(), getCurrentTime(), and getDuration().
2. Audius: existing HTMLAudioElement paused, currentTime, duration, and current trackId.
3. Spotify: reuse the existing GET /me/player response inside SpotifyController's current throttled sync. Only accept a response when its item ID matches the room's current Spotify track. No additional polling.

## Work sequence

### R5-A — Confirmed playback model
- Normalize provider-specific IDs and metadata.
- Implement observation-to-session accounting with qualification threshold, position advancement and wall-time cap.
- Implement versioned local storage, retention, limits and export.
- Test session and persistence behavior.

### R5-B — Provider observation integration
- Adapt YouTube, Audius and Spotify local player snapshots.
- Reset/finalize sessions on track changes, room exit and provider changes.
- Avoid counting remote host state when the local player is blocked or not actually playing.

### R5-C — Timeline and insights UI
- Add Timeline navigation destination.
- Render chronological local history and per-track aggregate stats.
- Add provider and date-range filters, remove-one, export and clear-all.
- Keep accessible empty/error states and mobile layout.

### R5-D — Review and verification
- Review storage/privacy and provider boundaries.
- Add deterministic automated tests.
- Run consolidated CI; desktop/Android runtime QA remains in R6.

## Constraints

- No new dependencies, API endpoints, server schema, analytics, identity or paid provider services.
- Do not store room membership or provider credentials.
- Do not equate selected, queued, requested or room-playing state with confirmed local playback.
- No build, deployment, release or merge before explicit approval and R6 QA.
