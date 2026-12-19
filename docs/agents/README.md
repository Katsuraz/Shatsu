# Shatsu agent system

A repository-local, ECC-inspired set of specialist agent playbooks for the Shatsu music-sharing app. The roles are adapted to this app's web/client, room-sync, provider, and local Sound Studio architecture.

These files are instruction profiles, not an installed agent runtime. They do not launch agents, install hooks, call paid models, or create background work. Codex and compatible coding agents can use the root `AGENTS.md`; other tools can load the relevant role file explicitly. In a single-assistant workflow, apply roles as sequential review perspectives and report that accurately.

## Roles

| Role | Use when | Expected output |
| --- | --- | --- |
| [planner](roles/planner.md) | Multi-file features, roadmap batches, refactors | Scope, acceptance criteria, dependencies, risks, verification plan |
| [architect](roles/architect.md) | Service boundaries, room sync, provider or audio architecture | Options, tradeoffs, lifecycle/state ownership, migration plan |
| [docs-lookup](roles/docs-lookup.md) | Unfamiliar APIs, browser/provider integrations, dependencies | Version-specific source-backed API findings |
| [tdd-guide](roles/tdd-guide.md) | Features and bug fixes | Reproduction, failing test, focused regression coverage |
| [build-error-resolver](roles/build-error-resolver.md) | CI, typecheck, bundling or test failures | First root diagnostic and minimal verified fix |
| [code-reviewer](roles/code-reviewer.md) | Every code change | Prioritized defects with file/line and concrete fixes |
| [typescript-reviewer](roles/typescript-reviewer.md) | TypeScript/JavaScript changes | Types, async behavior, browser lifecycle, runtime compatibility |
| [security-reviewer](roles/security-reviewer.md) | Auth, rooms, network, imports, storage, provider integrations | Threats, trust boundaries, mitigations |
| [refactor-cleaner](roles/refactor-cleaner.md) | Proven duplication or dead code | Safe cleanup plan with call-site and regression evidence |

## Recommended execution order

1. Read root `AGENTS.md`, current project state, package scripts, and relevant feature docs.
2. Use planner for substantial work; docs-lookup for unfamiliar APIs; architect only when a real boundary decision is needed.
3. Implement with tdd-guide. Resolve build failures with build-error-resolver.
4. Review all changes with code-reviewer and typescript-reviewer where relevant; add security-reviewer for trust-sensitive work.
5. Use refactor-cleaner only when evidence supports cleanup. Re-run affected checks after any review fix.
6. Update project state and report only verified results.

## Shatsu-specific non-negotiables

- Provider-owned music playback must remain provider-owned. Do not capture or re-stream it.
- Room events and synchronized playback state must be based on observed/authorized data.
- Sound Studio controls local UI cues only; do not imply a cross-provider music equalizer.
- Keep local settings local unless synchronization is explicitly designed and approved.
- Verify licenses and attribution for all bundled audio.
- Never claim an agent, test, build, or runtime check ran unless it actually did.
