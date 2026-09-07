import { PaymentMethodUsageQuery } from '@/core/order/payment-method/application/queries/payment-method-usage.query';
import { Id } from '@/shared/domain/vos/id.vo';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';

/**
 * Reads `orders` straight from the DataSource: the order module already
 * depends on this one, so importing it back would close a cycle.
 */
export class PaymentMethodUsageTypeOrmQuery implements PaymentMethodUsageQuery {
  constructor(
    @InjectDataSource()
    private readonly dataSource: DataSource,
  ) {}

  async isUsedByPendingOrder(
    establishmentPaymentMethodId: Id,
  ): Promise<boolean> {
    return await this.dataSource
      .createQueryBuilder()
      .select('1')
      .from('orders', 'o')
      .innerJoin('order_statuses', 's', 's.id = o.status_id')
      .where('o.establishment_payment_method_id = :paymentMethodId', {
        paymentMethodId: establishmentPaymentMethodId.value,
      })
      .andWhere('o.canceled_at IS NULL')
      .andWhere('s.is_final = false')
      .getExists();
  }
}
