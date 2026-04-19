import { CollaboratorRepository } from '@/core/establishment/collaborator/domain/repositories/collaborator.repository';
import { EstablishmentRepository } from '@/core/establishment/company/domain/repositories/establishment.repository';
import { CollaboratorContext } from '@/shared/application/auth/services/logged-user.service';
import {
  extractPermissions,
  Permissions,
} from '@/shared/domain/auth/permissions/permissions';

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
        Permissions.ROLE_FIND_ALL_PAGINATED,
        Permissions.ROLE_CREATE,
        Permissions.ROLE_UPDATE,
        Permissions.ROLE_DELETE,
        Permissions.COLLABORATOR_CREATE,
        Permissions.COLLABORATOR_UPDATE,
        Permissions.COLLABORATOR_DELETE,
        Permissions.COLLABORATOR_FIND_ALL_PAGINATED,
        Permissions.CATEGORY_FIND_ALL_PAGINATED,
        Permissions.CATEGORY_PRODUCTS,
        Permissions.CATEGORY_REORDER_PRODUCTS,
        Permissions.CATEGORY_CREATE,
        Permissions.CATEGORY_UPDATE,
        Permissions.CATEGORY_REORDER,
        Permissions.CATEGORY_DELETE,
        Permissions.PRODUCT_CREATE,
        Permissions.PRODUCT_UPDATE,
        Permissions.PRODUCT_FIND_ALL_PAGINATED,
        Permissions.PRODUCT_FIND_BY_ID,
      ]),
    };
  }
}
