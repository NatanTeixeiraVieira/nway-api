// E2E ONLY - run with `pnpm e2e:reset-keycloak`, always against .env.test.
//
// Deletes the fixed set of Keycloak users e2e-seed.ts provisions, in each
// realm it provisions them into. e2e-reset-schema.ts wipes the `test`
// Postgres schema before every run, but Keycloak has no equivalent
// per-run schema to drop — its users persist across runs regardless of
// what happens to Postgres. Without this, the second consecutive
// `pnpm test:e2e` run always fails: e2e-seed.ts sees a clean `test` schema
// and tries to create each collaborator/customer fresh, but Keycloak
// still has last run's user for that email and returns 409, which
// RegisterCollaboratorService only handles for the Postgres-side
// ConflictError, not this.
//
// These emails must stay in sync with ESTABLISHMENTS/CUSTOMERS in
// e2e-seed.ts — not imported from there because that module runs its own
// seeding as a side effect of being loaded.

import { config } from 'dotenv';
import path from 'node:path';

config({ path: path.join(__dirname, '../.env.test') });

const ESTABLISHMENT_EMAILS = [
  'e2e-establishment-a@nway.test',
  'e2e-establishment-a-2@nway.test',
  'e2e-establishment-b@nway.test',
  'e2e-establishment-c@nway.test',
  'e2e-establishment-d@nway.test',
];

const CUSTOMER_EMAILS = [
  'e2e-customer-1@nway.test',
  'e2e-customer-2@nway.test',
  'e2e-customer-3@nway.test',
];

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
  for (const email of ESTABLISHMENT_EMAILS) {
    await deleteUserByEmail('establishment', establishmentToken, email);
  }

  const customerToken = await getAdminToken(
    'customer',
    process.env.KEYCLOACK_CUSTOMER_CLIENT_ID ?? '',
  );
  for (const email of CUSTOMER_EMAILS) {
    await deleteUserByEmail('customer', customerToken, email);
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
