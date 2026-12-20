# R6 — Integrated Polish and Consolidated QA Plan

## Phase A — Final source audit
- Review R1–R5 integration points and route ownership.
- Review room/server security and the Android WebView bridge.
- Confirm local file handling and privacy boundaries.
- Review all known limitations and document accepted residual risks.

## Phase B — Android integration
- Add WebChromeClient.onShowFileChooser support for local text/audio inputs.
- Preserve content/file access restrictions and user-gesture boundaries.
- Verify cancel/reselect behavior and file URI lifecycle.
- Build debug APK only after all source integration is complete and the user authorizes the consolidated build.

## Phase C — Accessibility and performance
- Review route focus, dialogs, labels, keyboard access, screen-reader output, contrast and reduced motion.
- Review Audio Studio memory limits and file cleanup.
- Review Timeline localStorage bounds and UI rendering at the maximum event count.
- Review mobile viewport, fullscreen and Android Back handling.

## Phase D — Consolidated verification
- Run npm run check and npm test on the exact final branch head.
- Run Android Gradle debug build in CI when authorized.
- Record exact CI run IDs, commit SHA, artifact and build result.
- Execute desktop browser, Android WebView and two-listener test matrix once, not as repeated incremental builds.
- Fix all critical/high findings and rerun the consolidated automated suite.

## Phase E — Handoff
- Update PROJECT_STATE.md with evidence, remaining runtime limitations and exact artifact references.
- Present test results and ask before any release/deploy/merge action.
- Keep production and public release actions disabled until explicitly authorized.

## Guardrails

- Do not create incremental APKs during feature development.
- Do not trigger production deploys or publish a release.
- Do not add dependencies, accounts, analytics or server persistence without approval.
- Treat Android file picker, Web Audio and provider playback as runtime-dependent until verified on-device.
