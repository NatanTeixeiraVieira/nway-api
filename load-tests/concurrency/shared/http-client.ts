import { config } from 'dotenv';
import path from 'node:path';

config({ path: path.join(__dirname, '../../../.env.loadtest') });

const API_BASE_URL =
  process.env.API_BASE_URL ?? `http://localhost:${process.env.PORT}/api/v1`;

// The Fastify cookie set by login is httpOnly — fetch's own cookie jar
// (browsers only) doesn't apply here, so the Set-Cookie value is captured
// and replayed manually as a Cookie header on every subsequent call.
export type Session = { cookie: string };

function extractSessionCookie(response: Response): string {
  // Login sets THREE separate cookies (refresh token, access token,
  // session) — headers.get('set-cookie') joins them into one
  // comma-separated string (Node/undici's special-cased behavior for this
  // header), so getSetCookie() is required to see them as the distinct
  // values they are. All three are replayed back; the guard only reads the
  // one it needs (*_access_token), but real login/refresh flows use the
  // others too.
  const setCookies = response.headers.getSetCookie();
  if (setCookies.length === 0) {
    throw new Error(
      `[http-client] login response had no Set-Cookie header (status ${response.status})`,
    );
  }
  return setCookies.map((c) => c.split(';')[0]).join('; ');
}

export async function loginCustomer(
  email: string,
  password: string,
): Promise<Session> {
  const response = await fetch(`${API_BASE_URL}/customer/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });

  if (!response.ok) {
    throw new Error(
      `[http-client] customer login failed for "${email}": ${response.status} ${await response.text()}`,
    );
  }

  return { cookie: extractSessionCookie(response) };
}

export async function loginCollaborator(
  email: string,
  password: string,
): Promise<Session> {
  const response = await fetch(`${API_BASE_URL}/collaborator/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });

  if (!response.ok) {
    throw new Error(
      `[http-client] collaborator login failed for "${email}": ${response.status} ${await response.text()}`,
    );
  }

  return { cookie: extractSessionCookie(response) };
}

export async function apiRequest(
  session: Session,
  method: string,
  pathName: string,
  body?: unknown,
): Promise<{ status: number; body: unknown }> {
  const response = await fetch(`${API_BASE_URL}${pathName}`, {
    method,
    headers: {
      // Only set when there's an actual body — the API's body-parser
      // rejects a request that declares JSON content-type but sends no
      // body (many of these calls, e.g. the PATCH .../default endpoint,
      // are intentionally bodyless).
      ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      Cookie: session.cookie,
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const text = await response.text();
  let parsed: unknown = text;
  try {
    parsed = text ? JSON.parse(text) : undefined;
  } catch {
    // non-JSON response body, keep raw text
  }

  return { status: response.status, body: parsed };
}
