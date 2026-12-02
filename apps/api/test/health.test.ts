import assert from 'node:assert/strict';
import { test } from 'node:test';
import { z } from 'zod';
import { createHttpApp } from '../src/http-app.js';

const documentedResponse = z.object({
  headers: z.object({
    'Cache-Control': z.object({
      schema: z.object({
        type: z.literal('string'),
        enum: z.tuple([z.literal('no-store')]),
      }),
    }),
  }),
  content: z.object({
    'application/json': z.object({
      schema: z.object({
        type: z.literal('object'),
        required: z.tuple([z.literal('status')]),
        properties: z.object({
          status: z.object({
            type: z.literal('string'),
            enum: z.tuple([z.string()]),
          }),
        }),
      }),
    }),
  }),
});

const document = z.object({
  openapi: z.literal('3.1.0'),
  paths: z.record(
    z.string(),
    z.object({
      get: z.object({ responses: z.record(z.string(), documentedResponse) }),
    }),
  ),
});

test('health responses match every published status, body, and cache header', async () => {
  let attempts = 0;
  let available = true;
  const app = createHttpApp(() => {
    attempts += 1;
    return available
      ? Promise.resolve()
      : Promise.reject(new Error('private database details'));
  }, true);

  const specification = await app.request('/openapi.json');
  assert.equal(specification.status, 200);
  const spec = document.parse(await specification.json());
  assert.deepEqual(Object.keys(spec.paths).sort(), [
    '/health/live',
    '/health/ready',
  ]);
  assert.deepEqual(
    Object.keys(spec.paths['/health/live']?.get.responses ?? {}),
    ['200'],
  );
  assert.deepEqual(
    Object.keys(spec.paths['/health/ready']?.get.responses ?? {}),
    ['200', '503'],
  );

  async function check(path: string, status: number, value: string) {
    const contract = spec.paths[path]?.get.responses[String(status)];
    assert.ok(contract);
    const response = await app.request(path);
    assert.equal(response.status, status);
    assert.match(
      response.headers.get('content-type') ?? '',
      /^application\/json/,
    );
    assert.equal(
      response.headers.get('cache-control'),
      contract.headers['Cache-Control'].schema.enum[0],
    );
    const [documentedStatus] =
      contract.content['application/json'].schema.properties.status.enum;
    assert.equal(documentedStatus, value);
    const payload = z
      .strictObject({ status: z.literal(documentedStatus) })
      .parse(await response.json());
    assert.deepEqual(payload, { status: value });
  }

  await check('/health/live', 200, 'ok');
  assert.equal(attempts, 0);
  await check('/health/ready', 200, 'ok');
  available = false;
  await check('/health/ready', 503, 'unavailable');
  await check('/health/live', 200, 'ok');
  assert.equal(attempts, 2);
  available = true;
  await check('/health/ready', 200, 'ok');
  assert.equal(attempts, 3);
});

test('Swagger points to the generated document when enabled', async () => {
  const app = createHttpApp(() => Promise.resolve(), true);
  const response = await app.request('/docs');
  assert.equal(response.status, 200);
  assert.match(response.headers.get('content-type') ?? '', /^text\/html/);
  assert.match(await response.text(), /\/openapi\.json/);
});

test('documentation endpoints are absent when disabled', async () => {
  const app = createHttpApp(() => Promise.resolve(), false);
  for (const path of ['/docs', '/openapi.json']) {
    assert.equal((await app.request(path)).status, 404);
  }
  assert.equal((await app.request('/health/live')).status, 200);
});
