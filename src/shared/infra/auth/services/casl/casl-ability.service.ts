import { AbilityService } from '@/shared/application/auth/services/ability.service';
import { UserContext } from '@/shared/application/auth/services/logged-user.service';
import {
  PermissionActions,
  PermissionResources,
} from '@/shared/domain/auth/permissions/permissions';
import { AbilityBuilder, PureAbility } from '@casl/ability';
import { Injectable, Scope } from '@nestjs/common';

export type AppAbility = PureAbility<[PermissionActions, PermissionResources]>;

export type DefinePermissions = (
  user: UserContext,
  builder: AbilityBuilder<AppAbility>,
) => void;

@Injectable({ scope: Scope.REQUEST })
export class CaslAbilityService implements AbilityService {
  ability: AppAbility;

  createForUser(userContext: UserContext) {
    const { can, build } = new AbilityBuilder<AppAbility>(PureAbility);

    userContext.permissions.forEach((permission) => {
      const [resource, action] = permission.split(':') as [
        PermissionResources,
        PermissionActions,
      ];

      can(action, resource);
    });

    this.ability = build();
    return this.ability;
  }
}
