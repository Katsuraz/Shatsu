# R4 — Intelligent Karaoke and Audio Studio Tasks

## Product and platform audit
- [x] T001 Review lyrics source candidates and document current display, caching, attribution and commercial-use terms.
- [x] T002 Inventory target browser/WebView audio import, Web Audio and export codec capabilities.
- [x] T003 Define local audio file size, duration, channel and decoded-memory limits for low-memory devices.
- [x] T004 Finalize Karaoke and Audio Studio acceptance criteria after the source/platform review.

## Karaoke core
- [x] T005 Implement safe LRC and plain-text parsing with size and timestamp validation.
- [x] T006 Implement stable provider-ID matching, fallback title/artist matching and confidence labels.
- [x] T007 Implement active-line mapping from authoritative room timeline, seek, pause, resume and manual offset.
- [x] T008 Add lyrics adapter contract, attribution metadata and no-source/unavailable states.
- [x] T009 Add parser, matcher and timeline unit tests.

## Karaoke experience
- [x] T010 Add responsive Karaoke panel, full-screen mode and compact mode.
- [x] T011 Add typography, theme, auto-scroll, reduced-motion and accessibility controls.
- [x] T012 Integrate Karaoke with room snapshots without changing provider playback or sharing local display settings.
- [ ] T013 Add malformed/imported lyrics and reconnect regression coverage.

## Audio Studio core
- [x] T014 Add local-file validation and explicit object URL/audio graph lifecycle management.
- [x] T015 Implement isolated local-file Web Audio graph with gain, 3-band EQ, compressor and limiter.
- [x] T016 Add bounded/versioned local preset settings and effect bypass/reorder model.
- [x] T017 Add original/processed A-B comparison.
- [x] T018 Add export capability detection and truthful output-format reporting.
- [x] T019 Add settings, parameter bounds, validation and lifecycle tests.

## Audio Studio experience
- [x] T020 Add local import, preview, effect chain, preset and export UI.
- [x] T021 Add low-memory, unsupported-codec and unsupported-platform fallback states.
- [ ] T022 Verify provider players are never connected to Audio Studio and no file/lyrics data is sent to room APIs.

## Verification
- [ ] T023 Complete source, privacy, security and accessibility review.
- [ ] T024 Run consolidated syntax checks and automated tests.
- [ ] T025 Record exact CI evidence and defer desktop/Android runtime checks to R6 consolidated QA.
