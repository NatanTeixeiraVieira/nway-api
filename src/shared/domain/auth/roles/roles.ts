export const Role = {
  ESTABLISHMENT_ADMIN: 'ESTABLISHMENT_ADMIN',
} as const;

export type RolesDefinition = (typeof Role)[keyof typeof Role];
