import { Order } from '@/core/order/order/domain/entities/order.aggregate';
import { OrderRepository } from '@/core/order/order/domain/repositories/order.repository';
import { OrderTypeOrmRepositoryMapper } from '@/core/order/order/infra/database/typeorm/repositories/order-typeorm-repository.mapper';
import { OrderSchema } from '@/core/order/order/infra/database/typeorm/schemas/order.schema';
import { Id } from '@/shared/domain/vos/id.vo';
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

  async findById(id: Id, establishmentId: Id): Promise<Order | null> {
    const schema = await this.orderRepository.findOne({
      where: { id: id.value, establishmentId: establishmentId.value },
    });

    if (!schema) return null;

    return OrderTypeOrmRepositoryMapper.toEntity(schema);
  }

  async findByIdAndCustomerId(id: Id, customerId: Id): Promise<Order | null> {
    const schema = await this.orderRepository.findOne({
      where: { id: id.value, customerId: customerId.value },
    });

    if (!schema) return null;

    return OrderTypeOrmRepositoryMapper.toEntity(schema);
  }

  async update(aggregate: Order): Promise<void> {
    const schema = OrderTypeOrmRepositoryMapper.toSchema(aggregate);

    await this.orderRepository.save(schema);
  }

  async findActiveByEstablishmentId(
    establishmentId: Id,
    excludeStatusId: Id | null,
  ): Promise<Order[]> {
    const queryBuilder = this.orderRepository
      .createQueryBuilder('o')
      .where('o.establishmentId = :establishmentId', {
        establishmentId: establishmentId.value,
      })
      .andWhere('o.canceledAt IS NULL');

    if (excludeStatusId) {
      queryBuilder.andWhere('o.statusId != :excludeStatusId', {
        excludeStatusId: excludeStatusId.value,
      });
    }

    const schemas = await queryBuilder.getMany();

    return schemas.map((schema) =>
      OrderTypeOrmRepositoryMapper.toEntity(schema),
    );
  }
}
