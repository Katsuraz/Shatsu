# Shatsu — Project State

**Project:** Shatsu listen-together app  
**Repository:** `Katsuraz/Shatsu`  
**Current work branch:** `feature/spec-kit-adoption`  
**Related reference project:** `Katsuraz/ShatsuSounds-Fabric`  
**Status:** App-wide planning and integration branch. Sound Studio is one feature stream only; no app-wide release build or merge is approved.

## 1. Goal

Adapt the useful Sound Studio capabilities from ShatsuSounds-Fabric into the Shatsu listen-together app. The goal is to make Shatsu's own interface and room feedback configurable, discoverable and polished, while preserving the existing provider playback model and room synchronization.

This is a feature adaptation, not a direct port of Minecraft code.

## 2. Reference mod study

The Fabric mod's Cozy Sound Studio provides these reusable product ideas:

- **Home dashboard:** shortcuts to the sound library, active preset, mixer and diagnostics.
- **Searchable sound library:** catalog entries, category filtering, preview playback, per-event enable/disable, volume and pitch controls, and reset.
- **Mixer:** master volume plus category-level volume controls.
- **Presets:** Balanced, Soft ASMR, Crisp & Tactile, Immersive, Combat Focus and Minimal.
- **Tools / diagnostics:** catalog status, test playback and optional integration/dependency status.
- **Persistent settings:** a profile saved locally and restored on startup.
- **Scoped sound handling:** the mod limits its gain changes to events in its own catalog rather than changing arbitrary vanilla or other-mod sounds.

The mod also has a curated recorded-audio pipeline (README describes 166 CC0-derived mono OGG recordings), sound-event mappings and tests for the packaged assets. These are separate from the UI concepts and require a per-asset licensing/provenance review before any reuse in the web app.

Reference implementation files reviewed:
- `src/main/java/dev/shatsu/sounds/client/ShatsuScreen.java`
- `src/main/java/dev/shatsu/sounds/ShatsuConfig.java`
- `src/main/java/dev/shatsu/sounds/ShatsuCatalog.java`
- `src/main/java/dev/shatsu/sounds/mixin/SoundEngineMixin.java`
- `README.md`

## 3. Product boundary

Shatsu is a listen-together app with provider-owned playback. Its current architecture uses each listener's own supported Audius, YouTube or Spotify playback path; the room shares track/timeline state, not music audio bytes.

Therefore, Sound Studio must initially control **Shatsu-generated local interface sounds only**:
- button and navigation feedback;
- chat and room activity cues;
- track-change and playback-state cues;
- local notification / status cues.

It must not capture, extract, filter, re-stream, alter or attempt to synchronize provider music audio. The Minecraft mod's event IDs and Minecraft-specific sound mappings are not applicable to the app. Any recorded sound imported from the mod must have its source and license verified before inclusion.

A future music equalizer or DSP feature would be a separate proposal. It cannot be assumed to work across YouTube, Audius and Spotify's distinct players.

## 4. Target feature plan

### Phase A — Audit and foundations
1. Review the existing app event points and identify real UI/room events that should emit a sound cue.
2. Define a small typed sound catalog: stable ID, display name, category, asset/source, default enabled state, default volume and pitch, and license/provenance metadata where applicable.
3. Replace hard-coded sound behavior with one small local Sound Studio controller / audio service.
4. Define a versioned settings schema and safe defaults, with validation and migration handling.

### Phase B — Core Sound Studio
1. Add a Sound Studio entry point in the room UI and a responsive modal/panel.
2. Add Home, Library, Mixer, Presets and Tools sections, following the mod's information architecture.
3. Build a searchable, category-filterable sound library with preview, enable/disable, per-sound volume/pitch and reset.
4. Add master volume and category sliders.
5. Add six profiles inspired by the mod: Balanced, Soft ASMR, Crisp & Tactile, Immersive, Combat Focus and Minimal. Presets should be documented and deterministic.
6. Persist settings locally per device. Do not imply that preferences synchronize across room participants.

### Phase C — Audio assets and event integration
1. Inventory current UI interactions and room events; map only intentional, non-duplicative events to cues.
2. Use short, lightweight, properly licensed sound assets. Prefer original app-specific assets or assets with verified compatible licenses and attribution.
3. Do not blindly copy Minecraft recordings or mappings. Audit each candidate asset and its redistribution terms first.
4. Ensure previews stop cleanly, overlapping cues are rate-limited where needed, and muted/disabled categories remain silent.
5. Add graceful fallback when Web Audio is unavailable or browser autoplay restrictions require a user gesture.

### Phase D — Diagnostics, accessibility and QA
1. Show whether the audio API is supported, whether the catalog loaded, and whether local settings can be saved.
2. Add a test-sound action and clear failure messages; do not claim to diagnose device hardware beyond what the browser exposes.
3. Verify keyboard access, focus handling, labels, reduced-motion behavior and small-screen layouts.
4. Test on desktop Chrome/Brave and Android Chrome/WebView.
5. Run `npm run check` and `npm test`; add focused tests for settings validation/migration, catalog integrity and event routing.
6. Manually test two listeners for room events, while confirming that each listener's sound preferences remain local.

## 5. Architecture proposal

- **Sound catalog:** static app-owned metadata, independent from provider media.
- **Sound service:** one entry point such as `playUiSound(id)`; owns Web Audio lifecycle, gain, pitch, preview cancellation and event throttling.
- **Settings:** versioned local profile (master, category levels, per-event overrides, enabled flags and preset name).
- **UI:** Sound Studio reads/writes settings through the service; UI components should not create their own oscillators or bypass the catalog.
- **Room events:** app event handlers emit semantic cues (for example, `track-changed` or `participant-joined`) rather than hard-coding audio playback throughout the UI.
- **Assets:** local static files with a manifest and attribution/provenance notes.

## 6. Existing branch checkpoint

The branch currently contains an initial experimental implementation:
- `public/sound-studio.js`: six synthesized preview/UI cues, local settings, basic mixer, five initial presets, diagnostics and event hooks.
- `public/index.html`: Sound Studio dialog and navigation entry.
- `public/styles.css`: initial styling.
- `public/app.js`: exposes room playback / participant-count state for the sound module.
- `docs/SOUND_STUDIO.md`: initial notes and manual smoke-test outline.

This prototype is **not yet the target implementation**. Gaps to address in the planned work:
- its six synthesized tones are not a real recorded sound library;
- it currently has five presets and does not include Combat Focus;
- category and event controls need a deliberate catalog/settings API rather than growing as UI-specific code;
- participant/track event routing needs validation against the actual room event lifecycle to avoid false or duplicate cues;
- diagnostics are basic browser capability checks, not full catalog/asset validation;
- the branch has not been verified in a live browser, on Android, or by CI.

## 7. Non-goals for the first release

