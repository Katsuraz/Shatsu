# R0–R6 App-Wide Roadmap Tasks

## R0 — Repository audit
- [x] T001 Inventory frontend, backend, provider modules, Android companion, tests and CI.
- [x] T002 Record existing rooms, queue, playback, discovery, personal library and local recent activity.
- [x] T003 Identify missing Audio Studio and Intelligent Karaoke feature surfaces in the current source inventory.
- [x] T004 Identify volatile room storage, local-only library, and non-authoritative recent-track history limitations.
- [x] T005 Fix unauthenticated room SSE snapshot access and update browser/test callers.
- [ ] T006 Run `npm run check` and `npm test` on the exact current branch head; record CI evidence.
- [ ] T007 Complete browser, Android and two-listener runtime audit.

## R1 — App shell and navigation
- [ ] T008 Define navigation information architecture and user journeys.
- [ ] T009 Map existing screens, DOM ownership and deep-link behavior.
- [ ] T010 Specify responsive shell, route state, Android back behavior and accessibility.
- [ ] T011 Implement shared shell only after R1 spec and architecture review.

## R2 — Personal library and Music Timeline
- [ ] T012 Define canonical cross-provider track identity.
- [ ] T013 Define confirmed playback event semantics separately from selected/queued tracks.
- [ ] T014 Decide local/cloud persistence, privacy, retention, deletion, export and merge behavior.
- [ ] T015 Specify and implement the approved library/timeline model.

## R3 — Music Together
- [ ] T016 Specify persistence, multi-instance coordination, room expiry and host transfer.
- [ ] T017 Specify reconnect, moderation, abuse controls and rate limits.
- [ ] T018 Validate authenticated SSE/session lifecycle and host-authoritative sync under two-listener testing.

## R4 — Audio Studio and Intelligent Karaoke
- [ ] T019 Specify Audio Studio workflow and provider/platform capability matrix.
- [ ] T020 Specify lawful lyrics sources, attribution, timing and fallback behavior.
- [ ] T021 Implement only after the feature specs and rights/capability review are accepted.

## R5/R6 — Convergence
- [ ] T022 Complete app-wide accessibility, privacy/security and provider-policy review.
- [ ] T023 Complete desktop, Android and multi-listener runtime QA.
- [ ] T024 Produce one consolidated test build after all approved feature workstreams are integrated.
