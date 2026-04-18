import {
  CollaboratorQuery,
  FindCollaboratorsPaginated,
} from '@/core/establishment/collaborator/application/queries/collaborator.query';
import { CollaboratorSchema } from '@/core/establishment/collaborator/infra/database/typeorm/schemas/collaborator.schema';
import { paginate } from '@/core/product-catalog/category/infra/database/typeorm/helpers/pagination';
import { PaginationParams } from '@/shared/application/outputs/pagination';
import { Id } from '@/shared/domain/vos/id.vo';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

export class CollaboratorTypeOrmQuery implements CollaboratorQuery {
  constructor(
    @InjectRepository(CollaboratorSchema)
    private readonly collaboratorRepository: Repository<CollaboratorSchema>,
  ) {}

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
