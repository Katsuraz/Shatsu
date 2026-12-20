# R6 — Consolidated Runtime QA Matrix

This checklist is for the single consolidated verification pass after source integration is complete. Run it against one exact branch commit and record device/browser versions, results, and reproducible failures. Do not create repeated APKs for individual feature checks.

## Test setup

- [ ] Record branch name and exact commit SHA.
- [ ] Record desktop OS, browser and version.
- [ ] Record Android device, Android version and installed WebView version.
- [ ] Use two independent listener sessions for room synchronization checks.
- [ ] Start with clean test accounts/storage where practical; separately verify migration with existing local data.
- [ ] Confirm the test server URL/origin and whether it uses HTTPS or an approved private/local HTTP address.

## A. Navigation and app shell

- [ ] Open every destination: Listen, Discover, Library, Room, Settings and Timeline.
- [ ] Confirm the persistent player remains usable while changing destinations.
- [ ] Use browser Back/Forward and verify route restoration without duplicate history entries.
- [ ] On Android, verify system Back closes an open dialog/panel before leaving the current destination.
- [ ] Verify direct reload and restored room/session behavior.
- [ ] Check narrow portrait, narrow landscape and desktop widths for clipped controls or horizontal page overflow.

## B. Room and two-listener synchronization

- [ ] Create a room in listener A and join from listener B.
- [ ] Verify host/guest permissions and participant presence.
- [ ] Change track, play, pause and seek from the authorized controller; verify the other listener receives the authoritative room timeline.
- [ ] Send chat and verify exactly one incoming chat cue on the other listener.
- [ ] Join/leave and go online/offline; verify participant cues fire once and do not infer identity from count alone.
- [ ] Disconnect one listener temporarily, restore connectivity and verify it applies a fresh authoritative snapshot.
- [ ] Restart the server during a test room and verify the UI distinguishes a missing room from a temporary network interruption.
- [ ] Verify invalid/expired session tokens do not open the SSE stream or mutate room state.
- [ ] Verify rate-limited actions show a recoverable message and respect Retry-After.

## C. Provider playback

- [ ] Verify YouTube playback, pause, seek and track changes.
- [ ] Verify Audius playback, pause, seek and track changes.
- [ ] Verify Spotify handoff/return and existing playback observation where a valid Spotify session is available.
- [ ] Confirm provider music audio is never routed through Sound Studio or Audio Studio.
- [ ] Confirm unsupported/unavailable provider states are explained without claiming playback is active.

## D. Library and migration

- [ ] Create, rename, reorder and delete a playlist.
- [ ] Add/remove tracks and verify filters/search.
- [ ] Import a valid backup in Merge mode and verify collision handling.
- [ ] Import a valid backup in Replace mode and verify preview/confirmation.
- [ ] Reject malformed, oversized or unsafe artwork/backup data without corrupting existing library data.
- [ ] Verify legacy v1 data migrates and the backup/recovery path remains available.
- [ ] Open the app in a second tab and verify library changes refresh without duplicate writes.

## E. Karaoke

- [ ] Import a valid synced LRC file and verify active-line changes during play, pause and seek.
- [ ] Import plain TXT and verify it is displayed as untimed lyrics.
- [ ] Reject malformed/oversized files with a clear message.
- [ ] Adjust offset, text size, spacing, emphasis and contrast; verify settings remain local.
- [ ] Verify auto-scroll, reduced-motion behavior, compact/fullscreen layout and exit behavior.
- [ ] Recover a room after interruption and verify the active lyric follows the refreshed authoritative timeline.
- [ ] Verify lyrics are not sent to the room server or other participants.

## F. Audio Studio

- [ ] Import a supported local audio file within size/duration/channel limits.
- [ ] Reject unsupported, oversized, too-long and over-budget files with clear feedback.
- [ ] Verify preview, gain, EQ, compressor, limiter, effect bypass and effect ordering.
- [ ] Verify A/B comparison returns to the correct processed/original signal without silently changing saved settings.
- [ ] Export a short WAV and verify it plays and has the expected duration.
- [ ] Verify export is disabled when OfflineAudioContext is unavailable.
- [ ] Load a second file and verify the previous object URL, nodes and buffers are released.
- [ ] Leave the page and verify audio processing stops and the AudioContext is closed.
- [ ] Confirm no source audio bytes are persisted or uploaded.

## G. Sound Studio

- [ ] Verify all catalog cues can be previewed and all six presets apply the documented values.
- [ ] Change master/category/per-event settings, reload and verify local persistence.
- [ ] Verify malformed stored settings recover to safe defaults.
- [ ] Verify disabled/muted categories remain silent.
- [ ] Trigger track, playback, participant, chat and notification events; confirm correct cue and no duplicate/overlapping burst.
- [ ] Verify preview and active voices stop on close/page exit.
- [ ] Confirm settings are device-local and do not affect provider music volume.

## H. Music Timeline

- [ ] Verify a track is recorded only after the qualification threshold of actual local playback.
- [ ] Verify queue selection, track selection without playback, pause time and seek jumps do not inflate listening time.
- [ ] Verify pause/resume, track end and replay create the expected sessions.
- [ ] Verify provider identity and track metadata are correct for YouTube, Audius and Spotify when available.
- [ ] Verify date/provider filters, 7/30/90-day insights and Load older plays.
- [ ] Remove a track and clear history; confirm an active session does not immediately repopulate deleted history.
- [ ] Export JSON and verify it contains only local listening-history fields, with no room codes or participant identities.
- [ ] Verify retention and maximum-session bounds with seeded test data.

## I. Android-specific integration

- [ ] Open the file picker for LRC, TXT and supported audio files; verify expected MIME filters.
- [ ] Cancel the picker, reopen it and select a file; verify callback behavior and no stale chooser.
- [ ] Verify selected content URIs are readable and invalid/non-content URIs are rejected.
- [ ] Background/foreground the app during and after file selection; verify lifecycle cleanup.
- [ ] Verify Web Audio preview and WAV export in the installed WebView.
- [ ] Verify fullscreen entry/exit, Android Back, external Spotify handoff and Audius foreground playback service.
- [ ] Confirm external navigation cannot replace the app's trusted main-frame origin.
- [ ] Confirm private/local HTTP support works only under the documented origin rules and mixed content remains blocked.

## J. Accessibility and final regression

- [ ] Complete keyboard-only navigation across all destinations and dialogs.
- [ ] Verify visible focus, logical focus restoration and no keyboard traps.
- [ ] Verify screen-reader names, roles, selected states and concise status announcements.
- [ ] Verify contrast and reduced-motion preferences.
- [ ] Check touch target sizing and text scaling on Android.
- [ ] Check console/logcat for uncaught exceptions, unhandled promise rejections and WebView/Java bridge errors.
- [ ] Run `npm run check` and `npm test` on the exact tested commit.
- [ ] Run the authorized Android Gradle debug build and retain the artifact/run link.
- [ ] Record pass/fail/not-run for every item, attach relevant logs, and list all remaining risks.

## Result recording

For each section, record:

- **Status:** Pass / Fail / Not run
- **Environment:** browser/device/WebView/server versions
- **Evidence:** concise observation, screenshot or relevant log excerpt
- **Issue:** reproduction steps and severity, if failed

A successful Node test suite or Android compilation is not a substitute for the browser, device and two-listener runtime checks above.
