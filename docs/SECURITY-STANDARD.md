# Trips Norway permanent security standard

Applies to every development task, milestone and release. Read with [AGENTS.md](../AGENTS.md), [SEO-STANDARD.md](SEO-STANDARD.md) and the authoritative [security maintenance procedure](security-maintenance.md). This standard defines standing gates; the maintenance procedure defines how to perform maintenance safely. Preserve working functionality, the existing Next.js architecture and approved design. A recommendation or installed tool is not authorization to stage, commit, push, deploy, change credentials, provision resources or activate billing.

## Required development gates

| Gate | Permanent requirement |
| --- | --- |
| Focused review | Review each development diff, including new/untracked source, deletions, dependencies, permissions, instructions and configuration. Trace changed trust boundaries and keep patches scoped. Check the exact proposed file list before staging or committing; a dirty tree alone does not authorize reverting unrelated work. |
| Dependency checks | At development milestones run both the full dependency audit and production-only audit, plus relevant lint/types/tests/build and SEO/AEO regressions. Record source, affected version, applicability, fixes, nonzero exits and incomplete evidence. Follow security-maintenance.md; no automatic audit fixes, broad overrides or unrelated upgrades. |
| Gitleaks | Before **every Git push**, require a successful redacted local working-tree and available-history scan for the exact proposed revision. Re-run after material changes. Missing Gitleaks, scan errors, incomplete history or unresolved real findings are not a clean pass; stop the push and report the gap. This gate does not authorize a push. |
| Dependabot | Maintain dependency graph/Dependabot alert monitoring with an owner and regular triage, including development dependencies and supported Actions dependencies. Verify repository settings and notifications rather than assuming they are enabled. Distinguish alerts, security-update PRs and scheduled version-update PRs. Bot proposals never authorize merge or deployment. |
| Incremental audits | Use compatible private audit baselines to prioritize changed source, dependencies, configuration and newly reachable paths. Revalidate changed assumptions and unresolved findings; do not inherit a clean result merely because a commit hash matches. Keep coverage gaps visible. |
| Public release | Complete an explicitly scoped full security audit before public release, covering the complete intended release and its deployed/provider boundaries. Include actual deployment/provider assumptions, manual verification and unresolved-risk decisions. Local diff review, Gitleaks, audits or build success alone do not satisfy this gate. |
| Large AI audit budget | Before a large AI audit run, estimate target files/lines/units, generated-data exclusions, agents/passes, verification reserves, model/service costs where known, wall time, concurrency and stop conditions. Obtain owner approval for scope and limits before launching. Never silently exceed a budget or send private content to an unapproved external recipient. |
| Provider spend and abuse | Enforce server-side credentials, input/response limits, request deadlines, fixed outbound destinations, rate/concurrency quotas, bounded licence-compatible caches, circuit/cooldown behavior and graceful failures. Document freshness, per-account usage and cost ceilings. Do not bypass limits through demo servers, key/account rotation, retries or undeclared provider switching. |

## Gitleaks operation and private evidence

