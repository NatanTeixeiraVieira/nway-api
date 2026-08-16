import {
  EstablishmentSuspension,
  EstablishmentSuspensionEventType,
} from '@/core/super-admin/establishment/domain/entities/establishment-suspension.aggregate';
import { EstablishmentSuspensionRepository } from '@/core/super-admin/establishment/domain/repositories/establishment-suspension.repository';
import { EstablishmentSuspensionTypeOrmRepositoryMapper } from '@/core/super-admin/establishment/infra/database/typeorm/repositories/establishment-suspension-typeorm-repository.mapper';
import { EstablishmentSuspensionSchema } from '@/core/super-admin/establishment/infra/database/typeorm/schemas/establishment-suspension.schema';
import { Id } from '@/shared/domain/vos/id.vo';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, Repository } from 'typeorm';

export class EstablishmentSuspensionTypeOrmRepository implements EstablishmentSuspensionRepository {
  constructor(
    @InjectRepository(EstablishmentSuspensionSchema)
    private readonly repository: Repository<EstablishmentSuspensionSchema>,
  ) {}

  async create(aggregate: EstablishmentSuspension): Promise<void> {
    const schema =
      EstablishmentSuspensionTypeOrmRepositoryMapper.toSchema(aggregate);

    await this.repository.save(schema);
  }

  async update(aggregate: EstablishmentSuspension): Promise<void> {
    const schema =
      EstablishmentSuspensionTypeOrmRepositoryMapper.toSchema(aggregate);

    await this.repository.save(schema);
  }

  async findOpenByEstablishmentId(
    establishmentId: Id,
    eventType: EstablishmentSuspensionEventType,
  ): Promise<EstablishmentSuspension | null> {
    const schema = await this.repository.findOne({
      where: {
        establishmentId: establishmentId.value,
        eventType,
        reactivatedAt: IsNull(),
      },
      order: { suspendedAt: 'DESC' },
    });

    if (!schema) return null;

    return EstablishmentSuspensionTypeOrmRepositoryMapper.toEntity(schema);
  }
}
