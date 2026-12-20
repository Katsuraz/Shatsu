# Shatsu Project Constitution

## Core principles

1. **Provider playback stays provider-owned.** Room synchronization may share track identity and observed timeline/state, but Shatsu must not capture, proxy, extract, re-stream, or alter provider music audio.
2. **Local UI audio stays local.** Sound Studio controls only Shatsu-generated interface feedback. Sound preferences are device-local unless a separately reviewed product decision changes that boundary.
3. **Preserve existing behavior and data.** Prefer small, reviewable changes that reuse current architecture, APIs, event contracts, dependencies, and established test conventions. Avoid unrelated rewrites and unnecessary dependencies.
4. **Privacy and security by default.** Do not add telemetry, analytics, external data transfers, credentials, cookies, or private user data without explicit approval. Validate and bound untrusted inputs and never trust client-supplied room roles.
5. **Evidence before claims.** Distinguish source review, automated tests, CI, browser validation, and user runtime testing. Never report a test, build, deployment, or agent execution without evidence.
6. **Licensing is a release requirement.** Every bundled third-party audio asset must have documented source, license, redistribution permission, and required attribution. Prefer original app-owned assets when provenance is uncertain.
7. **Accessible, resilient UX.** Interactive features must support keyboard operation, visible focus, meaningful labels, responsive layouts, and graceful fallback when browser capabilities or storage are unavailable.
8. **Review before release.** Multi-file changes require scoped acceptance criteria, regression coverage, code review, security/privacy review where relevant, and exact CI evidence. Do not merge, deploy, or publish without explicit authorization.

## Technical constraints

- Runtime is the existing Node.js application and browser-based frontend; preserve the current dependency-light architecture unless a documented need justifies a change.
- Use existing npm scripts: `npm run check` and `npm test`.
- Keep browser audio behind the Sound Studio service and catalog; UI components must not create independent audio engines.
- Treat the root `AGENTS.md`, existing architecture, and feature documentation as repository context, not as permission to invent behavior.

## Workflow

For each substantial feature: Specify → Clarify → Plan → Checklist → Tasks → Analyze → Implement → Converge. Review generated artifacts together before implementation. Work in grouped batches and defer consolidated user-facing builds and manual runtime testing until the agreed feature scope is integrated.

## Governance

This constitution records existing repository constraints and agreed working rules. Amend it only when a deliberate project decision changes a principle or technical boundary.
