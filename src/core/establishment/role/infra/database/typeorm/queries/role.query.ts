import {
  FindRolesPaginated,
  RolePermissions,
  RoleQuery,
} from '@/core/establishment/role/application/queries/role.query';
import { RoleSchema } from '@/core/establishment/role/infra/database/typeorm/schemas/role.schema';
import { RoleFunctionalitySchema } from '@/core/establishment/role/infra/database/typeorm/schemas/role_functionality.schema';
import { paginate } from '@/shared/infra/database/typeorm/helpers/pagination';
import { PaginationParams } from '@/shared/application/outputs/pagination';
import { FUNCTIONALITIES } from '@/shared/domain/auth/permissions/functionalities';
import { Id } from '@/shared/domain/vos/id.vo';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

export class RoleTypeOrmQuery implements RoleQuery {
  constructor(
    @InjectRepository(RoleSchema)
    private readonly roleRepository: Repository<RoleSchema>,
    @InjectRepository(RoleFunctionalitySchema)
    private readonly roleFunctionalityRepository: Repository<RoleFunctionalitySchema>,
  ) {}

  async findAllRolesByEstablishmentId(
    establishmentId: Id,
    pagination: PaginationParams,
  ): Promise<FindRolesPaginated> {
    const queryBuilder = this.roleRepository
      .createQueryBuilder('r')
      .select(['r.id', 'r.name', 'r.description', 'rf.id', 'f.id', 'f.name'])
      .leftJoin('r.rolesFunctionalities', 'rf')
      .leftJoin('rf.functionality', 'f')
      .loadRelationCountAndMap('r.collaboratorsCount', 'r.collaborator')
      .where('r.establishment.id = :establishmentId', {
        establishmentId: establishmentId.value,
      });

    const roles = await paginate(queryBuilder, pagination);

    return {
      items: roles.items.map(({ rolesFunctionalities, ...rest }) => ({
        ...rest,
        collaboratorsCount: rest.collaboratorsCount ?? 0,
        functionalities: (rolesFunctionalities ?? []).map(
          ({ functionality }) => ({
            id: functionality.id,
            name: functionality.name,
          }),
        ),
      })),
      meta: roles.meta,
    };
  }

  async hasCollaborators(id: Id, establishmentId: Id): Promise<boolean> {
    const count = await this.roleRepository
      .createQueryBuilder('r')
      .innerJoin('r.collaborator', 'c')
      .where('r.id = :id', { id: id.value })
      .andWhere('r.establishment.id = :establishmentId', {
        establishmentId: establishmentId.value,
      })
      .getCount();

    return count > 0;
  }

  async findPermissions(
    id: Id,
    establishmentId: Id,
    isGlobalAdminRole: boolean,
  ): Promise<[RolePermissions[], number]> {
    // The platform admin holds everything implicitly. Whether a role *is*
    // that role - the global row, not merely one carrying its name - is
    // settled by the caller's projection.
    if (isGlobalAdminRole) {
      return [
        FUNCTIONALITIES.map(({ code }) => ({ code })),
        FUNCTIONALITIES.length,
      ];
    }

    const [rolesFunctionalities, total] = await this.roleFunctionalityRepository
      .createQueryBuilder('rf')
      .select(['rf.id', 'f.code'])
      .leftJoin('rf.role', 'r')
      .leftJoin('rf.functionality', 'f')
      .where('r.id = :id', { id: id.value })
      .andWhere('r.establishment.id = :establishmentId', {
        establishmentId: establishmentId.value,
      })
      .getManyAndCount();

    return [
      rolesFunctionalities.map(({ functionality }) => ({
        code: functionality.code,
      })),
      total,
    ];
  }
}
