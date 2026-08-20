import { CollaboratorRepository } from '@/core/establishment/collaborator/domain/repositories/collaborator.repository';
import { RoleAdminName } from '@/core/establishment/role/domain/entities/role.aggregate';
import { RoleRepository } from '@/core/establishment/role/domain/repositories/role.repository';
import { Id } from '@/shared/domain/vos/id.vo';

export class FindEstablishmentAdminEmailService {
  constructor(
    private readonly roleRepository: RoleRepository,
    private readonly collaboratorRepository: CollaboratorRepository,
  ) {}

  async find(establishmentId: Id): Promise<string | null> {
    // The "Administrador" role is a single global row shared across every
    // establishment (its establishment_id column is NULL by design — see
    // Role.aggregate's admin-role exemption), so it can't be looked up
    // scoped to an establishment. Only the collaborator lookup below is
    // establishment-scoped.
    const adminRole = await this.roleRepository.findGlobalByName(RoleAdminName);

    if (!adminRole) return null;

    const adminCollaborator =
      await this.collaboratorRepository.findByEstablishmentIdAndRoleId(
        establishmentId,
        adminRole.id,
      );

    return adminCollaborator?.email.value ?? null;
  }
}
