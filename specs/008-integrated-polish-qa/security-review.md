# R6 — Source Security and Privacy Review

**Review type:** Repository source review only. No penetration test or device runtime validation has been performed.

## Existing protections verified

- Room actions and SSE require a participant session token; SSE authorization occurs before streaming headers are sent.
- Host-only playback mutations are enforced in RoomStore, while guests may queue and chat.
- Room size is capped at 16 participants, queue at 60 entries, chat history at 80 messages, and each request JSON body at 16 KiB. Authenticated participants are limited to 120 room actions per 10 seconds and 6 chat messages per 10 seconds; HTTP 429 responses include Retry-After.
- Room records expire after 12 hours of inactivity. The store is in process memory and is lost on server restart.
- Static file resolution checks the resolved path remains inside the public directory.
- Responses set nosniff, Referrer-Policy and X-Frame-Options headers; the server sets a restrictive CSP for scripts, frames, media, connections and forms.
- Track parsing, text bounds and provider IDs are validated by the server.
- The Android foreground playback service accepts HTTPS server URLs and only Audius track IDs; it does not use YouTube or Spotify media URLs.
- Android WebView disables file-system access, content-provider URL access and mixed content. External main-frame navigation is handed to the system browser.
- The Android file chooser now checks the current main-frame origin against the configured Shatsu origin, requests only content:// URIs from the system picker, verifies each URI can be opened through ContentResolver before passing it to WebView, and cancels pending callbacks on activity destruction.
- Music Timeline, Karaoke and Audio Studio source modules contain no network transport. Timeline export contains only documented local playback records.

## Residual risks and limitations

### R6-RISK-01 — No trusted client-IP rate limiting

Room creation, joining and catalog search do not have a reliable per-client network rate limiter. Authenticated room actions are separately capped at 120 per 10 seconds per participant, with chat capped at 6 messages per 10 seconds. These participant limits do not prevent unauthenticated room-creation or catalog-search floods. The app is deployed behind a reverse proxy, and blindly trusting X-Forwarded-For can be spoofed or misconfigured. Room/action bounds exist, but they do not stop high-volume unauthenticated room creation or search. Do not add an IP limiter until the hosting proxy's trusted client-IP behavior is verified.

### R6-RISK-02 — SSE session token in query string

Native EventSource cannot set an Authorization header, so the current SSE URL carries the participant token as a query parameter. HTTPS is required in production and access logs must redact the token query parameter. A future short-lived SSE ticket or fetch-stream transport would reduce URL exposure but requires a separate protocol design.

### R6-RISK-03 — Android JavaScript interface is visible to frames

Android addJavascriptInterface exposes the bridge to frames, not only the top-level document. The current CSP limits frames to YouTube, and bridge methods validate sensitive arguments; however, stopBackground and confirmLeaveRoom can still be invoked by a frame. A proper origin-aware WebMessageListener or narrower bridge redesign may require an additional AndroidX WebKit dependency and must be evaluated before adding dependencies.

### R6-RISK-04 — Cleartext traffic is enabled for private custom servers

The manifest currently enables cleartext traffic because the advanced server override permits HTTP only for localhost/private-network addresses. Public server configuration and the default server use HTTPS, and mixed content is blocked in WebView. A future Network Security Config could narrow this further, but dynamic private IP ranges make a static domain allowlist unsuitable.

### R6-RISK-05 — Volatile room storage

Room state is held in a process-local Map. Server restarts and process replacement end active rooms. This is a known product limitation, not a data-loss bug in the local Library or Timeline. Persistent rooms require a separately approved storage and deployment design.

### R6-RISK-06 — Provider and device-dependent playback

YouTube embeds, Spotify account/device eligibility, Android WebView file picker behavior and Audius foreground/background playback vary by provider, account and OS. Automated source tests cannot prove real-device behavior.

## Required follow-up

- Run the desktop, Android and two-listener R6 matrix.
- Confirm selected content URIs can be consumed by WebView while file and content URL access remain disabled.
- Confirm bridge behavior with the YouTube iframe loaded.
- Confirm production proxy logs redact SSE token query parameters.
- Decide whether residual risks R6-RISK-01 through R6-RISK-04 are acceptable before release.
