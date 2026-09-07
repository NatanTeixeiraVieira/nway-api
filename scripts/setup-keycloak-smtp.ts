// Run with `pnpm keycloak:setup-smtp`, against .env.development.
//
// The `customer`/`establishment`/`super-admin` Keycloak realms have no
// SMTP server configured locally, so any flow that calls Keycloak's
// send-verify-email admin endpoint (e.g. customer registration) fails
// with a 500 - Keycloak requires realm-level SMTP to send that email.
// This points each realm's SMTP settings at the `mailpit` container
// already declared in docker-compose.yaml, which the app's own
// MailService uses too, so both land in the same mailpit inbox
// (http://localhost:8025).
//
// Assumes the realms and the KEYCLOACK_ADMIN_USER_LOGIN admin user
// already exist (created manually - there is no realm bootstrap in this
// repo). The Keycloak container has no volume, so this needs to be
// re-run whenever it's recreated and the realms are set up again.

import { config } from 'dotenv';
import path from 'node:path';

config({ path: path.join(__dirname, '../.env.development') });

const REALMS = ['customer', 'establishment', 'super-admin'];

const MAILPIT_SMTP_SERVER = {
  host: 'mailpit',
  port: '1025',
  from: 'no-reply@nway.local',
  ssl: 'false',
  starttls: 'false',
  auth: 'false',
};

// Updating realm settings (PUT /admin/realms/{realm}) requires the
// "manage-realm" role, which the app's per-realm platform-admin user
// (KEYCLOACK_ADMIN_USER_LOGIN) doesn't have - it's scoped to
// manage-users, enough for createAuthUser/updateAuthUser but not this.
// The bootstrap admin (KEYCLOACK_ADMIN) authenticated against "master"
// with the built-in "admin-cli" client has full cross-realm admin
// rights, same as `kcadm.sh config credentials --realm master`.
async function getMasterAdminToken(): Promise<string> {
  const baseUrl = process.env.KEYCLOACK_URL;
  const body = new URLSearchParams({
    grant_type: 'password',
    client_id: 'admin-cli',
    username: process.env.KEYCLOACK_ADMIN ?? '',
    password: process.env.KEYCLOACK_ADMIN_PASSWORD ?? '',
  });

  const response = await fetch(
    `${baseUrl}/realms/master/protocol/openid-connect/token`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body,
    },
  );

  if (!response.ok) {
    throw new Error(
      `failed to get master admin token: ${response.status} ${await response.text()}`,
    );
  }

  const { access_token: accessToken } = (await response.json()) as {
    access_token: string;
  };
  return accessToken;
}

async function setSmtpServer(realm: string, accessToken: string): Promise<void> {
  const baseUrl = process.env.KEYCLOACK_URL;
  const headers = {
    Authorization: `Bearer ${accessToken}`,
    'Content-Type': 'application/json',
  };

  const getResponse = await fetch(`${baseUrl}/admin/realms/${realm}`, {
    headers,
  });

  if (getResponse.status === 404) {
    console.warn(`[setup-keycloak-smtp] realm "${realm}" does not exist, skipping`);
    return;
  }

  if (!getResponse.ok) {
    throw new Error(
      `failed to fetch realm "${realm}": ${getResponse.status} ${await getResponse.text()}`,
    );
  }

  const realmRepresentation = await getResponse.json();
  const updatedRealm = {
    ...realmRepresentation,
    smtpServer: MAILPIT_SMTP_SERVER,
  };

  const putResponse = await fetch(`${baseUrl}/admin/realms/${realm}`, {
    method: 'PUT',
    headers,
    body: JSON.stringify(updatedRealm),
  });

  if (!putResponse.ok) {
    throw new Error(
      `failed to update SMTP settings for realm "${realm}": ${putResponse.status} ${await putResponse.text()}`,
    );
  }

  console.log(`[setup-keycloak-smtp] configured SMTP (mailpit) for realm "${realm}"`);
}

async function main() {
  const accessToken = await getMasterAdminToken();
  for (const realm of REALMS) {
    await setSmtpServer(realm, accessToken);
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
