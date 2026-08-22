import { Collaborator } from '@/core/establishment/collaborator/domain/entities/collaborator.aggregate';
import { Email } from '@/shared/domain/vos/email.vo';
import { Id } from '@/shared/domain/vos/id.vo';

export function CollaboratorDataBuilder(
  props?: Partial<Omit<Collaborator, 'id'> & { id: string }>,
): Collaborator {
  const establishmentId = Id.ensure();
  const roleId = Id.ensure();
  const email = new Email('collaborator@example.com');

  return new Collaborator({
    establishmentId,
    name: 'John Doe',
    email,
    emailVerified: null,
    verifyEmailCode: '123456',
    verifyEmailCodeCreatedAt: new Date(),
    verifyEmailCodeAttempts: 0,
    resetPasswordToken: null,
    resetPasswordTokenCreatedAt: null,
    roleId: roleId,
    active: false,
    audit: {
      createdAt: new Date(),
      updatedAt: new Date(),
      deletedAt: null,
      createdBy: Id.ensure(),
      updatedBy: Id.ensure(),
      deletedBy: null,
    },
    ...props,
  });
}
