export const EstablishmentPermissions = {
  CREATE_PRODUCT: { action: 'create', resource: 'product' },
  UPDATE_PRODUCT: { action: 'update', resource: 'product' },
  DELETE_PRODUCT: { action: 'delete', resource: 'product' },
} as const;

export type PermissionsType =
  (typeof EstablishmentPermissions)[keyof typeof EstablishmentPermissions];

export function extractPermission({ action, resource }: PermissionsType) {
  return `${action}:${resource}`;
}

export function extractPermissions(permissions: PermissionsType[]): string[] {
  return permissions.map((permission) => extractPermission(permission));
}

export type PermissionActions =
  | 'manage'
  | (typeof EstablishmentPermissions)[keyof typeof EstablishmentPermissions]['action'];

export type PermissionResources =
  | (typeof EstablishmentPermissions)[keyof typeof EstablishmentPermissions]['resource']
  | 'all';
