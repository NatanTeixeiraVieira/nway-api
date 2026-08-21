/**
 * See establishment-status.ts: the auth path answers this from a projection,
 * so the rule cannot live only on the aggregate.
 */
export type CollaboratorStatusFields = {
  active: boolean | null;
  emailVerified: Date | null;
};

export function isCollaboratorEnabled(
  fields: CollaboratorStatusFields,
): boolean {
  return !!fields.active && !!fields.emailVerified;
}
