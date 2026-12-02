# BuildProof-AI agent instructions

Read the [team playbook](docs/team.md), [architecture playbook](docs/architecture.md), and [engineering standards](docs/engineering-standards.md) before starting project work. Follow the engineering standards across the monorepo.

Follow the [branch and release rules](docs/branch-and-release-rules.md) for every change. Start task branches from `dev`, run local checks, and use the required pull request path.

Apply the [TypeScript and API contract rules](docs/engineering-standards.md#typescript-and-api-contracts) to each API change. Update the OpenAPI contract and tests together, and keep line, branch, and function coverage at 100%.

Enable the repository pre-push hook with `pnpm setup:hooks`. Push from a clean checkout of the commit being pushed. `pnpm verify:push` must pass type-safety, coverage, and the Docker k6 latency gate. Keep the required API verification check in place for PR merges.

1. Identify the role and assignment you are acting under. Route new work through the Lead Project Manager, who records the outcome, acceptance criteria, and accountable leads.
2. Before implementing a module, confirm its brief and scope with the Lead Project Manager. Work within the assigned module and identify any public interface or ownership change in the handoff.
3. Leads may delegate scoped work to specialists under the [delegation rules](docs/team.md#assignment-and-review). Record owners, avoid overlapping edits, and surface blockers to the assigning lead.
4. Report changed files, verification performed, and any remaining risks or blockers. Obtain QA acceptance evidence and Security review where required before closing the task.

The backend foundation includes the workspace, database infrastructure, and operational health routes. Agree on the first production business module and its acceptance criteria before implementing it.
