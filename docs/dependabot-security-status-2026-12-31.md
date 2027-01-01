# TRIPS-S2 / S2.1 — Dependabot monitoring status and proposals

Verification date: 2026-12-31. The initial TRIPS-S2 snapshot was at 15:48 CET (14:48 UTC); TRIPS-S2.1 activated automatic security updates at 16:47 CET (15:47 UTC), with final GitHub settings/alert verification at 16:50 CET and Vercel before/after comparisons immediately afterward. Scope: `olaitech/norway` and its existing Vercel project only. This is a focused settings/dependency review, not a full AI security audit, exploitability assessment or release approval. No other repository/project was queried in these tasks.

## Outcome and baseline

- Local origin: `https://github.com/olaitech/norway`.
- Local current branch and remote development branch: `feature/travel-planner`, SHA `a389293d607f8b9d8ef9b73918aa87abec98eb74`.
- Local `main`/cached `origin/main` and live remote `main`: `9177dd2fce5fca8a9ac439fdf815ddfd39b18fd1`.
- Live remote branch SHAs were read through GitHub API; no fetch, checkout, ref update or Git write was performed.
- Initial working tree and index were clean. Existing development history was preserved. The only intended local changes from this task are this report and `docs/security-maintenance.md`, both unstaged.
- GitHub CLI 2.96.0 authenticated successfully as `olaitech`; existing `repo`, `workflow`, `read:org`, `gist` scopes were preserved. GitHub MCP read of Norway also succeeded. No credentials were displayed or authentication changed.
- Runtime for read-only audits: Node 24.19.0, npm 11.4.2, Windows. Used `npm.cmd`; no execution-policy change, package installation or package update.

## Current verified remote settings

| Control | Before | After / evidence |
| --- | --- | --- |
| Dependency graph | GraphQL returned zero manifests; SBOM unavailable in the preceding investigation. | Enabled by the official vulnerability-alerts API. Later GraphQL returned three parseable manifests and SBOM export succeeded with 456 package records. |
| Dependabot alerts | Disabled; setting endpoint returned HTTP 404. | `PUT /repos/olaitech/norway/vulnerability-alerts` returned HTTP 204; subsequent GET returned HTTP 204. |
| Automatic security updates | `enabled: false`, `paused: false`; held during TRIPS-S2. | Enabled in TRIPS-S2.1: official `PUT /repos/olaitech/norway/automated-security-fixes` returned HTTP 204; GET returned `enabled: true, paused: false`; repository metadata also reports enabled. |
| Automatic merging | `allow_auto_merge: false`. | Preserved and reread as false. |
| Default branch / visibility | `main` / public. | Unchanged. Branch protection and authentication scopes were not modified. |
| Scheduled version updates | No Dependabot configuration. | No YAML created; proposal below only. |

