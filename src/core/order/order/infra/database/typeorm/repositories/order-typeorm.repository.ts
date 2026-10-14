import { Order } from '@/core/order/order/domain/entities/order.aggregate';
import { OrderRepository } from '@/core/order/order/domain/repositories/order.repository';
import { OrderTypeOrmRepositoryMapper } from '@/core/order/order/infra/database/typeorm/repositories/order-typeorm-repository.mapper';
import { OrderSchema } from '@/core/order/order/infra/database/typeorm/schemas/order.schema';
import { Id } from '@/shared/domain/vos/id.vo';
import { InjectRepository } from '@nestjs/typeorm';
import { QueryDeepPartialEntity } from 'typeorm/query-builder/QueryPartialEntity';
import { Repository } from 'typeorm';

export class OrderTypeOrmRepository implements OrderRepository {
  constructor(
    @InjectRepository(OrderSchema)
    private readonly orderRepository: Repository<OrderSchema>,
  ) {}

  async create(aggregate: Order): Promise<void> {
    const schema = OrderTypeOrmRepositoryMapper.toSchema(aggregate);

    await this.orderRepository.save(schema);
  }

  // Single atomic statement: the upsert locks the establishment's counter row
  // until the surrounding transaction commits, so two concurrent checkouts of
  // the same store serialise here instead of racing for the same number.
  async nextOrderNumber(establishmentId: Id): Promise<number> {
    const [{ last_number: lastNumber }] = await this.orderRepository.query(
      `INSERT INTO establishment_order_sequences (establishment_id, last_number)
       VALUES ($1, 1)
       ON CONFLICT (establishment_id)
       DO UPDATE SET last_number = establishment_order_sequences.last_number + 1
       RETURNING last_number`,
      [establishmentId.value],
    );

    return Number(lastNumber);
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

  async tryCancel(order: Order, expectedStatusId: Id): Promise<boolean> {
    return this.transition(
      order,
      this.cancelationValues(order),
      expectedStatusId,
    );
  }

  async tryCancelBySystem(order: Order): Promise<boolean> {
    return this.transition(order, this.cancelationValues(order), null);
  }

  async tryChangeStatus(order: Order, expectedStatusId: Id): Promise<boolean> {
    return this.transition(
      order,
      { statusId: order.statusId.value },
      expectedStatusId,
    );
  }

  async tryFinish(order: Order, expectedStatusId: Id): Promise<boolean> {
    return this.transition(
      order,
      { statusId: order.statusId.value, finishedAt: order.finishedAt },
      expectedStatusId,
    );
  }

  private cancelationValues(order: Order): QueryDeepPartialEntity<OrderSchema> {
    return {
      canceledAt: order.canceledAt,
      cancelationReason: order.cancelationReason,
      cancelationSource: order.cancelationSource,
    };
  }

  // Only the columns the transition owns are written, guarded by the state
  // the caller read. A whole-aggregate save() here is what let a concurrent
  // cancel and status change overwrite each other.
  private async transition(
    order: Order,
    values: QueryDeepPartialEntity<OrderSchema>,
    expectedStatusId: Id | null,
  ): Promise<boolean> {
    const queryBuilder = this.orderRepository
      .createQueryBuilder()
      .update(OrderSchema)
      .set(values)
      .where('id = :id', { id: order.id.value })
      .andWhere('establishment_id = :establishmentId', {
        establishmentId: order.establishmentId.value,
      })
      .andWhere('canceled_at IS NULL')
      .andWhere('finished_at IS NULL');

    if (expectedStatusId) {
      queryBuilder.andWhere('status_id = :expectedStatusId', {
        expectedStatusId: expectedStatusId.value,
      });
    }

    const result = await queryBuilder.execute();

    return (result.affected ?? 0) > 0;
  }
}
