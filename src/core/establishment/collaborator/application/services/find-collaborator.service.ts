import { CollaboratorQuery } from '@/core/establishment/collaborator/application/queries/collaborator.query';
import { FindRoleService } from '@/core/establishment/role/application/services/find-role.service';
import { CollaboratorContext } from '@/shared/application/auth/services/logged-user.service';
import { Id } from '@/shared/domain/vos/id.vo';

/**
 * Resolves the logged-in collaborator for AuthGuard, which runs on every
 * authenticated request.
 *
 * This used to issue four sequential queries: the collaborator (hydrating five
 * relations), then the establishment and the collaborator's role - both of
 * which the first query had already joined in and the aggregate mapper had
 * discarded - and finally the permissions. It is now one projection plus, for
 * anyone who is not the platform admin, one permissions lookup.
 */
export class FindCollaboratorUserByIdService {
  constructor(
    private readonly collaboratorQuery: CollaboratorQuery,
    private readonly findRoleService: FindRoleService,
  ) {}

  async findByEmail(email: string): Promise<CollaboratorContext | null> {
    const authContext =
      await this.collaboratorQuery.findAuthContextByEmail(email);

    if (!authContext) return null;

    const permissions = await this.findRoleService.findRolePermissions(
      authContext.roleId,
      authContext.establishmentId,
      authContext.isGlobalAdminRole,
    );

    return {
      id: authContext.id,
      context: 'collaborator',
      establishmentId: Id.ensure(authContext.establishmentId),
      isEnabled: authContext.isEnabled,
      roleName: authContext.roleName,
      permissions: permissions.map(({ code }) => code),
    };
  }
}