- Processing or equalizing provider music audio.
- Replacing YouTube, Audius or Spotify players.
- Broadcasting or synchronizing UI sound files through the room server.
- Importing Minecraft-specific event IDs, mixins or mod dependencies.
- Copying recorded assets before license and attribution review.
- Building a full sound editor, spatial audio engine or cross-provider audio mixer.

## 8. Definition of done

The first integrated release is ready for review when:
- every supported UI sound is represented in the catalog and can be searched / previewed;
- master, category and per-event controls behave consistently;
- all six presets apply documented values and survive reload;
- local settings validate, persist and recover safely from malformed/old data;
- room event cues fire once for the correct event and respect local mute/volume settings;
- diagnostics report actual app-level status without overclaiming;
- desktop and Android smoke tests pass;
- `npm run check` and `npm test` pass;
- asset provenance and attribution are documented;
- the feature remains isolated from provider-owned music playback.

## 9. Repository-local agent workflow added

Added `AGENTS.md` and `docs/agents/` with nine specialist playbooks: planner, architect, docs-lookup, tdd-guide, build-error-resolver, code-reviewer, typescript-reviewer, security-reviewer and refactor-cleaner.

These are ECC-inspired, Shatsu-specific instructions modeled on the repository-local workflow used in Shatsu-Music. They are not a bundled ECC distribution or autonomous agent runtime. No hooks, paid services, new dependencies, background agents or external data transfers were installed. Agents must be applied as explicit review perspectives and must not be reported as independently executed unless a real runtime does so.

## 10. Immediate next steps

1. Audit the current prototype and the app's actual DOM / room event lifecycle.
2. Define the catalog schema and settings API before adding more sounds.
3. Add tests for settings and event routing.
4. Decide whether to create original app UI sounds or reuse individually verified assets.
5. Implement the full six-preset, catalog-driven Sound Studio against the agreed architecture.
6. Complete desktop and Android QA before proposing a merge to the default branch.

## 11. Sound Studio integration batch — 2026-12-20

- Added `public/sound-studio-core.js`: typed nine-cue catalog, five categories, bounded settings normalization, v1-to-v2 migration, six deterministic presets including Combat Focus, per-event override helpers and independent reset.
- Reworked `public/sound-studio.js` to use the shared core; added category filtering, per-event reset, accessible volume/pitch labels, custom-preset tracking, cue throttling, and track/playback/participant/chat room-state cues.
- Extended the existing room-state snapshot with a stable last-message ID so incoming room chat can trigger a local cue. Sound settings and playback remain local; provider audio is untouched.
- Updated the Sound Studio dashboard and documentation. Added `tests/sound-studio.test.js` for catalog IDs/categories, settings migration/clamping, malformed values, all six presets and per-event override/reset behavior.
- GitHub Actions passed for core/settings commits through `b5b31516680292958299dc060f8bb9fa46b73d8b` (run 146). Newer UI/category/dashboard commits are awaiting their exact-head CI result; see the current branch Actions runs before treating the batch as fully verified.
- No browser or Android runtime test has been performed. No consolidated user test build has been created.

## 12. Next grouped batch

1. Check the exact latest-head CI run and fix any failures before adding more work.
2. Review the full diff for UI layout, event duplication, keyboard/focus behavior, localStorage failure handling and browser audio lifecycle.
3. Verify actual room event semantics and decide which additional semantic cues should be routed; do not infer participant identity from counts.
4. Complete diagnostics and mobile/desktop layout refinements, then update this checkpoint with exact CI evidence.
5. Keep recorded sound assets out until provenance and redistribution licenses are verified. Continue using original synthesized local cues for now.

- Follow-up refinements: added playback-start/pause cues and exposed the observed playback state; room exit now clears the sound module's previous snapshot to prevent false join/track cues after re-entering a room. Settings validation now rejects null/boolean numeric values rather than silently coercing them.
- `npm run check` now includes both Sound Studio modules. Keyboard arrow/Home/End navigation is wired for Sound Studio tabs. CI passed for the module syntax-check and dashboard-sync changes (run 50537394354, exact head `4eb22628303d190fff92736d67f0dc7e2003c378`); newer project-state and keyboard-navigation commits are awaiting exact-head CI.

## Notification and audio lifecycle pass

- App toast notifications now emit a local `shatsu:notice` event; Sound Studio maps it to the configurable Notifications cue.
- Sound Studio closes its Web Audio context on `pagehide` and clears the reference, avoiding a retained audio context after leaving the page.
- Provider music playback remains untouched; notification feedback is a separate local UI cue.
- Validation: CI is running for the follow-up commits; browser and Android runtime checks remain deferred until the consolidated test build.

## Room participant event accuracy pass

- The room snapshot now includes the IDs of currently online participants, and Sound Studio compares online membership transitions rather than relying only on a participant count. This avoids treating a count change as proof of a particular join/leave transition and handles online/offline changes explicitly.
- Participant IDs are used only by the in-page sound event bridge; no IDs are sent to the server or included in sound settings.
- CI for this follow-up is pending. Runtime event behavior still requires the planned two-listener desktop/Android smoke test.

## Mobile layout and accessibility pass — 2026-12-20

- Added explicit tab-to-panel relationships for all five Sound Studio sections using stable tab/panel IDs, `aria-controls`, `aria-labelledby`, and focusable tab panels.
- Preserved the existing roving-tabindex keyboard navigation and made the initial Home tab's focus state explicit in the markup.
- Improved narrow-screen dialog sizing, landscape-height handling, horizontal tab scrolling, and compact mixer/event controls for touch use.
- Raised key Sound Studio controls to practical touch-target heights and added visible keyboard focus styling to tabs, panels, buttons, inputs and selects.
- This is a source-level layout/accessibility refinement only. No browser, screen-reader or Android runtime validation has been performed yet.
- CI: the HTML accessibility commit has a queued Shatsu CI run (run 50539272404); the later CSS commit did not yet show a push run when checked. Do not treat this pass as CI-verified until the latest branch head completes successfully.

## Audio event routing and overlap pass — 2026-12-20

- Audited the current app integration points: room-state snapshots are emitted from the state receiver, room exit explicitly resets the sound snapshot, and toast notifications emit a separate local notice event.
- Confirmed participant join/leave detection compares online participant ID sets, while chat cues compare the latest message ID. Track and playback transitions are handled as mutually exclusive cues per room-state update to avoid stacking both for one transition.
- Added a four-voice ceiling to the local Web Audio cue service. When rapid events exceed the ceiling, the oldest cue is faded/stopped and cleaned up instead of allowing unbounded overlapping oscillators.
- Page exit now stops and clears tracked voices, clears cue-throttle timestamps, and closes the audio context.
- This is source-level validation only. Real browser autoplay behavior, timing under rapid events, and two-listener Android/desktop behavior remain untested until the consolidated QA stage.
- Commit: 71feb4dc015db4c326bd145e54d3c70ade613c03.

## Spec Kit adoption — 2026-12-21

