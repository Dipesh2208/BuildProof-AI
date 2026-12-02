# Engineering standards

## System design and DDD

- Use the [architecture playbook](architecture.md) to define bounded contexts, shared domain vocabulary, module-owned data, and public contracts. Document key request and data flows, transaction boundaries, and what happens when a dependency fails or a request is retried.
- Record consequential decisions with the context, chosen approach, alternatives, and tradeoffs. Include relevant performance, reliability, and recovery expectations in acceptance criteria.
- Apply SOLID at the boundaries that need it. Give components a clear responsibility, keep interfaces focused on their callers, preserve behavioral contracts when implementations are substituted, and put dependency abstractions where higher-level policy needs them. Add extension points for demonstrated variation.
- Use repositories for aggregate persistence where needed, adapters at external boundaries, and strategies for genuinely interchangeable behavior. Explain what a pattern solves when it adds indirection. Keep business rules independent of infrastructure.

## Naming

- Use the bounded context’s domain terms consistently in briefs, public contracts, and implementation. Choose names that describe business intent.
- Use lowercase kebab-case for module directories and ordinary Markdown filenames. Keep conventional entry points such as `README.md`, `AGENTS.md`, and `SKILL.md`.
- Name commands and use cases with verb phrases such as “Approve submission.” Name domain events as past-tense facts such as “Submission approved.” Apply the selected language’s casing conventions when the stack is chosen.

## Security

- Use the [OWASP Top 10:2025](https://top10.owasp.org/) for web risk review and [OWASP ASVS 5.0.0](https://asvs.owasp.org/) to select verifiable controls. Record applicable controls and evidence in the module review.
- Identify trust boundaries and sensitive data flows. Enforce authorization server-side at the resource boundary, grant least privilege, validate untrusted input, and handle sensitive configuration through approved secret stores. Exclude credentials, tokens, and sensitive data from logs and user-facing errors.
- Have the Lead Security Engineer review changes that cross trust boundaries or handle sensitive data. Record unresolved findings and their owners before acceptance.

## TypeScript and API contracts

- Enable strict TypeScript, unchecked index protection, and exact optional property types in application and test code. Avoid explicit `any`, explicit `unknown`, unsafe assertions, and type-check suppressions. Inferred untrusted values at the HTTP boundary must pass runtime schema validation before they enter application or domain code.
- Define each HTTP operation in Hono with runtime schemas and generate OpenAPI 3.1 from those definitions. Document the statuses actually returned, their response bodies, and required headers. Enable Swagger UI and the OpenAPI endpoint in local and beta configuration. Keep both disabled in production.
- Maintain the [API test scenario matrix](api-test-matrix.md). For each documented status, assert the response schema and required headers. Cover invalid inputs, boundary values, permissions, dependency failure, and recovery where applicable. QA maps the scenarios to acceptance criteria, marking cases that do not apply. CI requires 100% line, branch, and function coverage across the API source.

| Status | Use |
| --- | --- |
| 200, 201, 202, 204 | Successful result, resource created, accepted for asynchronous processing, or success without a response body, respectively. |
| 400, 422 | Malformed input, or well-formed input that fails semantic validation. |
| 401, 403, 404 | Authentication required, permission denied, or resource unavailable at the requested URI. Include `WWW-Authenticate` with 401. |
| 409, 429 | Conflict with current resource state, or request rate exceeded. Include `Retry-After` when the server knows when to retry. |
| 500, 503 | Unexpected server failure, or temporary service unavailability. Keep response details safe to disclose. |

Follow [HTTP Semantics](https://www.rfc-editor.org/info/rfc9110/) and [RFC 6585](https://www.rfc-editor.org/rfc/rfc6585#section-4) for status semantics.

## Accessibility

- Target [WCAG 2.2 Level AA](https://www.w3.org/TR/WCAG22/) for web interfaces. Use semantic controls, accessible names and error messages, keyboard-operable interactions, visible focus, and sufficient contrast.
- For affected user flows, Frontend and QA record applicable automated checks alongside manual keyboard and screen reader checks. Map findings to acceptance criteria and resolve blocking issues before closure.
