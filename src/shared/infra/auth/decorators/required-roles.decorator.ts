import { SetMetadata } from '@nestjs/common';

export enum Roles {
  ADMIN,
  USER,
}

// TODO Add strict role types
export const RequiredRoles = (...roles: Roles[]) => SetMetadata('roles', roles);
