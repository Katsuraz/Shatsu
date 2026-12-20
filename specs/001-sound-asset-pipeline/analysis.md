# Spec Kit Analysis: Sound Studio Asset Pipeline

**Feature:** `001-sound-asset-pipeline`  
**Review type:** Cross-artifact consistency review  
**Result:** Ready for implementation. The format and initial budgets have now been resolved; Android WebView runtime validation remains a release gate.

## Traceability

| Requirement group | Plan coverage | Task coverage | Test/verification |
|---|---|---|---|
| Stable catalog and source abstraction (FR-001/002) | Catalog and manifest; playback service | T001, T005 | Catalog/source-selection tests T010–T011 |
| Safe local-only source resolution (FR-003) | Manifest allowlist and path policy | T003, T010 | Reject remote/absolute/traversal paths |
| Settings compatibility (FR-004) | Compatibility section | T001, T005–T007 | Existing settings regression suite plus source tests |
| Cue throttling and bounded voices (FR-005/006) | Playback service lifecycle | T008–T009, T012 | Cleanup/concurrency tests |
| Fallback and browser failures (FR-007) | Playback service | T008–T009, T011–T012 | Fallback tests; runtime autoplay remains manual QA |
| Provenance and manifest validation (FR-008) | Asset policy | T002–T004, T010 | Manifest integrity and approval metadata tests |
| Automated verification (FR-009) | Verification strategy | T010–T013 | npm scripts and exact-head CI |
| Provider boundary and privacy (FR-010/011) | Compatibility, risks, rollout | T014 | Code review; static scan for remote audio and provider-player changes |

## Findings

1. **No scope conflict found.** Specification, plan, and constitution all keep provider music outside the feature.
2. **Settings migration is not required.** Asset selection remains internal; current settings version, IDs, categories, and presets remain stable.
3. **Synthesis fallback is explicit.** An empty manifest is valid and preserves current behavior while assets are reviewed.
4. **License gate is explicit.** Unknown or incompatible asset provenance blocks bundling.
5. **Resource cleanup is represented.** Plan and tasks include media-element lifecycle and bounded voice tracking in addition to the existing oscillator cleanup.
6. **Runtime evidence is not overstated.** Browser and Android testing is deferred to the consolidated QA phase.

## Resolved technical selections

- **Encoding/format:** RIFF/WAVE, uncompressed PCM, mono, 16-bit, 22.05 kHz.
- **Budgets:** maximum 128 KiB and 500 ms per cue.
- **Playback:** decode complete allowlisted same-origin files with `decodeAudioData()`, cache `AudioBuffer` objects, and create a fresh `AudioBufferSourceNode` for each play.
- **Pitch:** use `playbackRate`; this changes duration/speed as well as pitch.
- **Evidence:** MDN documents `decodeAudioData()` and `AudioBufferSourceNode` as widely available Web Audio APIs, and documents `playbackRate` behavior. Android WebView runtime support still needs direct validation.

## Implementation guardrails

- Do not add a remote fetch path, sound-pack download feature, user-uploaded file path, or third-party asset without a new reviewed specification.
- Do not remove the synthesized definition for any existing cue.
- Do not change the settings schema merely to store an asset path.
- Do not mark an asset approved unless the provenance evidence is present.
- Run automated checks after implementation and converge until every functional requirement has a task and evidence.

## Gate decision

**Proceed to implementation:** yes. This analysis validates artifact consistency and selected design only; it does not mean the feature is implemented or tested.
