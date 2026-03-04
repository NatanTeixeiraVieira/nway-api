import { BillingRepository } from '@/core/billing/domain/repositories/billing.repository';
import { EstablishmentSchema } from '@/core/billing/infra/database/typeorm/schemas/establishment.schema';
import { Id } from '@/shared/domain/vos/id.vo';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

export class BillingTypeOrmRepository implements BillingRepository {
  constructor(
    @InjectRepository(EstablishmentSchema)
    private readonly establishmentRepository: Repository<EstablishmentSchema>,
  ) {}

  async establishmentActiveById(establishmentId: Id): Promise<boolean> {
    return await this.establishmentRepository.existsBy({
      id: establishmentId.value,
      active: true,
    });
  }
}
