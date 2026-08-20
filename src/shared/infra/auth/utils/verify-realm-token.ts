import { TokenPayload } from '@/shared/infra/auth/types/token-payload';
import { JwtService } from '@nestjs/jwt';

export const AuthRealms = {
  ESTABLISHMENT: 'establishment',
  CUSTOMER: 'customer',
  SUPER_ADMIN: 'super-admin',
} as const;

export type AuthRealm = (typeof AuthRealms)[keyof typeof AuthRealms];

/**
 * Verifies a Keycloak access token against a *single* realm's public key.
 *
 * Using one key is what binds the token to its realm — each realm signs with
 * its own key, so a token from another realm simply fails the signature check.
 * On top of that:
 *
 * - `algorithms` is pinned, so the accepted algorithm can never be inferred
 *   from the shape of the key.
 * - the `iss` claim is cross-checked against the expected realm. Only the
 *   `/realms/<realm>` suffix is compared, not the host: Keycloak reports the
 *   URL it was reached on, which differs from the configured base URL behind a
 *   proxy. The claim is checked only when present so hand-minted development
 *   tokens still work; forging a token without `iss` requires the private key,
 *   at which point this check is not the thing standing in the way.
 *
 * Throws (like `JwtService.verify`) when the token is not valid for the realm.
 */
export function verifyRealmToken(
  jwtService: JwtService,
  token: string,
  publicKey: string,
  realm: AuthRealm,
): TokenPayload {
  const payload = jwtService.verify<TokenPayload>(token, {
    publicKey,
    algorithms: ['RS256'],
  });

  if (payload.iss && !payload.iss.endsWith(`/realms/${realm}`)) {
    throw new Error(`Token was issued for a realm other than "${realm}"`);
  }

  return payload;
}
