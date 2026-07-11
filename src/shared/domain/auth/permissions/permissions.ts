import { EstablishmentPermissions } from '@/shared/domain/auth/permissions/establishment';
import { OrderPermissions } from '@/shared/domain/auth/permissions/order';
import { PersonalizationPermissions } from '@/shared/domain/auth/permissions/personalization';
import { ProductCatalogPermissions } from '@/shared/domain/auth/permissions/product';

export type PermissionsKeys = keyof typeof Permissions;

export type PermissionsType = (typeof Permissions)[PermissionsKeys];

export function extractPermission({
  action,
  resource,
}: PermissionsType): `${PermissionResources}:${PermissionActions}` {
  return `${resource}:${action}`;
}

export function extractPermissions(
  permissions: PermissionsType[],
): `${PermissionResources}:${PermissionActions}`[] {
  return permissions.map((permission) => extractPermission(permission));
}

export type PermissionActions = 'manage' | PermissionsType['action'];

export type PermissionResources = PermissionsType['resource'] | 'all';

export type Perm = Record<string, Record<'action' | 'resource', string>>;

export const Permissions = {
  ...EstablishmentPermissions,
  ...ProductCatalogPermissions,
  ...PersonalizationPermissions,
  ...OrderPermissions,
} satisfies Perm;
