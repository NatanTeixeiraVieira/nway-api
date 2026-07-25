import { RolesDefinition } from '@/shared/domain/auth/roles/roles';
import { SetMetadata } from '@nestjs/common';

export const ROLES_KEY = 'roles';

export const Roles = (...roles: RolesDefinition[]) =>
  SetMetadata(ROLES_KEY, roles);
