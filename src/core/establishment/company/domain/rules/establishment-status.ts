/**
 * The "is this establishment usable right now" rule, as pure functions over
 * the raw columns.
 *
 * It lives here rather than only on the aggregate because the auth path needs
 * to answer the same question from a projection, without paying to hydrate a
 * whole Establishment. Expressing it twice - once in TypeScript, once in SQL -
 * is exactly how the two drift apart, so both callers share this.
 */
export type EstablishmentStatusFields = {
  active: boolean | null;
  suspendedAt: Date | null;
  suspensionExpiresAt: Date | null;
  deactivatedAt: Date | null;
};

export function isEstablishmentCurrentlySuspended(
  fields: Pick<
    EstablishmentStatusFields,
    'suspendedAt' | 'suspensionExpiresAt'
  >,
  now: Date = new Date(),
): boolean {
  if (!fields.suspendedAt) return false;

  // An expired suspension is no suspension: it lapses on its own rather than
  // waiting for a job to clear it.
  if (fields.suspensionExpiresAt && fields.suspensionExpiresAt <= now) {
    return false;
  }

  return true;
}

export function isEstablishmentEnabled(
  fields: EstablishmentStatusFields,
  now: Date = new Date(),
): boolean {
  return (
    !!fields.active &&
    !isEstablishmentCurrentlySuspended(fields, now) &&
    !fields.deactivatedAt
  );
}