- Created a separate adoption branch, `feature/spec-kit-adoption`, from `feature/sound-studio` so the existing implementation branch remains untouched.
- Added a project constitution at `.specify/memory/constitution.md`, based on existing repository guardrails rather than invented standards.
- Started the first bounded Spec Kit feature, `001-sound-asset-pipeline`, for the next planned Sound Studio evolution. Artifacts include `spec.md`, `clarifications.md`, `plan.md`, `tasks.md`, `checklists/requirements.md`, and `analysis.md`.
- Ran a cross-artifact consistency review: requirements map to plan, tasks, and verification. Two decisions remain open before implementation is finalized: exact audio encoding/format and final per-asset size/duration budgets.
- No implementation code or audio assets were changed in this adoption batch. No user-facing build was created.
- **Important tooling distinction:** the Spec Kit workflow and artifact conventions are being applied to the GitHub branch. The `specify` CLI has not been run in a repository workspace, so this branch does not yet contain CLI-generated integration command files or the full `.specify/templates` scaffold. Do not describe the CLI as installed or initialized.
- Spec Kit's existing-project guidance recommends a reviewable branch, project guardrails, and a bounded first change; it also warns that `--force` can replace managed files. See the [official existing-project guide](https://github.github.com/spec-kit/how-to/existing-projects.html).
- Current gate: specification and plan drafted; implementation remains paused pending the open technical selections and user's existing grouped-build workflow.

## Spec Kit decision and convergence pass — 2026-12-21

- Applied the repository planner, architect, documentation-lookup, TDD, code-review, JavaScript-review, and security-review playbooks as sequential review perspectives. These are repository role instructions, not separately running agents.
- Resolved the open asset format decision: RIFF/WAVE, uncompressed PCM, mono, 16-bit, 22.05 kHz.
- Set initial per-cue caps: 128 KiB and 500 ms. A 500 ms mono PCM payload at 22.05 kHz / 16-bit is approximately 22.05 KiB before the WAV header.
- Selected Web Audio `decodeAudioData()` into cached `AudioBuffer` objects and fresh `AudioBufferSourceNode` instances for playback. The existing pitch control will map to `playbackRate`, which changes both pitch and duration/speed.
- Technical reference: MDN describes `decodeAudioData()` and `AudioBufferSourceNode` as widely available APIs for decoding and playing short in-memory audio assets; `playbackRate` changes playback speed and pitch. See https://developer.mozilla.org/en-US/docs/Web/API/BaseAudioContext/decodeAudioData, https://developer.mozilla.org/en-US/docs/Web/API/AudioBufferSourceNode, and https://developer.mozilla.org/en-US/docs/Web/API/AudioBufferSourceNode/playbackRate.
- Updated the feature spec, clarifications, plan, tasks, requirements checklist, and analysis. Cross-artifact review now has no unresolved format/budget decision.
- Remaining release evidence: Android WebView playback/decode behavior and desktop browser behavior must be validated in the single consolidated QA pass. This batch changed specifications only; no runtime code, audio assets, or app build were produced.
- Current gate: ready for implementation of the manifest and playback abstraction, with synthesis retained as the baseline/fallback.


## Sound asset pipeline implementation checkpoint

- Completed Spec Kit tasks T001–T004 on `feature/spec-kit-adoption`.
- Added source-neutral `synth` descriptors to all nine stable cue catalog entries.
- Added `public/sound-asset-manifest.js` with strict validation for catalog IDs, duplicates, local allowlisted WAV paths, WAV MIME/PCM metadata, 22.05 kHz mono 16-bit constraints, 128 KiB / 500 ms budgets, and approved provenance/license fields.
- Added `public/sound-assets.json` as an intentionally empty manifest. No recorded asset is approved or shipped; synthesized Web Audio remains the active source.
- Added `tests/sound-asset-manifest.test.js` for empty/valid manifests and invalid IDs, duplicate IDs, unsafe paths, provenance, metadata, and limits.
- Updated `npm run check` to syntax-check the validator. `npm test` automatically discovers the new test file.
- Implemented T005–T009: the existing cue playback entry point now supports validated local WAV sources, lazy fetch/decode caching, master/category/per-cue gain, playback-rate pitch, synthesized fallback, and shared voice/pagehide cleanup. Added pure source-resolution coverage for T011.
- Tests have not yet been executed in this GitHub-only editing pass. Do not treat implementation as runtime-verified; next is full automated verification and browser/Android QA.


- Added the formal manifest JSON Schema at `specs/001-sound-asset-pipeline/asset-manifest.schema.json`; it matches the runtime validator's cue allowlist, local WAV path pattern, PCM metadata, budgets, and approved provenance contract.
- Corrected the source-resolution test import and normalized Spec Kit task/document formatting. T010 and T015 are now marked complete. T012–T014 and T016–T017 remain open pending automated execution, review, and consolidated QA.
- GitHub Actions reports no push workflow runs for the latest commits, so there is no CI evidence yet. No test build was created.


## 12. Main Shatsu product roadmap — app-wide scope

This repository is the Shatsu listen-together product. Sound Studio and its asset pipeline are supporting features, not the whole project. The app-wide roadmap must be planned and integrated as coordinated feature batches before one consolidated test build.

### Product workstreams

1. **Experience and navigation overhaul**
   - Establish a coherent app shell and navigation across Home, Discover, Library, Rooms, and profile/settings surfaces.
   - Improve responsive layouts, transitions, loading/empty/error states, keyboard and touch access, and visual consistency.
   - Preserve existing room and provider workflows while navigation is reorganized.

2. **Audio Studio**
   - Treat this as a distinct music/listening experience feature, not as a synonym for the local UI Sound Studio.
   - Define the actual user workflow, audio capabilities, provider boundaries, and platform support before implementation.
   - Do not promise cross-provider audio processing or equalization where provider APIs do not permit it.

3. **Intelligent Karaoke**
   - Plan lyrics acquisition, timing/synchronization, display modes, and provider compatibility.
   - Respect lyrics licensing and provider terms; do not extract provider audio or claim precise synchronization without evidence.
   - Define fallback behavior for tracks without supported lyrics/timing.

4. **Music Timeline**
   - Plan listening history, recently played timeline, and user-facing statistics.
   - Decide what is stored locally versus server-side, retention/deletion controls, privacy defaults, and how history behaves across devices before implementation.
   - Do not infer listening events from queue additions or failed playback.

5. **Music Together**
   - Strengthen rooms, host-authoritative synchronized playback, collaborative queue, chat, host controls, reconnect behavior, and participant experience.
   - Keep each listener on their own authorized provider playback path.
   - Address room persistence, ownership transfer, moderation, rate limits, and reconnect semantics as explicit design decisions.

6. **Library and personal music organization**
   - Plan liked songs, playlists, queue management, and library import/export as first-class user flows.
   - Define data ownership, import formats, provider identifiers, deduplication, and portability before committing to a schema.
   - Do not assume providers expose complete or equivalent library APIs.

7. **Final polish and release readiness**
   - Accessibility, mobile/desktop responsive QA, error handling, performance, privacy/security review, provider-policy review, documentation, and one consolidated test build.

