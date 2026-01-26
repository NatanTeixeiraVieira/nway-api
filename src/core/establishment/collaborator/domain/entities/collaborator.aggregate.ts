import { CollaboratorValidatorFactory } from '@/core/establishment/collaborator/domain/validators/collaborator.validator';
import { AggregateRoot } from '@/shared/domain/entities/aggregate-root';
import { NotifiableKeys } from '@/shared/domain/validators/notification';
import { Email } from '@/shared/domain/vos/email.vo';
import { Id } from '@/shared/domain/vos/id.vo';

export type CollaboratorAudit = {
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date | null;
  createdBy: Id | null;
  updatedBy: Id | null;
  deletedBy: Id | null;
};

export type CollaboratorProps = {
  establishmentId: Id;
  name: string;
  email: Email;
  emailVerified: Date | null;
  verifyEmailCode: string | null;
  verifyEmailCodeCreatedAt: Date;
  forgotPasswordEmailVerificationToken: string | null;
  roleId: Id;
  active: boolean;
};

type CollaboratorCreateAdminCommand = {
  establishmentId: Id;
  roleId: Id;
  name: string;
  email: string;
  verifyEmailCode: string;
};

export interface Collaborator extends CollaboratorProps {}

export class Collaborator extends AggregateRoot<
  CollaboratorProps,
  CollaboratorAudit
> {
  static createCollaboratorAdmin(props: CollaboratorCreateAdminCommand) {
    return new Collaborator({
      establishmentId: props.establishmentId,
      name: props.name,
      email: new Email(props.email),
      emailVerified: null,
      verifyEmailCodeCreatedAt: new Date(),
      verifyEmailCode: props.verifyEmailCode,
      forgotPasswordEmailVerificationToken: null,
      roleId: props.roleId,
      active: false,
      audit: {
        createdAt: new Date(),
        updatedAt: new Date(),
        deletedAt: null,
        createdBy: null,
        updatedBy: null,
        deletedBy: null,
      },
    });
  }

  protected validate(fields?: string[]): void {
    const validator = CollaboratorValidatorFactory.create();
    validator.validate(this.notification, this, fields);

    this.copyErrors('email');
    this.copyErrors('establishmentId');
  }

  private copyErrors(key: NotifiableKeys<CollaboratorProps>) {
    if (this[key]) {
      this.notification.copyErrors(this[key].notification);
    }
  }
}
