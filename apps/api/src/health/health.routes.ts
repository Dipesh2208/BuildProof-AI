import { createRoute, OpenAPIHono, z } from '@hono/zod-openapi';

const available = z.strictObject({ status: z.literal('ok') });
const unavailable = z.strictObject({ status: z.literal('unavailable') });
const headers = z.object({ 'Cache-Control': z.literal('no-store') });
const healthyResponse = {
  description: 'Healthy',
  headers,
  content: { 'application/json': { schema: available } },
};
const live = createRoute({
  method: 'get',
  path: '/health/live',
  operationId: 'getLiveness',
  responses: { 200: healthyResponse },
});
const ready = createRoute({
  method: 'get',
  path: '/health/ready',
  operationId: 'getReadiness',
  responses: {
    200: healthyResponse,
    503: {
      description: 'PostgreSQL temporarily unavailable',
      headers,
      content: { 'application/json': { schema: unavailable } },
    },
  },
});

export function createHealthRoutes(checkConnection: () => Promise<void>) {
  const routes = new OpenAPIHono();

  routes.use('/health/*', async (context, next) => {
    await next();
    context.header('Cache-Control', 'no-store');
  });
  routes.openapi(live, (context) => context.json({ status: 'ok' }, 200));
  routes.openapi(ready, async (context) => {
    try {
      await checkConnection();
      return context.json({ status: 'ok' }, 200);
    } catch {
      return context.json({ status: 'unavailable' }, 503);
    }
  });

  return routes;
}
