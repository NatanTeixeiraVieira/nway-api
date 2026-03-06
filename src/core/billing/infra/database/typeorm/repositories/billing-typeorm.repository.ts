import { BillingRepository } from '@/core/billing/domain/repositories/billing.repository';
import { EstablishmentSchema } from '@/core/billing/infra/database/typeorm/schemas/establishment.schema';
import { Id } from '@/shared/domain/vos/id.vo';
import { DataSource } from 'typeorm';

export class BillingTypeOrmRepository implements BillingRepository {
  constructor(private readonly dataSource: DataSource) {}

  async establishmentActiveById(establishmentId: Id): Promise<boolean> {
    return await this.dataSource
      .createQueryBuilder()
      .select('1')
      .from('establishments', 'e')
      .where('e.id = :id AND e.active = :active', {
        id: establishmentId.value,
        active: true,
      } satisfies EstablishmentSchema)
      .getExists();
  }
}
