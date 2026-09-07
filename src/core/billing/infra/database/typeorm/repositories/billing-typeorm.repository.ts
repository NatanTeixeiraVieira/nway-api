import { BillingRepository } from '@/core/billing/domain/repositories/billing.repository';
import { Id } from '@/shared/domain/vos/id.vo';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';

export class BillingTypeOrmRepository implements BillingRepository {
  constructor(
    @InjectDataSource()
    private readonly dataSource: DataSource,
  ) {}

  // A checkout session may only be opened for an establishment that finished
  // the register flow (a collaborator confirmed the e-mail) and is not active
  // yet — otherwise this public endpoint would start a subscription for any
  // establishment id a caller can guess, including already-paying ones.
  async establishmentEmailVerifiedById(establishmentId: Id): Promise<boolean> {
    return await this.dataSource
      .createQueryBuilder()
      .select('1')
      .from('establishments', 'e')
      .innerJoin('collaborators', 'c', 'c.establishment_id = e.id')
      .where('e.id = :id', {
        id: establishmentId.value,
      })
      .andWhere('e.active IS NOT TRUE')
      .andWhere('c.email_verified IS NOT NULL')
      .andWhere('c.deleted_at IS NULL')
      .getExists();
  }
}
