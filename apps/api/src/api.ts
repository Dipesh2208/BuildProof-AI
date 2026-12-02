import 'reflect-metadata';
import { once } from 'node:events';
import { createServer } from 'node:http';
import { createAdaptorServer } from '@hono/node-server';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { Database } from './database/database.module.js';
import { createHttpApp } from './http-app.js';

export async function startApi(port: number, docsEnabled: boolean) {
  const context = await NestFactory.createApplicationContext(AppModule, {
    abortOnError: false,
    logger: ['warn'],
  });

  try {
    const database = context.get(Database);
    const app = createHttpApp(() => database.checkConnection(), docsEnabled);
    const server = createAdaptorServer({ fetch: app.fetch, createServer });
    const listening = once(server, 'listening');
    server.listen(port);
    await listening;

    async function close() {
      try {
        await new Promise<void>((resolve, reject) => {
          server.close((error) => (error ? reject(error) : resolve()));
        });
      } finally {
        await context.close();
      }
    }

    return { server, close };
  } catch (error) {
    await context.close();
    throw error;
  }
}
