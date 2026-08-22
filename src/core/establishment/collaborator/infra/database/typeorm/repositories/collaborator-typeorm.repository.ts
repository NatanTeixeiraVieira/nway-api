import { Collaborator } from '@/core/establishment/collaborator/domain/entities/collaborator.aggregate';
import { CollaboratorRepository } from '@/core/establishment/collaborator/domain/repositories/collaborator.repository';
import { CollaboratorTypeOrmRepositoryMapper } from '@/core/establishment/collaborator/infra/database/typeorm/repositories/collaborator-typeorm-repository.mapper';
import { CollaboratorSchema } from '@/core/establishment/collaborator/infra/database/typeorm/schemas/collaborator.schema';
import { Id } from '@/shared/domain/vos/id.vo';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsRelations, Repository } from 'typeorm';

export class CollaboratorTypeOrmRepository implements CollaboratorRepository {
  constructor(
    @InjectRepository(CollaboratorSchema)
    private readonly collaboratorRepository: Repository<CollaboratorSchema>,
  ) {}

  async existsByEmail(email: string): Promise<boolean> {
    return await this.collaboratorRepository.existsBy({ email });
  }

  async findByEstablishmentIdAndRoleId(
    establishmentId: Id,
    roleId: Id,
  ): Promise<Collaborator | null> {
    const schema = await this.collaboratorRepository.findOne({
      relations: this.getRelations(),
      where: {
        establishment: { id: establishmentId.value },
        role: { id: roleId.value },
      },
    });

    if (!schema) return null;

    return CollaboratorTypeOrmRepositoryMapper.toEntity(schema);
  }

  async findById(id: Id): Promise<Collaborator | null> {
    const schema = await this.collaboratorRepository.findOne({
      relations: this.getRelations(),
      where: { id: id.value },
    });

    if (!schema) return null;

    return CollaboratorTypeOrmRepositoryMapper.toEntity(schema);
  }

  async findByIdUnscoped(id: Id): Promise<Collaborator | null> {
    const schema = await this.collaboratorRepository.findOne({
      relations: this.getRelations(),
      where: { id: id.value },
    });

    if (!schema) return null;

    return CollaboratorTypeOrmRepositoryMapper.toEntity(schema);
  }

  async findByEmail(email: string): Promise<Collaborator | null> {
    const schema = await this.collaboratorRepository.findOne({
      relations: this.getRelations(),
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

  async tryConsumePasswordResetToken(
    id: Id,
    token: string,
    cutoff: Date,
  ): Promise<boolean> {
    const result = await this.collaboratorRepository
      .createQueryBuilder()
      .update(CollaboratorSchema)
      .set({ resetPasswordToken: null, resetPasswordTokenCreatedAt: null })
      .where('id = :id', { id: id.value })
      .andWhere('reset_password_token = :token', { token })
      .andWhere('reset_password_token_created_at > :cutoff', { cutoff })
      .execute();

    return (result.affected ?? 0) > 0;
  }

  async delete(aggregate: Collaborator): Promise<void> {
    const collaboratorSchema =
      CollaboratorTypeOrmRepositoryMapper.toSchema(aggregate);

    await this.collaboratorRepository.update(
      { id: collaboratorSchema.id },
      { deletedBy: collaboratorSchema.deletedBy },
    );
    await this.collaboratorRepository.softRemove(collaboratorSchema);
  }

  private getRelations(): FindOptionsRelations<CollaboratorSchema> {
    return {
      role: true,
      establishment: true,
      createdBy: true,
      updatedBy: true,
      deletedBy: true,
    };
  }
}
