import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const project = `buildproof-perf-${process.pid}-${Date.now()}`;
const composeArgs = [
  'compose',
  '--project-name',
  project,
  '-f',
  'compose.performance.yaml',
];

function docker(args) {
  const result = spawnSync('docker', args, { cwd: root, stdio: 'inherit' });
  if (result.error)
    console.error(`Docker could not start: ${result.error.message}`);
  return result.status ?? 1;
}

function compose(...args) {
  return docker([...composeArgs, ...args]);
}

function readDocker(args) {
  const result = spawnSync('docker', args, { cwd: root, encoding: 'utf8' });
  if (result.status !== 0)
    throw new Error(result.error?.message || result.stderr.trim());
  return result.stdout.trim();
}

function checkImageBudget() {
  const { services } = JSON.parse(
    readDocker([...composeArgs, 'config', '--format', 'json']),
  );
  const apiLimit = 128_000_000;
  const stackLimit = 1_000_000_000;
  let total = 0;
  let apiSize = 0;

  for (const service of ['api', 'postgres', 'k6']) {
    const image = services[service].image;
    const alpine = docker([
      'run',
      '--rm',
      '--read-only',
      '--network',
      'none',
      '--entrypoint',
      '/bin/sh',
      image,
      '-c',
      'test -s /etc/alpine-release',
    ]);
    if (alpine !== 0) {
      console.error(
        `Expected an Alpine-based runtime image for ${service}: ${image}`,
      );
      return 1;
    }
    const size = Number(
      readDocker(['image', 'inspect', '--format', '{{.Size}}', image]),
    );
    if (!Number.isSafeInteger(size) || size <= 0)
      throw new Error(`Invalid image size for ${image}`);
    console.log(`${image}: ${(size / 1_000_000).toFixed(2)} MB`);
    total += size;
    if (service === 'api') apiSize = size;
  }

  console.log(`Total image size: ${(total / 1_000_000).toFixed(2)} MB`);
  if (apiSize > apiLimit || total >= stackLimit) {
    console.error(
      'Image budget exceeded. API must be at most 128 MB and total must be below 1 GB.',
    );
    return 1;
  }
  return 0;
}

if (docker(['info', '--format', '{{.ServerVersion}}']) !== 0) {
  console.error(
    'Performance verification requires a running Linux Docker daemon.',
  );
  process.exitCode = 1;
} else {
  let status = 1;
  try {
    status = compose('build', 'api');
    if (status === 0) status = compose('pull', 'postgres', 'k6');
    if (status === 0) status = checkImageBudget();
    if (status === 0)
      status = compose(
        'up',
        '--no-build',
        '--pull',
        'never',
        '--wait',
        '--wait-timeout',
        '90',
        'api',
      );
    if (status === 0) status = compose('run', '--rm', '--no-deps', '-T', 'k6');
  } finally {
    const cleanup = compose('down', '--volumes', '--remove-orphans');
    process.exitCode = status || cleanup;
  }
}
