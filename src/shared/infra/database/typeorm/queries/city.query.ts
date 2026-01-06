import { CityQuery } from '@/shared/application/queries/city.query';
import { City } from '@/shared/domain/entities/city.entity';
import { Id } from '@/shared/domain/vos/id.vo';
import { CitySchema } from '@/shared/infra/database/typeorm/schemas/city.schema';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

export class CityTypeOrmQuery implements CityQuery {
  constructor(
    @InjectRepository(CitySchema)
    private readonly cityQuery: Repository<CitySchema>,
  ) {}

  async findByName(name: string): Promise<City | null> {
    const schema = await this.cityQuery.findOne({
      select: ['id', 'name', 'state'],
      relations: ['state'],
      where: { name },
    });

    if (!schema) return null;

    return new City({
      id: schema.id,
      name: schema.name,
      stateId: new Id(schema.state.id),
    });
  }
}
