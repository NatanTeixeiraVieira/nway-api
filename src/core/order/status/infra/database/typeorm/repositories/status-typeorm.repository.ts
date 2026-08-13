import { Status } from '@/core/order/status/domain/entities/status.aggregate';
import { StatusRepository } from '@/core/order/status/domain/repositories/status.repository';
import { StatusTypeOrmRepositoryMapper } from '@/core/order/status/infra/database/typeorm/repositories/status-typeorm-repository.mapper';
import { StatusSchema } from '@/core/order/status/infra/database/typeorm/schemas/status.schema';
import { Id } from '@/shared/domain/vos/id.vo';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsRelations, Repository } from 'typeorm';

export class StatusTypeOrmRepository implements StatusRepository {
  constructor(
    @InjectRepository(StatusSchema)
    private readonly StatusRepository: Repository<StatusSchema>,
  ) {}

  async findById(id: Id, establishmentId: Id): Promise<Status | null> {
    const StatusSchema = await this.StatusRepository.findOne({
      where: { id: id.value, establishmentId: establishmentId.value },
      relations: this.getRelations(),
    });

    if (!StatusSchema) return null;

    return StatusTypeOrmRepositoryMapper.toEntity(StatusSchema);
  }

  async existsByNameAndEstablishmentId(
    name: string,
    establishmentId: Id,
    excludeProductId?: Id,
  ): Promise<boolean> {
    const queryBuilder = this.StatusRepository.createQueryBuilder('s')
      .where('s.name = :name', { name })
      .andWhere('s.establishmentId = :establishmentId', {
        establishmentId: establishmentId.value,
      });

    if (excludeProductId) {
      queryBuilder.andWhere('s.id != :excludeProductId', {
        excludeProductId: excludeProductId.value,
      });
    }

    return queryBuilder.getExists();
  }

  async findSystemStatusByEstablishmentId(
    establishmentId: Id,
  ): Promise<Status | null> {
    const StatusSchema = await this.StatusRepository.findOne({
      where: { establishmentId: establishmentId.value, isSystem: true },
      relations: this.getRelations(),
    });

    if (!StatusSchema) return null;

    return StatusTypeOrmRepositoryMapper.toEntity(StatusSchema);
  }

  async findFinalStatusByEstablishmentId(
    establishmentId: Id,
  ): Promise<Status | null> {
    const StatusSchema = await this.StatusRepository.findOne({
      where: { establishmentId: establishmentId.value, isFinal: true },
      relations: this.getRelations(),
    });

    if (!StatusSchema) return null;

    return StatusTypeOrmRepositoryMapper.toEntity(StatusSchema);
  }

  async create(aggregate: Status): Promise<void> {
    const StatusSchema = StatusTypeOrmRepositoryMapper.toSchema(aggregate);

    await this.StatusRepository.save(StatusSchema);
  }

  async update(aggregate: Status): Promise<void> {
    const StatusSchema = StatusTypeOrmRepositoryMapper.toSchema(aggregate);

    await this.StatusRepository.save(StatusSchema);
  }

  async delete(aggregate: Status): Promise<void> {
    const StatusSchema = StatusTypeOrmRepositoryMapper.toSchema(aggregate);

    await this.StatusRepository.update(
      { id: StatusSchema.id },
      { deletedBy: StatusSchema.deletedBy },
    );

    await this.StatusRepository.softRemove(StatusSchema);
  }

  private getRelations(): FindOptionsRelations<StatusSchema> {
    return {
      createdBy: true,
      updatedBy: true,
      deletedBy: true,
    };
  }
}
