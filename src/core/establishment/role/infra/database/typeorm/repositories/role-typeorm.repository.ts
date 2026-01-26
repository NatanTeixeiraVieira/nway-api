import { Role } from '@/core/establishment/role/domain/entities/role.aggregate';
import { RoleRepository } from '@/core/establishment/role/domain/repositories/role.repository';
import { RoleTypeOrmRepositoryMapper } from '@/core/establishment/role/infra/database/typeorm/repositories/role-typeorm-repository.mapper';
import { RoleSchema } from '@/core/establishment/role/infra/database/typeorm/schemas/role.schema';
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
}
