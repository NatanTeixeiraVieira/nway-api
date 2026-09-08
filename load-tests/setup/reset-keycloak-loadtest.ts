// LOAD TEST ONLY - run with `pnpm loadtest:reset-keycloak`, always against
// .env.loadtest. Mirrors scripts/e2e-reset-keycloak.ts's pattern, extended
// to loop over the full deterministic set of load-seed accounts instead of
// a short fixed list.
//
// reset-schema-loadtest.ts wipes the `loadtest` Postgres schema on every
// fresh seed, but Keycloak has no equivalent per-run schema to drop — its
// users persist across runs regardless of what happens to Postgres. Without
// this, re-running `pnpm loadtest:seed` after a schema reset fails: Postgres
// sees no existing collaborator/customer for a given email and tries to
// create it fresh, but Keycloak still has last run's user for that email
// and returns 409 — which RegisterCollaboratorService only handles for the
// Postgres-side ConflictError, not this one.
//
// Emails are generated from load-tests/seed/fixtures.ts — the single
// source of truth also used by load-seed.ts to create these same accounts,
// so the two can never drift out of sync (unlike e2e-reset-keycloak.ts's
// hand-duplicated list, which its own docstring flags as a known risk).

import { config } from 'dotenv';
import path from 'node:path';

config({ path: path.join(__dirname, '../../.env.loadtest') });

import {
  SeedConfig,
  establishmentCollaboratorEmail,
  customerEmail,
  CONCURRENCY_COLLABORATOR_EMAIL,
  CONCURRENCY_ADDRESS_CUSTOMER_EMAIL,
  CONCURRENCY_FAVORITE_CUSTOMER_EMAIL,
  CONCURRENCY_CANCEL_CUSTOMER_EMAIL,
  concurrencyOrderCustomerEmail,
} from '../seed/fixtures';

function establishmentEmails(): string[] {
  const emails = [CONCURRENCY_COLLABORATOR_EMAIL];
  for (let i = 0; i < SeedConfig.establishments; i++) {
    emails.push(establishmentCollaboratorEmail(i));
  }
  return emails;
}

function customerEmails(): string[] {
  const emails = [
    CONCURRENCY_ADDRESS_CUSTOMER_EMAIL,
    CONCURRENCY_FAVORITE_CUSTOMER_EMAIL,
    CONCURRENCY_CANCEL_CUSTOMER_EMAIL,
  ];
  for (let i = 0; i < SeedConfig.customers; i++) {
    emails.push(customerEmail(i));
  }
  for (let i = 0; i < SeedConfig.orderConcurrencyCustomers; i++) {
    emails.push(concurrencyOrderCustomerEmail(i));
  }
  return emails;
}

async function getAdminToken(realm: string, clientId: string): Promise<string> {
  const baseUrl = process.env.KEYCLOACK_URL;
  const body = new URLSearchParams({
    grant_type: 'password',
    client_id: clientId,
    username: process.env.KEYCLOACK_ADMIN_USER_LOGIN ?? '',
    password: process.env.KEYCLOACK_ADMIN_USER_PASSWORD ?? '',
  });

  const response = await fetch(
    `${baseUrl}/realms/${realm}/protocol/openid-connect/token`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body,
    },
  );

  if (!response.ok) {
    throw new Error(
      `[reset-keycloak] failed to get admin token for realm "${realm}": ${response.status} ${await response.text()}`,
    );
  }

  const { access_token: accessToken } = (await response.json()) as {
    access_token: string;
  };
  return accessToken;
}

async function deleteUserByEmail(
  realm: string,
  accessToken: string,
  email: string,
): Promise<void> {
  const baseUrl = process.env.KEYCLOACK_URL;
  const headers = { Authorization: `Bearer ${accessToken}` };

  const findResponse = await fetch(
    `${baseUrl}/admin/realms/${realm}/users?email=${encodeURIComponent(email)}&exact=true`,
    { headers },
  );

  if (!findResponse.ok) {
    throw new Error(
      `[reset-keycloak] failed to look up "${email}" in realm "${realm}": ${findResponse.status}`,
    );
  }

  const users = (await findResponse.json()) as { id: string }[];
  if (users.length === 0) return;

  const deleteResponse = await fetch(
    `${baseUrl}/admin/realms/${realm}/users/${users[0].id}`,
    { method: 'DELETE', headers },
  );

  if (!deleteResponse.ok) {
    throw new Error(
      `[reset-keycloak] failed to delete "${email}" in realm "${realm}": ${deleteResponse.status}`,
    );
  }

  console.log(`[reset-keycloak] deleted "${email}" from realm "${realm}"`);
}

async function main() {
  const establishmentToken = await getAdminToken(
    'establishment',
    process.env.KEYCLOACK_ESTABLISHMENT_CLIENT_ID ?? '',
  );
  for (const email of establishmentEmails()) {
    await deleteUserByEmail('establishment', establishmentToken, email);
  }

  const customerToken = await getAdminToken(
    'customer',
    process.env.KEYCLOACK_CUSTOMER_CLIENT_ID ?? '',
  );
  for (const email of customerEmails()) {
    await deleteUserByEmail('customer', customerToken, email);
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
