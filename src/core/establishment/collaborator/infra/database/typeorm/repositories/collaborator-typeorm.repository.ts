import { Collaborator } from '@/core/establishment/collaborator/domain/entities/collaborator.aggregate';
import { CollaboratorRepository } from '@/core/establishment/collaborator/domain/repositories/collaborator.repository';
import { CollaboratorTypeOrmRepositoryMapper } from '@/core/establishment/collaborator/infra/database/typeorm/repositories/collaborator-typeorm-repository.mapper';
import { CollaboratorSchema } from '@/core/establishment/collaborator/infra/database/typeorm/schemas/collaborator.schema';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

export class CollaboratorTypeOrmRepository implements CollaboratorRepository {
  constructor(
    @InjectRepository(CollaboratorSchema)
    private readonly collaboratorRepository: Repository<CollaboratorSchema>,
  ) {}

  async create(aggregate: Collaborator): Promise<void> {
    const schema = CollaboratorTypeOrmRepositoryMapper.toSchema(aggregate);
    await this.collaboratorRepository.save(schema);
  }
}
