import {
  FindAllStates,
  StateQuery,
} from '@/shared/application/queries/state.query';
import { StateSchema } from '@/shared/infra/database/typeorm/schemas/state.schema';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

export class StateTypeOrmQuery implements StateQuery {
  constructor(
    @InjectRepository(StateSchema)
    private readonly stateQuery: Repository<StateSchema>,
  ) {}

  async findAll(): Promise<[FindAllStates[], number]> {
    const [states, total] = await this.stateQuery.findAndCount({
      select: ['id', 'name', 'uf'],
    });

    return [states, total];
  }
}
