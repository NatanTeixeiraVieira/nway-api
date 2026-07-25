import { CollaboratorRepository } from '@/core/establishment/collaborator/domain/repositories/collaborator.repository';
import { EstablishmentRepository } from '@/core/establishment/company/domain/repositories/establishment.repository';
import { FindRoleService } from '@/core/establishment/role/application/services/find-role.service';
import { CollaboratorContext } from '@/shared/application/auth/services/logged-user.service';

export class FindCollaboratorUserByIdService {
  constructor(
    private readonly collaboratorRepository: CollaboratorRepository,
    private readonly establishmentRepository: EstablishmentRepository,
    private readonly findRoleService: FindRoleService,
  ) {}

  async findByEmail(email: string): Promise<CollaboratorContext | null> {
    const collaborator = await this.collaboratorRepository.findByEmail(email);

    if (!collaborator) return null;

    const establishment = await this.establishmentRepository.findById(
      collaborator?.establishmentId,
    );

    if (!establishment) return null;

    const permissions = await this.findRoleService.findRolePermissions(
      collaborator.roleId.value,
      collaborator.establishmentId.value,
    );

    const collaboratorRole = await this.findRoleService.findCollaboratorRole(
      collaborator.id.value,
    );

    return {
      id: collaborator.id.value,
      context: 'collaborator',
      establishmentId: collaborator.establishmentId,
      isEnabled: collaborator.isEnabled() && establishment.isEnabled(),
      roleName: collaboratorRole.name,
      permissions: permissions.map(({ code }) => code),
    };
  }
}
