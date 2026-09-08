// `POST /customer/login` (and /collaborator/login) are throttled to 5
// requests per 60 seconds PER IP (customer.controller.ts:70,
// collaborator.controller.ts:132) — confirmed empirically while validating
// this suite (a handful of manual/script logins in a row triggered
// `429 ThrottlerException`). Since every request from the load generator
// (host or Docker, via host.docker.internal) shares one IP, this applies
// globally across ALL simulated customers combined, not per-account.
//
// A write scenario that logs in inline, once per VU/iteration (the
// natural way to write it), would immediately get throttled at any
// realistic arrival rate — the "load test" would just be measuring 429
// rejections, not the target endpoint. So sessions are obtained ONCE here,
// paced safely under the limit, and the Artillery write scenarios
// (favorite-toggle.yml, set-default-address.yml, create-order.yml,
// cancel-order.yml) read the resulting cookie from a payload CSV instead
// of calling /customer/login themselves.
//
// Cookies are valid for only ~10 minutes: login returns Keycloak's own
// issued JWT verbatim (AuthKeycloackService.login), and Keycloak's actual
// "Access Token Lifespan" for the customer realm is 600s — confirmed by
// decoding a real token's exp/iat, NOT by .env.loadtest's
// CUSTOMER_ACCESS_TOKEN_EXPIRES_IN (that var isn't read on this code path
// at all, since login never mints the app's own JWT). Keycloak's realm
// setting isn't overridable per-environment the way .env.loadtest's other
// settings are.
//
// This means: run this IMMEDIATELY before the Artillery write scenarios
// (not once at the start of a long session), and keep the session count
// low enough that pacing under the login throttle doesn't eat the whole
// window — at ~13s/session, N sessions take N*13s to obtain, leaving only
// (600 - N*13)s of validity for the scenario run itself afterward.
//
// Run: pnpm --dir load-tests exec ts-node setup/pre-authenticate.ts [count]
// (count defaults to 15 — ~3.5min to obtain, leaving ~6min of validity;
// plenty of variety for a ~1 req/s scenario running a few minutes)

import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { loginCustomer } from '../concurrency/shared/http-client';
import { loadManifest } from '../concurrency/shared/manifest';

const PACE_MS = 13_000; // 60s / 5 requests = 12s minimum; +1s margin
const SEED_DIR = path.join(__dirname, '../seed');

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function readCustomerEmails(): string[] {
  const csv = readFileSync(path.join(SEED_DIR, 'customers.csv'), 'utf-8');
  return csv
    .trim()
    .split('\n')
    .slice(1) // header
    .map((line) => line.trim())
    .filter(Boolean);
}

function toCsvField(value: string): string {
  return `"${value.replace(/"/g, '""')}"`;
}

async function main() {
  const count = Number(process.argv[2] ?? 15);
  const manifest = loadManifest();
  const emails = readCustomerEmails().slice(0, count);

  if (emails.length === 0) {
    throw new Error(
      '[pre-authenticate] seed/customers.csv is empty — run "pnpm loadtest:seed" first',
    );
  }

  console.log(
    `[pre-authenticate] logging in ${emails.length} customers, paced ${PACE_MS}ms apart (~${Math.ceil((emails.length * PACE_MS) / 1000 / 60)}min total) to stay under the 5-req/60s login throttle...`,
  );

  const rows: string[] = ['email,cookie'];
  for (const [i, email] of emails.entries()) {
    const session = await loginCustomer(email, manifest.password);
    rows.push(`${email},${toCsvField(session.cookie)}`);
    console.log(`[pre-authenticate] (${i + 1}/${emails.length}) ${email}`);
    if (i < emails.length - 1) await sleep(PACE_MS);
  }

  writeFileSync(path.join(SEED_DIR, 'customer-sessions.csv'), rows.join('\n') + '\n');
  console.log(
    `[pre-authenticate] wrote ${emails.length} sessions to seed/customer-sessions.csv`,
  );
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
