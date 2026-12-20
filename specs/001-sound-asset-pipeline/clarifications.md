# Clarifications

This file records decisions resolved from existing repository constraints and the current product brief. No new product behavior is assumed.

| Topic | Resolution | Reason |
|---|---|---|
| Provider audio boundary | Out of scope; provider-owned playback remains untouched. | Existing product constitution and app architecture. |
| Default cue source | Keep synthesized cues as the baseline and fallback. | Avoids introducing unverified or missing assets. |
| Remote/user-provided paths | Not allowed. Only allowlisted local app assets may be resolved. | Prevents arbitrary network/file loading and keeps the feature offline-capable. |
| Asset provenance | Require creator/source, license or written permission, attribution, and explicit review status. | Redistribution must be verifiable before bundling. |
| User settings | Preserve current settings schema and cue IDs. | Asset choice is an implementation detail, not a new listener preference. |
| Sound synchronization | Remains local to each listener. | UI cues are not room media. |
| Manual QA timing | Defer browser/Android manual testing until the planned feature batch is integrated. | Avoid repeated test cycles; maintain the existing consolidated-build workflow. |

No open product question blocks planning. Exact byte/duration budgets and format choices are assigned to the technical plan and must be justified against the current app and mobile constraints.
