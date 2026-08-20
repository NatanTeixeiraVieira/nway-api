import {
  FindRolesPaginated,
  RolePermissions,
  RoleQuery,
} from '@/core/establishment/role/application/queries/role.query';
import { RoleAdminName } from '@/core/establishment/role/domain/entities/role.aggregate';
import { RoleSchema } from '@/core/establishment/role/infra/database/typeorm/schemas/role.schema';
import { RoleFunctionalitySchema } from '@/core/establishment/role/infra/database/typeorm/schemas/role_functionality.schema';
import { paginate } from '@/core/product-catalog/category/infra/database/typeorm/helpers/pagination';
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
      .where('r.establishment.id = :establishmentId', {
        establishmentId: establishmentId.value,
      });

    const roles = await paginate(queryBuilder, pagination);

    return {
      items: roles.items.map(({ rolesFunctionalities, ...rest }) => ({
        ...rest,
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

  async findPermissions(
    id: Id,
    establishmentId: Id,
  ): Promise<[RolePermissions[], number]> {
    // The platform admin role is the *global* row (establishment_id IS NULL).
    // Matching on the name alone would hand every functionality to any tenant
    // role that happens to carry that name.
    const role = await this.roleRepository
      .createQueryBuilder('r')
      .select(['r.id', 'r.name', 'e.id'])
      .leftJoin('r.establishment', 'e')
      .where('r.id = :id', { id: id.value })
      .getOne();

    if (role?.name === RoleAdminName && !role.establishment) {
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
