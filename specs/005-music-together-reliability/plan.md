# R3 — Music Together Reliability Plan

## Architecture
- Keep `RoomStore` as the authoritative in-memory store for this phase.
- Add a small browser-side room connection/recovery controller around the existing session credentials, EventSource and heartbeat.
- Use authenticated `POST /resume` to obtain a fresh snapshot after a recoverable disconnect or SSE terminal failure.
- Classify API errors by HTTP status without exposing tokens.
- Keep recovery generation/cancellation state so a response arriving after leave or a newer recovery cannot mutate the active room.
- Keep actions non-retriable by default. Resume and state reads are safe to repeat; room mutations are not.
- Preserve EventSource token query authentication and document HTTPS / query-log precautions.

## Work sequence

### R3-A — Reliability audit
- Confirm current room/session lifecycle, heartbeat and SSE behavior.
- Define connection states and error classification.
- Record restart-loss and deployment constraints.

### R3-B — Recovery controller
- Add status-aware API errors.
- Add bounded, serialized authenticated resume after transport failure.
- Reconcile snapshot, clock offset and SSE connection after recovery.
- Guard leave/rejoin races and prevent duplicate timers.

### R3-C — Presence and player reconciliation
- Coordinate heartbeat with recovery state.
- Keep local connection status separate from remote participant presence.
- Reconcile provider player from recovered room state without changing room authority.

### R3-D — Security and regression coverage
- Preserve authenticated SSE and host/guest permissions.
- Test recovery outcomes, retry bounds, stale responses and timer cleanup.
- Review action idempotency and avoid blind retries.

### R3-E — Consolidated verification
- Run `npm run check` and `npm test` once the implementation batch is integrated.
- Defer browser/Android offline and restart scenarios to consolidated runtime QA.

## Guardrails
- No database, account provider, analytics, paid service or new dependency without explicit approval.
- No claim of durable room state or multi-instance support.
- Do not trust forwarded client IP headers without an explicit proxy trust configuration.
- No audio capture, extraction, proxying or re-streaming.
- Do not create a user-facing app build during this integration phase.
