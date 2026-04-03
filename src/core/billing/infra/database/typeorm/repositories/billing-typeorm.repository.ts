import { BillingRepository } from '@/core/billing/domain/repositories/billing.repository';
import { Id } from '@/shared/domain/vos/id.vo';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';

export class BillingTypeOrmRepository implements BillingRepository {
  constructor(
    @InjectDataSource()
    private readonly dataSource: DataSource,
  ) {}

  async establishmentEmailVerifiedById(establishmentId: Id): Promise<boolean> {
    return await this.dataSource
      .createQueryBuilder()
      .select('1')
      .from('establishments', 'e')
      .where('e.id = :id', {
        id: establishmentId.value,
      })
      .getExists();
  }
}
