// E2E ONLY - run with `pnpm e2e:wait-for-postgres`, always against .env.test.
//
// Blocks until Postgres accepts TCP connections. Needed between
// `containers:dev` (which returns as soon as `docker compose up -d` is
// issued, not once Postgres is actually ready) and the migration/seed
// steps that follow it in the E2E webServer command chain — see
// playwright.config.ts's comment on why all of this must finish before
// `pnpm start` boots the app, not after.

import { config } from 'dotenv';
import path from 'node:path';

config({ path: path.join(__dirname, '../.env.test') });

import { Socket } from 'node:net';

function waitForPort(host: string, port: number, timeoutMs = 30_000) {
  const deadline = Date.now() + timeoutMs;

  return new Promise<void>((resolve, reject) => {
    const attempt = () => {
      const socket = new Socket();

      const onError = () => {
        socket.destroy();
        if (Date.now() > deadline) {
          reject(new Error(`Timed out waiting for ${host}:${port}`));
          return;
        }
        setTimeout(attempt, 500);
      };

      socket.once('error', onError);
      socket.connect(port, host, () => {
        socket.end();
        resolve();
      });
    };

    attempt();
  });
}

async function main() {
  const host = process.env.DB_HOST!;
  const port = Number(process.env.DB_PORT);

  console.log(`[wait-for-postgres] waiting for ${host}:${port}`);
  await waitForPort(host, port);
  console.log('[wait-for-postgres] ready');
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