The official [enable-vulnerability-alerts endpoint](https://docs.github.com/en/rest/repos/repos#enable-vulnerability-alerts) enables both dependency alerts and the dependency graph. No dependency-submission workflow or paid code-security feature was enabled.

GitHub detected these default-branch manifests:

- `package.json`
- `package-lock.json`
- `.github/workflows/quality-check.yml`

All three were parseable and not oversized. GraphQL still reported `dependenciesCount: 0` for each while the SBOM contained package records. Ingestion is observable, but these inconsistent counts and the alert discrepancy below prevent a complete-coverage claim. An empty early response during ingestion was not interpreted as zero vulnerabilities.

## Deployment and cost gate — owner verification resolved the enablement blocker

The existing default-branch workflow is `.github/workflows/quality-check.yml`. It runs on pushes to `main` and pull requests targeting `main`, including Dependabot PRs, using `ubuntu-latest`. It installs dependencies, runs lint, SEO/AEO checks and a Next.js build. It contains no deployment or auto-merge job. Existing install-fallback/lint-skip behavior remains unchanged. Latest inspected Actions runs predated this enablement; no new run was observed from enabling alerts.

Norway's Vercel MCP settings read succeeded and showed a canceled feature-branch deployment, but omitted the Ignored Build Step and production-branch configuration. A canceled historical build does not prove the current **Only build production** setting. Browser automation reported an unavailable access host; the native Chrome fallback failed with an expired continuation. No dashboard control was changed.

TRIPS-S2 correctly left automatic security updates disabled at that checkpoint. In TRIPS-S2.1, the owner explicitly reported visually verifying the Norway Vercel Ignored Build Step on **31 December 2026**, with **Only build production** selected, and authorized completion. Record this as owner-verified dashboard evidence, not independent MCP verification. The production baseline read through Vercel MCP targets `main`. No Vercel setting was changed. The owner confirmation resolved the enablement blocker; quotas, billing caps and every possible integration were not independently certified.

### TRIPS-S2.1 production baseline and monitoring

- Before activation, the latest production deployment was `dpl_2QpuhQv85pdEp9SVUpWyxtAW3fHM`, state `READY`, commit `9177dd2fce5fca8a9ac439fdf815ddfd39b18fd1` on `main`.
- `tripsnorway.com`, `www.tripsnorway.com`, `norway-olaitechs-projects.vercel.app` and `norway-git-main-olaitechs-projects.vercel.app` all pointed to that deployment. The www alias redirected to the apex with HTTP 308. Project-domain records showed both custom domains verified.
- Activation started a dynamic Actions run, [52993575971](https://github.com/olaitech/norway/actions/runs/52993575971), named `npm_and_yarn in /. for minimatch - Update #1842278562`. This is the Dependabot update job, distinct from the repository's Quality Check PR workflow.
- The Dependabot job completed **successfully** and automatically created [PR #4](https://github.com/olaitech/norway/pull/4), `chore(deps-dev): bump minimatch from 11.0.19 to 11.0.31`, targeting `main`. It is open, unmerged, with `auto_merge: null`. Its one changed file is `package-lock.json` (8 additions, 8 deletions); no manual PR was created and no PR change was applied locally.
- The resulting [Quality Check run 52993754234](https://github.com/olaitech/norway/actions/runs/52993754234) also completed **successfully**. Installation, lint, SEO/AEO checks and build all passed on the bot PR. This is remote PR CI evidence, not local dependency remediation approval or a full security audit.
- Vercel created one non-production Git record, `dpl_As2mz1hgEs7TidXqkpcXZjzyJevz`, for bot commit `5ac07d6ff523532c05cd830a153a5233ac4f1193`. It is **CANCELED**; deployment details link the cancellation to the Ignored Build Step documentation. No manual deployment/cancellation was performed.
- The Vercel alias inventory gained `norway-git-dependabot-npmandyarnminim-0d9f9a-olaitechs-projects.vercel.app`, pointing to that canceled record. It would be incorrect to claim the entire alias inventory was unchanged. All nine pre-existing aliases retained their observed deployment targets/redirects; the four production aliases listed above, including both custom domains, were unchanged. The latest production deployment remained `dpl_2QpuhQv85pdEp9SVUpWyxtAW3fHM`, `READY`, on main commit `9177dd2`.
- Future bot activity remains asynchronous; the task's bounded before/after observations do not establish continuous monitoring. No merges, manual deployments, Vercel-setting changes or paid activations occurred.

Dependabot's standard update jobs are free of included Actions-minute usage; this public repository's standard GitHub-hosted CI compute is also free under the documented policy. Storage, larger/self-hosted runners and provider-specific preview resources can have separate costs. Ignored Vercel deployments can still consume deployment/concurrency quotas. No account-wide budget, plan or spend cap was certified, no paid service was activated, and no zero-cost preview guarantee is made. Sources: [Dependabot runners](https://docs.github.com/en/code-security/concepts/supply-chain-security/dependabot-on-actions), [Actions billing](https://docs.github.com/en/billing/concepts/product-billing/github-actions), [Vercel ignored builds](https://vercel.com/docs/project-configuration/project-settings).

## Actual alert snapshot and remaining findings

After graph ingestion became visible, paginated open-alert retrieval succeeded. TRIPS-S2.1 reread the alerts after activation; the returned counts remained:

| Severity | Open alerts returned |
| --- | ---: |
| Critical | 0 |
| High | 0 |
| Medium | 1 |
| Low | 0 |

These are actual returned alert counts at this checkpoint, not a complete vulnerability count. GitHub returned [alert #1](https://github.com/olaitech/norway/security/dependabot/1):

| Advisory | Package/version | Scope / relationship | First patched version |
| --- | --- | --- | --- |
| GHSA-p9q2-3w37-w9wr, medium | `minimatch@11.0.19`, `package-lock.json` | Development / transitive, as reported by GitHub | `11.0.25` |

No Dependabot PRs, open or closed, were returned in the initial TRIPS-S2 snapshot. Automatic security PR generation was disabled then and is now enabled; PR #4 in the TRIPS-S2.1 monitoring section above supersedes that historical PR snapshot. The alert remains open on default branch `main`; an unmerged bot fix does not remediate main or the feature branch. Alert notifications and owner delivery preferences were not tested.

The GitHub advisory API and local npm audit also establish these unresolved version matches:

| Advisory | Affected locked package | Affected range | First patched version |
| --- | --- | --- | --- |
| [GHSA-p9q2-3w37-w9wr](https://github.com/advisories/GHSA-p9q2-3w37-w9wr), medium | `minimatch@11.0.19` | `>=11.0.0 <11.0.25` | `11.0.25` |
| [GHSA-69rp-mmxg-f33g](https://github.com/advisories/GHSA-69rp-mmxg-f33g), medium | `minimatch@11.0.19` | `>=11.0.0 <=11.0.22` | `11.0.23` |
| GHSA-69rp-mmxg-f33g, medium | `@isaacs/nonrecursive-glob-match@1.1.9` | `>=1.0.1 <=1.1.10` | `1.1.11` |

There are two distinct advisories and three package/advisory matches. Both affected packages are development/transitive dependencies. CPU exhaustion requires untrusted glob-pattern compilation; the memory issue can involve untrusted strings against fixed reused patterns. Public-application reachability/exploitation was not demonstrated. Development/CI dependencies are still security-relevant. The memory advisory had not appeared in the returned GitHub alert snapshot; do not dismiss it or infer a clean result from that omission.

## Local versus remote comparison

| Scope | Ref | minimatch | nonrecursive-glob-match |
| --- | --- | --- | --- |
| Local working tree | Initial clean checkout | `11.0.19` | `1.1.9` |
| Local feature branch commit | `a389293` | `11.0.19` | `1.1.9` |
| Live remote feature branch | `a389293` | `11.0.19` | `1.1.9` |
| Live remote default/production branch | `9177dd2` | `11.0.19` | `1.1.9` |

Each row was inspected independently. The affected minimatch instance is nested at `node_modules/@typescript-eslint/typescript-estree/node_modules/minimatch`; the separate root `minimatch@3.1.5` is outside these two advisory ranges. The full manifests/lockfiles are not claimed identical across feature and main. Dependabot default-branch analysis does not audit local development or prove the deployed production dependency tree.

Local read-only audit results:

| Command | Exit | Critical | High | Moderate | Low |
| --- | ---: | ---: | ---: | ---: | ---: |
| `npm.cmd audit --json --ignore-scripts` | 1 | 0 | 0 | 2 | 0 |
| `npm.cmd audit --omit=dev --json --ignore-scripts` | 0 | 0 | 0 | 0 | 0 |

The full audit counts vulnerable packages, not unique advisories; npm calls this severity moderate, while GitHub calls it medium. Both audits were repeated during TRIPS-S2.1 with the same counts/exits. Production-only zero means no reported production advisory matches in this audit, not absence of all security defects. No audit fix or local install ran.

## Proposed configuration — review before creating YAML

Proposed path on default branch: `.github/dependabot.yml`. This document embeds a proposal only; no YAML file has been created. No `target-branch` is set, so security configuration remains applicable to the default branch. Patch groups do not guarantee compatibility: human review and regressions remain mandatory. Minor and major updates are left ungrouped, producing individual proposals. There is no auto-merge option in this configuration; the repository setting stays disabled.

```yaml
version: 2

updates:
  - package-ecosystem: "npm"
    directory: "/"
    schedule:
      interval: "weekly"
      day: "monday"
      time: "08:00"
      timezone: "Europe/Oslo"
    open-pull-requests-limit: 3
    groups:
      compatible-patches:
        applies-to: "version-updates"
        patterns: ["*"]
        update-types: ["patch"]
      security-patches:
        applies-to: "security-updates"
        patterns: ["*"]
        update-types: ["patch"]

  - package-ecosystem: "github-actions"
    directory: "/"
    schedule:
      interval: "weekly"
      day: "monday"
      time: "08:30"
      timezone: "Europe/Oslo"
    open-pull-requests-limit: 2
    groups:
      compatible-patches:
        applies-to: "version-updates"
        patterns: ["*"]
        update-types: ["patch"]
      security-patches:
        applies-to: "security-updates"
        patterns: ["*"]
        update-types: ["patch"]
```

The limits above control version-update PRs; security PRs have a separate fixed limit of ten. Security updates are event-driven once enabled, independent of the Monday version schedule; YAML alone does not enable the repository security-update setting. Security fixes requiring minor/major changes remain individual PRs. Official references: [options](https://docs.github.com/en/code-security/reference/supply-chain-security/dependabot-options-reference), [security updates](https://docs.github.com/en/code-security/how-tos/secure-your-supply-chain/secure-your-dependencies/configure-security-updates).

## Separate remediation proposal — approval required

1. Reconfirm the intended maintenance branch and baseline, preserving the feature work. Keep the two package fixes separate from monitoring/YAML approval and from any production delivery decision.
2. Prefer a narrowly scoped npm lockfile resolution within existing parent ranges, without adding direct dependencies, blanket overrides, unrelated major updates or hand-editing node_modules. `@typescript-eslint/typescript-estree@8.76.0` accepts `minimatch:^11.0.1`; the current minimatch accepts the matcher at `^1.1.8`.
3. npm registry metadata currently reports `minimatch@11.0.31` and `@isaacs/nonrecursive-glob-match@1.1.14`. These satisfy the existing semver constraints and exceed the two advisory floors. GitHub's current published-advisory queries for those exact versions returned no matches. This is a candidate patch target, not a verified installation or guarantee against unknown defects.
4. The minimum minimatch target `11.0.25` is published, accepts Node `20 || >=22`, and depends on matcher `^1.1.13` and brace-expansion `^5.1.6`; the current `11.0.31` uses matcher `^1.1.14` and brace-expansion `^5.1.6`. The standalone minimum matcher `1.1.11` is published but should not be forced below the selected minimatch's dependency minimum. Review necessary brace-expansion/bundled changes. The installed Node 24 runtime meets minimatch's declared engine range.
5. After approval, verify published artifacts, source/integrity, lifecycle scripts and bundled matcher contents; reproduce in an isolated script-disabled installation before any necessary approved scripts. Inspect the full tree/lockfile diff and ensure the unrelated minimatch 3.x family remains outside the patch scope unless separate evidence requires it.
6. Repeat full and production audits, lint, TypeScript/build, the relevant planner/regression checks, SEO/AEO and applicable accessibility/performance checks per `security-maintenance.md`. Record discrepancies, regressions and manual/provider gates. No passing check authorizes a Git write or release; Gitleaks and exact-revision approval remain required before any separately approved push.

No local remediation command was executed, no local package was installed, and no local dependency file changed. Dependabot separately proposed a remote lockfile update in PR #4; merging/applying that proposal requires owner approval and the maintenance gates above.

## Remaining blockers and validation boundaries

- The owner verified Vercel **Only build production** on 2026-12-31 and authorized automatic security updates. Preserve that setting; reassess preview/integration costs and quotas before separately approved scheduled version updates. No paid activation or Vercel change is authorized.
- Reconcile graph manifest dependency counts, the missing memory-advisory alerts, and owner notifications; retain local audit coverage meanwhile.
- Obtain approval before dependency remediation, adding YAML, staging, committing, pushing, manual PR creation, merging or deployment.
- Documentation/settings-only work did not require application builds, browser regressions or SEO reconstruction; these were not rerun. No full AI audit, release certification or production fix is claimed.
- Final focused documentation diff review and `git diff --check` passed. Git reported only its normal LF-to-CRLF conversion warning. Only the two authorized documentation files changed and remained unstaged; HEAD, dependency files and the workflow were unchanged. The new report also received a separate trailing-whitespace/conflict-marker check.
