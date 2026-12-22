import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { sql } from 'drizzle-orm';
import { Client } from 'pg';
import { startE2eApp, type E2eApp } from './harness';

/**
 * Postgres closing its connections, as a restart does. An `error` event no
 * listener takes ends the process in production; here it fails the run.
 */
describe('a database that closes its connections', () => {
  let api: E2eApp;
  let admin: Client;
  const uncaught: unknown[] = [];
  const onUncaught = (error: unknown) => uncaught.push(error);

  beforeAll(async () => {
    api = await startE2eApp();
    const url = new URL(api.env.DATABASE_URL);
    url.pathname = '/postgres';
    admin = new Client({ connectionString: url.href });
    await admin.connect();
    process.on('uncaughtException', onUncaught);
  });

  afterEach(() => {
    uncaught.length = 0;
  });

  afterAll(async () => {
    process.off('uncaughtException', onUncaught);
    await admin.end();
    await api.close();
  });

  /** Ends every backend of the app's database and waits until they are gone. */
  async function closeConnections(): Promise<void> {
    const { rowCount } = await admin.query(
      `select pg_terminate_backend(pid, 5000) from pg_stat_activity
        where datname = $1`,
      [new URL(api.env.DATABASE_URL).pathname.slice(1)]
    );
    expect(rowCount).toBeGreaterThan(0);
    // The sockets' close reaches the pool on a later turn of the event loop.
    await new Promise((resolve) => setTimeout(resolve, 100));
  }

  async function expectReady(): Promise<void> {
    const response = await api.inject({
      method: 'GET',
      url: '/api/health/ready'
    });
    expect(response.statusCode).toBe(200);
  }

  it('is survived by an idle pool, which reconnects', async () => {
    await expectReady();
    await closeConnections();

    expect(uncaught).toEqual([]);
    await expectReady();
  });

  it('fails a transaction between two statements, and nothing else', async () => {
    const transaction = api.db.transaction(async (tx) => {
      await tx.execute(sql`select 1`);
      await closeConnections();
      await tx.execute(sql`select 1`);
    });

    await expect(transaction).rejects.toThrow();
    expect(uncaught).toEqual([]);
    await expectReady();
  });
});
