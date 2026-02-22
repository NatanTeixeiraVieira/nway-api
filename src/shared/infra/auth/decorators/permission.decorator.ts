import { PermissionsType } from '@/shared/domain/auth/permissions/permissions';
import { SetMetadata } from '@nestjs/common';

export const PERMISSIONS_KEY = 'PERMISSIONS';

export const Permission = (...permissions: PermissionsType[]) =>
  SetMetadata(PERMISSIONS_KEY, permissions);
