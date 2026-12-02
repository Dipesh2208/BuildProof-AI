# API test scenarios

| Contract or behavior | Automated evidence |
| --- | --- |
| Liveness returns 200 with the published JSON and cache header | Contract test checks the generated OpenAPI document and the HTTP response, even when PostgreSQL is unavailable. |
| Readiness returns 200 or 503 with the published JSON and cache header | Contract test covers success, failure, redaction of database details, and recovery. CI also runs a readiness smoke test with Docker PostgreSQL. |
| Swagger UI and OpenAPI reflect the API contract | Tests verify both enabled endpoints, the OpenAPI version, all documented health operation responses, and Swagger's spec reference. |
| API docs are disabled by default and in production | Tests exercise default and production configuration, including a production attempt to enable docs, and verify both disabled endpoints return 404. |
| Startup and shutdown handle errors | Tests cover invalid ports and database configuration, listener conflicts, both shutdown signals, database pool closure, and safe logs. |
| Health routes meet the Docker performance budget | k6 checks both routes under load, with at least 50 samples per endpoint, no failed requests, and p50 ≤ 50 ms, p88 ≤ 100 ms, p95 ≤ 150 ms. The gate runs before push and in required CI. |

The health operations accept no input, and the current operations require no authentication. Input validation, resource boundaries, and authorization tests apply when routes introduce those behaviors.
