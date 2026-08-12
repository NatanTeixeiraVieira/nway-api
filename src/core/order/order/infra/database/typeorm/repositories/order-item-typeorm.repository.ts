import { OrderItem } from '@/core/order/order/domain/entities/order-item.aggregate';
import { OrderItemRepository } from '@/core/order/order/domain/repositories/order-item.repository';
import { OrderItemTypeOrmRepositoryMapper } from '@/core/order/order/infra/database/typeorm/repositories/order-item-typeorm-repository.mapper';
import { OrderItemSchema } from '@/core/order/order/infra/database/typeorm/schemas/order-item.schema';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

export class OrderItemTypeOrmRepository implements OrderItemRepository {
  constructor(
    @InjectRepository(OrderItemSchema)
    private readonly orderItemRepository: Repository<OrderItemSchema>,
  ) {}

  async create(aggregate: OrderItem): Promise<void> {
    const schema = OrderItemTypeOrmRepositoryMapper.toSchema(aggregate);

    await this.orderItemRepository.save(schema);
  }
}
