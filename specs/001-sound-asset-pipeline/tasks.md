# Tasks: Sound Studio Asset Pipeline

**Status:** Ready for implementation after artifact review.

## 1. Catalog and manifest
- [ ] T001 Define a source-neutral descriptor for every existing cue while preserving stable IDs/categories.
- [ ] T002 Add an asset manifest schema with provenance, license, attribution, review status, path, format, size, and duration metadata.
- [ ] T003 Add a manifest loader/validator that rejects duplicate IDs, unknown cue IDs, unsafe paths, remote URLs, and incomplete approval metadata.
- [ ] T004 Keep the initial shipped manifest empty or synthesis-only until original/verified assets are ready.

## 2. Playback service
- [ ] T005 Refactor source resolution behind the existing cue playback entry point without changing event callers.
- [ ] T006 Add local asset playback with master/category/per-event volume handling.
- [ ] T007 Define and test pitch behavior for file-backed cues; do not expose unsupported behavior as if it worked.
- [ ] T008 Add deterministic synth fallback for missing, unsupported, or rejected asset playback.
- [ ] T009 Extend bounded voice tracking and teardown to file-backed media elements.

## 3. Automated verification
- [ ] T010 Add tests for valid/invalid manifests, traversal and remote path rejection, provenance requirements, and catalog consistency.
- [ ] T011 Add tests for source selection and fallback behavior.
- [ ] T012 Add cleanup and concurrency regression coverage where the runtime abstraction permits.
- [ ] T013 Run `npm run check` and `npm test`; fix failures before requesting runtime QA.

## 4. Review and convergence
- [ ] T014 Review provider boundary, settings compatibility, accessibility, privacy, performance, licensing, and browser lifecycle.
- [ ] T015 Update `docs/SOUND_STUDIO.md` and `PROJECT_STATE.md` with actual behavior and evidence.
- [ ] T016 Run Spec Kit convergence and resolve every remaining acceptance gap.
- [ ] T017 Prepare one consolidated test build only after all planned features are integrated and static/automated verification passes.

## Dependencies

- T001–T004 precede T005–T009.
- T010–T012 follow the relevant implementation tasks.
- T013–T016 follow implementation.
- T017 is gated by all prior tasks and the user's existing consolidated-QA workflow.
