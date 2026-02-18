import { CollaboratorErrorCode } from '@/core/establishment/collaborator/domain/repositories/collaborator-error-code';
import { CollaboratorRepository } from '@/core/establishment/collaborator/domain/repositories/collaborator.repository';
import { EstablishmentErrorCodeApp } from '@/core/establishment/company/application/errors/code/establishment-error-code-app';
import { EstablishmentRepository } from '@/core/establishment/company/domain/repositories/establishment.repository';
import { UserContext } from '@/shared/application/auth/services/logged-user.service';
import { NotFoundError } from '@/shared/application/errors/not-found-error';
import {
  EstablishmentPermissions,
  extractPermissions,
} from '@/shared/domain/auth/permissions';

export class FindCollaboratorUserByIdService {
  constructor(
    private readonly collaboratorRepository: CollaboratorRepository,
    private readonly establishmentRepository: EstablishmentRepository,
  ) {}

  async findByEmail(email: string): Promise<UserContext> {
    const collaborator = await this.collaboratorRepository.findByEmail(email);

    if (!collaborator) {
      throw new NotFoundError(CollaboratorErrorCode.COLLABORATOR_NOT_FOUND);
    }

    const establishment = await this.establishmentRepository.findById(
      collaborator?.establishmentId,
    );

    if (!establishment) {
      throw new NotFoundError(
        EstablishmentErrorCodeApp.ESTABLISHMENT_NOT_FOUND,
      );
    }

    return {
      id: collaborator.id.value,
      isEnabled: collaborator.isEnabled() && establishment.isEnabled(),
      permissions: extractPermissions([
        EstablishmentPermissions.CREATE_PRODUCT,
        EstablishmentPermissions.UPDATE_PRODUCT,
        EstablishmentPermissions.DELETE_PRODUCT,
      ]),
    };
  }
}