Use a reviewed, current Gitleaks binary from [the official project](https://github.com/gitleaks/gitleaks) or a verified package-manager source. Check its version/help before choosing commands. Installation is an explicit owner/tool-management action, not something this policy performs automatically.

For modern versions, the command families are `gitleaks dir` for files and `gitleaks git` for history. Use full redaction (`--redact=100`) and keep reports in a private, Git-excluded location, not public assets or logs. Typical commands, after checking installed help:

```powershell
gitleaks version
gitleaks dir . --redact=100 --no-banner --report-format=json --report-path .security-audit/gitleaks-worktree.json
gitleaks git . --log-opts="--all --full-history" --redact=100 --no-banner --report-format=json --report-path .security-audit/gitleaks-history.json
```

The owner must create the private report directory first. Review scanner scope/configuration and resource needs; preserve coverage of intended commit files, untracked source and relevant ignored first-party credential files. Exclude vendor/build bulk only through an explicit reviewed scanner configuration, never a blanket exemption for tests, JSON, environment files or all findings. Git ignore rules prevent accidental staging; they do not prove files were scanned or contain no secrets. History scanning covers available local refs, not unfetched/deleted/unreachable history. Record shallow-history/availability limitations; do not fetch or rewrite history without authorization.

Treat reports as sensitive even when redacted. Public summaries contain rule ID, safe path/line, classification and scan coverage/status only. Never print source snippets, matches, credentials, authentication state or ambient environment values. A candidate test credential needs source review and explicit classification; do not silence a real finding to make a check pass. Suspected exposure follows security-maintenance.md incident handling; credential rotation and history rewriting still require explicit approval.

## Installed Cloudflare Security Audit Skill

The owner's installed skill is `C:\Users\kewin\.agents\skills\security-audit\SKILL.md`, whose declared skill name is **security-audit**. Read the installed instructions before relevant security guidance, diff review or an approved full audit. Use bounded guidance/diff review for ordinary changes. Loading it must not automatically trigger unit-review agents, six-phase hunting, external probes or a full audit. Follow its evidence, isolation and private-baseline requirements within the user's authorized scope.

The installed skill is source-oriented; its availability is not proof that Cloudflare infrastructure was audited. Any Cloudflare/Vercel deployment review must explicitly identify the Trips Norway target and access permissions, remain read-only unless separately authorized, and keep **TillaLand completely separate**. No security task implies permission to modify DNS, Workers, R2, KV, D1, firewall/rate-limit rules, billing or other production resources.

## Private baselines and audit claims

Store audit baselines, findings, packets and scanner evidence outside public/Git-tracked paths, with appropriate owner-controlled access and backup. `.security-audit/` is locally ignored; ignore rules are not encryption or an access-control guarantee. Do not store raw secrets or GPS/private-plan histories there. Commit only a sanitized status/coverage summary if approved.

A usable audit baseline records tool/skill version or hash, scope, source refs and per-file content hashes, dependency state, deployment assumptions, findings/validation state, exclusions, evidence and date. An inventory/checkpoint hash manifest is **not** a completed audit or a compatible toolkit unit-review baseline. If no approved full baseline exists, say so; never manufacture a clean one or pass an inventory to a tool expecting validated audit findings. Follow the installed skill's current incremental procedure when an actual compatible baseline becomes available.

Before a large run, present the resource estimate and concrete limits first. Reserve independent validation and reporting capacity; record unexamined units and exhausted budgets as incomplete. A source-only review cannot certify remote configuration, commercial eligibility, provider access or live safety. A release review must address those limitations with authorized evidence and owner decisions.

## API, location and cost invariants

- State allowed callers before adding a route. Authenticate/authorize private operations and check ownership where needed. CORS/noindex, opaque client IDs and cache namespaces are not authentication. Internal service calls fail closed when required server secrets are absent.
- Keep credentials server-side and out of source, browser bundles, URLs, fixtures and logs. Never accept arbitrary outbound URLs, email headers or privileged identity from a browser body.
- Validate actual bytes read and external response shape; bound parsing, coordinates, geometry, time, memory, cache entries and concurrency. Avoid unrestricted polling and per-map-movement third-party POI calls. Keep provider-specific authentication, licensing, quotas and attribution independent.
- Document whether quotas are per-tab, process, account or deployment. In-memory development limits reset on restart and are not account-wide production enforcement. Public release needs reviewed shared abuse controls and spend ceilings; no paid service is enabled to satisfy a gate without explicit owner approval.
- Preserve production-disabled development previews and truthful unavailable/test/estimated/source data labels. No schematic lines presented as road routes or invented prices, availability, travel times, warnings or toll estimates.
- Browser geolocation requires explicit permission. Keep precise location history off by default; private plans and GPS must not enter shared caches, public artifacts, third-party analytics or logs. Saving/sharing and provider transfers need separate privacy/access review.

## Required reporting

For each milestone/checkpoint, state the exact reviewed scope and proposed files, exclusions, test/scan results, existing versus introduced issues, missing permissions/tools, unresolved risks and release blockers. Keep dated package counts, temporary exceptions and findings in task reports rather than this permanent policy. Do not claim monitoring, Gitleaks enforcement, full audit completion or a production fix without evidence.

References: [Gitleaks](https://github.com/gitleaks/gitleaks), [GitHub Dependabot quickstart](https://docs.github.com/en/code-security/tutorials/secure-your-dependencies/dependabot-quickstart), installed security-audit skill, and the project maintenance/SEO standards above.
