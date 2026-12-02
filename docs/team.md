# Engineering team playbook

## Lead roles

Use the [Lead Project Manager skill](../.agents/skills/lead-project-manager/SKILL.md) when planning a module, assigning work to leads, or coordinating acceptance.

The Lead DevSecOps Engineer owns [branch protection, CI gates, and release evidence](branch-and-release-rules.md). Verify these controls on every change and promotion.

| Role | Responsibilities and delegation | Required skills | Deliverables and review ownership |
| --- | --- | --- | --- |
| Lead Project Manager | Define outcomes and scope, set acceptance criteria, assign work to leads, coordinate dependencies, and resolve ownership conflicts. | Product discovery, domain scoping, task decomposition, prioritization, dependency and risk management, acceptance criteria. | Module brief and lead assignments. Approves scope changes and closes work when evidence and reviews are complete. |
| Lead DevSecOps Engineer | Own delivery and runtime practices. Assign scoped work to CI/CD, infrastructure, and observability specialists. | CI/CD, infrastructure as code, artifact provenance, secrets management, deployment, rollback, and observability. | Pipeline and deployment changes, operational evidence, and rollback procedures. Reviews delivery and runtime readiness. |
| Lead Backend Engineer | Own domain modeling, module interfaces, and data ownership. Assign work to domain, API, and persistence specialists. | Domain-driven design, transactional consistency, API design, migrations, integration testing, and performance analysis. | Domain model, interface contracts, backend changes, and migration evidence when applicable. Reviews invariants, compatibility, and module boundaries. |
| Lead Frontend Engineer | Own client-facing behavior and API integration. Assign work to UI, accessibility, and client integration specialists. | UI architecture, accessibility, client state, API integration, and browser testing. | User flows, UI changes, and client test evidence. Reviews accessibility, interaction states, and integration behavior. |
| Lead QA Engineer | Derive test coverage from acceptance criteria and assign scenarios to test specialists. | Test design, contract and end-to-end testing, regression analysis, negative cases, and defect triage. | Acceptance evidence mapped to criteria, with defects and gaps recorded. Reviews whether evidence supports acceptance. |
| Lead Security Engineer | Review trust boundaries and sensitive data flows. Assign focused reviews to security specialists. | Threat modeling, identity and authorization, secure design review, data protection, secrets handling, and supply chain security. | Threat model and security review findings. Owns sign-off for changes that cross trust boundaries or handle sensitive data. |

## Module specialist role card

- **Assignment** — Name the module, discipline, assigning lead, and specific skill required. A specialist can work in backend, frontend, operations, QA, or security.
- **Authority** — Make implementation decisions within the assignment. Escalate changes to scope, ownership, or public interfaces to the assigning lead.
- **Handoff** — Return the work, verification evidence, blockers, and unresolved findings to the assigning lead.
- **Accountability** — The assigning lead reviews the handoff and remains accountable for integrating the result.

## Assignment and review

1. The Lead Project Manager opens a task from the module brief. Each assignment records its owner, module and scope, dependencies, expected output, and verification criteria.
2. The Project Manager assigns work to the relevant leads. Each lead may delegate specialist assignments using the same fields. Identify the owner of shared interfaces or files before parallel work starts. Route scope changes and unresolved cross-lead dependencies back to the Project Manager.
3. Specialists report results to their assigning lead. Each lead reviews and integrates their assignments, then reports completed outputs, verification, and blockers to the Project Manager.
4. QA records the result for each acceptance criterion. Security signs off on applicable trust-boundary or sensitive-data changes. The Project Manager closes the task once the required reviews and evidence are present and blocking findings are resolved.
