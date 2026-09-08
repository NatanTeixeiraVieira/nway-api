// LOAD TEST ONLY - run with `pnpm loadtest:wait-for-postgres`, always
// against .env.loadtest. Mirrors scripts/wait-for-postgres.ts (kept as a
// separate copy, not parameterized, since that script hardcodes .env.test —
// see its own docstring for why).

import { config } from 'dotenv';
import path from 'node:path';

config({ path: path.join(__dirname, '../../.env.loadtest') });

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
