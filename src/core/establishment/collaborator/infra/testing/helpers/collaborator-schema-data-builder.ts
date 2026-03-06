import { CollaboratorSchema } from '@/core/establishment/collaborator/infra/database/typeorm/schemas/collaborator.schema';
import { EstablishmentSchema } from '@/core/establishment/company/infra/database/typeorm/schemas/establishment.schema';
import { RoleSchema } from '@/core/establishment/role/infra/database/typeorm/schemas/role.schema';
import { Id } from '@/shared/domain/vos/id.vo';

export function CollaboratorSchemaDataBuilder(
  props?: Partial<CollaboratorSchema>,
): CollaboratorSchema {
  const establishmentId = Id.ensure().value;
  const roleId = Id.ensure().value;
  const createdById = Id.ensure().value;
  const updatedById = Id.ensure().value;

  return new CollaboratorSchema({
    id: Id.ensure().value,
    name: 'John Doe',
    email: 'collaborator@example.com',
    emailVerified: null,
    verifyEmailCode: '123456',
    verifyEmailCodeCreatedAt: new Date(),
    forgotPasswordEmailVerificationToken: null,
    active: false,
    establishment: EstablishmentSchema.from({ id: establishmentId }),
    role: RoleSchema.from({ id: roleId }),
    createdAt: new Date(),
    updatedAt: new Date(),
    deletedAt: null,
    createdBy: { id: createdById } as CollaboratorSchema,
    updatedBy: { id: updatedById } as CollaboratorSchema,
    deletedBy: null,
    ...props,
  });
}
