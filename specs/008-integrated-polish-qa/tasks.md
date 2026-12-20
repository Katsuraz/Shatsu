# R6 — Integrated Polish and Consolidated QA Tasks

## Source and security audit
- [x] T001 Review route ownership and R1–R5 integration for duplicate/hidden controls and state leaks.
- [x] T002 Review server room authorization, SSE, request limits, abuse controls and volatile room lifecycle.
- [x] T003 Review Android JavaScript bridge exposure, external navigation and cleartext policy.
- [x] T004 Review local file/lyrics/audio/history data boundaries and export contents.

## Android integration
- [x] T005 Add Android WebView system file picker support for local LRC/TXT and audio imports.
- [ ] T006 Verify picker MIME filters, cancel/reselect, content URI access and activity lifecycle.
- [ ] T007 Verify Android fullscreen, Back navigation, external Spotify handoff and Audius background service.

## Accessibility and performance
- [x] T008 Complete source-level keyboard, focus, screen-reader, contrast and reduced-motion review across all routes (real assistive-technology checks remain in T013).
- [x] T009 Review responsive layouts, max-sized Timeline history, Audio Studio memory and cleanup (source-level review; runtime profiling remains in T013).
- [ ] T010 Fix all critical/high source findings and document accepted residual risks.

## Consolidated verification
- [x] T011 Run npm run check and npm test on the integrated source head; rerun after any further source changes.
- [ ] T012 Run Android Gradle debug build in CI after explicit user authorization.
- [ ] T013 Complete desktop browser, Android WebView and two-listener QA in one consolidated pass.
- [ ] T014 Record exact CI/build/runtime evidence in PROJECT_STATE.md.
- [ ] T015 Ask before any merge, deploy, public release or production configuration change.

## QA preparation
- [x] T016 Prepare one consolidated desktop, Android WebView and two-listener runtime QA matrix; execute it only after the authorized consolidated build is available.
