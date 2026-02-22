import { UserContext } from '@/shared/application/auth/services/logged-user.service';
import {
  PermissionActions,
  PermissionResources,
} from '@/shared/domain/auth/permissions/permissions';

export type AppAbility = {
  can: (
    permissionActions: PermissionActions,
    permissionResources: PermissionResources,
  ) => boolean;
};

export interface AbilityService {
  createForUser(user: UserContext): AppAbility;
}
