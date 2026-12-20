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
| Asset format | RIFF/WAVE PCM, mono, 16-bit, 22.05 kHz. | Short cues avoid lossy codecs and use a broadly supported Web Audio decode path. |
| Asset budgets | 128 KiB maximum and 500 ms maximum per cue. | Bounds transfer and decoded-buffer cost; a 500 ms raw PCM cue is about 22.05 KiB before its WAV header. |
| Recorded cue pitch | Use AudioBufferSourceNode playbackRate; speed and duration change with pitch. | This is native Web Audio behavior and avoids promising pitch-preserving time stretch. |
| Manual QA timing | Defer browser/Android manual testing until the planned feature batch is integrated. | Avoid repeated test cycles; maintain the existing consolidated-build workflow. |

No open product question blocks implementation planning. Android WebView compatibility still requires runtime verification; the format choice is not a substitute for device QA.