### Roadmap sequencing

- **R0 — Product audit and shared architecture:** map existing routes, modules, API contracts, storage, room lifecycle, Android shell, tests, and CI. Resolve scope and dependencies across all workstreams.
- **R1 — App shell and navigation:** establish the shared navigation/layout foundation before adding more feature-specific screens.
- **R2 — Personal library and organization:** likes, playlists, history data model, queue UX, import/export contracts.
- **R3 — Music Together reliability:** room lifecycle, sync, reconnect, queue and host-control correctness.
- **R4 — Intelligent Karaoke and Audio Studio:** finalize provider/legal constraints and implement the agreed user experience.
- **R5 — Music Timeline and insights:** build history and statistics on verified listening events and approved retention rules.
- **R6 — Convergence:** integrate Sound Studio, app-wide UI, feature workstreams, security/accessibility reviews, automated checks, and consolidated QA.

This is a planning baseline, not a claim that each workstream is fully specified or implemented. Feature-specific acceptance criteria and open decisions must be recorded in their own Spec Kit folders before code changes.

### Current branch interpretation

- feature/spec-kit-adoption is the active planning/integration branch.
- specs/001-sound-asset-pipeline/ is one scoped feature spec only.
- The Sound Studio implementation does not satisfy the app-wide roadmap.
- No app build, release, deployment, or merge has been performed as part of this roadmap update.


## App-wide audit — R0 security finding and fix

- Repository audit confirmed the current app is a Node HTTP server with an in-memory `RoomStore`, SSE room updates, modular browser UI, provider-specific player controllers, a local browser library, and a native Android WebView plus optional Audius foreground playback service.
- Found a room privacy issue: the SSE endpoint returned full room snapshots (participants, queue, playback and chat) to anyone who knew the room code, without validating a participant session.
- Fixed SSE authorization: the server now validates the participant token before sending stream headers; the browser passes its existing session token to EventSource; room integration tests assert anonymous streams receive 401 and authenticated host/guest streams receive 200.
- Documented the EventSource query-token tradeoff and the requirement to avoid logging query strings for the events endpoint. The server does not log request URLs in its current implementation.
- This is a source-level change only. Tests and CI have not yet been run for this commit; do not treat it as verified until the CI result is checked.


## R0 app-wide repository audit checkpoint

- Added `specs/002-shatsu-app-roadmap/audit.md`, `plan.md`, `tasks.md`, and `checklists/r0-audit.md` with source-backed architecture, existing feature inventory, dependencies, and open verification gates.
- Confirmed the current app is a vanilla-JS single-page web UI plus Node HTTP server, in-memory room store, SSE, provider-specific browser playback, localStorage library, and native Android WebView/Audius foreground service.
- Important corrections to the roadmap baseline: personal library already includes Liked Songs, playlists and JSON import/export but is device-local; current recent-track list is not a trustworthy listening timeline because selection/queue activity can add entries; no distinct Audio Studio or Intelligent Karaoke feature module was found in the current source tree.
- Found and fixed unauthenticated room SSE snapshot access. Anonymous event-stream requests now fail authorization; authenticated host/guest clients pass their existing session token. The integration test was updated.
- Open technical risks include volatile single-process room state, no visible action/search rate limiter, host departure/transfer semantics, provider/device playback differences, and Android runtime QA.
- Current exact-head CI for the SSE correction has not been found yet. R0 is source-audited, not runtime-verified. No app build or deployment was performed.


## R1 — App shell and navigation architecture
- Added `specs/003-app-shell-navigation/spec.md`, `plan.md` and `tasks.md`.
- Defined the five active-room destinations: Listen, Discover, Library, Room and Settings; Home remains the lobby.
- Mapped existing DOM/module ownership and preserved player/provider/room lifecycle as persistent state.
- Defined route/deep-link/history contracts, responsive layouts, accessibility, dialog priority and Android Back behavior.
- R1 architecture tasks T008–T010 are complete. Implementation tasks T006–T012 remain open.
- No app shell code, runtime tests, Android changes or build were performed in this checkpoint.

- Added `public/navigation.js` with a closed route allowlist, room-aware fallback, URL hash serialization that preserves existing query parameters, browser history restoration and optional destination-panel activation.
- Added `tests/navigation.test.js` for route validation and deep-link query preservation; added the module to `npm run check`.
- This is the navigation foundation only. It is not yet wired into the current DOM; shell markup, lifecycle integration, responsive presentation and Android Back delegation remain open.
- No test command or build was run. GitHub Actions has no push workflow run associated with the latest branch head at this checkpoint.

- R1 implementation checkpoint: added five room destination controls and route-owned panels for Discover, Library, Room and Settings while keeping the player DOM persistent.
- Wired room entry/leave to Listen/Home, added responsive navigation and a compact persistent player on secondary destinations, and added Android Back priority: close open dialog, return to Listen, then confirm leaving the room.
- Android Back confirmation uses a narrow no-argument native bridge; Home delegates to normal WebView/activity Back.
- R1 T006–T010 are marked complete. T011–T012 remain open. No tests, Android build, browser runtime QA or release build were run.

- Follow-up R1 refinement: route state is exposed as a body data attribute for responsive layout; secondary destinations use a compact persistent player on desktop and mobile. Added explicit focus targets for Listen and Room.
- Static source inspection found no duplicate HTML IDs, all five navigation controls are present, and route panels are wired for Discover, Library, Room and Settings.
- R1 implementation is still not runtime-verified. Navigation unit tests have been added but have not been executed. Android source changes have not been compiled.

- Added DOM-level navigation tests for active panel visibility, aria-current selection, route announcements, focus on explicit navigation and no focus stealing on browser history restoration. T011 is complete; T012 remains deferred to the consolidated verification pass.

- R1 verification: GitHub Actions `Shatsu CI` completed successfully for code-and-test commit `0c4850f460834907b1e1f69f248fc2c7bf58247d`. Subsequent commits in this checkpoint only updated task/state documentation. R1 T001–T012 are complete. This was CI verification only; no Android APK or release build was produced, and browser/Android manual runtime QA remains part of consolidated QA.

## R2 — Personal Library
- Added the R2 personal library spec, plan and task list after auditing the current local collection model and UI.
- Began R2-A: library records/backups now normalize to schema v2, migrate existing `shatsu.library.v1` storage without discarding data, and continue accepting v1 backup imports.
- Added strict optional artwork URL validation for HTTPS `i.ytimg.com` and `i.scdn.co` hosts; unsupported image URLs are dropped while valid track identity and text metadata remain.
- Added migration and artwork validation tests. R2 T005 is complete; T006–T012 remain open. No manual tests or app build were run.

- R2-A model work now includes transactional writes (failed localStorage writes leave the in-memory collection unchanged), playlist ordering and song ordering, plus a Merge import mode alongside Replace.
- R2-B/C UI work now includes collection search, provider filtering, validated artwork display, accessible playlist action/restore dialogs, playlist and song move controls, and storage-event refresh across same-origin tabs.
- Browser prompt/confirm calls have been removed from the Library UI. R2 T006–T010 are complete; T011–T012 remain open pending consolidated verification and any missing UI coverage.

