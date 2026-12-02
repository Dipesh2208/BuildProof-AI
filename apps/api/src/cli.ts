import { startApi } from './api.js';

type StartApi = (
  port: number,
  docsEnabled: boolean,
) => Promise<{ close(): Promise<void> }>;

export async function runCli(
  env: NodeJS.ProcessEnv,
  start: StartApi = startApi,
): Promise<void> {
  try {
    const port = Number(env.PORT ?? 3000);
    if (!Number.isInteger(port) || port < 1 || port > 65_535) {
      throw new Error('Invalid port');
    }

    const allowDocs = env.APP_ENV === 'local' || env.APP_ENV === 'beta';
    const docsEnabled = allowDocs && env.API_DOCS_ENABLED === 'true';
    const api = await start(port, docsEnabled);
    console.log(`API listening on port ${port}`);

    const stop = () => {
      process.off('SIGINT', stop);
      process.off('SIGTERM', stop);
      void api.close().catch(() => {
        console.error('API shutdown failed');
        process.exitCode = 1;
      });
    };
    process.once('SIGINT', stop);
    process.once('SIGTERM', stop);
  } catch {
    console.error(
      'API startup failed. Check DATABASE_URL, PORT, and whether the port is in use.',
    );
    process.exitCode = 1;
  }
}
