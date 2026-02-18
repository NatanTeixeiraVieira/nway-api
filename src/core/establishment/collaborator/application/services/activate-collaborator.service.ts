import { CollaboratorErrorCode } from '@/core/establishment/collaborator/domain/repositories/collaborator-error-code';
import { CollaboratorRepository } from '@/core/establishment/collaborator/domain/repositories/collaborator.repository';
import { FindRoleService } from '@/core/establishment/role/application/services/find-role-by-id.service';
import { AuthService } from '@/shared/application/auth/services/auth.service';
import { NotFoundError } from '@/shared/application/errors/not-found-error';
import { Id } from '@/shared/domain/vos/id.vo';

type ActivateCollaboratorParams = {
  establishmentId: Id;
};

export class ActivateCollaboratorAdminService {
  constructor(
    private readonly collaboratorRepository: CollaboratorRepository,
    private readonly findRoleService: FindRoleService,
    private readonly authService: AuthService,
  ) {}

  async activate({
    establishmentId,
  }: ActivateCollaboratorParams): Promise<void> {
    const roleAdmin = await this.findRoleService.findAdminRole();
    const collaborator =
      await this.collaboratorRepository.findByEstablishmentIdAndRoleId(
        establishmentId,
        roleAdmin.id,
      );

    if (!collaborator) {
      throw new NotFoundError(CollaboratorErrorCode.COLLABORATOR_NOT_FOUND);
    }

    collaborator.activate();

    await this.collaboratorRepository.update(collaborator);

    await this.authService.activateAuthUser(collaborator.email.value);
  }
}
