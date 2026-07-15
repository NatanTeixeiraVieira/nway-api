import {
  DeliveryPriceQuery,
  FindDeliveryPricePaginated,
} from '@/core/order/delivery-price/application/queries/status.query';
import { DeliveryPriceSchema } from '@/core/order/delivery-price/infra/database/typeorm/schemas/delivery-price.schema';
import { paginate } from '@/core/product-catalog/category/infra/database/typeorm/helpers/pagination';
import { PaginationParams } from '@/shared/application/outputs/pagination';
import { Id } from '@/shared/domain/vos/id.vo';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

export class DeliveryPriceTypeOrmQuery implements DeliveryPriceQuery {
  constructor(
    @InjectRepository(DeliveryPriceSchema)
    private readonly statusRepository: Repository<DeliveryPriceSchema>,
  ) {}

  async findDeliveriesPricesByEstablishmentIdPaginated(
    establishmentId: Id,
    pagination: PaginationParams,
  ): Promise<FindDeliveryPricePaginated> {
    const queryBuilder = this.statusRepository
      .createQueryBuilder('c')
      .select(['c.id', 'c.radiusKm', 'c.price'])
      .where('c.establishmentId = :establishmentId', {
        establishmentId: establishmentId.value,
      });

    const statuses = await paginate(queryBuilder, pagination);

    return statuses;
  }
}
