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

  async findByEmail(email: string): Promise<Collaborator | null> {
    const schema = await this.collaboratorRepository.findOne({
      relations: [
        'role',
        'establishment',
        'createdBy',
        'updatedBy',
        'deletedBy',
      ],
      where: { email },
    });

    if (!schema) return null;

    return CollaboratorTypeOrmRepositoryMapper.toEntity(schema);
  }

  async create(aggregate: Collaborator): Promise<void> {
    const schema = CollaboratorTypeOrmRepositoryMapper.toSchema(aggregate);
    await this.collaboratorRepository.save(schema);
  }

  async update(aggregate: Collaborator): Promise<void> {
    const schema = CollaboratorTypeOrmRepositoryMapper.toSchema(aggregate);
    await this.collaboratorRepository.save(schema);
  }
}
