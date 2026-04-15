import {
  FindAllFunctionalities,
  FunctionalityQuery,
} from '@/core/establishment/functionality/application/queries/functionality.query';
import { FunctionalitySchema } from '@/core/establishment/functionality/infra/database/typeorm/schemas/functionality.schema';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

export class FunctionalityTypeOrmQuery implements FunctionalityQuery {
  constructor(
    @InjectRepository(FunctionalitySchema)
    private readonly functionalityRepository: Repository<FunctionalitySchema>,
  ) {}

  async findAllFunctionalities(): Promise<[FindAllFunctionalities[], number]> {
    return await this.functionalityRepository.findAndCount({
      select: ['id', 'name', 'description'],
    });
  }
}
