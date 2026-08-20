import { Role } from '@/core/establishment/role/domain/entities/role.aggregate';
import { RoleRepository } from '@/core/establishment/role/domain/repositories/role.repository';
import { RoleTypeOrmRepositoryMapper } from '@/core/establishment/role/infra/database/typeorm/repositories/role-typeorm-repository.mapper';
import { RoleSchema } from '@/core/establishment/role/infra/database/typeorm/schemas/role.schema';
import { RoleFunctionalitySchema } from '@/core/establishment/role/infra/database/typeorm/schemas/role_functionality.schema';
import { Id } from '@/shared/domain/vos/id.vo';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsRelations, IsNull, Repository } from 'typeorm';

export class RoleTypeOrmRepository implements RoleRepository {
  constructor(
    @InjectRepository(RoleSchema)
    private readonly roleRepository: Repository<RoleSchema>,
    @InjectRepository(RoleFunctionalitySchema)
    private readonly roleFunctionalityRepository: Repository<RoleFunctionalitySchema>,
  ) {}

  async findById(id: Id, establishmentId: Id): Promise<Role | null> {
    const roleSchema = await this.roleRepository.findOne({
      relations: this.getRelations(),
      where: {
        id: id.value,
        establishment: { id: establishmentId.value },
      },
    });

    if (!roleSchema) return null;

    return RoleTypeOrmRepositoryMapper.toEntity(roleSchema);
  }

  async findByCollaboratorId(collaboratorId: Id): Promise<Role | null> {
    const roleSchema = await this.roleRepository.findOne({
      relations: this.getRelations(),
      where: { collaborator: { id: collaboratorId.value } },
    });

    if (!roleSchema) return null;

    return RoleTypeOrmRepositoryMapper.toEntity(roleSchema);
  }

  async findGlobalByName(name: string): Promise<Role | null> {
    const roleSchema = await this.roleRepository.findOne({
      where: { name, establishment: IsNull() },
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

  async update(aggregate: Role): Promise<void> {
    const schema = RoleTypeOrmRepositoryMapper.toSchema(aggregate);
    await this.roleFunctionalityRepository.delete({
      role: { id: aggregate.id.value },
    });
    await this.roleRepository.save(schema);
  }

  async delete(aggregate: Role): Promise<void> {
    const roleSchema = RoleTypeOrmRepositoryMapper.toSchema(aggregate);

    await this.roleFunctionalityRepository.softDelete({
      role: { id: roleSchema.id },
    });

    await this.roleRepository.update(
      { id: roleSchema.id },
      { deletedBy: roleSchema.deletedBy },
    );
    await this.roleRepository.softRemove(roleSchema);
  }

  private getRelations(): FindOptionsRelations<RoleSchema> {
    return {
      establishment: true,
      createdBy: true,
      updatedBy: true,
      deletedBy: true,
      rolesFunctionalities: {
        functionality: true,
        role: true,
      },
    };
  }
}
