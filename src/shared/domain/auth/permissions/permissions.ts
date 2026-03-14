import { EstablishmentPermissions } from '@/shared/domain/auth/permissions/establishment';
import { ProductCatalogPermissions } from '@/shared/domain/auth/permissions/product';

export type PermissionsType = (typeof Permissions)[keyof typeof Permissions];

export function extractPermission({ action, resource }: PermissionsType) {
  return `${action}:${resource}`;
}

export function extractPermissions(permissions: PermissionsType[]): string[] {
  return permissions.map((permission) => extractPermission(permission));
}

export type PermissionActions =
  | 'manage'
  | (typeof Permissions)[keyof typeof Permissions]['action'];

export type PermissionResources =
  | (typeof Permissions)[keyof typeof Permissions]['resource']
  | 'all';

export type Perm = Record<string, Record<'action' | 'resource', string>>;

export const Permissions = {
  ...EstablishmentPermissions,
  ...ProductCatalogPermissions,
} satisfies Perm;
