import assert from 'node:assert/strict';
import { createServer, type Server } from 'node:http';
import { once } from 'node:events';
import { setImmediate } from 'node:timers/promises';
import { test } from 'node:test';
import { Logger } from '@nestjs/common';
import { Pool } from 'pg';
import { startApi } from '../src/api.js';
import { runCli } from '../src/cli.js';
import { Database } from '../src/database/database.module.js';

function listenerUrl(server: Pick<Server, 'address'>): string {
  const address = server.address();
  assert.ok(address && typeof address !== 'string');
  return `http://127.0.0.1:${address.port}`;
}

test('database executes readiness, reports idle errors safely, and closes its pool', async (t) => {
  const pool = new Pool();
  const query = t.mock.method(pool, 'query', async () => ({ rows: [] }));
  const warn = t.mock.method(Logger.prototype, 'warn', () => undefined);
  const database = new Database(pool);
  await database.checkConnection();
  assert.equal(query.mock.callCount(), 1);
  pool.emit('error', new Error('private database details'));
  assert.deepEqual(warn.mock.calls[0]?.arguments, [
    'Idle PostgreSQL connection failed',
  ]);
  await database.onModuleDestroy();
  assert.equal(pool.ended, true);
});

test('the API listener serves health and tears down the Nest context', async (t) => {
  const previousUrl = process.env.DATABASE_URL;
  process.env.DATABASE_URL = 'postgresql://localhost:1/postgres';
  t.after(() => {
    if (previousUrl === undefined) delete process.env.DATABASE_URL;
    else process.env.DATABASE_URL = previousUrl;
  });
  const api = await startApi(0, false);
  const url = listenerUrl(api.server);
  try {
    assert.equal((await fetch(`${url}/health/live`)).status, 200);
    assert.equal((await fetch(`${url}/health/ready`)).status, 503);
  } finally {
    await api.close();
  }
  assert.equal(api.server.listening, false);

  const closed = await startApi(0, false);
  await new Promise<void>((resolve) => closed.server.close(() => resolve()));
  await assert.rejects(closed.close(), { code: 'ERR_SERVER_NOT_RUNNING' });

  const reserved = createServer().listen(0);
  await once(reserved, 'listening');
  const address = reserved.address();
  assert.ok(address && typeof address !== 'string');
  try {
    await assert.rejects(startApi(address.port, false), { code: 'EADDRINUSE' });
  } finally {
    await new Promise<void>((resolve) => reserved.close(() => resolve()));
  }

  delete process.env.DATABASE_URL;
  await assert.rejects(startApi(0, false), /Set DATABASE_URL/);
  process.env.DATABASE_URL = 'invalid';
  await assert.rejects(startApi(0, false), /Set DATABASE_URL/);
});

test('CLI validates configuration, registers shutdown, and reports failures', async (t) => {
  const originalExitCode = process.exitCode;
  t.after(() => {
    process.exitCode = originalExitCode;
  });
  const errors = t.mock.method(console, 'error', () => undefined);
  t.mock.method(console, 'log', () => undefined);

  for (const PORT of ['abc', '0', '65536']) {
    await runCli({ PORT }, () =>
      assert.fail('invalid ports must fail before starting'),
    );
  }
  await runCli({ PORT: '3000' }, () =>
    Promise.reject(new Error('startup failed')),
  );
  assert.equal(errors.mock.callCount(), 4);
  assert.equal(process.exitCode, 1);

  const start = t.mock.fn((port: number, docsEnabled: boolean) =>
    Promise.resolve({
      close: () =>
        docsEnabled && port === 3001
          ? Promise.reject(new Error('shutdown failed'))
          : Promise.resolve(),
    }),
  );

  await runCli({}, start);
  assert.deepEqual(start.mock.calls[0]?.arguments, [3000, false]);
  process.emit('SIGINT', 'SIGINT');
  await runCli({ APP_ENV: 'production', API_DOCS_ENABLED: 'true' }, start);
  assert.deepEqual(start.mock.calls[1]?.arguments, [3000, false]);
  process.emit('SIGTERM', 'SIGTERM');

  await runCli({ APP_ENV: 'local' }, start);
  assert.deepEqual(start.mock.calls[2]?.arguments, [3000, false]);
  process.emit('SIGTERM', 'SIGTERM');
  await runCli({ APP_ENV: 'local', API_DOCS_ENABLED: 'true' }, start);
  assert.deepEqual(start.mock.calls[3]?.arguments, [3000, true]);
  process.emit('SIGTERM', 'SIGTERM');

  await runCli(
    {
      PORT: '3001',
      APP_ENV: 'beta',
      NODE_ENV: 'production',
      API_DOCS_ENABLED: 'true',
    },
    start,
  );
  assert.deepEqual(start.mock.calls[4]?.arguments, [3001, true]);
  process.emit('SIGINT', 'SIGINT');
  await setImmediate();
  assert.deepEqual(errors.mock.calls[4]?.arguments, ['API shutdown failed']);
});

test('the production entry point rejects an invalid port', async (t) => {
  const previousPort = process.env.PORT;
  const originalExitCode = process.exitCode;
  t.after(() => {
    if (previousPort === undefined) delete process.env.PORT;
    else process.env.PORT = previousPort;
    process.exitCode = originalExitCode;
  });
  process.env.PORT = '0';
  const error = t.mock.method(console, 'error', () => undefined);
  await import('../src/main.js');
  assert.equal(process.exitCode, 1);
  assert.equal(error.mock.callCount(), 1);
});
