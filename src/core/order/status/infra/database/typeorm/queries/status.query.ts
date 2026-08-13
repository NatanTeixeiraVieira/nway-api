import {
  FindStatusesPaginated,
  StatusQuery,
} from '@/core/order/status/application/queries/status.query';
import { StatusSchema } from '@/core/order/status/infra/database/typeorm/schemas/status.schema';
import { paginate } from '@/core/product-catalog/category/infra/database/typeorm/helpers/pagination';
import { PaginationParams } from '@/shared/application/outputs/pagination';
import { Id } from '@/shared/domain/vos/id.vo';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

export class StatusTypeOrmQuery implements StatusQuery {
  constructor(
    @InjectRepository(StatusSchema)
    private readonly statusRepository: Repository<StatusSchema>,
  ) {}

  async findStatusesByEstablishmentIdPaginated(
    establishmentId: Id,
    pagination: PaginationParams,
  ): Promise<FindStatusesPaginated> {
    const queryBuilder = this.statusRepository
      .createQueryBuilder('c')
      .select([
        'c.id',
        'c.name',
        'c.description',
        'c.color',
        'c.allowCancellation',
        'c.isSystem',
        'c.isFinal',
      ])
      .where('c.establishmentId = :establishmentId', {
        establishmentId: establishmentId.value,
      });

    const statuses = await paginate(queryBuilder, pagination);

    return statuses;
  }
}
