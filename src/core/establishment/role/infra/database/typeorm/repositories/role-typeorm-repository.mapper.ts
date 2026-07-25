import { CollaboratorSchema } from '@/core/establishment/collaborator/infra/database/typeorm/schemas/collaborator.schema';
import { EstablishmentSchema } from '@/core/establishment/company/infra/database/typeorm/schemas/establishment.schema';
import { FunctionalitySchema } from '@/core/establishment/functionality/infra/database/typeorm/schemas/functionality.schema';
import { Role } from '@/core/establishment/role/domain/entities/role.aggregate';
import { RoleSchema } from '@/core/establishment/role/infra/database/typeorm/schemas/role.schema';
import { RoleFunctionalitySchema } from '@/core/establishment/role/infra/database/typeorm/schemas/role_functionality.schema';
import { Id } from '@/shared/domain/vos/id.vo';

export class RoleTypeOrmRepositoryMapper {
  static toEntity(roleSchema: RoleSchema): Role {
    return new Role({
      id: roleSchema.id,
      name: roleSchema.name,
      description: roleSchema.description,
      establishmentId: roleSchema.establishment?.id
        ? Id.ensure(roleSchema.establishment.id)
        : null,
      audit: {
        createdAt: roleSchema.createdAt,
        updatedAt: roleSchema.updatedAt,
        deletedAt: roleSchema.deletedAt,
        createdBy: roleSchema.createdBy?.id
          ? Id.ensure(roleSchema.createdBy.id)
          : null,
        updatedBy: roleSchema.updatedBy?.id
          ? Id.ensure(roleSchema.updatedBy.id)
          : null,
        deletedBy: roleSchema.deletedBy?.id
          ? Id.ensure(roleSchema.deletedBy.id)
          : null,
      },
      functionalities:
        roleSchema.rolesFunctionalities?.map(({ functionality }) =>
          Id.ensure(functionality.id),
        ) ?? [],
    });
  }

  static toSchema(aggregate: Role): RoleSchema {
    return new RoleSchema({
      id: aggregate.id.value,
      name: aggregate.name,
      description: aggregate.description,
      establishment: aggregate.establishmentId?.value
        ? EstablishmentSchema.from({
            id: aggregate.establishmentId.value,
          })
        : null,
      collaborator: [],
      createdAt: aggregate.audit!.createdAt,
      updatedAt: aggregate.audit!.updatedAt,
      deletedAt: aggregate.audit!.deletedAt,
      createdBy: aggregate.audit?.createdBy?.value
        ? CollaboratorSchema.from({
            id: aggregate.audit.createdBy.value,
          })
        : null,
      updatedBy: aggregate.audit?.updatedBy?.value
        ? CollaboratorSchema.from({
            id: aggregate.audit.updatedBy.value,
          })
        : null,
      deletedBy: aggregate.audit?.deletedBy?.value
        ? CollaboratorSchema.from({ id: aggregate.audit.deletedBy?.value })
        : null,
      rolesFunctionalities: aggregate.functionalities.map((id) =>
        RoleFunctionalitySchema.from({
          functionality: FunctionalitySchema.from({ id: id.value }),
        }),
      ),
    });
  }
}
