# R5 — Music Timeline Tasks

## Confirmed playback model
- [x] T001 Define provider-neutral track identity and bounded history record schema.
- [x] T002 Implement observed playback session qualification and listened-time accounting.
- [x] T003 Implement versioned local storage, 90-day retention, 500-track cap and export.
- [x] T004 Add deterministic core and storage tests.

## Provider observation integration
- [x] T005 Observe actual local YouTube player state and advancing position.
- [x] T006 Observe actual local Audius audio-element state and advancing position.
- [x] T007 Reuse existing Spotify playback response without adding polling.
- [x] T008 Finalize sessions on track/provider changes and room exit; never record selection/queue alone.
- [ ] T009 Add provider observer tests and verify no history is sent to the server.

## Timeline and insights experience
- [x] T010 Add Music Timeline navigation destination and responsive screen.
- [x] T011 Add chronological history list, provider filter and 7/30/90-day ranges.
- [x] T012 Add play count, observed listening time and lightweight insights.
- [x] T013 Add per-track removal, local JSON export and clear-all confirmation.
- [x] T014 Rename existing Discover recent list to Recent selections.

## Verification
- [ ] T015 Complete privacy, storage, accessibility and provider-policy review.
- [ ] T016 Run consolidated syntax checks and automated tests.
- [ ] T017 Record exact CI evidence; defer browser/Android/two-listener QA to R6.
