import {
  CityQuery,
  FindAllCitiesByState,
} from '@/shared/application/queries/city.query';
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

  async findById(id: Id): Promise<City | null> {
    const schema = await this.cityQuery.findOne({
      select: ['id', 'name', 'state'],
      relations: ['state'],
      where: { id: id.value },
    });

    if (!schema) return null;

    return new City({
      id: schema.id,
      name: schema.name,
      stateId: Id.ensure(schema.state.id),
    });
  }

  // Municipality names repeat across states, so the name alone is ambiguous.
  async findByNameAndUf(name: string, uf: string): Promise<City | null> {
    const schema = await this.cityQuery.findOne({
      select: ['id', 'name', 'state'],
      relations: ['state'],
      where: { name, state: { uf } },
    });

    if (!schema) return null;

    return new City({
      id: schema.id,
      name: schema.name,
      stateId: Id.ensure(schema.state.id),
    });
  }

  async findAllByStateId(
    stateId: string,
  ): Promise<[FindAllCitiesByState[], number]> {
    const [cities, total] = await this.cityQuery.findAndCount({
      select: ['id', 'name'],
      where: {
        state: { id: stateId },
      },
    });

    return [cities, total];
  }
}
