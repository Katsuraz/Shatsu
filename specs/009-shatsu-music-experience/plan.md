# Feature 009 — Implementation Plan

## Strategy

Do not start another UI patch sprint or generate APKs after each batch. First settle provider/search and background-playback feasibility, then implement the product in dependency-ordered batches. Each "next" advances one batch. Maintain this plan and tasks as the source of truth.

## Batch 1 — Product and architecture reset
- Audit current app routes, provider adapters, Android shell/service, player state and UI against Feature 009.
- Mark Audius and Spotify as removed from active product scope.
- Define one YouTube Music provider boundary and a single authoritative playback/session model.
- Identify all existing code to retain (rooms, chat, local library, karaoke, Sound Studio, timeline) and all code to remove/deprecate.
- Record the search feasibility decision and background-playback boundary with official sources.
- Produce updated app navigation and visual design system before implementation.

## Batch 2 — YouTube Music search and discovery
- Build the in-app Home/Search experience with native Shatsu result cards, artwork, metadata, suggestions, filters and mood shortcuts.
- Implement only the selected compliant search path from Batch 1.
- Support song/artist/album/playlist result types only where the provider really supports them.
- Ensure result selection enters the Shatsu player and does not open an external browser for normal searches.

## Batch 3 — Player, queue and background behavior
- Unify full player, mini-player, playback observer and room timeline.
- Add queue editing, shuffle/repeat/autoplay, Play Next, sleep timer, shortcuts and recovery.
- Implement Android media notification/MediaSession and official YouTube Music handoff if that is the only compliant background path.
- Verify notification state reflects real playback; no synthetic background service that cannot own the provider stream.

## Batch 4 — Library and discovery intelligence
- Integrate favorites, confirmed listening history, local playlists, playlist import/export, radio/recommendation shelves and mood search.
- Keep all data local unless YouTube's supported account APIs explicitly authorize otherwise.
- Preserve privacy boundaries and avoid sending personal history to a search endpoint.

## Batch 5 — Lyrics and immersive player
- Integrate lyric matching, real word-sync parsing, manual/local lyrics, fullscreen karaoke and lyrics focus.
- Adapt mini-player and lyrics HUD editor concepts to Android/web overlay capabilities.
- Add visualizer only for legitimate audio samples; add ambient visual presentation without intercepting provider audio.

## Batch 6 — Shatsu Looks overhaul
- Replace generic styling with the mod's dark violet/glass visual system.
- Add Cinematic/Normal/Minimal presets, theme/font system, artwork-derived palettes, surface styles, mini-player layouts, lyric styles, scale and motion controls.
- Add profile import/export, optional seasonal/particle effects and reduced-motion/performance settings.
- Ensure navigation, empty/loading/error states and every feature share one component system.

## Batch 7 — Sound Studio and room integration
- Complete existing Sound Studio and map room/player events accurately.
- Keep Sound Studio separate from music DSP.
- Integrate room presence/chat/queue with the YouTube Music-only playback model.
- Verify two listeners and explicit per-listener failure states.

## Batch 8 — Consolidated hardening and QA
- Security/privacy review, accessibility, responsive layouts, performance, storage migrations and lifecycle review.
- Run all automated tests and source checks.
- Produce exactly one consolidated Android debug build after feature integration is complete.
- Execute desktop, Android, background/lock-screen, notification, file import, and two-listener runtime matrix.
- Record exact evidence and unresolved provider limitations.
- Do not merge/deploy/release without approval.

## Dependencies / gates

- Batch 1 must settle provider/search and background playback before Batch 2 or 3.
- If official YouTube search cannot support the required native catalog without an API key or unsupported access, stop and present the trade-off rather than quietly implementing scraping.
- Background playback must never be marked complete solely because an Android foreground service compiles.
- Do not build the final APK before Batch 8.
