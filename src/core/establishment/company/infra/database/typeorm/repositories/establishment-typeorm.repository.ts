import { Establishment } from '@/core/establishment/company/domain/entities/establishment.aggregate';
import { EstablishmentRepository } from '@/core/establishment/company/domain/repositories/establishment.repository';
import { EstablishmentTypeOrmRepositoryMapper } from '@/core/establishment/company/infra/database/typeorm/repositories/establishment-typeorm-repository.mapper';
import { EstablishmentSchema } from '@/core/establishment/company/infra/database/typeorm/schemas/establishment.schema';
import { FontSchema } from '@/core/establishment/company/infra/database/typeorm/schemas/font.schema';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

class FontNotFoundError extends Error {
  constructor(readonly fontName: string) {
    super(`Font "${fontName}" was not found`);
    this.name = 'ConflictError';
  }
}

export class EstablishmentTypeOrmRepository implements EstablishmentRepository {
  constructor(
    @InjectRepository(EstablishmentSchema)
    private readonly establishmentRepository: Repository<EstablishmentSchema>,
    @InjectRepository(FontSchema)
    private readonly fontRepository: Repository<FontSchema>,
  ) {}

  async create(aggregate: Establishment): Promise<void> {
    const font = await this.fontRepository.findOne({
      select: ['id'],
      where: { name: aggregate.theme.font.name },
    });

    if (!font) {
      throw new FontNotFoundError(aggregate.theme.font.name);
    }

    const establishmentSchema = EstablishmentTypeOrmRepositoryMapper.toSchema(
      aggregate,
      font.id,
    );

    await this.establishmentRepository.save(establishmentSchema);
  }
}
