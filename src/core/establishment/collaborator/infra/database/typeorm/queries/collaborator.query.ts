import {
  CollaboratorAuthContext,
  CollaboratorQuery,
  FindCollaboratorsPaginated,
} from '@/core/establishment/collaborator/application/queries/collaborator.query';
import { isCollaboratorEnabled } from '@/core/establishment/collaborator/domain/rules/collaborator-status';
import { RoleAdminName } from '@/core/establishment/role/domain/entities/role.aggregate';
import { isEstablishmentEnabled } from '@/core/establishment/company/domain/rules/establishment-status';
import { CollaboratorSchema } from '@/core/establishment/collaborator/infra/database/typeorm/schemas/collaborator.schema';
import { paginate } from '@/shared/infra/database/typeorm/helpers/pagination';
import { PaginationParams } from '@/shared/application/outputs/pagination';
import { Id } from '@/shared/domain/vos/id.vo';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

export class CollaboratorTypeOrmQuery implements CollaboratorQuery {
  constructor(
    @InjectRepository(CollaboratorSchema)
    private readonly collaboratorRepository: Repository<CollaboratorSchema>,
  ) {}

  async findAuthContextByEmail(
    email: string,
  ): Promise<CollaboratorAuthContext | null> {
    const row = await this.collaboratorRepository
      .createQueryBuilder('c')
      .select([
        'c.id',
        'c.active',
        'c.emailVerified',
        'e.id',
        'e.active',
        'e.suspendedAt',
        'e.suspensionExpiresAt',
        'e.deactivatedAt',
        'r.id',
        'r.name',
      ])
      .innerJoin('c.establishment', 'e')
      .innerJoin('c.role', 'r')
      // Selecting the FK instead of joining the establishment again: a null
      // one is what marks the global platform admin role.
      .addSelect('r.establishment_id', 'role_establishment_id')
      .where('c.email = :email', { email })
      .getRawAndEntities();

    const collaborator = row.entities[0];

    if (!collaborator) return null;

    const establishment = collaborator.establishment;

    return {
      id: collaborator.id,
      establishmentId: establishment.id,
      roleId: collaborator.role.id,
      roleName: collaborator.role.name,
      isGlobalAdminRole:
        collaborator.role.name === RoleAdminName &&
        !row.raw[0]?.role_establishment_id,
      isEnabled:
        isCollaboratorEnabled(collaborator) &&
        isEstablishmentEnabled(establishment),
    };
  }

  async findAllCollaboratorsByEstablishmentId(
    establishmentId: Id,
    pagination: PaginationParams,
  ): Promise<FindCollaboratorsPaginated> {
    const queryBuilder = this.collaboratorRepository
      .createQueryBuilder('c')
      .select(['c.id', 'c.name', 'c.email', 'c.active', 'r.id', 'r.name'])
      .leftJoin('c.role', 'r')
      .where('c.establishment.id = :establishmentId', {
        establishmentId: establishmentId.value,
      });

    const collaborators = await paginate(queryBuilder, pagination);
    return collaborators;
  }
}
