import { AbilityService } from '@/shared/application/auth/services/ability.service';
import { UserContext } from '@/shared/application/auth/services/logged-user.service';
import {
  PermissionActions,
  PermissionResources,
} from '@/shared/domain/auth/permissions';
import { AbilityBuilder, PureAbility } from '@casl/ability';
import { Injectable, Scope } from '@nestjs/common';

export type AppAbility = PureAbility<[PermissionActions, PermissionResources]>;

export type DefinePermissions = (
  user: UserContext,
  builder: AbilityBuilder<AppAbility>,
) => void;

// const rolePermissionsMap: Record<Roles, DefinePermissions> = {
//   [Roles.ADMIN]: (user, { can }) => {
//     can('manage', 'all');
//   },
//   [Roles.USER]: (user, { can }) => {
//     can('create', 'Post');
//     can('read', 'Post');
//     can('update', 'Post');
//   },
// };

@Injectable({ scope: Scope.REQUEST })
export class CaslAbilityService implements AbilityService {
  ability: AppAbility;

  createForUser(userContext: UserContext) {
    const { can, build } = new AbilityBuilder<AppAbility>(PureAbility);
    // rolePermissionsMap[user.role](user, builder);

    userContext.permissions.forEach((permission) => {
      const [action, resource] = permission.split(':') as [
        PermissionActions,
        PermissionResources,
      ];

      can(action, resource);
    });

    this.ability = build();
    return this.ability;
  }
}