- Added collection filter logic with tests for title/artist search and provider filtering; added tests for unique playlist IDs and cross-tab reload. R2 T006–T010 remain complete. T011 remains open for the remaining acceptance coverage, and T012 stays deferred until the consolidated verification pass.

- CI caught one stale-object assertion in the playlist reorder test after the model was changed to commit immutable snapshots. The test now re-reads the committed playlist state; the corrected test commit `22d476e8dedabcb58ba042d969d31acd8435e612` passed Shatsu CI.
- Follow-up integration routes the Discover “add to playlist” action through the shared in-app playlist dialog. The latest UI integration commit `77c9586cc93796b48b98e6b89e5816f294b9679f` also passed Shatsu CI.


## R2 acceptance follow-up — 2026-12-21

- Added tests that unsupported/invalid restore modes do not mutate the existing library and that a failed Merge storage write preserves the existing collection.
- Marked R2 T011 complete for model acceptance coverage and existing host/guest room permission regression coverage.
- The repository has no DOM test harness, so dialog/search/order UI behavior remains source-reviewed and must be exercised in the consolidated desktop/Android runtime QA. This is not being reported as automated UI testing.
- R2 T012 remains open pending exact-head consolidated CI and the planned runtime verification.

## R3 reliability audit and specification — 2026-12-21

- Audited `RoomStore`, the HTTP room routes, browser session storage, SSE subscription, heartbeat and player reconciliation.
- Confirmed rooms and participant sessions are process-memory only; server restart loses active rooms. The client currently retries EventSource but silently ignores heartbeat failures, so a lost room can leave a stale room view without a terminal user-facing state.
- Authenticated `POST /resume` already returns an authoritative snapshot and is suitable as the recovery source after transport loss. Mutating room actions must not be blindly replayed after ambiguous network failures.
- Created `specs/005-music-together-reliability/` with spec, plan and tasks. R3 first targets serialized session recovery, explicit connection/error states, stale-response cancellation and regression tests.
- Durable room storage, accounts, multi-instance coordination and rate limiting remain unselected. No database, identity provider, new dependency or proxy/IP trust assumption is introduced by the specification.
- R3 implementation has not started. Browser and Android offline/restart tests remain part of consolidated runtime QA.


- R2 final CI checkpoint: Shatsu CI run **50678627914** passed for code commit `87ed567ca8aff627127567c0342d5eb75def5737`, including the added restore-failure acceptance tests. R2 T001–T012 are now complete at the implementation/CI level. Desktop and Android UI/runtime QA is still outstanding and remains part of R6 consolidated QA.


## R3 implementation batch 1 — 2026-12-21

- Added `public/room-recovery.js` with HTTP failure classification and a serialized authenticated resume controller.
- Browser API errors now retain HTTP status codes so recovery can distinguish invalid sessions (401), missing/expired rooms (404), temporary transport/server failures and other permanent errors.
- SSE transport errors and presence heartbeat failures now trigger the shared recovery controller. Recovery uses the existing room token and `POST /resume`, applies the authoritative snapshot, refreshes server clock offset and reconnects SSE.
- Recovery requests are deduplicated. A generation guard discards stale responses after leave/rejoin; room mutations are not replayed.
- A temporary failure while restoring a saved session no longer deletes the saved token. Invalid/expired saved sessions are cleared.
- Leaving stops recovery and existing room timers. Recovered snapshots pass through the normal state reconciliation path, which forces provider player synchronization from the latest room timeline.
- Added `tests/room-recovery.test.js` for failure classification, serialized requests, authoritative snapshot application, stale response cancellation and terminal room/session failures. Existing `tests/rooms.test.js` continues to cover authenticated SSE and host/guest permissions.
- R3 T004–T009 are implemented. R3 T010 consolidated CI, T011 desktop/Android runtime smoke tests and T012 evidence update remain open.
- Known limitation: temporary recovery is retriggered by EventSource reconnect errors and the 15-second heartbeat; this batch does not add a separate exponential retry timer. Rooms remain in-memory and are still lost on server restart. Browser/Android runtime behavior has not yet been tested.


## R3 implementation batch 2 — 2026-12-21

- Added controller-owned automatic retries for temporary room resume failures. Retry delays back off from 1s to 30s and remain capped at 30s while the room session is active.
- A successful authoritative snapshot resets the backoff. A manual recovery attempt replaces any pending scheduled retry; leaving the room cancels the timer and invalidates in-flight responses.
- HTTP 401/404 remain terminal and do not retry. Other permanent 4xx failures remain visible as unavailable without automatic retry. No room mutation is replayed.
- Added deterministic tests for retry progression, success reset, manual retry replacement and cancellation on leave.
- The preceding R3 batch CI run **50680688170** completed successfully for commit `2979f961fc9b373b68f4d86e55b9d1330bdbc376`. This confirms the pre-backoff R3 implementation and tests only; the new batch still needs its own CI run.
- Desktop and Android WebView runtime smoke tests remain unperformed. No app build or deployment was created.


## R3 retry verification — 2026-12-21

