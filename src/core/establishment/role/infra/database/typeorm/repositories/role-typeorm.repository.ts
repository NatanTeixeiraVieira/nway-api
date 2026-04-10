import { Role } from '@/core/establishment/role/domain/entities/role.aggregate';
import { RoleRepository } from '@/core/establishment/role/domain/repositories/role.repository';
import { RoleTypeOrmRepositoryMapper } from '@/core/establishment/role/infra/database/typeorm/repositories/role-typeorm-repository.mapper';
import { RoleSchema } from '@/core/establishment/role/infra/database/typeorm/schemas/role.schema';
import { Id } from '@/shared/domain/vos/id.vo';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

export class RoleTypeOrmRepository implements RoleRepository {
  constructor(
    @InjectRepository(RoleSchema)
    private readonly roleRepository: Repository<RoleSchema>,
  ) {}

  async findByName(name: string): Promise<Role | null> {
    const roleSchema = await this.roleRepository.findOne({
      where: { name },
      relations: {
        establishment: true,
        createdBy: true,
        updatedBy: true,
        deletedBy: true,
      },
    });

    if (!roleSchema) return null;

    return RoleTypeOrmRepositoryMapper.toEntity(roleSchema);
  }

  async existsByNameAndEstablishmentId(
    name: string,
    establishmentId: Id,
  ): Promise<boolean> {
    return await this.roleRepository.existsBy({
      name,
      establishment: { id: establishmentId.value },
    });
  }

  async create(aggregate: Role): Promise<void> {
    const schema = RoleTypeOrmRepositoryMapper.toSchema(aggregate);
    await this.roleRepository.save(schema);
  }
}
