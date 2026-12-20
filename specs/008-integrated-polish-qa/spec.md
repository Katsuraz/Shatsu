# R6 — Integrated Polish and Consolidated QA

**Status:** Final integration and verification gate.  
**Scope:** Web app, Android WebView companion, room lifecycle, provider playback, personal library, Karaoke, Audio Studio, Music Timeline, security, accessibility and performance.

## Goal

Bring the completed R1–R5 feature streams together and verify one coherent Shatsu experience. R6 is not permission to publish or deploy. It defines one consolidated test cycle after source integration is complete.

## Product and release constraints

- Preserve YouTube, Audius and Spotify official player boundaries. Never capture, proxy, extract or re-stream provider audio.
- Keep Library, Karaoke display settings, Audio Studio files/settings and Music Timeline local to the device unless a separately approved design changes this.
- Keep server rooms host-authoritative. Do not silently add a database, account system, analytics, telemetry, paid API or runtime dependency.
- Existing in-memory room state is volatile: server restart loses active rooms. This remains a documented limitation unless a separately approved persistence project is started.
- Remote lyric fetching remains disabled pending a lawful source and rights review.
- Audio Studio remains local-file only; import is capped at 20 MiB/120 seconds, with WAV export capped at 30 seconds.
- Music Timeline uses confirmed local player observations, 90-day retention, and bounded local storage.
- No merge, deployment, release, public APK publication or production configuration change without explicit user approval.

## Android WebView requirements

- Local LRC/TXT and audio file inputs must invoke the Android system document picker through WebChromeClient.onShowFileChooser.
- Keep WebView JavaScript enabled only for the Shatsu app, DOM storage enabled, media playback gesture-gated, mixed content blocked, and direct file/content access disabled.
- Keep external provider sign-in/navigation in the external browser as currently designed.
- Verify fullscreen handling, Android Back behavior, file picker cancellation, multiple selection behavior and activity destruction while a picker is open.
- Audit JavaScript bridge exposure to cross-origin frames. The current addJavascriptInterface bridge is exposed to frames; document the residual risk and keep bridge methods narrow and argument-validated.
- Review cleartext traffic policy. The current HTTP exception is intended only for private/local custom server addresses; public server configuration must remain HTTPS.

## Security and privacy review

- Verify authenticated room actions and SSE, session lifecycle, request size limits, room cleanup and server response headers.
- Review room invite identifiers versus session tokens, including token query-string exposure in SSE URLs and logging.
- Review abuse/rate-limit exposure without trusting spoofable forwarded-IP headers or blocking legitimate listeners behind shared NAT.
- Verify imported files, lyrics, filenames, artwork URLs and provider metadata are bounded and rendered safely.
- Verify local exports contain only user-facing local records and no room tokens, participant IDs, OAuth tokens or private server state.
- Verify Music Timeline never sends history to room actions, SSE or Shatsu API routes.
- Review CSP, external navigation, JavaScript bridge and Android manifest permissions.

## Accessibility and responsive acceptance

- All routes and controls are keyboard reachable with visible focus.
- Dialogs, menus, route changes and file pickers have predictable focus and cancellation behavior.
- Form fields and range controls have labels and readable values.
- Contrast, reduced-motion, fullscreen, mobile touch targets and narrow viewport layouts are checked.
- Screen-reader announcements are concise and do not announce every playback tick.
- Empty, loading, offline, unavailable-provider and storage-failure states remain understandable.

## Consolidated test matrix

1. Fresh browser session: create room, join a second listener, invite/copy, leave and rejoin.
2. Room reliability: host controls, guest restrictions, queue/chat, SSE reconnect, expired session, server restart and room expiry.
3. Provider playback: YouTube, Audius and eligible Spotify behavior; blocked/autoplay-denied states; provider switching.
4. Personal Library: likes, playlists, import/export, migration, ordering and cross-tab refresh.
5. Karaoke: local LRC/TXT import, malformed/oversized rejection, seek/pause/resume/reconnect, offset, compact/fullscreen, reduced motion.
6. Audio Studio: local import, limits, preview, effects, bypass/A-B, reorder, WAV export and unsupported-platform behavior.
7. Music Timeline: confirm selection/queue alone is not recorded; actual local playback qualifies; pause/seek/track switch/replay; provider/date filters; removal/export/clear; storage failure.
8. Android: install/launch, automatic server connection, system file picker, local audio preview/export, fullscreen, Back, external Spotify sign-in, Audius background notification, stop/leave and process recreation.
9. Two physical listeners: shared room state, local playback confirmation/history isolation, reconnect and host transitions.
10. Accessibility, low-memory and narrow-screen checks.

## Release gate

- Exact branch head passes npm run check and npm test.
- Android debug APK compiles successfully in CI.
- Desktop and Android manual matrix is recorded with device/browser versions and observed failures.
- All critical/high findings are fixed or explicitly accepted by the user.
- One consolidated test build may be produced only after feature integration and explicit user approval.
- Build artifact remains a test artifact. Do not publish, deploy, merge or create a release without separate explicit authorization.
