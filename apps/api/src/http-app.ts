import { swaggerUI } from '@hono/swagger-ui';
import { createHealthRoutes } from './health/health.routes.js';

export function createHttpApp(
  checkConnection: () => Promise<void>,
  docsEnabled: boolean,
) {
  const app = createHealthRoutes(checkConnection);
  if (docsEnabled) {
    app.doc31('/openapi.json', {
      openapi: '3.1.0',
      info: { title: 'BuildProof-AI API', version: '0.1.0' },
    });
    app.get('/docs', swaggerUI({ url: '/openapi.json' }));
  }
  return app;
}
