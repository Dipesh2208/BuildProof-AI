import { Logger, Module, type OnModuleDestroy } from '@nestjs/common';
import { sql } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';

export class Database implements OnModuleDestroy {
  private readonly logger = new Logger(Database.name);
  readonly client;

  constructor(private readonly pool: Pool) {
    pool.on('error', () =>
      this.logger.warn('Idle PostgreSQL connection failed'),
    );
    this.client = drizzle({ client: pool });
  }

  async checkConnection(): Promise<void> {
    await this.client.execute(sql`select 1`);
  }

  async onModuleDestroy(): Promise<void> {
    await this.pool.end();
  }
}

@Module({
  providers: [
    {
      provide: Database,
      useFactory: () => {
        const connectionString = process.env.DATABASE_URL;
        if (
          !connectionString ||
          !/^postgres(?:ql)?:\/\//i.test(connectionString)
        ) {
          throw new Error('Set DATABASE_URL to a PostgreSQL connection URL');
        }

        return new Database(
          new Pool({
            connectionString,
            connectionTimeoutMillis: 1_000,
            query_timeout: 1_000,
            statement_timeout: 1_000,
          }),
        );
      },
    },
  ],
  exports: [Database],
})
export class DatabaseModule {}
