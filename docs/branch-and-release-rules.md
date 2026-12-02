# Branch and release rules

The Lead DevSecOps Engineer owns the GitHub rulesets, required CI checks, cloud beta evidence, and release readiness. Keep all three protected branches PR-only. Require one independent approval, dismiss stale approvals when new changes land, and block force pushes and deletions. Admins and automation follow the same rules.

| Branch | Incoming PR | Required evidence |
| --- | --- | --- |
| `dev` | A same-repository `codex/<task>` or `feature/<task>` branch cut from the current `dev` | Run Docker PostgreSQL and the API locally. Record the commands and results in the PR. CI verifies the frozen install, type check, build, tests, and the API's liveness and readiness against Docker PostgreSQL. |
| `beta` | `dev` | Pass the CI checks and merge with a merge commit. Once cloud beta exists, deploy the candidate artifact and record its digest and cloud smoke-test outcome. Match production's runtime and service configuration while keeping credentials and data separate. |
| `prod` | `beta` | Pass the CI checks and merge with a merge commit. Require independently reviewed release approval and trusted evidence that the exact artifact digest passed cloud beta testing. Deploy that same digest to production when a deployment workflow exists. |

For feature work, fetch `origin/dev` and branch from it before editing. The branch author records local Docker testing in the PR and the reviewer checks the branch history and the evidence. Follow [the local setup](../README.md) once the API foundation is present.

Run `pnpm setup:hooks` once per clone. For code pushes, the pre-push hook checks the commit from a clean worktree using `pnpm verify:push`. A formatting, lint, type-check, build, test, coverage, or Docker k6 failure aborts the push. GitHub runs the same gate independently and requires a passing `API verification` check before a protected-branch merge.

Use Alpine-based Docker images. The performance gate requires the API image to be at most 128 MB and the API, PostgreSQL, and k6 images to total less than 1 GB. Keep the API container at 128 MiB RAM with swap disabled.

The initial rules bootstrap may merge a documentation and CI-only PR into the empty `dev` baseline. The CI exception is limited to those files and ends when application files exist on `dev`. Promotion PRs always require the application smoke test.

GitHub Actions publishes `Release route and evidence` and `API verification`. The production gate fails closed until trusted cloud beta evidence and release approval are wired into CI. A green local build, a label, or text in a PR description cannot satisfy that gate. Review CI changes as release policy changes. Recheck the active ruleset and required check source whenever the workflow or repository permissions change.
