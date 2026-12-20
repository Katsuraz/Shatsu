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
- [ ] T010 Run consolidated syntax checks and Node test suite.
- [ ] T011 Complete desktop and Android WebView offline/restart smoke tests.
- [ ] T012 Update PROJECT_STATE.md with exact CI and runtime evidence.
