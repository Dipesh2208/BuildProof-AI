# BuildProof-AI

BuildProof-AI is an AI-native monorepo with a modular monolith and domain-driven design. The API in `apps/api` uses Hono for HTTP, NestJS for module composition, and Drizzle with a shared node-postgres pool.

## Run locally

Use Node.js 24 LTS, pnpm 11.16.0, and Docker Compose. From the repository root, copy `.env.example` to `.env` and run:

```sh
pnpm install --frozen-lockfile
pnpm setup:hooks
docker compose up -d --wait
pnpm dev
```

`GET /health/live` on port 3000 returns 200 while the API is serving. `GET /health/ready` returns 200 when PostgreSQL responds and 503 when it is unavailable. Use `docker compose stop postgres` to check the outage response and `docker compose up -d --wait` to check recovery.

With `API_DOCS_ENABLED=true` and `APP_ENV=local` or `APP_ENV=beta`, the API serves Swagger UI at `/docs` and the generated OpenAPI 3.1 document at `/openapi.json`. Local setup enables this in `.env.example`. Beta can use `NODE_ENV=production` to match the production runtime. Set `APP_ENV=production` for production, where both endpoints are disabled.

Run `pnpm verify` to check formatting, lint, type-check, build, and test the workspace. Tests enforce 100% line, branch, and function coverage for API source. Run `pnpm build` followed by `pnpm start` to serve the compiled API. Set `DATABASE_URL` in the environment for a deployed instance. The Compose database credentials are for local development.

## Push gate

Use a running Linux Docker daemon and Docker Compose v2. The pre-push hook and CI run `pnpm verify:push` against the commit being pushed. It runs `pnpm verify` followed by `pnpm verify:performance`.

The API, PostgreSQL, and k6 use Alpine-based images. The push gate measures the three runtime images using Docker image inspection and requires an API image of at most 128 MB and a combined size below 1 GB. It sums their reported sizes before layer deduplication and excludes builder images and build cache.

The performance stack limits API RAM to 128 MiB and PostgreSQL RAM to 256 MiB with swap disabled. Both containers have read-only root filesystems and less than 5 GB of total memory-backed temporary writable space across their explicitly sized scratch and shared-memory mounts.

k6 runs five virtual users for 15 seconds and reports p50, p88, and p95 for each health endpoint. Pushes require at least 50 requests per endpoint, zero failed requests or status checks, and latency at or below 50 ms, 100 ms, and 150 ms respectively.

## Project playbooks

- [Agent instructions](AGENTS.md) explain how to start and verify work in this repository.
- [Team playbook](docs/team.md) defines the six leads, module specialists, and how work moves through review.
- [Architecture playbook](docs/architecture.md) defines module boundaries, provides a module brief template, and walks through an Identity and Access example.
- [Engineering standards](docs/engineering-standards.md) define system design, naming, security, and accessibility requirements.
