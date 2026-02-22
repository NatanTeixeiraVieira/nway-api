import { CollaboratorRepository } from '@/core/establishment/collaborator/domain/repositories/collaborator.repository';
import { EstablishmentRepository } from '@/core/establishment/company/domain/repositories/establishment.repository';
import { CollaboratorContext } from '@/shared/application/auth/services/logged-user.service';
import {
  EstablishmentPermissions,
  extractPermissions,
} from '@/shared/domain/auth/permissions';

export class FindCollaboratorUserByIdService {
  constructor(
    private readonly collaboratorRepository: CollaboratorRepository,
    private readonly establishmentRepository: EstablishmentRepository,
  ) {}

  async findByEmail(email: string): Promise<CollaboratorContext | null> {
    const collaborator = await this.collaboratorRepository.findByEmail(email);

    if (!collaborator) return null;

    const establishment = await this.establishmentRepository.findById(
      collaborator?.establishmentId,
    );

    if (!establishment) return null;

    return {
      id: collaborator.id.value,
      context: 'collaborator',
      establishmentId: collaborator.establishmentId,
      isEnabled: collaborator.isEnabled() && establishment.isEnabled(),
      permissions: extractPermissions([
        EstablishmentPermissions.CREATE_PRODUCT,
        EstablishmentPermissions.UPDATE_PRODUCT,
        EstablishmentPermissions.DELETE_PRODUCT,
      ]),
    };
  }
}
