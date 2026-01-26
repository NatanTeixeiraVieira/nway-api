import { EstablishmentQuery } from '@/core/establishment/company/application/queries/establishment.query';
import { EstablishmentSchema } from '@/core/establishment/company/infra/database/typeorm/schemas/establishment.schema';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

export class EstablishmentTypeOrmQuery implements EstablishmentQuery {
  constructor(
    @InjectRepository(EstablishmentSchema)
    private readonly establEstablishmentQuery: Repository<EstablishmentSchema>,
  ) {}

  async cnpjExists(cnpj: string): Promise<boolean> {
    return await this.establEstablishmentQuery.existsBy({ cnpj, active: true });
  }

  async slugExists(slug: string): Promise<boolean> {
    return await this.establEstablishmentQuery.existsBy({ slug, active: true });
  }
}
