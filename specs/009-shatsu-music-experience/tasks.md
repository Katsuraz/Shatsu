# Feature 009 — Tasks

## Batch 1 — Product and architecture reset
- [ ] T001 Inventory current user-facing routes and identify which screens are generic infrastructure versus Shatsu music experience.
- [ ] T002 Audit and map all Audius and Spotify code paths for removal from active product UI.
- [ ] T003 Audit YouTube IFrame/WebView/provider architecture and current search limitations.
- [ ] T004 Research official YouTube Data API search capabilities, quota, API key requirements and policy constraints.
- [ ] T005 Inspect Shatsu-Music native search contract and document what can be adapted to Android/WebView.
- [ ] T006 Research Android foreground service, MediaSession, notification and official YouTube Music handoff behavior.
- [ ] T007 Record provider/search/background decisions and architecture in research.md.
- [ ] T008 Define app navigation, design tokens, player surfaces and component map from the mod's UI.

## Batch 2 — YouTube Music search and discovery
- [ ] T009 Remove Audius from search, provider pickers, recommendations and primary playback UI.
- [ ] T010 Remove Spotify from search, provider pickers and primary playback UI.
- [ ] T011 Implement in-app YouTube Music Home/Search with native Shatsu result cards.
- [ ] T012 Add typeahead, mood shortcuts and supported category filters.
- [ ] T013 Implement real track selection, error/empty/loading states and artwork handling.

## Batch 3 — Player, queue and background behavior
- [ ] T014 Integrate full player and persistent mini-player into the primary app shell.
- [ ] T015 Add Play Next, queue editing, shuffle, repeat, autoplay and sleep timer.
- [ ] T016 Add configurable playback shortcuts and robust recovery.
- [ ] T017 Implement supported Android media session and notification controls.
- [ ] T018 Implement official YouTube Music handoff for background playback where supported; never extract or proxy audio.
- [ ] T019 Add explicit background capability state and honest unsupported/Premium messaging.

## Batch 4 — Library and discovery intelligence
- [ ] T020 Integrate favorites, confirmed history and local playlists into one Library.
- [ ] T021 Add playlist reorder, import/export and queue-to-playlist.
- [ ] T022 Add recommendations/radio and mood shelves based on actual provider results.
- [ ] T023 Add library filters for songs, artists, albums and playlists.

## Batch 5 — Lyrics and immersive player
- [ ] T024 Integrate lyrics matching, LRC/TXT import, per-track/global offset and karaoke.
- [ ] T025 Integrate fullscreen lyrics and lyric focus modes.
- [ ] T026 Adapt customizable mini-player/lyrics HUD to supported Android/web overlay capabilities.
- [ ] T027 Add legitimate spectrum visualization and ambient visual mode with graceful fallback.

## Batch 6 — Shatsu Looks overhaul
- [ ] T028 Replace generic app styling with Shatsu's obsidian/violet glass design system.
- [ ] T029 Add Cinematic, Normal and Minimal Looks presets.
- [ ] T030 Add theme/font selection and album-art adaptive colors.
- [ ] T031 Add glass/glossy/matte/minimal surface styles and mini-player layouts.
- [ ] T032 Add lyric typography, spacing, highlight, glow and transparency controls.
- [ ] T033 Add profile import/export, reduced motion, performance mode and optional seasonal ambience.

## Batch 7 — Sound Studio and rooms
- [ ] T034 Finish the six-preset Sound Studio and semantic UI cue catalog.
- [ ] T035 Integrate room presence, chat and host queue with YouTube-only track state.
- [ ] T036 Verify per-listener playback failure and timeline synchronization semantics.

## Batch 8 — Consolidated QA
- [ ] T037 Run full source/security/accessibility/performance review.
- [ ] T038 Run npm run check and npm test on final integrated source.
- [ ] T039 Produce one consolidated Android debug build only after all feature batches.
- [ ] T040 Execute desktop, Android, background/lock-screen, media notification and two-listener QA.
- [ ] T041 Record exact evidence and update PROJECT_STATE.md.
- [ ] T042 Ask before merge, deploy, production config or release.
