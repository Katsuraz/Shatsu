# R3 — Music Together Reliability Tasks

## Audit and design
- [x] T001 Audit RoomStore lifecycle, session credentials, SSE and presence behavior.
- [x] T002 Define reconnect states, error classes and restart-loss boundaries.
- [x] T003 Define security, retry and provider-playback guardrails.

## Implementation
- [x] T004 Add status-aware API errors and a serialized room recovery controller.
- [x] T005 Reconcile authenticated resume snapshots, server clock and SSE after reconnect.
- [x] T006 Prevent stale recovery responses and duplicate timers after leave/rejoin.
- [x] T007 Coordinate heartbeat failures and visible connection state.
- [x] T008 Add recovery, authorization and host/guest regression tests.
- [x] T009 Review provider player reconciliation after recovery.

## Verification
- [x] T010 Run consolidated syntax checks and Node test suite (Shatsu CI run 50681220979 passed for the retry implementation; run 50681226138 passed for the following state documentation commit).
- [ ] T011 Complete desktop and Android WebView offline/restart smoke tests.
- [x] T012 Record exact CI evidence in PROJECT_STATE.md; desktop/Android runtime evidence remains deferred to R6.
