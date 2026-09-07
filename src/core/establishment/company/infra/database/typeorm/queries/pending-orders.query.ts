import { PendingOrdersQuery } from '@/core/establishment/company/application/queries/pending-orders.query';
import { Id } from '@/shared/domain/vos/id.vo';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';

/**
 * Reads the `orders` table straight from the DataSource instead of going
 * through the order module, which already depends on this one — importing it
 * back would close a cycle. Same approach BillingTypeOrmRepository takes when
 * it reads `establishments`.
 */
export class PendingOrdersTypeOrmQuery implements PendingOrdersQuery {
  constructor(
    @InjectDataSource()
    private readonly dataSource: DataSource,
  ) {}

  async hasPendingOrders(establishmentId: Id): Promise<boolean> {
    return await this.dataSource
      .createQueryBuilder()
      .select('1')
      .from('orders', 'o')
      .innerJoin('order_statuses', 's', 's.id = o.status_id')
      .where('o.establishment_id = :establishmentId', {
        establishmentId: establishmentId.value,
      })
      .andWhere('o.canceled_at IS NULL')
      .andWhere('s.is_final = false')
      .getExists();
  }
}