- R3 automatic retry implementation and deterministic tests passed Shatsu CI run 50681220979 (run #329) for commit 0fe06acbc7d988c492148c6307debd55a4a4feb8.
- The following project-state documentation commit passed Shatsu CI run 50681226138 (run #330) for commit 4d797508e2f0dbd4e12873fd164a0f56172f9dda.
- R3 T010 automated verification is complete. T011 desktop/Android WebView offline and restart smoke tests remain deferred to R6 consolidated runtime QA. T012 evidence is recorded here.
- No app build, deployment or merge was performed.

## R4 — Intelligent Karaoke and Audio Studio specification

- Added the R4 product specification, implementation plan and task list under specs/006-intelligent-karaoke-audio-studio/.
- Karaoke is defined as a lyrics display/synchronization feature driven by the authoritative room timeline. Timed lyrics, untimed lyrics, unavailable lyrics and confidence of track matching are distinct states. Local LRC/TXT import is the initial source path; remote lyrics services are blocked on terms/licensing review.
- Audio Studio is explicitly separate from the existing local UI Sound Studio. It is scoped to user-selected local audio files and an isolated Web Audio processing graph; it must never connect to YouTube, Spotify or Audius provider playback.
- The initial Audio Studio effect scope is gain, 3-band EQ, compressor and limiter, with local presets, A-B comparison and capability-gated export. File limits and codecs require platform review before implementation.
- No runtime code, remote lyrics integration, audio assets, app build or deployment was added in this specification batch. R4 implementation remains gated on lyrics-source and low-memory platform review.


## 10. R4 research checkpoint — T001–T003

Added `specs/006-intelligent-karaoke-audio-studio/research.md` on 2026-12-21.

- Reviewed LRCLIB's current API docs and terms. Its API is public and supports synced/plain lyrics, but its terms explicitly warn that third-party lyrics may be copyrighted and LRCLIB does not grant rights to them. Remote LRCLIB display/caching is not approved.
- Reviewed Musixmatch's published API description. It advertises a licensed catalog and requires registration/API credentials, but pricing, eligibility, attribution, caching, territory and commercial terms still need direct review. No integration is approved.
- Confirmed Android app minSdk 26 / targetSdk 35, JavaScript-enabled WebView, DOM storage, media user-gesture requirement, mixed-content blocking, and disabled WebView file/content access. WebView file chooser and Web Audio/export support still require runtime feature detection and R6 device QA.
- Set initial Audio Studio guardrails: 20 MiB compressed input, 120-second maximum duration, 1–2 channels, 48 MiB decoded Float32 PCM budget, and one loaded source at a time. These are conservative initial limits and may be lowered after device QA.
- R4 T001–T003 are complete as research/specification tasks. Remote lyrics remain gated; local LRC/TXT import is the default. No Audio Studio runtime implementation or app build has started.
- Research commit: 720bb6af945f63e89413f86283b3e7a6714911cd.


## 11. R4 implementation checkpoint — Karaoke parser

- Finalized T004 acceptance baseline in the R4 spec: local lyrics first, remote provider gated on rights review, initial Audio Studio limits, one temporary local project, and level meter instead of waveform for v1.
- Added `public/lyrics.js`: bounded UTF-8 input, metadata tags, LRC timestamps with fractional precision, multiple timestamps per line, bounded offset tags, safe plain-text fallback, malformed timestamp rejection, and binary-search active-line mapping.
- Added `tests/lyrics.test.js` for parsing, metadata, offsets, duplicate timestamps, active-line mapping, plain text, size/line limits and malformed timestamps.
- Added the lyrics module to `npm run check`.
- T005 is marked complete. T009 remains open until track matching and broader timeline tests are implemented.
- Commits: `f23a870b92ab75274fe53b428bf357e320937e86` (module), `9d08aab5f02d4d7326d86d8321bbbf82a273dd3c` (tests), `0946404c9524676d14e8de4ca16581f15d49c3cf` (syntax check), plus task-state update.
- CI is the next verification gate; no app build or runtime test has been run.


## 12. R4 implementation checkpoint — lyric matching

- Added `public/lyrics-matching.js` with provider + stable track-ID exact matching, normalized title/artist fallback, confidence labels (exact/high/medium/low), and deterministic candidate ranking.
- Added `tests/lyrics-matching.test.js` for exact IDs, normalization, title-only confidence, fuzzy fallback, tie ordering and cross-provider identity behavior.
- Added the matcher module to `npm run check`.
- T006 is marked complete. T007 (room timeline mapping) and T009 (combined parser/matcher/timeline verification) remain open.
- Commits: `4404bcc180b01787f46767de0fdc36e4f5c61896` (matcher), `ba354498a4fffe8b6b7190842ed01e8c2b7d5431` (tests), `8488d9e440e7160a132cdb0f3c7e42487ecc1df5` (confidence threshold), `46a3ade76143b0bb7878d6c5e2b12a67d8503070` (syntax check), plus task-state update.
- CI is pending; no browser/Android runtime verification or app build has been performed.


## 13. R4 implementation checkpoint — room timeline mapping

- Added `public/lyrics-timeline.js` with server-clock-corrected room playback position mapping, pause/seek recomputation, local bounded manual offset and reset, and a UI callback contract.
- The controller accepts the existing room playback shape (`position` in seconds, `updatedAt` in milliseconds, `playing`) and does not mutate or send room state.
- Added `tests/lyrics-timeline.test.js` for clock correction, pause behavior, missing data, seek, manual offset bounds/reset, track replacement and untimed lyrics.
- Added the module to `npm run check`.
- T007 is marked complete at the controller/model level. UI rendering and wiring to live room events remain T010/T012; automated parser/matcher/timeline suite consolidation remains T009.
- Commits: `71c2128687df3ee519f07a3d711bee6d8c755428` (timeline), `d75089785c12561830d6fa2e3c355be1e9a19a76` (tests), plus package/task/state updates.
- CI is pending; no browser/Android runtime verification or app build has been performed.


## 14. R4 implementation checkpoint — lyrics source contract

- Added `public/lyrics-source.js`: provider-neutral normalized source result, explicit available/instrumental/not-found/unavailable/error states, safe attribution and HTTPS terms URL fields, bounded text normalization and confidence labels.
- Added `tests/lyrics-source.test.js` for normalization, invalid document shapes, unsafe URLs, distinct fallback states and untrusted text handling.
- Added the module to `npm run check`.
- T008 and T009 are marked complete: parser, matcher, timeline and source-contract automated tests now exist. T009 is test coverage added, not a claim that consolidated CI has passed.
- Commits: `26dfdfc2ad5d9cefa1dbc7540ef71b6ba8b686f9` (source contract), `ae0179fadc006d65a42da18b66a9510877d0e9b6` (tests), plus package/task/state updates.
- Remote lyrics provider remains disabled pending rights review. No UI integration, browser runtime test, Android runtime test or app build has been performed.


## 15. R4 implementation checkpoint — Karaoke interface and room wiring

- Added `public/karaoke-ui.js` and a responsive Karaoke panel in the room's Listen destination.
- Users can import local LRC/TXT files (bounded to 256 KiB), view synced or plain lyrics, adjust local sync offset, text size, auto-scroll and contrast, and use compact/fullscreen modes.
- The display follows the existing room playback snapshot and server clock offset through the Karaoke timeline controller. Lyrics and display preferences remain local; no lyrics are sent to room APIs or other participants.
- Reduced-motion preferences disable animated active-line movement and smooth auto-scroll. Lyrics render with `textContent`.
- T010–T012 are marked implemented. T013 regression coverage and R4 Audio Studio tasks remain open. This is source implementation, not browser/Android runtime QA.
- CI for the UI integration has not yet been confirmed. No app build, deployment or merge was performed.


## 16. R4 implementation checkpoint — Audio Studio core

- Added `public/audio-studio-core.js` with local-file type/size/duration/channel/decoded-memory validation, explicit object-URL ownership and cleanup, and an isolated Web Audio graph.
- The graph is created only from a user-selected local File and contains gain, low/mid/high EQ, compressor and limiter stages. It does not accept provider media elements or connect to the room playback graph.
- Added bounded versioned local settings, preset defaults, bypass and reorderable effect-chain metadata, plus capability-based export format detection. Audio bytes are not persisted.
- Added `tests/audio-studio-core.test.js` for file limits, settings normalization/storage, effect order, export capability reporting and graph/object-URL cleanup.
- T014–T016 and T018–T019 are marked implemented at source/test level. T017 A/B comparison, T020–T022 UI and platform/privacy integration, T023–T025 consolidated verification remain open.
- Browser/Android Web Audio and export behavior is not runtime-verified. CI for the new core is pending; no app build, deployment or merge was performed.


## 17. R4 implementation checkpoint — Audio Studio interface

- Added `public/audio-studio-ui.js` and a separate Audio Studio panel under Settings, distinct from the existing UI Sound Studio.
- Added local audio-file selection and preview, preset selection, gain/EQ/compressor/limiter controls, effect bypass, original/processed A-B switching, and effect-chain reordering.
- Settings persist locally through the versioned settings model. The UI disables file loading with a clear message when Web Audio is unavailable.
- Export remains visibly disabled because the renderer is not implemented yet; capability detection does not claim an export format that the app cannot produce.
- T017 is implemented. T020 is in progress (import/preview/effects/presets are present; export UI is intentionally gated), and T021–T025 remain open. No provider playback element is passed to the Audio Studio session.
- Source implementation only; CI is pending and desktop/Android runtime behavior is not verified. No app build, deployment or merge was performed.


## 18. R4 implementation checkpoint — Audio Studio export

- Added offline rendering of the isolated local-file effect graph and 16-bit PCM WAV encoding.
- The export action is enabled only when the device exposes OfflineAudioContext. It downloads a locally rendered `*-processed.wav`; no file or rendered audio is sent to the server.
- Added WAV header/sample encoding tests and updated capability detection to report WAV only when the offline renderer exists.
- T018 and T020–T021 are now implemented at source level. T022 privacy/provider isolation review and T023–T025 consolidated verification remain open.
- Export and Web Audio behavior still need browser/Android runtime verification. CI for the latest commits is pending. No app build, deployment or merge was performed.


## 19. R4 acceptance coverage and isolation review

- Added a regression test proving a recovered authoritative room snapshot replaces stale local Karaoke timing and recalculates the active line using the refreshed server clock offset.
- Existing parser tests cover malformed LRC timestamps, size/line bounds and plain-text import. Audio Studio tests cover local graph ownership, settings, effect order, A/B switching and WAV encoding.
- Source review confirms the Karaoke and Audio Studio modules do not call room mutation APIs, upload local files/lyrics, or accept/connect provider playback elements. T013 and T022 are marked complete at source/test level.
- T023 privacy/security/accessibility review and T024–T025 consolidated CI/evidence remain open. Runtime QA is still deferred to R6.


## 20. R4 source review follow-up

- Completed source-level privacy, security and accessibility review for Karaoke and Audio Studio (R4 T023).
- Fixed Audio Studio bypass to route the original signal directly around all effects; A/B mode no longer persists as a preset change.
- Preserved Custom settings in the preset selector and made export capability detection advertise only a renderer that is actually implemented.
- WAV export is now capped at 30 seconds to limit the additional offline-render and output-buffer memory footprint. The import/preview cap remains 120 seconds.
- R4 automated test run still needs a successful exact-head CI result. T024–T025 remain open; no browser or Android runtime QA has been performed.

## 21. R5 Music Timeline implementation checkpoint

- Added the R5 spec, plan, research and task files under specs/007-music-timeline.
- Added a provider-neutral PlaybackObserver that requires 15 seconds of observed forward local playback (or 80% for tracks shorter than 15 seconds) before recording a play. It ignores selection/queue actions, pause time and seek jumps; explicit ended events start a new session on replay.
- Added local-only versioned history storage with 90-day retention, a 1,000-session cap, a 500-unique-track cap, allowlisted artwork, per-track removal, JSON export and clear-all.
- Wired local YouTube IFrame state/position, Audius audio-element state/position and the existing throttled Spotify /me/player response. No new Spotify polling loop or server history endpoint was added.
- Added a Music Timeline navigation destination with provider/date filters, 7/30/90-day insights, chronological play sessions, top tracks, export, removal and clear confirmation. Discover's prior recent list is now labeled as recent selections.
- Added core/storage, observer, Spotify observation, provider identity, local-only isolation and route tests. T009 and T015 are marked complete at source/test-review level.
- Current exact-head CI is not yet confirmed. R5 T016–T017 remain open. Desktop/Android runtime behavior remains deferred to R6; no app build, deployment or merge was performed.


## 22. R4/R5 automated verification evidence

- GitHub Actions workflow run: [50683965432](https://github.com/Katsuraz/Shatsu/actions/runs/50683965432)
- Tested commit: 55b8258e8dd8a2c621196047153f1365a140a4ae
- Result: `npm run check` passed and `npm test` passed.
- The tested commit includes the R4 source fixes and the R5 Music Timeline implementation, provider observation wiring, UI, and automated tests.
- Commits after the tested code head through 3796945e1643e3a814b6f6e9ac4ce5c454d8f7d2 were documentation/task-state updates only. No source or test code changed after the successful run.
- R4 T024–T025 and R5 T016–T017 are marked complete for automated CI. Browser, Android WebView, low-memory, and two-listener runtime QA remains deferred to R6.


## 23. R6 source audit and Android file picker

- Created R6 integrated polish/QA spec, plan, task list and source security review under specs/008-integrated-polish-qa/.
- Completed source-level review of route ownership, room/SSE authorization, request bounds, server lifecycle, CSP/security headers, Android WebView navigation/settings, bridge exposure, local data boundaries and exports (R6 T001–T004).
- Documented residual risks: no trusted client-IP rate limiter, SSE session token in query string, addJavascriptInterface visibility to frames, cleartext enabled for private/local custom servers, and volatile in-memory rooms. These are documented, not silently treated as fixed.
- Added Android WebChromeClient file selection using FileChooserParams.createIntent/parseResult, MIME filters from the HTML input, current main-frame origin validation, content://-only results, cancellation handling and callback cleanup on Activity destruction.
- Added a source contract test for the Android file picker. Android Gradle compilation and real file selection remain unverified; npm CI does not compile the Android project.
- No APK build, deployment, merge or release was performed. R6 T006–T015 remain pending runtime verification, final acceptance and explicit build authorization.


## 24. R6 timeline accessibility and deletion safeguards

- Removed the Timeline insights cards from the live announcement region. The status message now changes only when a play qualifies or a session pauses/ends, avoiding repeated screen-reader announcements during playback.
- Navigation now refreshes Timeline data when the user opens that destination.
- PlaybackObserver finalizes a qualified session once on pause/end/room exit. Active playback samples continue updating local storage without repeatedly re-rendering the Timeline UI.
- Clearing all history or removing the currently playing track suppresses that active session until it ends or the track changes, preventing the same current play from immediately repopulating deleted history.
- Spotify now emits an explicit ended observation when its matching local track reaches the end while not playing.
- Added regression coverage for active-session deletion and provider replay behavior. Latest CI runs for these newest changes are pending; previous exact code head 55b825 passed before these R6 refinements.


## 25. R6 performance and Timeline safeguards

- Music Timeline now renders 50 history sessions at a time with a Load older plays control, while retaining up to 1,000 sessions locally.
- Active playback progress is persisted at most every 10 seconds, with immediate writes on first qualification, pause/end/finalization and user changes. The Timeline UI is not re-rendered on every playback tick.
- Added reset of the clear-history dialog result before each open to prevent stale confirmation state.
- Source-level responsive/performance review is complete (R6 T009); real-device profiling remains part of the consolidated R6 runtime pass.


## 26. R6 automated source verification

- Latest successful automated run: [50684830471](https://github.com/Katsuraz/Shatsu/actions/runs/50684830471)
- Tested source commit: 91c72128512c0e4013648b7d0ee53efac28a5577
- Both `npm run check` and `npm test` passed, including the R4/R5 suites and Android file-picker source contract test.
- The subsequent branch commit 47debfac864e45789de6b134c2abf825986eccc3 changed planning documentation only; no source or tests changed after the successful run.
- R6 T008 is complete at source-review level; real screen-reader and assistive-technology verification remains in the runtime matrix.
- R6 T011 is complete for the integrated source head. Android Gradle compilation, Android WebView file-picker behavior and physical-device QA are not covered by this Node CI workflow.


## 27. R6 room action abuse controls and Android file validation

- Added participant-scoped rate limits in RoomStore: 120 authenticated actions per 10 seconds and 6 chat messages per 10 seconds. Limits are per participant token, not IP, so shared NAT users do not share a bucket.
- HTTP 429 responses include Retry-After: 10. Added deterministic RoomStore tests and HTTP response-header coverage. This does not solve unauthenticated room-create/join or catalog-search floods; those remain a documented proxy-aware rate-limit risk.
- Android file chooser now uses WebChromeClient.FileChooserParams.createIntent() and the matching static parseResult() API, filters by the HTML input's accept types, verifies the page's exact scheme/host/effective port, accepts only content:// results and checks that each selected URI can be opened before passing it to WebView.
- Node CI passed for the participant rate-limit implementation and HTTP 429 header test. The newest Android content-URI source-contract run is still in progress; no Android Gradle build has been run.


## 28. R6 latest exact-head CI result

- Latest successful branch-head workflow: [50685014270](https://github.com/Katsuraz/Shatsu/actions/runs/50685014270)
- Tested commit: 72770f676672c3fe968fcffcd9922461f0c3628f
- Both `npm run check` and `npm test` passed. This includes the Android file-picker source contract, R5 playback/history tests, server action rate-limit tests and the HTTP Retry-After assertion.
- The tested commit includes the Android readable-content-URI guard and all current source/test changes. Subsequent updates, if any, must trigger another exact-head run.
- R6 T011 is complete. Android Gradle compilation and manual desktop/Android/two-listener verification remain open.


## 29. R6 consolidated runtime QA preparation

- Added `specs/008-integrated-polish-qa/runtime-qa-matrix.md`, a single end-to-end checklist covering navigation, two-listener room synchronization/recovery, YouTube/Audius/Spotify playback, Library migration, Karaoke, Audio Studio, Sound Studio, Music Timeline, Android file selection/WebView lifecycle, accessibility and final regression.
- The matrix explicitly separates Node CI and Android compilation from real browser/device/two-listener evidence, and includes a result-recording format.
- R6 T016 (prepare the consolidated matrix) is complete. Runtime execution remains pending; no APK build was triggered, consistent with the existing authorization gate.
- Documentation commit: 5be6c63e1f328a097e9c915db344094307328f40.


## 30. Feature 009 product reset and Adventuring Ambient — 2026-12-21

- Feature 009 is the current product-direction source of truth and supersedes earlier multi-provider descriptions in this historical project-state log.
- Main references are now the Shatsu Music mod (identity, visual language and listening features) and Auralis (mobile music-app feature benchmark). The goal is to combine useful capabilities while keeping Shatsu's own identity.
- The active online music direction is YouTube Music only. Audius and Spotify are out of active user-facing scope; older implementation notes above describe historical code, not the target product.
- Added the new **Adventuring Ambient** experience to `specs/009-shatsu-music-experience/spec.md`, `plan.md` and `tasks.md`.
- The experience is designed as layered, themed soundscapes rather than a single loop. Initial worlds: Medieval Fantasy, Cyberpunk, Enchanted Forest, Ancient Ruins, Ocean Voyage, Desert Nomad, Snowbound, Cozy Tavern and Space Odyssey.
- Required behavior includes randomized weighted events, variation, anti-repeat memory, cooldowns and quiet gaps; near/mid/far layers; spatial placement and distance; environmental filtering/occlusion and reverb; stereo fallback; independently adjustable layers; vocal-safe adaptive mixing; saved custom mixes; low-distraction/low-power modes; and smooth transitions.
- Sound assets must be original or properly licensed with provenance recorded. Ambient audio is a separate Shatsu-owned layer and must never extract, capture, proxy or modify YouTube provider audio.
- Soundscapes are listener-local in rooms by default. Optional host suggestions cannot override another listener's local world or mix.
- Foreground/background behavior and audio focus remain a technical gate; no silent keep-alive, fake foreground service or claim of unsupported spatial/background playback.
- Spec commit: 7af80b4308b50c87530426dbe7a4f700ec5dbb7f. Plan commit: 27f82318b4c3968108340fd0c6eb2fc1ca1503f7. Task commit: c7a8a2a345d04b509365fd641e8750d274640573.
- This is specification and planning work only. No soundscape engine, audio assets, APK build, merge, deployment or release has been created.


## 31. Adventuring Ambient implementation research — 2026-12-21

- Added `specs/009-shatsu-music-experience/research-adventuring-ambient.md` with a researched technical architecture, audio graph, Android lifecycle, event scheduler, spatial/acoustic model, mixing policy, world schema, asset-license manifest, performance budgets, test strategy and implementation sequence.
- Source audit confirmed the current Android app is a Java Activity + remote WebView. The existing `RoomPlaybackService` is Audius-specific and must not be reused as the ambient engine.
- Recommended direction: native Android ambient service controlled by a narrow WebView bridge. Start with a bounded PCM mixer using Android audio output APIs; evaluate Oboe/AAudio as the higher-quality backend after profiling rather than introducing NDK complexity without evidence.
- Web Audio API remains useful for prototyping and desktop preview, but is not the production Android background owner.
- Spatial audio must degrade honestly: stereo panning/distance/filtering baseline, optional HRTF or Android Spatializer only when supported. No blanket claim of head-tracked 3D.
- Random event engine uses weighted pools, seeded deterministic scheduling, cooldowns, anti-repeat memory, concurrency caps, quiet gaps and slowly evolving scene states.
- Music/ambience balance is manual and conservative because Shatsu cannot capture or analyze YouTube Music audio. No audio extraction, capture, proxying or provider-audio processing.
- Added explicit asset provenance/license requirements, compact starter-pack budgets, and automated + physical-device QA criteria.
- Research documentation commit: d03282ca7d4631a2acf7e640b17e8bbbdf96a79e.
- No ambient engine, bundled audio assets, APK build, merge, deployment or release has been created.
