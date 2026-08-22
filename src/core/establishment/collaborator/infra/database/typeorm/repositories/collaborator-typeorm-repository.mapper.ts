import { Collaborator } from '@/core/establishment/collaborator/domain/entities/collaborator.aggregate';
import { CollaboratorSchema } from '@/core/establishment/collaborator/infra/database/typeorm/schemas/collaborator.schema';
import { EstablishmentSchema } from '@/core/establishment/company/infra/database/typeorm/schemas/establishment.schema';
import { RoleSchema } from '@/core/establishment/role/infra/database/typeorm/schemas/role.schema';
import { Email } from '@/shared/domain/vos/email.vo';
import { Id } from '@/shared/domain/vos/id.vo';

export class CollaboratorTypeOrmRepositoryMapper {
  static toEntity(collaboratorSchema: CollaboratorSchema): Collaborator {
    return new Collaborator({
      id: collaboratorSchema.id,
      name: collaboratorSchema.name,
      active: collaboratorSchema.active,
      email: Email.ensure(collaboratorSchema.email),
      emailVerified: collaboratorSchema.emailVerified,
      verifyEmailCode: collaboratorSchema.verifyEmailCode,
      verifyEmailCodeCreatedAt: collaboratorSchema.verifyEmailCodeCreatedAt,
      verifyEmailCodeAttempts: collaboratorSchema.verifyEmailCodeAttempts ?? 0,
      resetPasswordToken: collaboratorSchema.resetPasswordToken,
      resetPasswordTokenCreatedAt:
        collaboratorSchema.resetPasswordTokenCreatedAt,
      roleId: Id.ensure(collaboratorSchema.role.id),
      establishmentId: Id.ensure(collaboratorSchema.establishment.id),
      audit: {
        createdAt: collaboratorSchema.createdAt,
        updatedAt: collaboratorSchema.updatedAt,
        deletedAt: collaboratorSchema.deletedAt,
        createdBy: collaboratorSchema.createdBy
          ? Id.ensure(collaboratorSchema.createdBy.id)
          : null,
        updatedBy: collaboratorSchema.updatedBy
          ? Id.ensure(collaboratorSchema.updatedBy.id)
          : null,
        deletedBy: collaboratorSchema.deletedBy
          ? Id.ensure(collaboratorSchema.deletedBy.id)
          : null,
      },
    });
  }

  static toSchema(aggregate: Collaborator): CollaboratorSchema {
    return new CollaboratorSchema({
      id: aggregate.id.value,
      name: aggregate.name,
      email: aggregate.email.value,
      emailVerified: aggregate.emailVerified,
      verifyEmailCode: aggregate.verifyEmailCode,
      verifyEmailCodeCreatedAt: aggregate.verifyEmailCodeCreatedAt,
      verifyEmailCodeAttempts: aggregate.verifyEmailCodeAttempts,
      resetPasswordToken: aggregate.resetPasswordToken,
      resetPasswordTokenCreatedAt: aggregate.resetPasswordTokenCreatedAt,
      active: aggregate.active,
      role: RoleSchema.from({ id: aggregate.roleId.value }),
      establishment: EstablishmentSchema.from({
        id: aggregate.establishmentId.value,
      }),
      createdAt: aggregate.audit!.createdAt,
      updatedAt: aggregate.audit!.updatedAt,
      deletedAt: aggregate.audit!.deletedAt,
      createdBy: aggregate.audit?.createdBy?.value
        ? CollaboratorSchema.from({ id: aggregate.audit.createdBy.value })
        : null,
      updatedBy: aggregate.audit?.updatedBy?.value
        ? CollaboratorSchema.from({ id: aggregate.audit.updatedBy.value })
        : null,
      deletedBy: aggregate.audit?.deletedBy?.value
        ? CollaboratorSchema.from({ id: aggregate.audit.deletedBy.value })
        : null,
    });
  }
}
