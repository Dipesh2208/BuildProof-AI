# Modular monolith architecture

Apply the [engineering standards](engineering-standards.md) when designing or reviewing a module.

The backend lives in `apps/api`. Hono owns the HTTP boundary and translates requests into application calls. A standalone Nest application context assembles providers and handles lifecycle. PostgreSQL pooling and Drizzle are infrastructure concerns. Health routes are operational endpoints.

Add the first business context at `apps/api/src/modules/<context>`. Keep its business rules in `domain/`, use cases and ports in `application/`, and framework or storage adapters in `infrastructure/`. Expose its cross-module contract through the context's `index.ts`; consumers import that entry point. Hono routes translate HTTP inputs and outputs at the transport boundary.

## Module boundaries

- Keep the frontend, backend, delivery configuration, tests, and documentation in one repository. Deploy backend modules together as one application.
- Organize backend modules around bounded contexts identified during product discovery. Each module owns its business rules and data. Other modules use its public interfaces and leave its storage and private implementation under the owning module's control.
- Keep business rules in the domain layer, free of framework and infrastructure dependencies. The application layer coordinates use cases and transactions. Infrastructure implements persistence and external integrations. The backend entry point wires those implementations together.
- Declare cross-module dependencies in the module brief. Use explicit public interfaces for requests or events, and have affected module owners review contract changes.

## Module discovery and brief

The Lead Project Manager gathers the product's core user journeys with the leads. Identify clusters of business rules, vocabulary, and data ownership, then propose bounded contexts around them. Resolve overlapping ownership and record the initial module list before assigning production work.

Use this template for each proposed module:

| Field | Record |
| --- | --- |
| Purpose | User or business outcome, responsibilities, and scope boundaries. |
| Domain terms and invariants | Terms used in the context and rules that must always hold. |
| Public interfaces | Supported commands, queries, or events, their consumers, and expected behavior. |
| Data ownership | Business records the module controls and who needs access through its interfaces. |
| Dependencies | Other modules, external systems, and relevant trust boundaries. |
| System design | Key flows, transaction boundaries, likely failure modes, and recovery. |
| Ownership and specialist skills | Accountable leads and skills needed for each assignment. |
| Acceptance criteria | Observable results and the evidence required to accept the module. |

## Example module — Identity and Access

**Purpose and boundaries.** Sign users in and out, manage application sessions, and expose the authenticated actor to other modules. An external OpenID Connect provider handles user authentication. Each business module retains authorization decisions specific to the resources it owns.

**Domain, data, and interfaces.** Define external identity, authenticated actor, and application session. Link external identities by issuer and subject. A valid application session must identify a known actor, and invalidated sessions must prevent subsequent access. Identity and Access owns local identity mappings and application sessions. Its example public capabilities are starting sign-in, completing sign-in, signing out, and resolving the current actor.

**Acceptance criteria.** A successful sign-in establishes a session for the correct actor. A canceled or invalid identity response leaves the user signed out. Signing out invalidates the application session. A protected operation rejects unauthenticated requests, and its owning module enforces resource-level authorization.

| Handoff | Assignment and expected evidence |
| --- | --- |
| Project Manager to leads | Assign Backend the identity and session contract, Frontend the sign-in and sign-out experience, and DevSecOps the provider configuration. Assign QA the acceptance scenarios and Security the trust-boundary review. Confirm the interface before leads integrate their work. |
| Backend lead to identity specialist | Apply OAuth 2.0 and OpenID Connect knowledge to the provider integration, identity mapping, and session lifecycle. Return contract and integration evidence for success, invalid responses, and session invalidation. |
| Frontend lead to client integration specialist | Use the agreed identity contract to implement signed-in and signed-out states, cancellation, and accessible error feedback. Return browser test evidence. |
| DevSecOps lead to platform specialist | Use secrets-management and deployment skills to configure the provider integration per environment. Return configuration evidence with secret values excluded. |
| QA and Security leads to specialists | QA assigns identity-flow testing against the acceptance criteria. Security assigns review of identity validation, session handling, authorization boundaries, and sensitive configuration. Each lead returns findings and review evidence to the Project Manager. |

The Project Manager closes the example task when QA has verified the acceptance criteria, Security has signed off, and the delivery leads have resolved blocking findings.

The technology stack, identity provider, and production module list will be selected after product discovery.
