// Prints the dedicated load-test collaborator's session cookie to stdout,
// for use with scenarios/collaborator-socket-connect.yml — Artillery's
// built-in Socket.IO engine only supports a static `extraHeaders` value
// (evaluated once for the whole run, not per-VU), so the cookie has to be
// obtained once, up front, and passed in as an env var:
//
//   export LOAD_TEST_COLLABORATOR_COOKIE="$(cd load-tests && npx ts-node setup/print-collaborator-cookie.ts)"
// or, from inside the load-generator container:
//   docker compose -f load-tests/docker/docker-compose.load.yml run --rm load-generator ts-node setup/print-collaborator-cookie.ts
//
// Valid for ESTABLISHMENT_ACCESS_TOKEN_EXPIRES_IN (.env.loadtest, 1 hour) —
// long enough for one load-test run; re-run this before a later one.

import { loginCollaborator } from '../concurrency/shared/http-client';
import { loadManifest } from '../concurrency/shared/manifest';

async function main() {
  const manifest = loadManifest();
  const session = await loginCollaborator(
    manifest.concurrency.cancelOrder.collaboratorEmail,
    manifest.password,
  );
  process.stdout.write(session.cookie);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
