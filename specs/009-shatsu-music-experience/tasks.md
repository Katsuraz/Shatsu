# Feature 009 — Tasks

## Batch 1 — Product and architecture reset
- [ ] T001 Inventory current user-facing routes and identify which screens are generic infrastructure versus Shatsu music experience.
- [ ] T002 Audit and map all Audius and Spotify code paths for removal from active product UI.
- [ ] T003 Audit YouTube IFrame/WebView/provider architecture and current search limitations.
- [ ] T004 Research official YouTube Data API search capabilities, quota, API key requirements and policy constraints.
- [ ] T005 Inspect Shatsu-Music native search contract and document what can be adapted to Android/WebView.
- [ ] T006 Research Android foreground service, MediaSession, notification and official YouTube Music handoff behavior.
- [ ] T007 Study Auralis's public feature set and inspect available source/documentation for implementation clues; record evidence and unknowns.
- [ ] T008 Record provider/search/background decisions and architecture in research.md.
- [ ] T009 Define app navigation, design tokens, player surfaces and component map from the mod and Auralis reference.

## Batch 2 — YouTube Music search and discovery
- [ ] T010 Remove Audius from search, provider pickers, recommendations and primary playback UI.
- [ ] T011 Remove Spotify from search, provider pickers and primary playback UI.
- [ ] T012 Implement in-app YouTube Music Home/Search with native Shatsu result cards.
- [ ] T013 Add typeahead, mood shortcuts and supported category filters.
- [ ] T014 Implement real track selection, error/empty/loading states and artwork handling.

## Batch 3 — Player, queue and background behavior
- [ ] T015 Integrate full player and persistent mini-player into the primary app shell.
- [ ] T016 Add Play Next, queue editing, shuffle, repeat, autoplay and sleep timer.
- [ ] T017 Add configurable playback shortcuts and robust recovery.
- [ ] T018 Implement supported Android media session and notification controls.
- [ ] T019 Implement official YouTube Music handoff for background playback where supported; never extract or proxy audio.
- [ ] T020 Add explicit background capability state and honest unsupported/Premium messaging.

## Batch 4 — Library and discovery intelligence
- [ ] T021 Integrate favorites, confirmed history and local playlists into one Library.
- [ ] T022 Add playlist reorder, import/export and queue-to-playlist.
- [ ] T023 Add recommendations/radio and mood shelves based on actual provider results.
- [ ] T024 Add library filters for songs, artists, albums and playlists.

## Batch 5 — Lyrics, immersive player and Adventuring Ambient
- [ ] T025 Integrate lyrics matching, LRC/TXT import, per-track/global offset and karaoke.
- [ ] T026 Integrate fullscreen lyrics and lyric focus modes.
- [ ] T027 Adapt customizable mini-player/lyrics HUD to supported Android/web overlay capabilities.
- [ ] T028 Design the Adventuring Ambient audio architecture and licensed sound-asset manifest.
- [ ] T029 Build themed soundscape presets and independently adjustable ambience layers.
- [ ] T030 Implement randomized event scheduler with weighted pools, variation, cooldowns, anti-repeat memory and quiet gaps.
- [ ] T031 Implement spatial/acoustic scene treatment with distance, directional placement, environment filtering/occlusion, reverb and stereo fallback.
- [ ] T032 Implement adaptive music/ambience balance, vocal-safe ducking, intensity controls, fades and quick stop.
- [ ] T033 Add custom soundscape mixes, favorites, persistence, reduced-distraction and low-power modes.
- [ ] T034 Define and verify foreground/background lifecycle, audio focus, interruption and stop behavior without provider-audio extraction.
- [ ] T035 Add legitimate spectrum visualization and ambient visual mode with graceful fallback.

## Batch 6 — Shatsu Looks overhaul
- [ ] T036 Replace generic app styling with Shatsu's obsidian/violet glass design system.
- [ ] T037 Add Cinematic, Normal and Minimal Looks presets.
- [ ] T038 Add theme/font selection and album-art adaptive colors.
- [ ] T039 Add glass/glossy/matte/minimal surface styles and mini-player layouts.
- [ ] T040 Add lyric typography, spacing, highlight, glow and transparency controls.
- [ ] T041 Add profile import/export, reduced motion, performance mode and optional seasonal ambience.
- [ ] T042 Design cohesive per-world visual treatments for Adventuring Ambient.

## Batch 7 — Sound Studio and rooms
- [ ] T043 Finish the six-preset Sound Studio and semantic UI cue catalog.
- [ ] T044 Keep Sound Studio controls separate from Adventuring Ambient controls while sharing safe audio/asset infrastructure where appropriate.
- [ ] T045 Integrate room presence, chat and host queue with YouTube-only track state.
- [ ] T046 Keep ambient worlds listener-local by default and make host world suggestions optional.
- [ ] T047 Verify per-listener playback failure and timeline synchronization semantics.

## Batch 8 — Consolidated QA
- [ ] T048 Run full source/security/accessibility/performance review.
- [ ] T049 Run npm run check and npm test on final integrated source.
- [ ] T050 Produce one consolidated Android debug build only after all feature batches.
- [ ] T051 Execute desktop, Android, background/lock-screen, media notification, soundscape, audio-focus/interruption, battery/performance and two-listener QA.
- [ ] T052 Record exact evidence and update PROJECT_STATE.md.
- [ ] T053 Ask before merge, deploy, production config or release.
