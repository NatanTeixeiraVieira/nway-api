import { Order } from '@/core/order/order/domain/entities/order.aggregate';
import { OrderRepository } from '@/core/order/order/domain/repositories/order.repository';
import { OrderTypeOrmRepositoryMapper } from '@/core/order/order/infra/database/typeorm/repositories/order-typeorm-repository.mapper';
import { OrderSchema } from '@/core/order/order/infra/database/typeorm/schemas/order.schema';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

export class OrderTypeOrmRepository implements OrderRepository {
  constructor(
    @InjectRepository(OrderSchema)
    private readonly orderRepository: Repository<OrderSchema>,
  ) {}

  async create(aggregate: Order): Promise<void> {
    const schema = OrderTypeOrmRepositoryMapper.toSchema(aggregate);

    const saved = await this.orderRepository.save(schema);

    aggregate.assignOrderNumber(saved.orderNumber!);
  }
}
